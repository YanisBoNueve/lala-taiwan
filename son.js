// Musique d'ambiance et bruitages synthétisés, plus les deux morceaux de l'enveloppe et du poème.
(() => {
  let ac = null, master, musique, sfx, muet = false, timer = null, pas = 0, prochain = 0;
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);

  function init() {
    if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {} // audible même en mode silencieux
    ac = new AC();
    ac.resume().catch(() => {});
    master = ac.createGain(); master.gain.value = muet ? 0 : 1; master.connect(ac.destination);
    musique = ac.createGain(); musique.gain.value = 0.0001;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2100;
    const echo = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain();
    echo.delayTime.value = 0.39; fb.gain.value = 0.32; wet.gain.value = 0.28;
    musique.connect(lp); lp.connect(master); lp.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(wet); wet.connect(master);
    sfx = ac.createGain(); sfx.gain.value = 0.8; sfx.connect(master);
  }

  function note(f, t, d, v, type = 'triangle', out = sfx, att = 0.008) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + d + 0.03);
    return o;
  }
  function bruit(t, d, v, freq, q = 1, type = 'bandpass', out = sfx) {
    const n = Math.max(1, (ac.sampleRate * d) | 0), b = ac.createBuffer(1, n, ac.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = v;
    s.connect(f); f.connect(g); g.connect(out); s.start(t);
  }

  // Petite boucle originale : 8 mesures, accords doux et mélodie pentatonique.
  const ACC = [[50,57,60,64],[43,53,57,59],[48,55,59,64],[45,55,60,64],[50,57,60,65],[43,53,59,62],[52,59,62,67],[45,57,61,64]];
  const MEL = [
    76,0,74,0,72,0,0,69, 0,0,71,0,74,0,0,0, 72,0,0,67,69,0,72,0, 0,0,0,0,64,67,69,0,
    72,0,74,0,77,0,0,74, 0,0,71,0,67,0,0,0, 71,0,74,0,79,0,76,0, 73,0,0,0,69,0,0,0,
  ];
  const CROCHE = 60 / 78 / 2;
  function planifier() {
    if (!ac || ac.state !== 'running') return;
    if (prochain < ac.currentTime) prochain = ac.currentTime + 0.06;
    while (prochain < ac.currentTime + 0.5) {
      const p = pas % 64, m = (p / 8) | 0, c = p % 8, a = ACC[m], t = prochain + (c % 2 ? 0.045 : 0);
      if (c === 0) { note(hz(a[0] - 12), t, 1.7, 0.26, 'sine', musique, 0.02); a.slice(1).forEach((n, i) => note(hz(n), t + i * 0.025, 2.5, 0.055, 'triangle', musique, 0.05)); }
      if (c === 5) a.slice(1).forEach((n) => note(hz(n), t, 0.7, 0.035, 'triangle', musique, 0.02));
      if (c === 4) note(hz(a[0] - 5), t, 0.8, 0.14, 'sine', musique, 0.02);
      const n = MEL[p];
      if (n && !(pas >= 64 && ((pas / 64) | 0) % 3 === 2 && c > 3)) { note(hz(n), t, 1.1, 0.12, 'triangle', musique); note(hz(n) * 2, t, 0.3, 0.025, 'sine', musique); }
      if (c % 2 === 1) bruit(t, 0.03, 0.03, 7000, 1, 'highpass', musique);
      pas++; prochain += CROCHE;
    }
  }

  const S = {
    debloquer() { try { init(); } catch (_) {} },
    jouer(vol = 0.5) { try { init(); if (!timer) timer = setInterval(planifier, 120); S.volume(vol, 2); } catch (_) {} },
    volume(v, s = 1) { if (!ac) return; const g = musique.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + s); },
    reveille() { if (ac && ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {}); },
    muet(m) { muet = m; if (ac) master.gain.setTargetAtTime(m ? 0 : 1, ac.currentTime, 0.05); },
    // Baisse la musique de l'app jusqu'au silence, puis rend la main.
    coupe(s = 2) { S.volume(0.0001, s); return new Promise((r) => setTimeout(r, s * 1000)); },
    pause(p) { if (ac) (p ? ac.suspend() : ac.resume()).catch(() => {}); },
  };
  // ---------- Morceaux de l'enveloppe et du poème ----------
  // Morceaux verrouillés, lus en boucle à partir de « debut » avec la clé du lien privé. Sans clé : morceaux de secours. Si tout manque, la musique d'ambiance prend le relais.
  const pistes = {};
  S.prepare = (nom, conf) => {
    if (pistes[nom] || !ac) return; const p = pistes[nom] = { conf, veut: false, joue: false, gain: null, src: null };
    const prend = (f) => fetch(f).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }), decode = (b) => new Promise((ok, non) => ac.decodeAudioData(b, ok, non));
    const ouvre = async (b) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, await crypto.subtle.importKey('raw', new Uint8Array(S.cle.match(/../g).map((x) => parseInt(x, 16))), 'AES-GCM', false, ['decrypt']), b.slice(12));
    const secours = () => { p.debut = 0; return prend(conf.secours).then(decode); }; p.debut = conf.debut || 0;
    p.tampon = S.cle ? prend(conf.fichier).then(ouvre).then(decode).catch(secours) : secours();
    p.tampon.catch(() => { delete pistes[nom]; if (p.veut) S.volume(0.32, 1.5); });
  };
  S.piste = (nom) => {
    const p = pistes[nom]; for (const k in pistes) if (k !== nom) S.stopPiste(k, 0.4); if (!p) { S.volume(0.32, 1.5); return; } if (p.veut) return; p.veut = true;
    p.tampon.then((b) => {
      if (!p.veut || p.src) return; const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime, d = p.debut;
      s.buffer = b; s.loop = true; s.loopStart = d; s.loopEnd = b.duration; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.9, t + 0.4); s.connect(g); g.connect(master); s.start(0, d); p.src = s; p.gain = g; p.joue = true;
    }).catch(() => {});
  };
  S.stopPiste = (nom, s = 2) => {
    const p = pistes[nom]; if (!p || !p.veut) return; p.veut = p.joue = false; if (!p.src) return;
    const t = ac.currentTime, g = p.gain.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.0001, t + s); p.src.stop(t + s + 0.05); p.src = null;
  };
  S.silence = (s = 2) => { for (const k in pistes) S.stopPiste(k, s); return S.coupe(s); };
  S.etatPistes = () => Object.fromEntries(Object.entries(pistes).map(([k, p]) => [k, { secours: p.debut === 0, veut: p.veut, joue: p.joue, gain: p.gain && p.gain.gain.value, duree: p.src && p.src.buffer.duration }]));

  const fx = {
    ronron: (t) => { for (let i = 0; i < 13; i++) bruit(t + i * 0.04, 0.036, i % 2 ? 0.5 : 0.3, 150, 1.1, 'lowpass'); },
    miaou: (t) => { const o = note(520, t, 0.5, 0.14, 'triangle', sfx, 0.07); o.frequency.setValueAtTime(520, t); o.frequency.linearRampToValueAtTime(830, t + 0.16); o.frequency.linearRampToValueAtTime(470, t + 0.48); },
    feule: (t) => bruit(t, 0.4, 0.28, 4200, 0.6, 'highpass'),
    bip: (t) => note(230 + Math.random() * 50, t, 0.04, 0.09, 'sine'),
    clic: (t) => note(620, t, 0.06, 0.1, 'triangle'),
    pas: (t) => bruit(t, 0.04, 0.07, 500, 1.2),
    vibre: (t) => { for (const d of [0, 0.32]) { const o = note(92, t + d, 0.24, 0.3, 'sawtooth'); o.frequency.setValueAtTime(92, t + d); bruit(t + d, 0.2, 0.08, 180, 2); } },
    notif: (t) => { note(1318, t, 0.5, 0.16, 'sine'); note(1760, t + 0.11, 0.8, 0.14, 'sine'); },
    toc: (t) => { note(120, t, 0.13, 0.5, 'sine'); bruit(t, 0.08, 0.5, 420, 2); note(310, t, 0.09, 0.12, 'square'); },
    papier: (t) => { bruit(t, 0.35, 0.22, 3200, 0.7); bruit(t + 0.16, 0.3, 0.16, 4600, 0.8); },
    cachet: (t) => { bruit(t, 0.05, 0.7, 1800, 1); bruit(t + 0.05, 0.1, 0.3, 700, 1); },
    imprime: (t) => { for (let i = 0; i < 14; i++) bruit(t + i * 0.085, 0.05, 0.16, 1500 + (i % 3) * 500, 3); },
    tampon: (t) => { note(85, t, 0.2, 0.6, 'sine'); bruit(t, 0.07, 0.5, 600, 1); },
    plume: (t) => bruit(t, 0.07 + Math.random() * 0.07, 0.035, 3800 + Math.random() * 1800, 2),
    bravo: (t) => [72, 76, 79, 84, 88].forEach((n, i) => note(hz(n), t + i * 0.09, 0.8, 0.13)),
    vent: (t) => { bruit(t, 2.2, 0.25, 500, 0.6); [62, 69, 74, 78].forEach((n, i) => note(hz(n), t + i * 0.25, 3, 0.09, 'sine', sfx, 0.2)); },
  };
  for (const k in fx) S[k] = () => { try { if (ac && ac.state === 'running') fx[k](ac.currentTime + 0.005); } catch (_) {} };
  document.addEventListener('visibilitychange', () => S.pause(document.hidden));
  window.SON = S;
})();
(window.LOTS = window.LOTS || {}).son = '20f35e98'; // numéro de version, rempli par versions.py
