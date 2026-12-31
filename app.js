// Enchaînement : INSTALL → TITRE → RUE (+ CHAT) → CHAMBRE → TÉLÉPHONE → APPLI (3 onglets) → POÈME → LANTERNE
(() => {
  // Tous les fichiers doivent venir de la même version. Sinon (vieille copie gardée par le téléphone), on les reprend et on recharge.
  const LOT = '20f35e98', lots = { ...window.LOTS, page: document.documentElement.dataset.lot, style: getComputedStyle(document.documentElement).getPropertyValue('--lot').replace(/["'\s]/g, '') };
  if (['contenu', 'son', 'pixels', 'page', 'style'].some((k) => lots[k] !== LOT)) {
    let n = 9; try { n = +(sessionStorage.getItem('lala3-essais') || 0); sessionStorage.setItem('lala3-essais', n + 1); } catch (_) {}
    if (n < 3) { const f = [location.pathname, ...['style.css', 'contenu.js', 'son.js', 'pixels.js', 'app.js'].flatMap((x) => [x, x + '?v=' + LOT])]; Promise.allSettled(f.map((u) => fetch(u, { cache: 'reload' }))).then(() => location.reload()); return; }
  } else { try { sessionStorage.removeItem('lala3-essais'); } catch (_) {} }
  const T = window.CONTENU, P = window.PIX, S = window.SON;
  const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
  const stage = $('#stage'), jeu = $('#jeu'), ctx = jeu.getContext('2d', { willReadFrequently: true });
  const attend = (ms) => new Promise((r) => setTimeout(r, ms));
  const doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const memo = { lit(k) { try { return localStorage.getItem('lala3-' + k); } catch (_) { return null; } }, ecrit(k, v) { try { localStorage.setItem('lala3-' + k, v); } catch (_) {} } };
  // Remise à zéro : une fois pour cette version, ou à la demande avec « ?zero » à la fin du lien.
  const raz = /[?&]zero\b/.test(location.search);
  if (raz || memo.lit('version') !== '7') { try { Object.keys(localStorage).filter((k) => k.startsWith('lala3-') && k !== 'lala3-cle').forEach((k) => localStorage.removeItem(k)); } catch (_) {} memo.ecrit('version', '7'); if (raz) history.replaceState(null, '', location.pathname + location.search.replace(/[?&]zero\b/, '').replace(/^&/, '?') + location.hash); }
  // Clé des musiques : dans le lien privé (#m=... ou ?m=...), puis gardée sur le téléphone.
  const cle = (/[?#&]m=([0-9a-f]{32})\b/.exec(location.search + location.hash) || [])[1]; if (cle) memo.ecrit('cle', cle); S.cle = cle || memo.lit('cle');
  addEventListener('hashchange', () => { if (/[#&]m=[0-9a-f]{32}\b/.test(location.hash)) location.reload(); }); // lien privé touché alors que la page est déjà ouverte
  let tour = 0; const jamais = new Promise(() => {}), tient = (ms) => { const t = tour; return attend(ms).then(() => t === tour ? undefined : jamais); };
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
    if (nom === 'rue') suitRue(); if (nom === 'appli') toilesAppli(dt); if (nom === 'ouvre' && ox) P.OUVRE.draw(ox, temps, dt);
    requestAnimationFrame(boucle);
  }
  const noir = $('#noir');
  async function vers(n, sc, fondu = true) {
    const t = tour; if (fondu) { noir.classList.remove('off'); await attend(460); if (t !== tour) return jamais; }
    if (sc) { scene = sc; sc.init(); } nom = n; stage.dataset.scene = n;
    if (fondu) { await attend(60); if (t !== tour) return jamais; noir.classList.add('off'); }
  }
  const joursAvant = ([a, m, j]) => { const [y, mo, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-').map(Number); return Math.round((Date.UTC(a, m - 1, j) - Date.UTC(y, mo - 1, d)) / 864e5); };

  // ---------- Titre ----------
  $('#b-start').onclick = async () => { S.debloquer(); S.clic(); S.jouer(0.5); debutRue(); await vers('rue', P.RUE); $('#indic').classList.add('vu'); };
  $('#b-direct').onclick = async () => { S.debloquer(); S.clic(); S.jouer(0.32); await vers('titre', null); entreAppli(); };
  $('#b-sans').onclick = () => { S.debloquer(); vers('titre', P.TITRE); };

  // ---------- Rue ----------
  const R = P.RUE; let doigt = false, relache = 0;
  const presse = (e) => { if (nom !== 'chat') doigt = true; if (nom !== 'rue') return; if (e.cancelable) e.preventDefault(); S.debloquer(); doigt = true; relache = performance.now() + 380; if (!R.bloque) $('#indic').classList.remove('vu'); };
  jeu.addEventListener('pointerdown', presse);
  // iPhone : un appui long juste après un appui bref est pris pour un geste système (loupe) et annulé. On bloque ce geste et on suit le doigt lui-même.
  let touche = false; jeu.addEventListener('touchstart', (e) => { touche = true; if (e.cancelable) e.preventDefault(); if (!doigt && nom !== 'chat') presse(e); }, { passive: false });
  for (const ev of ['touchend', 'touchcancel']) addEventListener(ev, (e) => { if (!e.touches.length) { touche = false; doigt = false; } });
  for (const ev of ['pointerup', 'blur']) addEventListener(ev, () => { doigt = false; });
  addEventListener('pointercancel', () => { if (!touche) doigt = false; });
  addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' && nom === 'rue') { doigt = true; $('#indic').classList.remove('vu'); } });
  addEventListener('keyup', (e) => { if (e.key === 'ArrowRight') doigt = false; });
  // Vraie température à Taïwan ; si elle est introuvable, on n'affiche rien plutôt qu'un chiffre inventé.
  let temp = null;
  fetch('https://api.open-meteo.com/v1/forecast?latitude=25.03&longitude=121.56&current=temperature_2m').then((r) => r.json()).then((j) => { if (Number.isFinite(j.current.temperature_2m)) temp = Math.round(j.current.temperature_2m); }).catch(() => {});
  const PENSEES = [[270, () => T.pensees.anniversaire]];
  let pens = -1, pensFin = 0, parle = false, vuChat = false, finRue = false, immobile = 0;
  function debutRue() { Object.assign(R, { x: 24, cam: 0, the: false, bloque: false, marche: false, auto: false, dist: 0 }); pens = -1; pensFin = 0; parle = vuChat = finRue = false; immobile = 0; doigt = touche; relache = 0; jeu.style.transition = ''; $('#notif').classList.remove('la', 'appel'); $('.tel-aide').classList.remove('vu'); $('#tel').classList.remove('vibre'); }
  function pense(m, ms) { const p = $('#pensee'); p.textContent = fr(m); p.classList.add('vu'); pensFin = performance.now() + ms; }
  function suitRue() {
    const now = performance.now(); R.marche = (doigt || now < relache || R.auto) && !R.bloque;
    if (R.marche) immobile = now; else if (!R.bloque && now - immobile > 2500 && immobile) { $('#indic').classList.add('vu'); }
    const p = $('#pensee'), i = PENSEES.findIndex(([x], k) => k > pens && R.x >= x && R.x < x + 40);
    if (i >= 0) { pens = i; pense(PENSEES[i][1](), 2500); }
    if (now > pensFin) p.classList.remove('vu');
    const sol = P.solRue(), l = p.offsetWidth / 2 + 12, x = (R.x + 8 - R.cam) * PX;
    p.style.left = Math.max(l, Math.min(stage.clientWidth - l, x)) + 'px'; p.style.top = (sol - 28) * PX + 'px';
    if (!parle && R.x >= R.STOP) { parle = true; R.bloque = true; p.classList.remove('vu'); vendeuse(); }
    if (!vuChat && R.x >= R.CHAT) { vuChat = true; R.bloque = true; $('#indic').classList.remove('vu'); rencontre(); }
    if (!finRue && R.x >= R.PORTE) { finRue = true; R.bloque = true; tient(700).then(chambre); }
  }
  const dia = $('#dialogue'), dt = dia.querySelector('.txt'), dc = dia.querySelector('.choix');
  let suite = null, frappe = 0;
  // Sur iPhone, un « click » bref se perd parfois hors d'un vrai bouton : on écoute le doigt qui se lève, le click ne sert que de secours.
  let leve = -1e4, choixDes = 0; const avance = (e) => { if (e.target.closest('.choix') || !suite) return; if (e.type === 'click' && performance.now() - leve < 600) return; leve = performance.now(); suite(); };
  dia.addEventListener('pointerup', avance); dia.addEventListener('click', avance);
  function dit(qui, txt) { const L = Array.from(fr(txt)); txt = L.join('');
    dia.querySelector('.qui').textContent = qui; dc.innerHTML = ''; dt.textContent = ''; dia.classList.remove('fini'); dia.classList.add('vu');
    return new Promise((ok) => {
      let i = 0; const h = frappe = setInterval(() => { dt.textContent = L.slice(0, ++i).join(''); if (i % 2 && /\S/.test(L[i - 1] || '')) S.bip(); if (i >= L.length) fini(); }, 34);
      const fini = () => { clearInterval(h); dt.textContent = txt; dia.classList.add('fini'); suite = () => { suite = null; ok(); }; };
      suite = fini;
    });
  }
  const choisit = (opts) => new Promise((ok) => { dt.textContent = ''; dia.classList.remove('fini'); suite = null; choixDes = performance.now() + 350; opts.forEach((o) => { const b = document.createElement('button'); b.textContent = fr(o.label); b.onclick = () => { if (performance.now() < choixDes) return; S.clic(); ok(o); }; dc.append(b); }); });
  async function vendeuse() {
    const v = T.vendeuse, q = 'Vendeuse'; await dit(q, v.accueil); const c = await choisit(v.choix); R.the = true; S.notif(); await dit(q, c.reponse); await dit(q, v.fin);
    dia.classList.remove('vu'); R.bloque = false; $('#indic').classList.add('vu'); immobile = 0;
  }

  // ---------- Le chat, en gros plan ----------
  const K = P.CHAT, chatDit = $('#chat-dit'); let envies = [], frotte = 0, joie = 0, dernierPt = null, sonR = 0, ditFin = 0;
  async function rencontre() {
    // Elle finit d'abord sa pensée, puis un petit silence, et seulement après elle voit le chat.
    await tient(Math.max(0, pensFin - performance.now()) + 1100); S.miaou(); await tient(500); pense(T.pensees.chat, 2400); await tient(2700);
    dia.querySelector('.qui').textContent = 'Le chat'; dia.classList.add('vu');
    const c = await choisit([{ label: T.chat.caresser, k: 1 }, { label: T.chat.continuer, k: 0 }]); dia.classList.remove('vu');
    if (!c.k) { R.bloque = false; immobile = 0; return; }
    envies = ['front', 'oreilleG', 'oreilleD', 'joueG', 'joueD', 'menton'].sort(() => Math.random() - 0.5).slice(0, 3); joie = frotte = 0; K.comble = false; K.main = null; K.coeurs = []; K.cible = envies[0]; $('#b-chat').textContent = T.chat.quitter; jauge(); envie();
    await vers('chat', K);
  }
  const jauge = () => { $('.ronron b').style.width = Math.round((joie + (K.comble ? 0 : frotte)) / 3 * 100) + '%'; };
  const envie = () => { chatDit.textContent = fr(K.comble ? T.chat.fin : T.chat.envies[K.cible]); };
  function proteste(m) { if (K.fache > 0) return; K.fache = 1.1; K.ronron = 0; S.feule(); chatDit.textContent = fr(m); ditFin = performance.now() + 1500; }
  function caresse(e, appui) {
    const b = jeu.getBoundingClientRect(), x = (e.clientX - b.left) / PX, y = (e.clientY - b.top) / PX, z = K.zone(x, y), d = dernierPt ? Math.hypot(x - dernierPt[0], y - dernierPt[1]) : 0; K.main = [x, y - 3]; dernierPt = [x, y];
    if (T.chat[z]) { if (appui || d > 1) proteste(T.chat[z]); return; } if (!z || K.fache > 0 || !(appui || d > 0.4)) return;
    const bon = K.comble || z === K.cible; K.ronron = bon ? 0.45 : 0.16; const n = performance.now(); if (n - sonR > 480) { S.ronron(); sonR = n; if (bon) K.coeur(); }
    if (!K.comble && bon) { frotte += appui ? 0.1 : Math.min(8, d) / 110; if (frotte >= 1) { frotte = 0; joie++; S.notif(); K.coeur(); K.coeur(); K.coeur(); if (joie >= 3) { K.comble = true; K.cible = null; S.miaou(); } else K.cible = envies[joie]; ditFin = 0; envie(); } jauge(); }
  }
  const surChat = () => nom === 'chat';
  jeu.addEventListener('pointerdown', (e) => { if (!surChat()) return; if (e.cancelable) e.preventDefault(); S.debloquer(); dernierPt = null; try { jeu.setPointerCapture(e.pointerId); } catch (_) {} caresse(e, true); });
  jeu.addEventListener('pointermove', (e) => { if (surChat() && K.main) caresse(e, false); });
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { K.main = null; dernierPt = null; });
  setInterval(() => { if (surChat() && ditFin && performance.now() > ditFin) { ditFin = 0; envie(); } }, 200);
  $('#b-chat').onclick = async () => { if (!surChat()) return; S.clic(); nom = ''; R.bloque = false; R.auto = true; await vers('rue', R); };

  // ---------- Chambre → téléphone ----------
  const heure = () => new Intl.DateTimeFormat('fr-FR', { timeZone: 'Asia/Taipei', hour: '2-digit', minute: '2-digit' }).format(new Date());
  async function chambre() {
    P.CH.etat = 'calme'; await vers('chambre', P.CH); const l = $('#lieu'); l.textContent = 'Taïwan, chez Lala'; l.classList.add('vu');
    await tient(2900); l.classList.remove('vu'); S.volume(0.16, 0.8);
    P.CH.etat = 'vibre'; S.vibre(); await tient(1000); S.vibre(); await tient(1100);
    P.CH.etat = 'lit'; S.clic(); await tient(1500);
    const [x, y] = P.CH.telPos(); jeu.style.transformOrigin = `${x * PX}px ${y * PX}px`; jeu.style.transform = 'scale(4.2)'; await tient(520); telephone();
  }
  function fondTel() { const c = $('#fond-tel'), w = 118, h = Math.round(118 * (c.clientHeight / c.clientWidth || 2)); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(P.bakeTitre(w, h).cv, 0, 0); }
  async function telephone() {
    $('.tel-heure').textContent = heure(); $('.tel-date').textContent = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Asia/Taipei', weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
    $('#meteo').textContent = fr(temp === null ? 'Taïwan : 100 % de chances de bubble tea.' : `Taïwan : ${temp} degrés, 100 % de chances de bubble tea.`);
    $('#notif b').textContent = T.expediteur; $('#notif .n-txt').textContent = fr(T.notification); P.avatar($('.avatar').getContext('2d')); fondTel();
    nom = 'tel'; stage.dataset.scene = 'tel'; $('#tel').setAttribute('aria-hidden', 'false'); await tient(1300);
    $('#notif').classList.add('la'); $('#tel').classList.add('vibre'); S.vibre(); S.notif(); await tient(1300); $('#notif').classList.add('appel'); $('.tel-aide').classList.add('vu');
  }
  $('#notif').onclick = () => { if (!$('#notif').classList.contains('la') || nom !== 'tel') return; S.debloquer(); S.clic(); const r = $('#notif').getBoundingClientRect(), t = tour; ouverture(r).catch(() => { if (t !== tour) return; fermeOuv(); if (!appli.classList.contains('ouverte')) entreAppli(r); }); }; // quoi qu'il arrive, la notification mène aux cadeaux

  // ---------- Ouverture du cadeau : une boîte, trois cartes mystère qui deviennent les trois onglets ----------
  const ouv = $('#ouv'), of = $('#ouv-fond'), boite = $('#ouv-boite'), cartes = $$('.carte'); let ox = null, ouvreBoite = null, ouvreAppli = null;
  const joue = (el, k, o) => { const a = el.animate(k, { fill: 'both', ...o, duration: doux ? 1 : o.duration, delay: doux ? 0 : o.delay || 0 }); return a.finished.catch(() => {}); };
  function fermeOuv() { ouv.className = ''; ouv.style.clipPath = ''; ouv.inert = true; ouv.setAttribute('aria-hidden', 'true'); for (const a of ouv.getAnimations({ subtree: true })) a.cancel(); ouvreBoite = ouvreAppli = null; }
  async function ouverture(r) {
    const o = T.ouverture, s = stage.getBoundingClientRect(), moi = tour; fermeOuv(); S.prepare('enveloppe', T.musiques.enveloppe); S.prepare('poeme', T.musiques.poeme);
    of.width = Math.ceil(s.width / PX); of.height = Math.ceil(s.height / PX); ox = of.getContext('2d'); P.OUVRE.init(of.width, of.height); P.boite(boite.querySelector('.couv'), true); P.boite(boite.querySelector('.corps'), false); cartes.forEach((c) => P.icone(c.firstChild, 0, '#2a1405'));
    ouv.querySelector('h2').textContent = fr(o.titre); ouv.querySelector('.ouv-l').innerHTML = ''; o.lignes.forEach((l) => { const p = document.createElement('p'); p.textContent = fr(l); ouv.querySelector('.ouv-l').append(p); }); $('#ouv-go').textContent = fr(o.bouton); $('.ouv-aide').textContent = fr(o.aide);
    ouv.inert = false; ouv.setAttribute('aria-hidden', 'false'); ouv.style.clipPath = `inset(${r.top - s.top}px ${s.right - r.right}px ${s.bottom - r.bottom}px ${r.left - s.left}px round 24px)`; ouv.classList.add('la'); ouv.getBoundingClientRect(); nom = 'ouvre'; ouv.classList.add('grand'); ouv.style.clipPath = '';
    S.volume(0.12, 0.8); joue(boite, [{ transform: 'translateY(-90vh)', easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'none', offset: 0.55, easing: 'ease-out' }, { transform: 'translateY(-34px) rotate(-3deg)', offset: 0.72, easing: 'ease-in' }, { transform: 'none', offset: 0.86, easing: 'ease-out' }, { transform: 'translateY(-7px)', offset: 0.93, easing: 'ease-in' }, { transform: 'none' }], { duration: 1150, delay: 350 });
    await tient(700); stage.dataset.scene = 'ouvre'; scene = null; await tient(doux ? 0 : 290); S.toc(); await tient(500);
    const tape = new Promise((ok) => { ouvreBoite = ok; }); ouv.classList.add('pret'); { const t = tour; await tape; if (t !== tour) return; } ouvreBoite = null; ouv.classList.remove('pret');
    // la boîte tremble, le couvercle saute, trois cartes en sortent
    S.vibre(); await joue(boite, [0, -5, 5, -7, 7, -4, 4, 0].map((x) => ({ transform: `translateX(${x}px) rotate(${x * 0.5}deg)` })), { duration: 620 }); if (moi !== tour) return;
    S.bravo(); P.OUVRE.eclate(); joue(boite.querySelector('.couv'), [{ transform: 'none', opacity: 1 }, { transform: 'translate(70px,-240px) rotate(150deg)', opacity: 1, offset: 0.6 }, { transform: 'translate(120px,-120px) rotate(260deg)', opacity: 0 }], { duration: 900, easing: 'ease-out' });
    ouv.classList.add('ouverte'); const b = boite.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height * 0.45;
    cartes.forEach((c, i) => { const q = c.getBoundingClientRect(), dx = bx - q.left - q.width / 2, dy = by - q.top - q.height / 2; joue(c, [{ transform: `translate(${dx}px,${dy}px) scale(.1) rotate(${(i - 1) * -200}deg)`, opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: `translate(${dx * 0.3}px,-46px) scale(1.12) rotate(${(i - 1) * 14}deg)`, offset: 0.65, easing: 'ease-in-out' }, { transform: 'none', opacity: 1 }], { duration: 1000, delay: 120 + i * 230, easing: 'cubic-bezier(.2,.7,.4,1)' }); });
    joue(boite, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(60px) scale(.7)', opacity: 0 }], { duration: 600, delay: 700, easing: 'ease-in' });
    for (let i = 0; i < 3; i++) { await tient(i ? 230 : 300); S.papier(); } await tient(650);
    ouv.classList.add('texte'); S.clic(); await tient(900); const go = new Promise((ok) => { ouvreAppli = ok; }); ouv.classList.add('go'); { const t = tour; await go; if (t !== tour) return; } ouvreAppli = null;
    // les cartes rejoignent la barre d'onglets, l'appli apparaît dessous
    entreAppli(s); ouv.classList.add('part'); S.papier();
    await Promise.all(cartes.map((c, i) => { const q = c.getBoundingClientRect(), z = bouton(i + 1).querySelector('canvas').getBoundingClientRect(); return joue(c, [{ transform: 'none', opacity: 1 }, { transform: `translate(${z.left + z.width / 2 - q.left - q.width / 2}px,${z.top + z.height / 2 - q.top - q.height / 2}px) scale(.42)`, opacity: 1, offset: 0.85 }, { transform: `translate(${z.left + z.width / 2 - q.left - q.width / 2}px,${z.top + z.height / 2 - q.top - q.height / 2}px) scale(.42)`, opacity: 0 }], { duration: 760, delay: i * 90, easing: 'cubic-bezier(.5,0,.2,1)' }); }));
    if (moi !== tour) return; S.notif(); bouton(1).classList.add('devoile'); fermeOuv();
  }
  boite.onclick = () => { if (ouvreBoite) ouvreBoite(); }; $('#ouv-go').onclick = () => { if (ouvreAppli) { S.clic(); ouvreAppli(); } };

  // ---------- Appli ----------
  const appli = $('#appli');
  async function entreAppli(r) {
    S.debloquer(); S.prepare('enveloppe', T.musiques.enveloppe); S.prepare('poeme', T.musiques.poeme);
    const s = stage.getBoundingClientRect(); prepareAppli();
    appli.style.clipPath = r ? `inset(${r.top - s.top}px ${s.right - r.right}px ${s.bottom - r.bottom}px ${r.left - s.left}px round 24px)` : 'inset(50% 45% 50% 45% round 24px)';
    appli.style.visibility = 'visible'; appli.getBoundingClientRect(); nom = 'appli'; scene = null; appli.classList.add('ouverte'); appli.style.clipPath = ''; appli.inert = false;
    S.volume(0.32, 1.5); memo.ecrit('vu', '1'); onglet(1); noir.classList.add('off'); await tient(700);
    stage.dataset.scene = 'appli'; appli.style.visibility = ''; jeu.style.transition = 'none'; jeu.style.transform = '';
  }
  let courant = 1, visite = 0;
  const NOMS = { 1: '9 janvier', 2: 'Enveloppe', 3: 'Page blanche' }, connu = (n) => n === 1 || !!memo.lit('rev' + n), bouton = (n) => $(`#onglets [data-o="${n}"]`);
  function barre() {
    $$('#onglets button').forEach((b) => { const n = +b.dataset.o, ici = n === courant, k = connu(n); if (ici) { b.setAttribute('aria-current', 'page'); memo.ecrit('o' + n, '1'); } else b.removeAttribute('aria-current');
      b.classList.toggle('mystere', !k); b.classList.toggle('brille', k && !ici && !memo.lit('o' + n)); b.querySelector('span').textContent = k ? NOMS[n] : '???'; b.setAttribute('aria-label', k ? NOMS[n] : 'Cadeau mystère');
      P.icone(b.querySelector('canvas'), k ? n : 0, ici ? '#2a1405' : b.classList.contains('brille') ? '#ffe9b0' : '#a79fce'); });
  }
  // L'onglet suivant se dévoile quand elle arrive en bas de la page (casier frappé, lettre ouverte).
  const enBas = (p) => p.scrollHeight - p.scrollTop - p.clientHeight < 30;
  function verifieBas() {
    if (nom !== 'appli' || stage.dataset.scene !== 'appli' || courant > 2) return; const n = courant + 1; if (connu(n)) return;
    if (courant === 1 ? !$('#bon').classList.contains('la') || impression : !$('#lettre').classList.contains('la') || $('#lettre').classList.contains('deplie')) return;
    if (!enBas($('#p' + courant))) return; memo.ecrit('rev' + n, '1'); S.bravo(); barre(); bouton(n).classList.add('devoile');
  }
  $('#p1').addEventListener('scroll', verifieBas, { passive: true }); $('#p2').addEventListener('scroll', verifieBas, { passive: true }); setInterval(verifieBas, 500);
  let patience = 0;
  function onglet(n) {
    const avant = courant, moi = ++visite; courant = n; appli.dataset.onglet = n; rentre(); barre(); majDates();
    if (n === 1) { S.stopPiste('enveloppe', 1.2); S.stopPiste('poeme', 1.2); S.volume(0.32, 1.8); }
    if (n === 2) {
      const z = $('#env-zone'); S.stopPiste('poeme', 1);
      if (memo.lit('lettre')) { S.coupe(1); S.piste('enveloppe'); }
      else { z.classList.remove('prete', 'vient'); z.getBoundingClientRect(); z.classList.add('vient'); $('#env').disabled = true; S.coupe(3).then(() => { if (moi === visite && courant === 2) { z.classList.add('prete'); $('#env').disabled = false; } }); }
    }
    if (n === 3) { appli.classList.remove('fini', 'seuil-la'); session++; $('#p3').scrollTop = 0; S.silence(avant === 3 ? 0.3 : 2.4).then(() => { if (moi === visite && courant === 3) appli.classList.add('seuil-la'); }); }
  }
  $$('#onglets button').forEach((b) => { b.onclick = () => { const n = +b.dataset.o; if (!connu(n)) { S.toc(); b.classList.remove('non'); b.getBoundingClientRect(); b.classList.add('non'); const p = $('#patience'); p.textContent = n === 3 && !connu(2) ? 'Chaque chose en son temps.' : 'Va d\'abord au bout de cette page.'; p.classList.add('vu'); clearTimeout(patience); patience = setTimeout(() => p.classList.remove('vu'), 2200); return; } if (n === courant) return; S.clic(); onglet(n); }; });

  const cas = { secousse: 0, coups: 0, ouvert: false }, cc = $('#casier canvas'); let cx = null;
  let pret = false, impression = false;
  // Toutes les phrases liées aux dates, recalculées à chaque ouverture, à chaque retour dans l'app et chaque minute (heure de Paris).
  function majDates() {
    const j = joursAvant(T.casier.date), c = T.casier; cas.ouvert = j <= 0;
    $('#c-sous').textContent = cas.ouvert ? "C'est ouvert. Il ne manque plus que toi." : "Quelque chose t'attend là-dedans. Impossible de l'envoyer par téléphone, il faudra venir.";
    $('#bon-date').textContent = c.dateTexte; $('#bon-j').textContent = j > 1 ? `Dans ${j} jours` : j === 1 ? "C'est demain" : j === 0 ? "C'est aujourd'hui" : 'Le casier est ouvert';
    $('#bon-ou').textContent = cas.ouvert ? 'Tout est en haut de cette page' : 'Ajouté ici le 9 janvier'; if (cas.coups >= 3) $('#c-aide').textContent = cas.ouvert ? 'Le casier est ouvert' : "Fermé jusqu'au 9 janvier";
    $('#important').hidden = cas.ouvert || impression || !$('#bon').classList.contains('la'); $('#important p').textContent = fr(c.important); $('#infos').hidden = !cas.ouvert;
    $('#inf-lieu').textContent = fr(c.lieu || "Ex t'envoie le lieu par message."); $('#inf-heure').textContent = fr(c.heure || ''); $('#inf-prec').textContent = fr(c.precision || '');
    const k = joursAvant(T.invitation.date); $('#i-jours').textContent = k > 0 ? k : ''; $('#i-jtxt').textContent = k > 1 ? 'jours à attendre' : k === 1 ? "jour, c'est demain" : k === 0 ? "C'est ce soir" : "C'était bien, non ?";
    $('.i-blague').textContent = fr(k > 30 ? T.invitation.blague : 'Tu vois, on a fini par y arriver.');
  }
  setInterval(() => { if (pret) majDates(); }, 60000);
  // Au retour dans l'app : si les textes ont changé en ligne (le lieu ajouté le jour J), on recharge.
  let textes = null; const litTextes = () => fetch('contenu.js', { cache: 'no-store' }).then((r) => r.ok ? r.text() : null).catch(() => null);
  litTextes().then((t) => { textes = t; });
  document.addEventListener('visibilitychange', async () => { if (document.hidden) return; if (pret) majDates(); const t = await litTextes(); if (t && textes && t !== textes && (nom === 'titre' || nom === 'install' || (nom === 'appli' && courant === 1))) location.reload(); });
  function prepareAppli() {
    if (pret) return; pret = true; $('.dos-aff b').innerHTML = ''; T.invitation.sousTitre.forEach((l) => { const s = document.createElement('span'); s.textContent = fr(l); $('.dos-aff b').append(s); }); P.icone($('#seuil canvas'), 3, '#ffcf6b'); $('.pl-gros b').textContent = T.invitation.places[0]; $('.pl-gros span').textContent = T.invitation.places[1]; $('.pl-ok').textContent = fr(T.invitation.placesOk);
    const w = Math.ceil(stage.clientWidth / PX); cc.width = w; cc.height = 118; cx = cc.getContext('2d'); cx.imageSmoothingEnabled = false;
    majDates(); $('#non').textContent = T.invitation.reflechir[0];
    if (memo.lit('casier')) { T.casier.indices.forEach(indice); cas.coups = 3; finCasier(false); }
    if (memo.lit('lettre')) { $('#env-zone').hidden = true; $('#lettre').classList.add('la'); }
    if (memo.lit('oui')) $('#lettre').classList.add('oui');
    composer();
  }
  // Rappel : Google Agenda sur Android, fichier de calendrier sur iPhone et ordinateur.
  const rappel = $('#b-rappel');
  if (/Android/i.test(navigator.userAgent)) { rappel.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&dates=20270109T090000Z/20270109T093000Z&text=' + encodeURIComponent('Casier 09 : le lieu est dévoilé') + '&details=' + encodeURIComponent("Ouvre Lala's bday, onglet 9 janvier.\n" + location.href.split(/[?#]/)[0]); rappel.target = '_blank'; rappel.rel = 'noopener'; }
  function indice(txt) { const p = document.createElement('p'); p.className = 'indice'; p.textContent = fr(txt); $('#indices').append(p); }
  function finCasier(anime) { $('#c-aide').textContent = cas.ouvert ? 'Le casier est ouvert' : 'Fermé jusqu\'au 9 janvier'; const b = $('#bon'); b.classList.add('la'); if (!anime) majDates(); else { impression = true; attend(1500).then(() => { impression = false; majDates(); }); b.classList.add('imprime'); S.imprime(); $('#p1').scrollTo({ top: b.offsetTop - 130, behavior: 'smooth' }); } }
  $('#casier').onclick = async () => {
    S.toc(); cas.secousse = 1; if (cas.coups >= 3) return; const n = cas.coups++;
    $('#c-aide').textContent = ['Encore', 'Encore une fois', 'Ça imprime...'][n]; await attend(260); S.papier(); indice(T.casier.indices[n]);
    if (n === 2) { memo.ecrit('casier', '1'); await attend(1500); finCasier(true); }
  };

  const af = $('#affiche'), ac = af.querySelector('canvas'); let ax = null;
  const sa = $('.places canvas'), sax = sa.getContext('2d');
  function toilesAppli(dt) {
    if (courant === 2) P.salle(sax, temps);
    if (courant === 1 && cx) { cas.secousse = Math.max(0, cas.secousse - dt * 3); P.casier(cx, cc.width, cc.height, temps, cas); }
    if (courant === 2 && af.classList.contains('dos')) { if (!ax) { ac.width = Math.round(af.clientWidth / PX); ac.height = Math.round(af.clientHeight / PX); ax = ac.getContext('2d'); ax.imageSmoothingEnabled = false; } P.danse(ax, ac.width, ac.height, temps); }
  }
  let ouvreEnv = false;
  $('#env').onclick = async () => {
    if (ouvreEnv || !$('#env-zone').classList.contains('prete')) return; ouvreEnv = true; S.piste('enveloppe'); S.cachet(); $('#env').classList.add('ouvre'); await attend(450); S.papier(); await attend(1250);
    $('#env-zone').classList.add('part'); await attend(480); $('#env-zone').hidden = true; $('#p2').scrollTop = 0; $('#lettre').classList.add('la', 'deplie'); S.papier(); await attend(500); S.papier(); await attend(600); S.papier(); S.bravo(); memo.ecrit('lettre', '1');
    await attend(1100); $('#lettre').classList.remove('deplie');
  };
  af.onclick = $('.aide-aff').onclick = () => { S.papier(); af.classList.toggle('dos'); const d = af.classList.contains('dos'); $('.aide-aff').textContent = d ? "Retourner l'affiche" : "Touche l'affiche"; $('.aide-aff').classList.add('vue'); };
  $('#oui').onclick = () => { if (performance.now() - fuite < 350) return; rentre(); $('#lettre').classList.add('oui'); memo.ecrit('oui', '1'); S.tampon(); setTimeout(() => S.bravo(), 180); confettis($('.pli-3')); };
  // « Je réfléchis » : le bouton file ailleurs sur l'écran dès qu'on le touche, on ne l'attrape jamais.
  const non = $('#non'), rsvp = $('.rsvp'), trou = document.createElement('span'); trou.className = 'trou'; let nn = 0, fuite = -1e4;
  function fuit(px, py) {
    fuite = performance.now(); S.clic(); const s = appli.getBoundingClientRect(), r0 = non.getBoundingClientRect();
    if (!non.classList.contains('fuit')) { rsvp.append(trou); appli.append(non); non.classList.add('fuit'); non.style.transition = 'none'; non.style.left = r0.left - s.left + 'px'; non.style.top = r0.top - s.top + 'px'; }
    nn = Math.min(nn + 1, T.invitation.reflechir.length - 1); non.textContent = fr(T.invitation.reflechir[nn]); non.getBoundingClientRect(); non.style.transition = '';
    const w = non.offsetWidth, h = non.offsetHeight, haut = $('#son').getBoundingClientRect().bottom - s.top + 10, bas = $('#onglets').getBoundingClientRect().top - s.top - h - 14, o = $('#oui').getBoundingClientRect(), cx0 = r0.left - s.left + r0.width / 2, cy0 = r0.top - s.top + r0.height / 2;
    let mieux = null, note = -1e9;
    for (let i = 0; i < 40; i++) { // loin du doigt et de sa place d'avant, jamais sur « Je viens »
      const x = 12 + Math.random() * (s.width - w - 24), y = haut + Math.random() * Math.max(0, bas - haut), cx = x + w / 2, cy = y + h / 2;
      const gene = x < o.right - s.left + 10 && x + w > o.left - s.left - 10 && y < o.bottom - s.top + 10 && y + h > o.top - s.top - 10, d = Math.min(Math.hypot(cx - px + s.left, cy - py + s.top), Math.hypot(cx - cx0, cy - cy0));
      const v = Math.min(d, 230) + Math.random() * 60 - (gene ? 1e4 : 0); if (v > note) { note = v; mieux = [x, y]; }
    }
    non.style.left = mieux[0] + 'px'; non.style.top = mieux[1] + 'px';
  }
  function rentre() { if (!non.classList.contains('fuit')) return; trou.remove(); non.classList.remove('fuit'); non.removeAttribute('style'); rsvp.append(non); nn = 0; non.textContent = T.invitation.reflechir[0]; }
  non.addEventListener('touchstart', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false }); // pas de clic fantôme sur ce qu'il y a dessous
  non.addEventListener('pointerdown', (e) => fuit(e.clientX, e.clientY));
  non.onclick = (e) => { if (performance.now() - fuite > 500) fuit(e.clientX, e.clientY); };
  new IntersectionObserver(([e]) => { if (!e.isIntersecting) rentre(); }).observe(rsvp); // elle remonte la lettre : il reprend sa place
  function confettis(el) {
    if (doux) return; for (let i = 0; i < 46; i++) { const d = document.createElement('i'); d.className = 'confetti'; d.style.cssText = `left:50%;top:60%;background:${['#ffcf6b', '#ff7a5c', '#5a3aa8', '#5fb3a6', '#ef5f95'][i % 5]}`; el.append(d); const a = Math.random() * 6.28, v = 70 + Math.random() * 190;
      d.animate([{ transform: 'none' }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v - 130}px) rotate(200deg)`, offset: 0.45, easing: 'ease-in' }, { transform: `translate(${Math.cos(a) * v * 1.2}px,${Math.sin(a) * v + 240}px) rotate(560deg)`, opacity: 0 }], { duration: 1500 + Math.random() * 900, easing: 'cubic-bezier(.1,.8,.4,1)' }).onfinish = () => d.remove(); }
  }

  // ---------- Poésie manuscrite ----------
  let mots = [], vite = false, session = 0;
  const poeme = $('#poeme'), plume = $('#plume'), p3 = $('#p3');
  function composer() {
    poeme.innerHTML = ''; mots = [];
    const ajoute = (l, cl) => { const p = document.createElement('p'); if (cl) p.className = cl; l.split(/(?<= )/).forEach((m) => { if (!m) return; const s = document.createElement('span'); s.textContent = m; p.append(s); if (!mots.length && /\p{L}/u.test(m[0])) { s.textContent = m.slice(1); const g = document.createElement('i'); g.className = 'lettrine'; g.textContent = m[0]; s.prepend(g); } mots.push({ s, fin: false }); }); if (mots.length) { if (l) mots[mots.length - 1].fin = true; else mots[mots.length - 1].strophe = true; } poeme.append(p); };
    fr(T.poesie).split('\n').forEach((l) => ajoute(l)); ajoute(T.signature, 'sig');
  }
  const montre = (s, p) => { const v = p >= 1 ? 'inset(-30% -20% -30% -20%)' : `inset(-30% ${(1 - p) * 100}% -30% -10%)`; s.style.clipPath = v; s.style.webkitClipPath = v; s.style.visibility = p > 0 ? 'visible' : 'hidden'; };
  // Ajuste la taille pour qu'un vers tienne sur une ligne ; s'il est vraiment trop long, il passe à la ligne.
  function ajuste() { const st = getComputedStyle(poeme), larg = poeme.clientWidth - 16, x = document.createElement('canvas').getContext('2d'); if (larg < 100) return; x.font = `700 100px ${st.fontFamily}`; const max = Math.max(...T.poesie.split('\n').map((l) => x.measureText(l).width)) / 100; poeme.style.fontSize = Math.max(25, Math.min(40, larg / (max + 0.75))) + 'px'; }
  const image = () => new Promise((r) => requestAnimationFrame(r));
  async function ecrire() {
    const moi = ++session; vite = false; appli.classList.remove('fini'); mots.forEach((m) => montre(m.s, 0)); p3.scrollTo({ top: 0 });
    // Jamais d'attente sans limite : sur iPhone, ouvrir le rappel calendrier bloque les chargements de police suivants.
    try { await Promise.race([Promise.all([document.fonts.load('700 30px Tangerine', 'é'), document.fonts.load('700 60px UnifrakturCook', 'T')]), attend(1200)]); } catch (_) {}
    ajuste(); if (moi !== session) return;
    if (doux) { mots.forEach((m) => montre(m.s, 1)); return fini(); }
    plume.style.opacity = 1; const papier = $('#papier');
    for (const m of mots) {
      const r = m.s.getBoundingClientRect(), b = papier.getBoundingClientRect(), x0 = r.left - b.left, y0 = r.top - b.top + r.height * 0.66, w = r.width; let d = 0, av = performance.now(), sf = 0;
      const bas = y0 + b.top + 20 - p3.getBoundingClientRect().bottom + 70; if (bas > 0) p3.scrollTo({ top: p3.scrollTop + bas + 60, behavior: 'smooth' });
      while (d < w) {
        await image(); if (moi !== session) return; const n = performance.now(), e = Math.min(50, n - av) / 1000; av = n;
        if (nom !== 'appli') { plume.style.opacity = 0; continue; } plume.style.opacity = 1;
        d += e * (vite ? 620 : 92); montre(m.s, d / w); if (n - sf > 95) { S.plume(); sf = n; }
        plume.style.transform = `translate(${x0 + Math.min(d, w) - 4}px,${y0 - 128 + Math.sin(d * 0.6) * 5}px) rotate(${Math.sin(d * 0.21) * 5}deg)`;
      }
      montre(m.s, 1); if (m.strophe && !vite) { plume.classList.add('encre'); plume.style.transform = `translate(${papier.clientWidth - 60}px,${y0 - 40}px) rotate(14deg)`; await attend(1000); plume.classList.remove('encre'); } // elle reprend de l'encre
      await attend(vite ? 0 : m.fin ? 330 : 28); if (moi !== session) return;
    }
    plume.style.opacity = 0; await attend(500); if (moi !== session) return; S.tampon(); fini();
  }
  function fini() { appli.classList.add('fini'); $('#b-direct').hidden = false; }
  // Plein écran : on filme Ex de dos à son bureau, la caméra s'approche de la feuille, puis la plume écrit.
  const plein = () => { const d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen; if (f && !matchMedia('(display-mode: standalone)').matches && navigator.standalone !== true) try { const p = f.call(d); if (p && p.catch) p.catch(() => {}); } catch (_) {} };
  let film = null, quitte = false;
  $('#b-plein').onclick = async () => {
    if (nom !== 'appli' || quitte) return; plein(); S.clic(); S.coupe(0.3); S.piste('poeme'); const moi = ++session; mots.forEach((m) => montre(m.s, 0)); appli.classList.remove('fini', 'arrive');
    const encore = async (ms) => { await attend(ms); if (moi !== session) return jamais; };
    noir.classList.remove('off'); await encore(480); nom = 'cine'; stage.dataset.scene = 'cine'; appli.classList.add('plein'); mesure(); jeu.style.transition = 'none'; jeu.style.transform = ''; scene = P.ECRIT; P.ECRIT.init(); await encore(80); noir.classList.add('off');
    const [x, y] = P.ECRIT.feuille(), dur = doux ? 1500 : 6400; jeu.style.transformOrigin = `${x * PX}px ${y * PX}px`; const tx = stage.clientWidth / 2 - x * PX, ty = stage.clientHeight * 0.42 - y * PX, vue = (k, z) => `translate(${tx * k}px,${ty * k}px) scale(${z})`;
    const an = film = doux ? null : jeu.animate([{ transform: vue(0, 1), easing: 'ease-in-out' }, { transform: vue(0.18, 1.14), offset: 0.5, easing: 'cubic-bezier(.6,0,.75,.4)' }, { transform: vue(0.75, 1.9), offset: 0.78, easing: 'cubic-bezier(.4,0,.9,.5)' }, { transform: vue(1, 8) }], { duration: dur, fill: 'forwards' });
    await encore(dur - 520); p3.scrollTop = 0; appli.classList.add('arrive'); await encore(900); if (an) an.cancel(); scene = null; nom = 'appli'; stage.dataset.scene = 'appli'; await encore(300); ecrire();
  };
  const finPlein = () => { if (film) { film.cancel(); film = null; } appli.classList.remove('plein', 'fini', 'arrive'); if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); jeu.style.transition = 'none'; jeu.style.transform = ''; };
  // Bouton maison, partout en haut à gauche : retour à l'écran d'accueil, quelle que soit la scène.
  P.icone($('#maison canvas'), 'maison', '#ffe9b0'); P.icone($('#retour canvas'), 'retour', '#ffe9b0');
  $('#maison').onclick = async () => {
    if (quitte) return; quitte = true; S.debloquer(); S.clic(); const tel = nom === 'tel'; tour++; session++; visite++; nom = ''; clearInterval(frappe); suite = null; doigt = false; relache = 0; S.stopPiste('poeme', 1.2); S.stopPiste('enveloppe', 1.2);
    noir.classList.remove('off'); await attend(480); fermeOuv(); finPlein(); rentre(); dia.classList.remove('vu'); $('#lieu').classList.remove('vu'); $('#tel').setAttribute('aria-hidden', 'true'); appli.classList.remove('ouverte', 'seuil-la'); appli.style.visibility = ''; appli.inert = true; courant = 1; mesure();
    $('#b-direct').hidden = !memo.lit('vu'); await vers('titre', P.TITRE, false); await attend(tel ? 720 : 60); noir.classList.add('off'); S.volume(0.5, 2.5); quitte = false;
  };
  // Bouton retour, pendant le film et le poème : retour à la page aux trois onglets.
  $('#retour').onclick = async () => {
    if (quitte) return; quitte = true; S.clic(); session++; S.stopPiste('poeme', 1); plume.style.opacity = 0; noir.classList.remove('off'); await attend(480);
    finPlein(); scene = null; nom = 'appli'; stage.dataset.scene = 'appli'; onglet(3); await attend(60); noir.classList.add('off'); quitte = false;
  };
  for (const ev of ['pointerup', 'click']) $('#papier').addEventListener(ev, () => { vite = true; });
  $('#reecrire').onclick = (e) => { e.stopPropagation(); S.papier(); ecrire(); };

  // ---------- Lanterne ----------
  const LAN = T.lanterne, vt = $('#v-txt'), bl = $('#b-lacher'), bv = $('#b-voeu'); $('#voeu h3').textContent = fr(LAN.titre); $('#voeu p').textContent = fr(LAN.texte); vt.placeholder = LAN.champ; bl.textContent = fr(LAN.bouton); bv.textContent = fr(LAN.invite); LAN.fin.forEach((l, i) => { if (i) $('.final-txt').append(document.createElement('br')); $('.final-txt').append(fr(l)); });
  bv.onclick = () => { S.clic(); $('#voeu').scrollIntoView({ block: 'center', behavior: doux ? 'auto' : 'smooth' }); };
  new IntersectionObserver((e) => bv.classList.toggle('la', !e[e.length - 1].isIntersecting), { root: p3, threshold: 0.35 }).observe($('#voeu'));
  let rappelV = 0; vt.oninput = () => { clearTimeout(rappelV); bl.textContent = fr(LAN.bouton); };
  bl.onclick = async () => { const v = vt; if (!v.value.trim()) { S.clic(); bl.textContent = fr(LAN.vide); clearTimeout(rappelV); rappelV = setTimeout(() => { bl.textContent = fr(LAN.bouton); }, 2600); v.focus(); return; } v.blur(); $('.vole span').textContent = v.value.trim(); mesure(); scene = P.CIEL; P.CIEL.t0 = temps; P.CIEL.init(); nom = 'final'; stage.dataset.scene = 'final'; S.piste('poeme'); S.vent(); };
  $('#b-retour').onclick = () => { S.clic(); scene = null; nom = 'appli'; stage.dataset.scene = 'appli'; S.piste('poeme'); };

  // ---------- Son ----------
  let muet = false; const bs = $('#son'), majSon = () => { P.icone(bs.querySelector('canvas'), muet ? 'muet' : 'son', '#ffffff'); bs.setAttribute('aria-label', muet ? 'Remettre le son' : 'Couper le son'); };
  bs.onclick = () => { muet = !muet; S.debloquer(); S.muet(muet); majSon(); };

  // ---------- Démarrage ----------
  stage.addEventListener('scroll', () => { stage.scrollTop = 0; stage.scrollLeft = 0; });
  document.addEventListener('gesturestart', (e) => e.preventDefault()); document.addEventListener('contextmenu', (e) => { if (e.target.id !== 'v-txt') e.preventDefault(); });
  document.addEventListener('click', () => S.reveille());
  addEventListener('resize', () => { if (document.activeElement !== $('#v-txt')) mesure(); });
  (async () => {
    try { await Promise.race([Promise.all([document.fonts.load('8px "Press Start 2P"', 'A'), document.fonts.load('26px Caveat', 'A'), document.fonts.load('700 30px Tangerine', 'A'), document.fonts.load('700 60px UnifrakturCook', 'T'), document.fonts.load('26px "Josefin Sans"', 'A'), document.fonts.load('26px "Poiret One"', 'A')]), attend(3500)]); } catch (_) {}
    mesure(); majSon(); if (memo.lit('vu')) $('#b-direct').hidden = false;
    const inst = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
    requestAnimationFrame(boucle); await vers(inst ? 'titre' : 'install', P.TITRE);
  })();
  if ('serviceWorker' in navigator && location.protocol === 'https:') addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
})();
