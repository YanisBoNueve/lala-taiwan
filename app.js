// Enchaînement : INSTALL → TITRE → RUE → CHAMBRE → TÉLÉPHONE → APPLI (3 onglets) → LANTERNE
(() => {
  const T = window.CONTENU, P = window.PIX, S = window.SON;
  const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
  const stage = $('#stage'), jeu = $('#jeu'), ctx = jeu.getContext('2d');
  const attend = (ms) => new Promise((r) => setTimeout(r, ms));
  const doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const memo = { lit(k) { try { return localStorage.getItem('lala2-' + k); } catch (_) { return null; } }, ecrit(k, v) { try { localStorage.setItem('lala2-' + k, v); } catch (_) {} } };
  const PX = 3, fr = (t) => t.replace(/ ([?!:%»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  let scene = null, nom = '', temps = 0, dernier = 0, W = 130, H = 280;

  // ---------- Toile principale ----------
  function mesure() {
    const r = stage.getBoundingClientRect(); const w = Math.ceil(r.width / PX), h = Math.ceil(r.height / PX);
    if (w === W && h === H && jeu.width === w) return; W = w; H = h;
    jeu.width = W; jeu.height = H; jeu.style.width = W * PX + 'px'; jeu.style.height = H * PX + 'px'; ctx.imageSmoothingEnabled = false;
    const enc = parseFloat(getComputedStyle($('#titre')).paddingTop) - 34;
    P.taille(W, H, Math.max(6, Math.round(Math.max(0, enc) / PX) + 6)); if (scene) scene.init();
  }
  function boucle(ms) {
    const dt = Math.min(0.05, (ms - dernier) / 1000 || 0); dernier = ms; temps += dt;
    if (scene) { if (scene.maj) scene.maj(dt); scene.draw(ctx, temps); }
    if (nom === 'rue') suitRue(); if (nom === 'appli') toilesAppli(dt);
    requestAnimationFrame(boucle);
  }
  const noir = $('#noir');
  async function vers(n, sc, fondu = true) {
    if (fondu) { noir.classList.remove('off'); await attend(460); }
    if (sc) { scene = sc; sc.init(); } nom = n; stage.dataset.scene = n;
    if (fondu) { await attend(60); noir.classList.add('off'); }
  }
  const joursAvant = ([a, m, j]) => { const [y, mo, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number); return Math.round((Date.UTC(a, m - 1, j) - Date.UTC(y, mo - 1, d)) / 864e5); };

  // ---------- Titre ----------
  $('#b-start').onclick = async () => { S.debloquer(); S.clic(); S.jouer(0.5); await vers('rue', P.RUE); $('#indic').classList.add('vu'); };
  $('#b-direct').onclick = async () => { S.debloquer(); S.clic(); S.jouer(0.32); await vers('titre', null); entreAppli(); };
  $('#b-sans').onclick = () => { S.debloquer(); vers('titre', P.TITRE); };

  // ---------- Rue ----------
  const R = P.RUE; let doigt = false, relache = 0;
  const presse = (e) => { if (nom !== 'rue') return; if (e.cancelable) e.preventDefault(); S.debloquer(); doigt = true; relache = performance.now() + 380; if (!R.bloque) $('#indic').classList.remove('vu'); };
  jeu.addEventListener('pointerdown', presse);
  for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, () => { doigt = false; });
  addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' && nom === 'rue') { doigt = true; $('#indic').classList.remove('vu'); } });
  addEventListener('keyup', (e) => { if (e.key === 'ArrowRight') doigt = false; });
  const PENSEES = [[70, 'Il fait encore 24 degrés, à minuit.'], [345, "C'est quoi cette odeur ?"], [402, 'Non. Pas de peluche ce soir.'], [500, "Un petit vœu, c'est gratuit."], [604, 'Salut, le chat.'], [668, 'Enfin chez moi.']];
  let pens = -1, pensFin = 0, parle = false, finRue = false, immobile = 0;
  function suitRue() {
    const now = performance.now(); R.marche = (doigt || now < relache) && !R.bloque;
    if (R.marche) immobile = now; else if (!R.bloque && now - immobile > 2500 && immobile) { $('#indic').classList.add('vu'); }
    const p = $('#pensee'), i = PENSEES.findIndex(([x], k) => k > pens && R.x >= x && R.x < x + 40);
    if (i >= 0) { pens = i; p.textContent = fr(PENSEES[i][1]); p.classList.add('vu'); pensFin = now + 2600; }
    if (now > pensFin) p.classList.remove('vu');
    const sol = P.solRue(), l = p.offsetWidth / 2 + 12, x = (R.x + 8 - R.cam) * PX;
    p.style.left = Math.max(l, Math.min(stage.clientWidth - l, x)) + 'px'; p.style.top = (sol - 28) * PX + 'px';
    if (!parle && R.x >= R.STOP) { parle = true; R.bloque = true; p.classList.remove('vu'); vendeuse(); }
    if (!finRue && R.x >= R.PORTE) { finRue = true; R.bloque = true; attend(700).then(chambre); }
  }
  const dia = $('#dialogue'), dt = dia.querySelector('.txt'), dc = dia.querySelector('.choix');
  let suite = null;
  dia.addEventListener('click', (e) => { if (!e.target.closest('.choix') && suite) suite(); });
  function dit(qui, txt) { txt = fr(txt);
    dia.querySelector('.qui').textContent = qui; dc.innerHTML = ''; dt.textContent = ''; dia.classList.remove('fini'); dia.classList.add('vu');
    return new Promise((ok) => {
      let i = 0; const h = setInterval(() => { dt.textContent = txt.slice(0, ++i); if (i % 2 && /\S/.test(txt[i - 1] || '')) S.bip(); if (i >= txt.length) fini(); }, 34);
      const fini = () => { clearInterval(h); dt.textContent = txt; dia.classList.add('fini'); suite = () => { suite = null; ok(); }; };
      suite = fini;
    });
  }
  const choisit = (opts) => new Promise((ok) => { dt.textContent = ''; dia.classList.remove('fini'); suite = null; opts.forEach((o) => { const b = document.createElement('button'); b.textContent = fr(o.label); b.onclick = () => { S.clic(); ok(o); }; dc.append(b); }); });
  async function vendeuse() {
    const v = T.vendeuse, q = 'Vendeuse'; await dit(q, v.accueil); const c = await choisit(v.choix); R.the = true; S.notif(); await dit(q, c.reponse); await dit(q, v.fin);
    dia.classList.remove('vu'); R.bloque = false; doigt = false; relache = 0; $('#indic').classList.add('vu'); immobile = 0;
  }

  // ---------- Chambre → téléphone ----------
  const heure = () => new Intl.DateTimeFormat('fr-FR', { timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit' }).format(new Date());
  async function chambre() {
    P.CH.etat = 'calme'; await vers('chambre', P.CH); const l = $('#lieu'); l.textContent = 'Taipei, chez Lala'; l.classList.add('vu');
    await attend(2900); l.classList.remove('vu'); S.volume(0.16, 0.8);
    P.CH.etat = 'vibre'; S.vibre(); await attend(1000); S.vibre(); await attend(1100);
    P.CH.etat = 'lit'; S.clic(); await attend(1500);
    const [x, y] = P.CH.telPos(); jeu.style.transformOrigin = `${x * PX}px ${y * PX}px`; jeu.style.transform = 'scale(4.2)'; await attend(520); telephone();
  }
  function fondTel() { const c = $('#fond-tel'), w = 118, h = Math.round(118 * (c.clientHeight / c.clientWidth || 2)); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(P.bakeTitre(w, h).cv, 0, 0); }
  async function telephone() {
    $('.tel-heure').textContent = heure(); $('.tel-date').textContent = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Asia/Taipei', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
    $('#notif b').textContent = T.expediteur; $('#notif .n-txt').textContent = fr(T.notification); P.avatar($('.avatar').getContext('2d')); fondTel();
    nom = 'tel'; stage.dataset.scene = 'tel'; $('#tel').setAttribute('aria-hidden', 'false'); await attend(1300);
    $('#notif').classList.add('la'); $('#tel').classList.add('vibre'); S.vibre(); S.notif(); await attend(1300); $('#notif').classList.add('appel'); $('.tel-aide').classList.add('vu');
  }
  $('#notif').onclick = () => { if (!$('#notif').classList.contains('la') || nom !== 'tel') return; S.debloquer(); S.clic(); entreAppli($('#notif').getBoundingClientRect()); };

  // ---------- Appli ----------
  const appli = $('#appli');
  async function entreAppli(r) {
    const s = stage.getBoundingClientRect(); prepareAppli();
    appli.style.clipPath = r ? `inset(${r.top - s.top}px ${s.right - r.right}px ${s.bottom - r.bottom}px ${r.left - s.left}px round 24px)` : 'inset(50% 45% 50% 45% round 24px)';
    appli.style.visibility = 'visible'; appli.getBoundingClientRect(); nom = 'appli'; scene = null; appli.classList.add('ouverte'); appli.style.clipPath = ''; appli.inert = false;
    S.volume(0.32, 1.5); memo.ecrit('vu', '1'); onglet(1); noir.classList.add('off'); await attend(700);
    stage.dataset.scene = 'appli'; appli.style.visibility = ''; jeu.style.transition = 'none'; jeu.style.transform = '';
  }
  let courant = 1;
  function onglet(n) {
    courant = n; appli.dataset.onglet = n; $$('#onglets button').forEach((b) => { const ici = +b.dataset.o === n; if (ici) { b.setAttribute('aria-current', 'page'); b.classList.remove('neuf'); memo.ecrit('o' + n, '1'); } else b.removeAttribute('aria-current'); P.icone(b.querySelector('canvas'), b.dataset.o, ici ? '#2a1405' : '#a79fce'); });
    if (n === 3 && !ecrit) { ecrit = true; attend(650).then(ecrire); }
  }
  $$('#onglets button').forEach((b) => { b.onclick = () => { S.clic(); onglet(+b.dataset.o); }; });

  const cas = { secousse: 0, coups: 0, ouvert: false }, cc = $('#casier canvas'); let cx = null;
  let pret = false;
  function prepareAppli() {
    if (pret) return; pret = true;
    $$('#onglets button').forEach((b) => { if (!memo.lit('o' + b.dataset.o)) b.classList.add('neuf'); });
    const w = Math.ceil(stage.clientWidth / PX); cc.width = w; cc.height = 118; cx = cc.getContext('2d'); cx.imageSmoothingEnabled = false;
    const j = joursAvant(T.casier.date); cas.ouvert = j <= 0;
    $('#c-sous').textContent = cas.ouvert ? "C'est ouvert. Il ne manque plus que toi." : "Quelque chose t'attend là-dedans. Impossible de l'envoyer par téléphone, il faudra venir.";
    $('#bon-date').textContent = T.casier.dateTexte; $('#bon-j').textContent = j > 1 ? `Dans ${j} jours` : j === 1 ? "C'est demain" : j === 0 ? "C'est aujourd'hui" : 'Le casier est ouvert';
    const k = joursAvant(T.invitation.date); $('#i-jours').textContent = k > 0 ? k : ''; $('#i-jtxt').textContent = k > 1 ? 'jours à attendre' : k === 1 ? "jour, c'est demain" : k === 0 ? "C'est ce soir" : "C'était bien, non ?";
    $('.i-blague').textContent = k > 30 ? T.invitation.blague : 'Tu vois, on a fini par y arriver.'; $('#non').textContent = T.invitation.reflechir[0];
    if (memo.lit('casier')) { T.casier.indices.forEach(indice); cas.coups = 3; finCasier(false); }
    if (memo.lit('lettre')) { $('#env-zone').hidden = true; $('#lettre').classList.add('la'); }
    if (memo.lit('oui')) $('#lettre').classList.add('oui');
    composer();
  }
  function indice(txt) { const p = document.createElement('p'); p.className = 'indice'; p.textContent = fr(txt); $('#indices').append(p); }
  function finCasier(anime) { $('#c-aide').textContent = cas.ouvert ? 'Le casier est ouvert' : 'Fermé jusqu\'au 9 janvier'; const b = $('#bon'); b.classList.add('la'); if (anime) { b.classList.add('imprime'); S.imprime(); $('#p1').scrollTo({ top: b.offsetTop - 130, behavior: 'smooth' }); } }
  $('#casier').onclick = async () => {
    S.toc(); cas.secousse = 1; if (cas.coups >= 3) return; const n = cas.coups++;
    $('#c-aide').textContent = ['Encore', 'Encore une fois', 'Ça imprime...'][n]; await attend(260); S.papier(); indice(T.casier.indices[n]);
    if (n === 2) { memo.ecrit('casier', '1'); await attend(1500); finCasier(true); }
  };

  const af = $('#affiche'), ac = af.querySelector('canvas'); let ax = null;
  function toilesAppli(dt) {
    if (courant === 1 && cx) { cas.secousse = Math.max(0, cas.secousse - dt * 3); P.casier(cx, cc.width, cc.height, temps, cas); }
    if (courant === 2 && af.classList.contains('dos')) { if (!ax) { ac.width = Math.round(af.clientWidth / PX); ac.height = Math.round(af.clientHeight / PX); ax = ac.getContext('2d'); ax.imageSmoothingEnabled = false; } P.danse(ax, ac.width, ac.height, temps); }
  }
  let ouvreEnv = false;
  $('#env').onclick = async () => {
    if (ouvreEnv) return; ouvreEnv = true; S.cachet(); $('#env').classList.add('ouvre'); await attend(450); S.papier(); await attend(1250);
    $('#env-zone').classList.add('part'); await attend(480); $('#env-zone').hidden = true; $('#p2').scrollTop = 0; $('#lettre').classList.add('la', 'deplie'); S.papier(); await attend(500); S.papier(); await attend(600); S.papier(); S.bravo(); memo.ecrit('lettre', '1');
    await attend(1100); $('#lettre').classList.remove('deplie');
  };
  af.onclick = () => { S.papier(); af.classList.toggle('dos'); $('.aide-aff').textContent = af.classList.contains('dos') ? 'Notre version' : "Touche l'affiche"; };
  $('#oui').onclick = () => { $('#lettre').classList.add('oui'); memo.ecrit('oui', '1'); S.tampon(); setTimeout(() => S.bravo(), 180); confettis($('.pli-3')); };
  let nn = 0; $('#non').onclick = () => { S.clic(); nn = Math.min(nn + 1, T.invitation.reflechir.length - 1); $('#non').textContent = T.invitation.reflechir[nn]; };
  function confettis(el) {
    if (doux) return; for (let i = 0; i < 46; i++) { const d = document.createElement('i'); d.className = 'confetti'; d.style.cssText = `left:50%;top:60%;background:${['#ffcf6b', '#ff7a5c', '#5a3aa8', '#5fb3a6', '#ef5f95'][i % 5]}`; el.append(d); const a = Math.random() * 6.28, v = 70 + Math.random() * 190;
      d.animate([{ transform: 'none' }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v - 130}px) rotate(200deg)`, offset: 0.45, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * v * 1.2}px,${Math.sin(a) * v + 240}px) rotate(560deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 900, easing: 'cubic-bezier(.1,.8,.4,1)' }).onfinish = () => d.remove(); }
  }

  // ---------- Poésie manuscrite ----------
  let ecrit = false, mots = [], vite = false, session = 0;
  const poeme = $('#poeme'), plume = $('#plume'), p3 = $('#p3');
  function composer() {
    poeme.innerHTML = ''; mots = [];
    const ajoute = (l, cl) => { const p = document.createElement('p'); if (cl) p.className = cl; l.split(/(?<= )/).forEach((m) => { if (!m) return; const s = document.createElement('span'); s.textContent = m; p.append(s); mots.push({ s, fin: false }); }); if (mots.length) mots[mots.length - 1].fin = true; poeme.append(p); };
    fr(T.poesie).split('\n').forEach((l) => ajoute(l)); ajoute(T.signature, 'sig');
  }
  const montre = (s, p) => { const v = p >= 1 ? 'inset(-30% -20% -30% -20%)' : `inset(-30% ${(1 - p) * 100}% -30% -10%)`; s.style.clipPath = v; s.style.webkitClipPath = v; s.style.visibility = p > 0 ? 'visible' : 'hidden'; };
  // Ajuste la taille pour qu'un vers tienne sur une ligne ; s'il est vraiment trop long, il passe à la ligne.
  function ajuste() { const st = getComputedStyle(poeme), larg = poeme.clientWidth - 16, x = document.createElement('canvas').getContext('2d'); if (larg < 100) return; x.font = `500 100px ${st.fontFamily}`; const max = Math.max(...T.poesie.split('\n').map((l) => x.measureText(l).width)) / 100; poeme.style.fontSize = Math.max(20, Math.min(28, larg / max)) + 'px'; }
  const image = () => new Promise((r) => requestAnimationFrame(r));
  async function ecrire() {
    const moi = ++session; vite = false; appli.classList.remove('fini'); mots.forEach((m) => montre(m.s, 0)); p3.scrollTo({ top: 0 });
    try { await document.fonts.load('500 26px Caveat', 'é'); } catch (_) {}
    ajuste(); if (moi !== session) return;
    if (doux) { mots.forEach((m) => montre(m.s, 1)); return fini(); }
    plume.style.opacity = 1; const papier = $('#papier');
    for (const m of mots) {
      const r = m.s.getBoundingClientRect(), b = papier.getBoundingClientRect(), x0 = r.left - b.left, y0 = r.top - b.top, w = r.width; let d = 0, av = performance.now(), sf = 0;
      const bas = y0 + b.top + 150 - p3.getBoundingClientRect().bottom + 70; if (bas > 0) p3.scrollTo({ top: p3.scrollTop + bas + 60, behavior: 'smooth' });
      while (d < w) {
        await image(); if (moi !== session) return; const n = performance.now(), e = Math.min(50, n - av) / 1000; av = n;
        if (courant !== 3 || nom !== 'appli') { plume.style.opacity = 0; continue; } plume.style.opacity = 1;
        d += e * (vite ? 620 : 118); montre(m.s, d / w); if (n - sf > 95) { S.plume(); sf = n; }
        plume.style.transform = `translate(${x0 + Math.min(d, w) - 2}px,${y0 + 30 - 58 + Math.sin(d * 0.55) * 5}px) rotate(${Math.sin(d * 0.21) * 4}deg)`;
      }
      montre(m.s, 1); await attend(vite ? 0 : m.fin ? 330 : 28); if (moi !== session) return;
    }
    plume.style.opacity = 0; fini();
  }
  function fini() { appli.classList.add('fini'); }
  $('#papier').addEventListener('click', () => { vite = true; });
  $('#reecrire').onclick = () => { S.papier(); ecrire(); };

  // ---------- Lanterne ----------
  $('#b-lacher').onclick = async () => { const v = $('#v-txt'); v.blur(); $('.vole span').textContent = v.value.trim(); mesure(); scene = P.CIEL; P.CIEL.t0 = temps; P.CIEL.init(); nom = 'final'; stage.dataset.scene = 'final'; S.volume(0.5, 3); S.vent(); };
  $('#b-retour').onclick = () => { S.clic(); scene = null; nom = 'appli'; stage.dataset.scene = 'appli'; S.volume(0.32, 1); };

  // ---------- Son ----------
  let muet = false; const bs = $('#son'), majSon = () => { P.icone(bs.querySelector('canvas'), muet ? 'muet' : 'son', '#ffffff'); bs.setAttribute('aria-label', muet ? 'Remettre le son' : 'Couper le son'); };
  bs.onclick = () => { muet = !muet; S.debloquer(); S.muet(muet); majSon(); };

  // ---------- Démarrage ----------
  stage.addEventListener('scroll', () => { stage.scrollTop = 0; stage.scrollLeft = 0; });
  document.addEventListener('gesturestart', (e) => e.preventDefault()); document.addEventListener('contextmenu', (e) => { if (e.target.id !== 'v-txt') e.preventDefault(); });
  document.addEventListener('click', () => S.reveille());
  addEventListener('resize', () => { if (document.activeElement !== $('#v-txt')) mesure(); });
  (async () => {
    try { await Promise.race([Promise.all([document.fonts.load('8px "Press Start 2P"', 'A'), document.fonts.load('26px Caveat', 'A')]), attend(3500)]); } catch (_) {}
    mesure(); majSon(); if (memo.lit('vu')) $('#b-direct').hidden = false;
    const inst = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
    requestAnimationFrame(boucle); await vers(inst ? 'titre' : 'install', P.TITRE);
  })();
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
