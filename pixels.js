// Tout le pixel art : décors, sprites, scènes. Aucune image externe.
(() => {
  const PF = '"Press Start 2P"', CJK = '"PingFang TC","Hiragino Sans","Noto Sans TC","Microsoft JhengHei",sans-serif';
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; return [c, x]; };
  const alea = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

  // ---------- Texte net en pixels ----------
  let cache = {};
  function mot(str, col, taille = 8, police = PF, gras = '') {
    const k = str + col + taille + police + gras;
    if (cache[k]) return cache[k];
    let [, m] = toile(1, 1); const f = `${gras} ${taille}px ${police}`; m.font = f;
    const w = Math.ceil(m.measureText(str).width) + 2, h = Math.ceil(taille * 1.35) + 1;
    const [c, x] = toile(w, h); x.font = f; x.textBaseline = 'top'; x.fillStyle = '#fff'; x.fillText(str, 1, 1);
    const d = x.getImageData(0, 0, w, h), a = d.data, n = parseInt(col.slice(1), 16);
    for (let i = 0; i < a.length; i += 4) { const on = a[i + 3] > 105; a[i] = n >> 16; a[i + 1] = (n >> 8) & 255; a[i + 2] = n & 255; a[i + 3] = on ? 255 : 0; }
    x.putImageData(d, 0, 0);
    return (cache[k] = c);
  }
  const han = (c, str, x, y, col, t = 14) => c.drawImage(mot(str, col, t, CJK, '400'), Math.round(x), Math.round(y));
  const hanV = (c, str, x, y, col, t = 14) => [...str].forEach((g, i) => han(c, g, x, y + i * (t + 2), col, t));

  function sprite(c, rows, pal, x, y, miroir) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < rows.length; j++) { const r = rows[j]; for (let i = 0; i < r.length; i++) { const col = pal[r[i]]; if (col) { c.fillStyle = col; c.fillRect(miroir ? x + r.length - 1 - i : x + i, y + j, 1, 1); } } }
  }

  // Dégradé tramé façon GBA
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function degrade(c, w, h, stops) {
    const im = c.createImageData(w, h), a = im.data, rgb = stops.map((s) => { const n = parseInt(s.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; });
    for (let y = 0; y < h; y++) { const t = (y / h) * (stops.length - 1), i = t | 0, f = t - i; for (let x = 0; x < w; x++) { const p = f > (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? rgb[Math.min(i + 1, rgb.length - 1)] : rgb[i], k = (y * w + x) * 4; a[k] = p[0]; a[k + 1] = p[1]; a[k + 2] = p[2]; a[k + 3] = 255; } }
    c.putImageData(im, 0, 0);
  }
  const lueur = (c, x, y, r, col, al) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = al; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); };

  // ---------- Taipei 101 ----------
  function tour(c, cx, by, seg = 8) {
    const P = (w, y, h, col) => R(c, cx - (w - 1) / 2, by - y - h, w, h, col);
    const n = '#1d4750', m = '#2f6f74', l = '#5fb3a6', or = '#ffcf6b';
    P(29, 0, 7, '#16333f'); for (let x = -12; x <= 12; x += 3) R(c, cx + x, by - 4, 1, 1, or);
    for (let i = 0; i < 20; i++) { const w = 19 - ((i / 20) * 3 | 0) * 2; P(w, 7 + i, 1, i % 3 === 1 ? m : n); R(c, cx - (w - 1) / 2, by - 8 - i, 1, 1, l); if (i % 3 === 1) R(c, cx - 3 + (i % 4), by - 8 - i, 3, 1, or); }
    let y = 27;
    for (let s = 0; s < seg; s++) {
      for (let r = 0; r < 8; r++) { const w = 13 + (r >> 1) * 2, g = cx - (w - 1) / 2, yy = by - y - r - 1; R(c, g, yy, w, 1, r % 2 ? m : n); R(c, g, yy, 2, 1, l); if (r % 2) { R(c, cx - 3 + ((s * 5 + r) % 3), yy, 3, 1, or); R(c, cx + 3, yy, 1, 1, '#a9e6d2'); } }
      y += 8; P(21, y - 1, 1, '#a9e6d2'); R(c, cx - 1, by - y - 0, 3, 1, or);
    }
    P(13, y, 5, m); P(13, y + 4, 1, l); P(9, y + 5, 5, n); P(9, y + 9, 1, l); P(5, y + 10, 5, m); P(3, y + 15, 6, l); P(1, y + 21, 12, '#cfe9e0');
    return by - y - 33;
  }
  function immeubles(c, w, by, hmin, hmax, col, graine, lum = 0.3) {
    const r = alea(graine); let x = -4;
    while (x < w) { const l = 9 + (r() * 13 | 0), h = hmin + (r() * (hmax - hmin) | 0); R(c, x, by - h, l, h, col); if (r() > 0.6) R(c, x + 3, by - h - 4, 1, 4, col); if (r() > 0.7) R(c, x + 2, by - h - 2, 5, 2, col);
      for (let yy = by - h + 3; yy < by - 2; yy += 4) for (let xx = x + 2; xx < x + l - 2; xx += 3) if (r() < lum) R(c, xx, yy, 1, 2, ['#ffcf6b', '#ff9d6b', '#8fd6e8', '#ffe9b0'][r() * 4 | 0]);
      x += l + (r() * 2 | 0); }
  }
  function colline(c, w, by, h, col, ph) { for (let x = 0; x < w; x++) { const y = h * (0.55 + 0.3 * Math.sin(x / 23 + ph) + 0.12 * Math.sin(x / 7 + ph * 3)); R(c, x, by - y, 1, y + 2, col); } }

  // ---------- Lanternes ----------
  const L_P = [".OOOOO.", "OYYWYYO", "OYWWWYO", "OYYWYYO", "OYYYYYO", ".OYYYO.", ".ORRRO."], L_G = { O: '#e8742c', Y: '#ffb84a', W: '#fff0b8', R: '#c5401d' };
  function volee(n, g) { const r = alea(g); return Array.from({ length: n }, () => ({ x: r(), y: r(), v: 2 + r() * 5, t: r() * 9, k: r() })); }
  function dessineVolee(c, l, t, W, y0, y1) {
    l.forEach((o) => { const h = y1 - y0 + 16, y = y1 - ((o.y * h + t * o.v) % h), x = o.x * W + Math.sin(t * 0.6 + o.t) * 3;
      if (o.k > 0.6) { lueur(c, x + 3, y + 3, 11, '#ff9a3c', 0.32); sprite(c, L_P, L_G, x, y); }
      else if (o.k > 0.28) { lueur(c, x + 1, y + 2, 6, '#ff9a3c', 0.3); R(c, x, y, 3, 3, '#ffb84a'); R(c, x + 1, y + 1, 1, 1, '#fff0b8'); R(c, x, y + 3, 3, 1, '#e8742c'); }
      else R(c, x, y, 1, 2, '#ff9d4a'); });
  }
  const etoiles = (c, W, h, t, n = 34) => { const r = alea(77); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * h, p = r() * 6; if (Math.sin(t * 1.3 + p) > -0.4) R(c, x, y, 1, 1, i % 6 ? '#b9b2e6' : '#ffe9b0'); } };

  // ---------- Lala ----------
  const LP = { H: '#3a2430', h: '#6d4350', S: '#f4bf94', s: '#d99a76', E: '#241521', M: '#ee8d84', L: '#d9635f', B: '#2f6fd0', b: '#1f4f9e', K: '#ef5f95', k: '#c63f77', W: '#ffffff', O: '#f3efe6', o: '#c9b9d8', C: '#c98a55', c: '#fff3dc', D: '#4a2a1c' };
  const HAUT = [
    ".....HHHHHH.....", "....HHhhhHHH....", "...HHhHHHHHHH...", "...HHHHHHHHHH...", ".HHHHHHSSSSSH...", "HHHHHHSSSSSSS...",
    "HHH.HHSSESSES...", "HHH.HSSSESSES...", ".HH.HSSSSSSSS...", ".HH..SMSSSSMS...", "..H...SSSLS.....", "......bSSS......"];
  const CORPS = [".....BBBBBBB....", "....BBBBBBBBB...", "....SBbBBBbBS...", "....SBBBBBBBS...", "....SBBBBBBBS...", ".....KKKKKKK....", ".....KKkKKkK....", "....KKKkKKkKK...", "....KKKKKKKKK..."];
  const JAMBES = [
    [".....SS...SS....", ".....SS...SS....", ".....SS...SS....", ".....OO...OO....", ".....OOo..OOo..."],
    [".....SS...SS....", "....SS.....SS...", "...SS......SS...", "..OO........OO..", "..OOo.......OOo."],
    ["......SS.SS.....", "......SSSS......", ".......SSS......", ".......OOO......", "......OOoOo....."]];
  function lala(c, x, y, frame, the) {
    const rows = HAUT.concat(CORPS, JAMBES[frame]), dy = frame === 2 ? -1 : 0;
    sprite(c, rows, LP, x, y - rows.length + dy);
    if (the) { const yy = y - 15 + dy; R(c, x + 12, yy, 4, 6, '#d9a06a'); R(c, x + 12, yy, 4, 2, '#f3e3c8'); R(c, x + 12, yy + 4, 1, 1, LP.D); R(c, x + 14, yy + 5, 1, 1, LP.D); R(c, x + 14, yy - 3, 1, 3, '#ff6f9f'); R(c, x + 12, yy + 2, 1, 2, LP.S); }
  }

  // ---------- Scène TITRE ----------
  let W = 130, H = 280, HS = 20;
  const solRue = () => H - Math.max(H < 250 ? 74 : 60, Math.round(H * 0.24)), solTitre = (h) => h - Math.max(80, Math.round(h * 0.25));
  const bakes = {};
  const NUIT = ['#0d0a26', '#17103a', '#2a1a55', '#4a2a74', '#7a3f86', '#b8607f', '#e58d6d'];
  function bakeTitre(w, h) {
    const [cv, c] = toile(w, h), sol = solTitre(h);
    degrade(c, w, h, NUIT.concat('#e58d6d'));
    colline(c, w, sol, 52, '#3a2560', 1.2);
    immeubles(c, w, sol, 16, 44, '#2a1c4e', 5, 0.25);
    const top = tour(c, Math.round(w * 0.5), sol, h < 235 ? 6 : 8);
    immeubles(c, w, sol + 2, 8, 26, '#1c1338', 12, 0.4);
    colline(c, w, sol + 24, 34, '#0f0a22', 4.1); R(c, 0, sol + 24, w, h, '#0f0a22');
    return { cv, sol, top };
  }
  const L1 = volee(20, 9);
  const TITRE = {
    init() { bakes.titre = bakeTitre(W, H); },
    draw(c, t) {
      const b = bakes.titre; c.drawImage(b.cv, 0, 0); etoiles(c, W, H * 0.4, t);
      if (Math.sin(t * 3) > 0) R(c, Math.round(W * 0.5), b.top, 1, 1, '#ff5d5d');
      dessineVolee(c, L1, t, W, -10, solTitre(H) - 8);
      // Lala, de dos sur la colline : elle regarde la ville
      const x = Math.round(W * 0.5) - 6, y = solTitre(H) + 1;
      sprite(c, ["....HHHH....", "...HHhHHH...", "..HHHHHHHH..", "..HHHHHHHH..", "..HHHhHHHH..", "...HHHHHH...", "....HHHH....", "...BBHHBB...", "..BBBHHBBB..", "..BBBBhBBB..", "..SBBBBBBS..", "..SKKKKKKS..", ".KKKKKKKKKK.", ".KKKKKKKKKK."], LP, x, y - 6);
    },
  };

  // ---------- Scène RUE ----------
  const MONDE = 610, HM = 190;
  const RUE = { x: 24, cam: 0, marche: false, bloque: false, the: false, dist: 0, STOP: 262, CHAT: 396, PORTE: 500, auto: false, FIN: MONDE };
  function facade(c, x, w, h, col, col2, g) {
    const r = alea(g), y = HM - h; R(c, x, y, w, h, col); R(c, x, y, 1, h, col2); R(c, x, y, w, 2, col2);
    for (let yy = y + 8; yy < HM - 42; yy += 19) for (let xx = x + 5; xx < x + w - 11; xx += 15) {
      const lit = r() < 0.5; R(c, xx - 1, yy - 1, 11, 12, col2); R(c, xx, yy, 9, 10, lit ? '#ffcf7a' : '#241c44');
      if (lit) { R(c, xx, yy, 9, 3, '#ffe3a6'); if (r() > 0.6) R(c, xx + 5, yy + 4, 3, 6, '#b5703f'); }
      for (let k = 2; k < 9; k += 3) R(c, xx + k, yy, 1, 10, col2); R(c, xx, yy + 5, 9, 1, col2);
      if (r() > 0.6) { R(c, xx + 1, yy + 12, 7, 4, '#b7b3c9'); R(c, xx + 2, yy + 13, 5, 1, '#7a7694'); }
      else if (r() > 0.6) { R(c, xx, yy + 10, 9, 2, '#3f8a5a'); R(c, xx + 2, yy + 9, 1, 1, '#ef6f8f'); R(c, xx + 6, yy + 9, 1, 1, '#ef6f8f'); }
    }
  }
  function enseigneV(c, str, x, y, fond, col) { const h = [...str].length * 16 + 6; R(c, x - 2, y + 4, 2, 1, '#777'); R(c, x, y, 20, h, col); R(c, x + 1, y + 1, 18, h - 2, fond); hanV(c, str, x + 2, y + 1, col, 14); }
  function scooter(c, x, col) {
    const y = HM; for (const k of [2, 16]) { R(c, x + k, y - 5, 5, 5, '#15101f'); R(c, x + k + 2, y - 3, 1, 1, '#9a96b0'); }
    R(c, x + 3, y - 9, 12, 5, col); R(c, x + 1, y - 11, 9, 3, '#2a2238'); R(c, x + 14, y - 6, 4, 2, col); R(c, x + 17, y - 14, 3, 10, col); R(c, x + 16, y - 16, 4, 2, '#2a2238'); R(c, x + 20, y - 12, 1, 2, '#fff0b8'); R(c, x + 1, y - 8, 1, 1, '#ff4d4d'); }
  function toit(c, x, y, w, col, bord) { for (let i = 0; i < 9; i++) { const e = 9 - i; R(c, x + (9 - e), y - i, w - (9 - e) * 2, 1, i % 2 ? col : bord); } for (let i = 0; i < 6; i++) { R(c, x - i, y - i, 2, 1, '#ffcf6b'); R(c, x + w - 2 + i, y - i, 2, 1, '#ffcf6b'); } R(c, x + 9, y - 10, w - 18, 2, '#ffcf6b'); }
  function etal(c, x, w, titre, cols, fond, col) {
    R(c, x + 2, HM - 52, 2, 52, '#6b4a3a'); R(c, x + w - 4, HM - 52, 2, 52, '#6b4a3a'); R(c, x + 4, HM - 44, w - 8, 26, '#ffdf9a'); R(c, x + 4, HM - 44, w - 8, 4, '#fff0c4');
    R(c, x, HM - 18, w, 18, '#8a4b34'); R(c, x, HM - 18, w, 3, '#c98a55'); for (let i = 4; i < w - 4; i += 8) R(c, x + i, HM - 12, 5, 9, '#733c2a');
    for (let i = 0; i < w + 4; i++) { const k = ((i / 6) | 0) % 2; R(c, x - 2 + i, HM - 56, 1, 10 + ((i % 6) > 0 && (i % 6) < 5 ? 2 : 0), cols[k]); }
    const m = mot(titre, col, 14, CJK, '400'), l = Math.max(w - 2, m.width + 4), g = Math.round(x + (w - l) / 2); R(c, g, HM - 77, l, 20, col); R(c, g + 1, HM - 76, l - 2, 18, fond); c.drawImage(m, Math.round(x + (w - m.width) / 2), HM - 77);
  }
  function bakeRue() {
    const [cv, c] = toile(MONDE, HM);
    facade(c, 0, 62, 150, '#4b3a6b', '#372a54', 3); facade(c, 62, 54, 118, '#6a4664', '#4e3250', 8); facade(c, 116, 60, 165, '#3b3a68', '#2a2a50', 21);
    facade(c, 236, 74, 134, '#5a3a5e', '#42294a', 31); facade(c, 310, 70, 160, '#414070', '#2d2c56', 44); facade(c, 380, 72, 126, '#6a4664', '#4e3250', 51);
    // métro
    R(c, 6, HM - 40, 48, 40, '#2a2f4e'); R(c, 8, HM - 38, 44, 38, '#141a33'); R(c, 4, HM - 56, 60, 18, '#1f5fb8'); R(c, 4, HM - 56, 60, 1, '#6fa8f0'); han(c, '捷運', 6, HM - 57, '#ffffff', 14); c.drawImage(mot('MRT', '#ffffff', 8), 37, HM - 52); for (let i = 0; i < 6; i++) R(c, 12 + i * 2, HM - 6 - i * 5, 36 - i * 4, 2, '#5a6290');
    // rez-de-chaussée
    R(c, 66, HM - 36, 46, 36, '#e8f3ff'); R(c, 66, HM - 44, 46, 8, '#ff8a3c'); R(c, 66, HM - 41, 46, 2, '#ffffff'); R(c, 66, HM - 38, 46, 2, '#2f9e63'); for (let i = 0; i < 4; i++) { R(c, 69 + i * 11, HM - 32, 9, 32, '#bfe0f5'); for (let k = 0; k < 4; k++) R(c, 70 + i * 11, HM - 29 + k * 7, 7, 4, ['#ef6f8f', '#ffcf6b', '#5fb3a6', '#7a8fe0'][(i + k) % 4]); }
    R(c, 122, HM - 36, 48, 36, '#8d8aa8'); for (let i = 0; i < 9; i++) R(c, 122, HM - 34 + i * 4, 48, 1, '#6d6a8a');
    enseigneV(c, '藥局', 104, HM - 98, '#0e4d3a', '#7dffb0'); enseigneV(c, '卡拉', 158, HM - 128, '#3a0f3f', '#ff7ad9');
    scooter(c, 70, '#e2574c'); scooter(c, 126, '#4fb0a5'); scooter(c, 148, '#f0c04a');
    // porte du marché de nuit
    for (const x of [186, 228]) { R(c, x, HM - 92, 7, 92, '#b3282d'); R(c, x + 1, HM - 92, 1, 92, '#e2574c'); R(c, x - 1, HM - 5, 9, 5, '#6b6480'); R(c, x, HM - 60, 7, 2, '#ffcf6b'); }
    R(c, 180, HM - 98, 61, 20, '#8f1d28'); R(c, 182, HM - 96, 57, 17, '#a3202c'); han(c, '夜', 192, HM - 97, '#ffe08a', 15); han(c, '市', 213, HM - 97, '#ffe08a', 15); toit(c, 176, HM - 99, 69, '#2f8a6a', '#1f6a52');
    // étals
    etal(c, 250, 58, '珍珠奶茶', ['#ffffff', '#ff8fb0'], '#5a1f3c', '#ffd6e4');
    for (let i = 0; i < 4; i++) { const x = 254 + i * 6; R(c, x, HM - 25, 4, 7, ['#d9a06a', '#c9b0e8', '#a8d58a', '#f2a7b8'][i]); R(c, x, HM - 25, 4, 2, '#fff3dc'); R(c, x + 2, HM - 28, 1, 3, '#ff6f9f'); }
    etal(c, 324, 48, '臭豆腐', ['#3f8a5a', '#f3efe6'], '#17351f', '#b7ff9a');
    R(c, 332, HM - 24, 30, 6, '#3a3448'); for (let i = 0; i < 5; i++) R(c, 334 + i * 6, HM - 26, 4, 3, '#e0a94f');
    c.save(); c.translate(-190, 0); // la fin de la rue est rapprochée
    // banian + scooter
    R(c, 588, HM - 56, 7, 56, '#4a3428'); R(c, 582, HM - 50, 3, 26, '#4a3428'); R(c, 598, HM - 50, 2, 34, '#4a3428'); const r = alea(3); for (let i = 0; i < 90; i++) { const a = r() * 6.3, d = Math.sqrt(r()); R(c, 590 + Math.cos(a) * d * 27, HM - 74 + Math.sin(a) * d * 22, 6, 5, ['#1f5a44', '#2c7a55', '#3f9a66'][r() * 3 | 0]); }
    scooter(c, 606, '#7a8fe0');
    // immeuble de Lala
    facade(c, 640, 110, 178, '#7a4a5e', '#5a3348', 61); R(c, 640, HM - 42, 110, 42, '#5a3348'); R(c, 640, HM - 44, 110, 3, '#c98a55');
    R(c, 686, HM - 38, 26, 38, '#c98a55'); R(c, 688, HM - 36, 22, 36, '#2f6b6b'); R(c, 690, HM - 34, 8, 14, '#ffdf9a'); R(c, 700, HM - 34, 8, 14, '#ffdf9a'); R(c, 706, HM - 17, 2, 3, '#ffcf6b'); R(c, 683, HM - 3, 32, 3, '#8d8aa8');
    R(c, 653, HM - 35, 20, 20, '#c5303a'); han(c, '春', 655, HM - 35, '#ffe08a', 14); R(c, 724, HM - 30, 14, 18, '#8d8aa8'); for (let i = 0; i < 4; i++) R(c, 726, HM - 28 + i * 4, 10, 2, '#4a4664');
    facade(c, 750, 50, 140, '#3b3a68', '#2a2a50', 77);
    c.restore();
    return cv;
  }
  function bakeFondRue() {
    const [s, sc] = toile(W, H); degrade(sc, W, H, ['#0d0a26', '#17103a', '#2a1a55', '#52307c', '#8a4a86', '#8a4a86']);
    const LG = 330, [v, c] = toile(LG, 210); immeubles(c, LG, 210, 30, 78, '#2d1f55', 19, 0.22); tour(c, 118, 206, 8); immeubles(c, LG, 210, 16, 44, '#241848', 23, 0.3);
    return { s, v };
  }
  const VEND = ["...WWWWWW...", "..WWWWWWWW..", "..DDDDDDDD..", "..DSSSSSSD..", "..SSESSESS..", "..SSESSESS..", "..SMSSSSMS..", "...SSLLSS...", "....SSSS....", "..GGWWWWGG..", ".GGGWWWWGGG.", ".SGGWWWWGGS.", ".S.GWWWWG.S."], VP = { ...LP, D: '#1d1622', W: '#ffffff', G: '#2f9e8a' };
  // Copie unique de l'image avant de dessiner les reflets : Safari recopiait toute l'image à chaque ligne.
  let mir = null; const miroir = (src, h) => { if (!mir || mir[0].width !== W || mir[0].height !== h) mir = toile(W, h); mir[1].drawImage(src, 0, 0, W, h, 0, 0, W, h); return mir[0]; };
  Object.assign(RUE, {
    init() { bakes.rue = bakes.rue || bakeRue(); bakes.fr = bakeFondRue(); },
    maj(dt) {
      if (RUE.marche && !RUE.bloque) { const a = RUE.dist; RUE.x = Math.min(RUE.PORTE, RUE.x + dt * 46); RUE.dist += dt * 46; if (((a / 11) | 0) !== ((RUE.dist / 11) | 0)) SON.pas(); }
      const cible = Math.max(0, Math.min(MONDE - W, RUE.x + 8 - W * 0.42)); RUE.cam += (cible - RUE.cam) * Math.min(1, dt * 5);
    },
    draw(c, t) {
      const sol = solRue(), cam = Math.round(RUE.cam), f = bakes.fr;
      c.drawImage(f.s, 0, 0); etoiles(c, W, H * 0.35, t, 20); c.drawImage(f.v, -Math.round(cam * 0.22), sol - 236 + 4);
      dessineVolee(c, L1.slice(0, 9), t, W, -10, sol - 60);
      c.drawImage(bakes.rue, cam, 0, W, HM, 0, sol - HM, W, HM);
      const X = (x) => x - cam, ici = (x, m = 40) => x - cam > -m && x - cam < W + m;
      // guirlandes de lampions
      for (let i = 0; i < 13; i++) { const x = 240 + i * 16; if (!ici(x)) continue; const y = sol - 100 + Math.round(Math.sin((i % 4) / 4 * Math.PI) * 7) + Math.round(Math.sin(t * 1.4 + i) * 0.7); R(c, X(x) - 8, y - 1, 17, 1, '#2a1c30'); lueur(c, X(x), y + 5, 13, '#ff5a3c', 0.3); R(c, X(x) - 3, y + 1, 7, 6, '#e2362f'); R(c, X(x) - 1, y + 1, 2, 6, '#ff8a5c'); R(c, X(x) - 2, y, 5, 1, '#ffcf6b'); R(c, X(x) - 2, y + 7, 5, 1, '#ffcf6b'); R(c, X(x), y + 8, 1, 3, '#ffcf6b'); }
      if (ici(270, 60)) { sprite(c, VEND, VP, X(284), sol - 31 + (Math.sin(t * 2.4) > 0.3 ? -1 : 0)); R(c, X(278), sol - 18, 26, 3, '#c98a55'); lueur(c, X(279), sol - 38, 34, '#ffcf7a', 0.28); }
      if (ici(348, 60)) { lueur(c, X(348), sol - 38, 30, '#ffcf7a', 0.25); for (let i = 0; i < 6; i++) { const p = (t * 0.35 + i / 6) % 1; c.globalAlpha = (1 - p) * 0.6; R(c, X(338 + i * 4) + Math.sin(t * 2 + i) * 4, sol - 26 - p * 42, 3 + (p * 4 | 0), 2 + (p * 3 | 0), '#a5e67a'); c.globalAlpha = 1; } }
      if (ici(422)) { const x = X(418), y = sol - 17, q = Math.sin(t * 2) > 0 ? 0 : 1; sprite(c, ["C...C...", "CCCCC..q", "CECEC..q", "CCCCCCCC", ".CWWCCC.", ".C.C.CC."], { C: '#f0a24a', E: '#241521', W: '#fff3dc', q: '#f0a24a' }, x, y); if (q) R(c, x + 8, y, 1, 2, '#f0a24a'); }
      if (ici(509, 60)) lueur(c, X(509), sol - 26, 32, '#ffcf7a', 0.35);
      const clig = Math.sin(t * 13) > -0.85 || Math.sin(t * 0.7) < 0.5; if (!clig && ici(166)) R(c, X(158), sol - 128, 16, 31, 'rgba(20,10,30,.6)');
      lueur(c, X(112), sol - 82, 24, '#3dff9a', 0.16); if (clig) lueur(c, X(166), sol - 112, 28, '#ff4fc8', 0.24);
      // trottoir puis bitume mouillé avec reflets
      R(c, 0, sol, W, 9, '#54496f'); R(c, 0, sol, W, 1, '#8478a3'); for (let x = -(cam % 14); x < W; x += 14) R(c, x, sol + 1, 1, 8, '#43395c'); R(c, 0, sol + 9, W, 2, '#2a2140');
      R(c, 0, sol + 11, W, H - sol, '#15102a');
      c.globalAlpha = 0.42; const m = miroir(c.canvas, sol); for (let y = 0; y < H - sol - 11; y++) { const o = Math.round(Math.sin(y * 0.6 + t * 2.2) * (0.6 + y * 0.03)); c.drawImage(m, 0, Math.max(0, sol - 2 - Math.round(y * 1.9)), W, 1, o, sol + 11 + y, W, 1); } c.globalAlpha = 1;
      for (let x = -((cam * 1) % 40); x < W; x += 40) R(c, x, sol + 30, 18, 2, '#8a7fae');
      const f2 = RUE.marche && !RUE.bloque && RUE.x < RUE.PORTE ? [1, 0, 2, 0][((RUE.dist / 5.5) | 0) % 4] : 0;
      c.globalAlpha = 0.35; R(c, X(RUE.x) + 3, sol + 6, 11, 2, '#0d0a26'); c.globalAlpha = 1;
      lala(c, X(RUE.x), sol + 7, f2, RUE.the);
    },
  });

  // ---------- Scène CHAMBRE ----------
  const CH = { etat: 'calme', t0: 0 };
  function bakeChambre() {
    const [cv, c] = toile(W, H), cx = W >> 1, sol = H - Math.max(44, Math.round(H * 0.25)), haut = HS + 14 + Math.round((H - 225) * 0.22);
    R(c, 0, 0, W, sol, '#3a2752'); for (let y = 0; y < sol; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < W; x += 8) R(c, x, y, 1, 1, '#4a3466');
    R(c, 0, sol - 4, W, 4, '#271a3c'); R(c, 0, sol, W, H - sol, '#6b4038'); for (let y = sol; y < H; y += 7) { R(c, 0, y, W, 1, '#54302c'); for (let x = ((y * 5) % 23); x < W; x += 31) R(c, x, y, 1, 7, '#54302c'); }
    // fenêtre
    const fx = 8, fy = haut, fw = 58, fh = 70, [v, vc] = toile(fw, fh); degrade(vc, fw, fh, ['#0d0a26', '#2a1a55', '#7a3f86', '#e58d6d']); immeubles(vc, fw, fh, 10, 26, '#2a1c4e', 7, 0.3); tour(vc, 36, fh, 2); immeubles(vc, fw, fh + 2, 5, 13, '#1c1338', 15, 0.4);
    R(c, fx - 3, fy - 3, fw + 6, fh + 6, '#8a5a44'); R(c, fx - 3, fy - 3, fw + 6, 1, '#b57a58'); R(c, fx - 5, fy + fh + 3, fw + 10, 3, '#b57a58');
    // affiche Japon : soleil, mont Fuji, vague
    const ax = W - 47, ay = haut - 4; R(c, ax - 1, ay - 1, 40, 50, '#1d1330'); R(c, ax, ay, 38, 48, '#f4e6c8'); R(c, ax + 2, ay + 2, 34, 44, '#f0b98a');
    for (let y = -8; y <= 8; y++) { const w = Math.floor(Math.sqrt(68 - y * y)); R(c, ax + 24 - w, ay + 14 + y, w * 2, 1, '#d9403a'); }
    for (let i = 0; i < 17; i++) R(c, ax + 17 - i, ay + 18 + i, i * 2 + 2, 1, i < 5 ? '#ffffff' : '#3f5a8f'); R(c, ax + 2, ay + 35, 34, 11, '#1f4a7a'); for (let i = 0; i < 4; i++) { R(c, ax + 3 + i * 9, ay + 33, 6, 2, '#ffffff'); R(c, ax + 2 + i * 9, ay + 35, 4, 3, '#4f8fc0'); } 
    // carte de Taïwan
    const tx = W - 40, ty = ay + 55; R(c, tx - 1, ty - 1, 28, 34, '#1d1330'); R(c, tx, ty, 26, 32, '#7fc4cf'); sprite(c, ["........GGG", "......GGGGGG", ".....GGGGGG", "....GGGGgG", "...GGGGggG", "...GGGGgG", "..GGGGggG", "..GGGGgG", ".GGGGggG", ".GGGGgG", ".GGGGgG", ".GGGgG", ".GGGgG", "..GGG", "..GGG", "..GG", "..GG", "...G"], { G: '#4f9e5a', g: '#2f7a4a' }, tx + 6, ty + 6); R(c, tx + 14, ty + 4, 3, 3, '#e2362f'); R(c, tx + 15, ty + 7, 1, 3, '#ffffff');
    // étagère : daruma, kokeshi, chat porte-bonheur (patte animée), torii
    const ey = Math.max(ty + 46, haut + fh + 28); R(c, 6, ey, 62, 3, '#b57a58'); R(c, 6, ey + 3, 62, 1, '#6b4038'); R(c, 12, ey + 4, 2, 4, '#6b4038'); R(c, 60, ey + 4, 2, 4, '#6b4038');
    sprite(c, [".RRRRRR.", "RRRRRRRR", "RWWWWWWR", "RWEWWEWR", "RWWWWWWR", "RRYYYYRR", "RRRYYRRR", ".RRRRRR."], { R: '#d9403a', W: '#fff3dc', E: '#1d1330', Y: '#ffcf6b' }, 10, ey - 8);
    sprite(c, [".HHHH.", "HHHHHH", "HSSSSH", "SESSES", "SSSSSS", ".SSSS.", ".PPPP.", ".PyPP.", ".PPyP.", ".PPPP."], { ...LP, P: '#ef6f8f', y: '#ffe08a' }, 21, ey - 10);
    sprite(c, ["C.....C", "CC...CC", "CCCCCCC", "CECCCEC", "CCCPCCC", ".CCCCC.", ".RRYRR.", ".CCCCC.", ".CCGCC.", ".CCGCC.", ".CCCCC."], { C: '#fff3dc', E: '#1d1330', P: '#ef6f8f', R: '#d9403a', Y: '#ffcf6b', G: '#e8b23a' }, 31, ey - 11);
    R(c, 45, ey - 13, 20, 2, '#d9403a'); R(c, 44, ey - 14, 22, 1, '#1d1330'); R(c, 47, ey - 9, 16, 1, '#d9403a'); R(c, 49, ey - 11, 2, 11, '#d9403a'); R(c, 59, ey - 11, 2, 11, '#d9403a');
    // lit
    const ly = sol + 4, lx = cx - 52, lw = 104; R(c, lx - 2, ly - 44, lw + 4, 34, '#8a5a44'); R(c, lx, ly - 42, lw, 30, '#a56c50'); for (let i = 1; i < 6; i++) R(c, lx + i * 17, ly - 42, 1, 30, '#8a5a44'); R(c, lx - 2, ly - 46, lw + 4, 2, '#c98a66');
    R(c, lx + 4, ly - 33, 32, 13, '#fff3dc'); R(c, lx + 5, ly - 23, 30, 3, '#e3cfae'); R(c, lx + lw - 36, ly - 33, 32, 13, '#fff3dc'); R(c, lx + lw - 35, ly - 23, 30, 3, '#e3cfae');
    R(c, lx, ly - 21, lw, 12, '#f6e3ea'); R(c, lx - 1, ly - 14, lw + 2, 24, '#2f5f8f'); for (let y = 0; y < 5; y++) for (let x = 0; x < 14; x++) { const px = lx + x * 8 + (y % 2 ? 4 : 0), py = ly - 12 + y * 4; if (px < lx + lw - 5) { R(c, px + 1, py, 4, 1, '#8fc0dc'); R(c, px, py + 1, 1, 2, '#8fc0dc'); R(c, px + 5, py + 1, 1, 2, '#8fc0dc'); R(c, px + 2, py + 2, 2, 1, '#f6e3ea'); } }
    R(c, lx - 1, ly - 14, lw + 2, 2, '#f6e3ea'); R(c, lx, ly + 10, lw, 4, '#54302c'); R(c, lx + 2, ly + 14, 4, 4, '#3a201c'); R(c, lx + lw - 6, ly + 14, 4, 4, '#3a201c');
    // valise pleine d'autocollants
    const vx = 4, vy = H - 30; R(c, vx + 9, vy - 6, 12, 6, '#8d8aa8'); R(c, vx + 11, vy - 4, 8, 4, '#54302c'); R(c, vx, vy, 30, 23, '#e0a03a'); R(c, vx, vy, 30, 2, '#ffcf6b'); for (const k of [7, 22]) R(c, vx + k, vy, 1, 23, '#b87a24'); R(c, vx + 3, vy + 5, 8, 6, '#ffffff'); R(c, vx + 5, vy + 6, 4, 4, '#d9403a'); R(c, vx + 14, vy + 12, 11, 7, '#d9403a'); R(c, vx + 14, vy + 12, 5, 4, '#2f4fa8'); R(c, vx + 16, vy + 13, 1, 2, '#ffffff'); R(c, vx + 16, vy + 4, 7, 5, '#5fb3a6'); R(c, vx + 3, vy + 14, 7, 5, '#ef6f8f'); R(c, vx + 3, vy + 23, 4, 2, '#1d1330'); R(c, vx + 23, vy + 23, 4, 2, '#1d1330');
    // table basse et bubble tea
    const nx = W - 26, ny = H - 24; R(c, nx, ny, 24, 3, '#c98a66'); R(c, nx + 2, ny + 3, 2, 13, '#8a5a44'); R(c, nx + 20, ny + 3, 2, 13, '#8a5a44'); R(c, nx + 8, ny - 11, 8, 11, '#d9a06a'); R(c, nx + 8, ny - 11, 8, 3, '#fff3dc'); R(c, nx + 7, ny - 12, 10, 1, '#ffffff'); R(c, nx + 12, ny - 18, 2, 6, '#ff6f9f'); for (const [a, b] of [[9, 2], [12, 2], [14, 3], [10, 4], [13, 5]]) R(c, nx + a, ny - b, 1, 1, LP.D);
    R(c, cx - 9, H - 12, 6, 3, '#ef6f8f'); R(c, cx + 1, H - 10, 6, 3, '#ef6f8f');
    return { cv, v, fx, fy, fw, fh, ey, ly, lx, lw, cx, haut };
  }
  const TETE = ["....HHHHHHHH....", "...HHhhHHHHHH...", "..HHhHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHSSSSSSHHH..", "..HHSSSSSSSSHH..", "..HSSSSSSSSSSH..", "..HSSESSSSESSH..", "..HSSESSSSESSH..", "..HSMSSSSSSMSH..", "..HHSSSLLSSSHH..", "..HH.SSSSSS.HH..", "..HH..SSSS..HH.."];
  const TETE_B = TETE.map((l, i) => (i === 7 ? "..HSSSSSSSSSSH.." : i === 8 ? "..HSEESSSSEESH.." : l));
  const L2 = volee(8, 31);
  Object.assign(CH, {
    init() { bakes.ch = bakeChambre(); },
    telPos() { const b = bakes.ch; return [b.cx, b.ly - 24]; },
    draw(c, t) {
      const b = bakes.ch; c.drawImage(b.cv, 0, 0);
      c.save(); c.beginPath(); c.rect(b.fx, b.fy, b.fw, b.fh); c.clip(); c.drawImage(b.v, b.fx, b.fy); c.translate(b.fx, b.fy); dessineVolee(c, L2, t, b.fw, -8, b.fh); c.restore();
      R(c, b.fx + b.fw / 2 - 1, b.fy, 2, b.fh, '#8a5a44'); R(c, b.fx, b.fy + 34, b.fw, 2, '#8a5a44');
      R(c, b.fx - 6, b.fy - 6, b.fw + 12, 2, '#ffcf6b'); for (const [x, s] of [[b.fx - 5, 1], [b.fx + b.fw - 5, -1]]) for (let i = 0; i < 10; i++) R(c, x + i, b.fy - 4, 1, b.fh + 12 + ((i + s) % 3), i % 3 ? '#c4506e' : '#9a3a58');
      // guirlande lumineuse
      for (let x = 0; x < W; x += 1) R(c, x, HS + 3 + Math.round(Math.sin((x % 44) / 44 * Math.PI) * 5), 1, 1, '#1d1330');
      for (let i = 0; i * 11 < W; i++) { const x = i * 11 + 4, y = HS + 4 + Math.round(Math.sin((x % 44) / 44 * Math.PI) * 5), on = Math.sin(t * 1.6 + i * 1.9) > -0.5; R(c, x, y, 2, 3, on ? '#ffe08a' : '#a8804a'); if (on) lueur(c, x + 1, y + 2, 8, '#ffb84a', 0.3); }
      // patte du chat
      const up = Math.sin(t * 4) > 0; R(c, 38, b.ey - (up ? 13 : 9), 2, up ? 6 : 3, '#fff3dc');
      // Lala, en tailleur sur le lit
      const cx = b.cx, y = b.ly - 48, tel = CH.etat !== 'calme', main = CH.etat === 'lit' || CH.etat === 'zoom', re = Math.sin(t * 1.8) > 0 ? 0 : 1;
      c.globalAlpha = 0.3; R(c, cx - 15, y + 41, 30, 3, '#0d0a26'); c.globalAlpha = 1;
      R(c, cx - 7, y + 12, 14, 9, LP.H);
      R(c, cx - 7, y + 20 + re, 14, 16, LP.B); R(c, cx - 7, y + 20 + re, 14, 2, '#5a93ea'); R(c, cx - 2, y + 19 + re, 4, 3, LP.S);
      R(c, cx - 14, y + 34, 28, 6, LP.K); R(c, cx - 16, y + 37, 32, 5, LP.K); R(c, cx - 13, y + 40, 12, 2, LP.k); R(c, cx + 1, y + 40, 12, 2, LP.k); R(c, cx - 5, y + 39, 5, 3, LP.S); R(c, cx + 1, y + 39, 5, 3, LP.S);
      if (main) { R(c, cx - 10, y + 22 + re, 3, 7, LP.b); R(c, cx + 7, y + 22 + re, 3, 7, LP.b); R(c, cx - 9, y + 28 + re, 6, 3, LP.S); R(c, cx + 3, y + 28 + re, 6, 3, LP.S); }
      else { R(c, cx - 10, y + 22 + re, 3, 12, LP.b); R(c, cx + 7, y + 22 + re, 3, 12, LP.b); R(c, cx - 11, y + 33, 4, 3, LP.S); R(c, cx + 7, y + 33, 4, 3, LP.S); }
      const cligne = t % 3.7 > 3.55; sprite(c, main || cligne ? TETE_B : TETE, LP, cx - 8, y + 7 - 1 + re);
      if (main) { R(c, cx - 4, y + 23 + re, 8, 12, '#14101f'); R(c, cx - 3, y + 24 + re, 6, 1, '#4a4664'); R(c, cx - 2, y + 25 + re, 1, 1, '#8fd6e8'); lueur(c, cx, y + 20, 30, '#8fd6ff', 0.26 + Math.sin(t * 9) * 0.03); }
      else { const v = CH.etat === 'vibre' ? Math.round(Math.sin(t * 70)) : 0, px = cx + 24 + v, py = b.ly - 13; R(c, px, py, 11, 6, '#14101f'); R(c, px + 1, py + 1, 9, 4, tel ? '#bfeaff' : '#2a2440'); if (tel) { lueur(c, px + 5, py + 2, 26, '#8fd6ff', 0.6); if (Math.sin(t * 12) > 0) { R(c, px - 4, py - 1, 1, 6, '#ffffff'); R(c, px + 14, py - 1, 1, 6, '#ffffff'); } } }
      if (CH.etat === 'vibre') { const s = Math.round(Math.abs(Math.sin(t * 7)) * 2); R(c, cx - 2, y - 8 - s, 4, 8, '#ffcf6b'); R(c, cx - 2, y + 2 - s, 4, 3, '#ffcf6b'); }
      lueur(c, W - 14, H - 30, 40, '#ffb84a', 0.16);
      c.globalAlpha = 0.16; R(c, 0, 0, W, H, '#1a1040'); c.globalAlpha = 1;
    },
  });

  // ---------- Scène LANTERNES ----------
  const L3 = volee(52, 5);
  const CIEL = {
    t0: 0, init() { const [cv, c] = toile(W, H); degrade(c, W, H, ['#080618', '#0d0a26', '#17103a', '#2a1a55', '#52307c', '#a5557f']); colline(c, W, H - 6, 70, '#1c1338', 2.2); colline(c, W, H, 74, '#0d0820', 5.4); bakes.ciel = cv; },
    draw(c, t) { c.drawImage(bakes.ciel, 0, 0); etoiles(c, W, H * 0.6, t, 50); const n = Math.min(52, 6 + (t - CIEL.t0) * 5 | 0); dessineVolee(c, L3.slice(0, n), t, W, -10, H - 20);
      const x = (W >> 1) - 6, y = H - 66; sprite(c, ["....HHHH....", "...HHhHHH...", "..HHHHHHHH..", "..HHHHHHHH..", "..HHHhHHHH..", "...HHHHHH...", "....HHHH....", "...BBHHBB...", "..BBBHHBBB..", "..BBBBhBBB..", "..SBBBBBBS..", "..SKKKKKKS..", ".KKKKKKKKKK.", ".KKKKKKKKKK.", "...SS..SS...", "...SS..SS...", "...OO..OO..."], LP, x, y); },
  };

  // ---------- Formes pleines, sans lissage ----------
  const ell = (c, cx, cy, rx, ry, col) => { c.fillStyle = col; for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + 0.4) * (ry + 0.4))))); c.fillRect(Math.round(cx) - w, Math.round(cy) + y, w * 2 + 1, 1); } };
  const poly = (c, pts, col) => { c.fillStyle = col; const ys = pts.map((p) => p[1]), y1 = Math.max(...ys); for (let y = Math.floor(Math.min(...ys)); y <= y1; y++) { const xs = []; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= y && by > y) || (by <= y && ay > y)) xs.push(ax + (y - ay) / (by - ay) * (bx - ax)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) c.fillRect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1); } };
  const trait = (c, x0, y0, x1, y1, col, e = 1) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, e, e, col); };

  // ---------- Scène CHAT : gros plan, à la première personne ----------
  const CO = { F: '#3a1d14', O: '#f0a24a', o: '#cf7d2b', l: '#f9bd6c', W: '#fff3dc', w: '#ecd0a8', P: '#ef8f93' };
  const COEUR = ["RR.RR", "RwRRR", "RRRRR", ".RRR.", "..R.."];
  const CHAT = {
    main: null, mx: 0, my: 0, ronron: 0, fache: 0, cible: null, coeurs: [], dx: 0, dy: 0, comble: false,
    centre: () => [W >> 1, Math.round(H * 0.43)],
    zones() { const [x, y] = CHAT.centre(); return { nez: [x, y + 9, 6], front: [x, y - 20, 14], oreilleG: [x - 27, y - 30, 14], oreilleD: [x + 27, y - 30, 14], joueG: [x - 29, y + 9, 13], joueD: [x + 29, y + 9, 13], menton: [x, y + 31, 13], pattes: [x, y + 86, 22], ventre: [x, y + 58, 22] }; },
    zone(px, py) { const z = CHAT.zones(); let m = null, d = 1; for (const k in z) { const q = Math.hypot(px - z[k][0], py - z[k][1]) / z[k][2]; if (q < d) { d = q; m = k; } } return m; },
    init() {
      const [cv, c] = toile(W, H), s = Math.round(H * 0.5); degrade(c, W, s + 4, ['#0d0a26', '#17103a', '#2a1a55', '#52307c', '#7a3f86']);
      const r = alea(14), tons = ['#ffb84a', '#ff7a5c', '#ff6fae', '#7dffb0', '#ffe08a']; // lumières du marché, floues
      for (let i = 0; i < 26; i++) { const x = r() * W, y = s * 0.12 + r() * s * 0.8, d = 4 + (r() * 9 | 0); c.globalAlpha = 0.13 + r() * 0.2; ell(c, x, y, d, d, tons[i % 5]); ell(c, x, y, d - 2, d - 2, tons[i % 5]); } c.globalAlpha = 1;
      R(c, 0, s, W, H - s, '#4b4166'); for (let y = s, p = 5; y < H; y += p, p += 3) { R(c, 0, y, W, 1, '#3a3153'); R(c, 0, y + 1, W, 1, '#5e5380'); } for (let i = -7; i <= 7; i++) trait(c, W / 2 + i * 9, s, W / 2 + i * 34, H, '#3a3153');
      bakes.chat = cv; CHAT.mx = W * 0.78; CHAT.my = H - 56;
    },
    maj(dt) {
      const [cx, cy] = CHAT.centre(), m = CHAT.main, but = m || [W * 0.84, H - 56]; CHAT.mx += (but[0] - CHAT.mx) * Math.min(1, dt * (m ? 26 : 6)); CHAT.my += (but[1] - CHAT.my) * Math.min(1, dt * (m ? 26 : 6));
      const p = m && CHAT.ronron > 0; CHAT.dx += ((p ? Math.max(-4, Math.min(4, (CHAT.mx - cx) / 7)) : 0) - CHAT.dx) * Math.min(1, dt * 6); CHAT.dy += ((p ? Math.max(-3, Math.min(3, (CHAT.my - cy) / 9)) : 0) - CHAT.dy) * Math.min(1, dt * 6);
      CHAT.ronron = Math.max(0, CHAT.ronron - dt); CHAT.fache = Math.max(0, CHAT.fache - dt); CHAT.coeurs = CHAT.coeurs.filter((o) => (o.v -= dt) > 0);
    },
    coeur() { if (CHAT.coeurs.length < 14) CHAT.coeurs.push({ x: CHAT.mx + (Math.random() - 0.5) * 26, y: CHAT.my - 6, v: 1.5, p: Math.random() * 6 }); },
    draw(c, t) {
      c.drawImage(bakes.chat, 0, 0); const [cx, cy] = CHAT.centre(), { F, O, o, l, W: B, w, P } = CO, heureux = CHAT.ronron > 0, vib = heureux ? Math.round(Math.sin(t * 55) * 0.6) : 0, re = Math.sin(t * 1.9) > 0 ? 1 : 0;
      c.globalAlpha = 0.4; ell(c, cx, cy + 92, 52, 6, '#120c22'); c.globalAlpha = 1;
      // queue
      for (const [e, k] of [[6, 0], [5, 1]]) for (let i = 0; i <= 30; i++) { const a = i / 30, x = cx + 34 + Math.sin(a * 2.5) * 19 + Math.sin(t * (CHAT.fache ? 7 : 1.7) + a * 2) * 7 * a, y = cy + 82 - a * 62; ell(c, x, y, e, e, k ? (a > 0.88 ? B : (i % 8 < 3 ? o : O)) : F); }
      // corps
      ell(c, cx, cy + 50 - re, 37, 42, F); ell(c, cx, cy + 50 - re, 36, 41, O); for (const s of [-1, 1]) { ell(c, cx + s * 25, cy + 75, 17, 16, F); ell(c, cx + s * 25, cy + 75, 16, 15, O); for (let i = 0; i < 3; i++) R(c, cx + s * 30 - 5, cy + 42 + i * 9 - re, 9, 3, o); }
      ell(c, cx, cy + 48 - re, 17, 28, w); ell(c, cx, cy + 46 - re, 16, 27, B);
      for (const s of [-1, 1]) { R(c, cx + s * 10 - 7, cy + 56, 14, 30, F); R(c, cx + s * 10 - 6, cy + 56, 12, 30, O); R(c, cx + s * 10 - 6, cy + 64, 12, 2, o); R(c, cx + s * 10 - 6, cy + 71, 12, 2, o); ell(c, cx + s * 11, cy + 86, 10, 6, F); ell(c, cx + s * 11, cy + 86, 9, 5, B); R(c, cx + s * 11 - 3, cy + 87, 1, 4, w); R(c, cx + s * 11 + 3, cy + 87, 1, 4, w); }
      // tête
      const x = Math.round(cx + CHAT.dx) + vib, y = Math.round(cy + CHAT.dy) + re - 1;
      for (const s of [-1, 1]) { const pl = CHAT.fache ? 9 : (t % 4.3 > 4.1 && s > 0 ? 3 : 0), X = (v) => x + s * v; poly(c, [[X(39), y - 8], [X(33 + pl), y - 47 + pl * 1.6], [X(7), y - 24]], F); poly(c, [[X(37), y - 10], [X(32 + pl), y - 43 + pl * 1.6], [X(9), y - 23]], O); poly(c, [[X(34), y - 15], [X(30 + pl), y - 37 + pl * 1.6], [X(16), y - 22]], P); }
      ell(c, x, y, 42, 31, F); ell(c, x, y, 41, 30, O); ell(c, x, y - 9, 30, 17, l); ell(c, x, y - 4, 32, 18, O);
      for (const [a, h] of [[0, 14], [-9, 10], [9, 10]]) { R(c, x + a - 1, y - 29 + Math.abs(a) / 4, 3, h, o); } for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) R(c, x + s * 35 - 5, y - 2 + i * 6, 10 - i, 2, o); }
      ell(c, x, y + 20, 13, 8, w); ell(c, x - 8, y + 14, 11, 8, B); ell(c, x + 8, y + 14, 11, 8, B); ell(c, x, y + 20, 10, 6, B);
      // yeux
      const cl = t % 3.9 > 3.75;
      for (const s of [-1, 1]) { const ex = x + s * 18, ey = y - 3;
        if (heureux || CHAT.comble && !CHAT.main) { for (let i = -7; i <= 7; i++) R(c, ex + i, ey + 2 - Math.round((1 - (i * i) / 49) * 5), 1, 2, F); }
        else if (cl) R(c, ex - 7, ey, 15, 2, F);
        else { ell(c, ex, ey, 9, 9, F); ell(c, ex, ey, 8, 8, '#a5d65c'); ell(c, ex, ey + 3, 6, 4, '#c9ec85'); const vx = Math.max(-3, Math.min(3, (CHAT.mx - ex) / 12)), vy = Math.max(-2, Math.min(2, (CHAT.my - ey) / 16)); ell(c, ex + vx, ey + vy, CHAT.fache ? 1 : 4, 6, '#1a0f16'); R(c, ex + vx - 3, ey + vy - 4, 3, 3, '#ffffff'); R(c, ex + vx + 2, ey + vy + 2, 1, 1, '#ffffff'); if (CHAT.fache) { poly(c, [[ex - s * 11, ey - 9], [ex + s * 11, ey - 11], [ex + s * 11, ey - 9], [ex - s * 11, ey - 2]], O); trait(c, ex - s * 10, ey - 2, ex + s * 9, ey - 8, F, 2); } } }
      poly(c, [[x - 4, y + 6], [x + 5, y + 6], [x + 1, y + 11]], '#d9606b'); R(c, x - 3, y + 6, 7, 1, P); R(c, x, y + 11, 1, 3, F);
      for (const s of [-1, 1]) { R(c, x + s, y + 14, 1, 1, F); R(c, x + s * 2, y + 15, 1, 1, F); R(c, x + s * 3, y + 15, 1, 1, F); R(c, x + s * 4, y + 14, 1, 1, F); for (const [a, b] of [[11, 5], [14, 13], [17, 21]]) trait(c, x + s * 15, y + a, x + s * 47, y + b + Math.round(Math.sin(t * 2 + b) * 0.8), '#fff8ea'); }
      if (heureux) for (const s of [-1, 1]) { c.globalAlpha = 0.6; ell(c, x + s * 27, y + 9, 5, 3, P); c.globalAlpha = 1; }
      // endroit demandé
      if (CHAT.cible && !(heureux && CHAT.main)) { const [zx, zy] = CHAT.zones()[CHAT.cible], q = 9 + Math.sin(t * 4) * 1.5; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + t; R(c, zx + Math.cos(a) * q - 1, zy + Math.sin(a) * q - 1, 2, 2, i % 2 ? '#ffffff' : '#ffe08a'); } }
      CHAT.coeurs.forEach((k) => sprite(c, COEUR, { R: '#ff5f7f', w: '#ffd0da' }, k.x + Math.sin(k.v * 5 + k.p) * 3, k.y - (1.5 - k.v) * 26));
      // la main de Lala
      const hx = Math.round(CHAT.mx), hy = Math.round(CHAT.my), S = LP.S, D = '#a3603c';
      R(c, hx - 11, hy + 30, 23, H, '#173c78'); R(c, hx - 10, hy + 30, 21, H, LP.B); R(c, hx - 11, hy + 30, 23, 4, '#5a93ea'); R(c, hx - 8, hy + 22, 17, 8, D); R(c, hx - 7, hy + 22, 15, 8, S);
      poly(c, [[hx - 9, hy + 24], [hx - 17, hy + 15], [hx - 14, hy + 11], [hx - 8, hy + 15]], D); poly(c, [[hx - 8, hy + 23], [hx - 15, hy + 15], [hx - 13, hy + 13], [hx - 7, hy + 17]], S);
      R(c, hx - 11, hy + 9, 23, 15, D); R(c, hx - 10, hy + 9, 21, 14, S); [[-10, 3], [-5, 0], [0, 1], [5, 5]].forEach(([a, b], i) => { const g = heureux && CHAT.main ? Math.round(Math.sin(t * 14 + i) * 1) : 0; R(c, hx + a - 1, hy + b + g, 7, 11, D); R(c, hx + a, hy + b - 1 + g, 5, 1, D); R(c, hx + a, hy + b + g, 5, 12, S); R(c, hx + a + 1, hy + b + 1 + g, 3, 2, '#ffd9c4'); }); R(c, hx - 8, hy + 16, 17, 1, LP.s);
    },
  };

  // ---------- Scène ECRIT : Ex à son bureau, filmé de dos ----------
  const ECRIT = {
    t0: null, t1: 0,
    feuille() { const y = Math.round(H * 0.5); return [Math.round(W * 0.6) + 15, y + 25]; },
    init() {
      const [cv, c] = toile(W, H), y = Math.round(H * 0.5); ECRIT.t0 = null;
      R(c, 0, 0, W, H, '#33203a'); for (let i = 0; i < W; i += 12) { R(c, i, 0, 5, y, '#3b2643'); } R(c, 0, y - 18, W, 2, '#24162b');
      // fenêtre sur les toits de Paris
      const fx = 8, fy = y - 104, fw = 54, fh = 74, [v, vc] = toile(fw, fh); degrade(vc, fw, fh, ['#0b0a24', '#1a1542', '#3b2a66', '#7a4a7c']); ell(vc, 12, 13, 6, 6, '#fff3cf'); ell(vc, 15, 11, 5, 5, '#141136');
      for (let i = 0; i < 48; i++) { const l = i > 40 ? 9 : i > 28 ? 5 + (i - 28) * 0.3 : 1 + i * 0.14; R(vc, 38 - l, fh - 58 + i, Math.max(1, l * 2 | 0), 1, i % 3 ? '#c98a3a' : '#ffcf6b'); if (i > 30) R(vc, 38 - l * 0.4, fh - 58 + i, l * 0.8 | 0, 1, '#4a3160'); } R(vc, 34, fh - 31, 8, 2, '#ffe08a');
      const r = alea(9); let q = -2; while (q < fw) { const l = 9 + (r() * 9 | 0), h = 9 + (r() * 9 | 0); R(vc, q, fh - h, l, h, '#2a2348'); poly(vc, [[q, fh - h], [q + 2, fh - h - 5], [q + l - 2, fh - h - 5], [q + l, fh - h]], '#3f4a72'); R(vc, q + 3, fh - h - 8, 2, 4, '#7a4238'); if (r() > 0.4) R(vc, q + 4, fh - h + 3, 2, 3, '#ffcf6b'); q += l; }
      R(c, fx - 3, fy - 3, fw + 6, fh + 6, '#5b3426'); c.drawImage(v, fx, fy); R(c, fx + fw / 2 - 1, fy, 2, fh, '#5b3426'); R(c, fx, fy + 26, fw, 2, '#5b3426'); R(c, fx - 6, fy + fh + 3, fw + 12, 3, '#7a4a34');
      // étagère de livres et cadres
      const ex = W - 50; for (const [k, g] of [[y - 88, 5], [y - 58, 17]]) { const a = alea(g); let b = ex + 2; while (b < W - 5) { const l = 3 + (a() * 3 | 0), h = 13 + (a() * 8 | 0); R(c, b, k - h, l, h, ['#8f2f3a', '#2f5f6b', '#c98a3a', '#5a4a86', '#3f6a4a', '#d9c6a0'][a() * 6 | 0]); R(c, b, k - h + 3, l, 1, '#e8c987'); b += l + (a() > 0.85 ? 4 : 0); } R(c, ex, k, 50, 3, '#7a4a34'); R(c, ex, k + 3, 50, 1, '#3a2118'); }
      // bureau vu d'un peu haut
      R(c, 0, y, W, 52, '#7d4a30'); R(c, 0, y, W, 2, '#a96b46'); for (let i = 0; i < 6; i++) R(c, (i * 37) % W, y + 7 + i * 8, 40, 1, '#6b3d27'); R(c, 0, y + 52, W, 5, '#5a3222'); R(c, 0, y + 57, W, H, '#221428'); for (let i = 0; i < W; i += 20) R(c, i, y + 57, 1, H, '#2c1b33');
      for (const [a, b] of [[8, 34], [20, 41], [W - 14, 44]]) { ell(c, a, y + b, 4, 3, '#cdb98c'); ell(c, a, y + b - 1, 3, 2, '#f1e2bd'); R(c, a - 1, y + b, 2, 1, '#b39c6c'); } // brouillons froissés
      const [px, py] = ECRIT.feuille(); poly(c, [[px - 14, py - 14], [px + 15, py - 15], [px + 18, py + 14], [px - 13, py + 15]], '#4a2a1a'); poly(c, [[px - 15, py - 15], [px + 14, py - 16], [px + 17, py + 13], [px - 14, py + 14]], '#f0dcab'); poly(c, [[px + 14, py - 16], [px + 12, py - 16], [px + 15, py + 13], [px + 17, py + 13]], '#d9bf86');
      R(c, W - 11, y + 8, 8, 8, '#1a1220'); R(c, W - 10, y + 6, 6, 2, '#3a2c44'); R(c, W - 10, y + 10, 2, 3, '#5a4a6a');
      bakes.ecrit = cv;
    },
    draw(c, t) {
      if (ECRIT.t0 === null) ECRIT.t0 = t; const e = t - ECRIT.t0, y = Math.round(H * 0.5), [px, py] = ECRIT.feuille(); c.drawImage(bakes.ecrit, 0, 0);
      // lignes déjà écrites puis celle en cours
      const L = Math.min(6.98, 1.4 + e * 0.75), n = L | 0; let mx = 0, my = 0;
      for (let i = 0; i <= n; i++) { const l = 23 - (i * 5) % 7, p = i < n ? 1 : L - n, yy = py - 11 + i * 3.4; for (let k = 0; k < l * p; k++) if (k % 6 !== 5) R(c, px - 11 + k + i * 0.3, yy + (k % 3 === 1 ? -1 : 0) * (k % 2), 1, 1, '#4a2a16'); mx = px - 11 + l * p; my = yy; }
      // bougie
      const bx = 14, by = y + 20, f = Math.round(Math.sin(t * 11) + Math.sin(t * 17) * 0.6); ell(c, bx + 2, by + 3, 7, 2, '#c98a3a'); R(c, bx, by - 13, 5, 15, '#f3e6cb'); R(c, bx + 4, by - 13, 1, 15, '#cdb58a'); R(c, bx + 2, by - 15, 1, 2, '#2a1a12'); ell(c, bx + 2, by - 19, 2, 3, '#ff9d3c'); R(c, bx + 2, by - 23 - (f > 0 ? 1 : 0), 1, 3, '#ffcf6b'); R(c, bx + 2, by - 19, 1, 3, '#fff6d0');
      // Ex, de dos
      const cx = Math.round(W * 0.36), b = Math.sin(t * 1.5) > 0 ? 0 : 1, hy = y + 6 + b, T = '#1f6a78', T2 = '#164f5c', T3 = '#2f8696', C = '#2a1a18', C2 = '#4a302a', S = '#dba077';
      poly(c, [[cx - 11, y + 24], [cx + 12, y + 24], [cx + 30, y + 36], [cx + 33, H], [cx - 32, H], [cx - 29, y + 36]], T); poly(c, [[cx - 29, y + 36], [cx - 24, y + 33], [cx - 25, H], [cx - 32, H]], T2); R(c, cx, y + 40, 1, H, T2); R(c, cx - 9, y + 24, 20, 3, T3);
      R(c, cx - 6, hy + 11, 14, 11, S); R(c, cx - 6, hy + 11, 14, 4, '#b97a55'); R(c, cx - 15, hy, 3, 7, S); R(c, cx + 14, hy, 3, 7, S);
      ell(c, cx, hy - 3, 14, 15, C); const a = alea(4); for (let i = 0; i < 13; i++) { const q = i / 13 * 6.283; ell(c, cx + Math.cos(q) * 13, hy - 5 + Math.sin(q) * 13, 4, 4, C); } for (let i = 0; i < 26; i++) { const q = a() * 6.283, d = Math.sqrt(a()) * 13, X = cx + Math.cos(q) * d, Y = hy - 5 + Math.sin(q) * d; R(c, X, Y, 3, 1, C2); R(c, X + 3, Y + 1, 1, 2, C2); } R(c, cx - 16, hy - 10, 2, 8, '#b5703f');
      // bras droit, main et plume d'oie
      const ax = cx + 29, ay = y + 42, kx = Math.max(cx + 40, px - 8), ky = py + 27, g = Math.round(Math.sin(t * 16)); for (const [r, col] of [[8, T2], [7, T]]) { for (let i = 0; i <= 12; i++) { ell(c, ax + (kx - ax) * i / 12, ay + (ky - ay) * i / 12, r, r, col); } for (let i = 0; i <= 14; i++) ell(c, kx + (mx + 4 - kx) * i / 14, ky + (my + 9 - ky) * i / 14, r - 2 - i * 0.12, Math.round(r - 2 - i * 0.12), col); }
      ell(c, mx + 4, my + 5 + (g > 0 ? 1 : 0), 4, 3, S); R(c, mx + 1, my + 3, 3, 2, S);
      for (let i = 0; i < 26; i++) { const X = mx + 1 + i * 0.72 + Math.sin(i / 9) * 2 + g * i / 30, Y = my - i; if (i < 8) R(c, X, Y, 1, 1, '#8a6a3c'); else { const l = Math.sin((i - 7) / 19 * Math.PI) * 5 + 1; R(c, X - l * 0.6, Y, Math.max(1, l * 1.5 | 0), 1, i % 4 ? '#f7efdd' : '#d9c6a0'); R(c, X, Y, 1, 1, '#b9a37c'); } }
      // dossier de chaise
      const dy = y + 74; R(c, cx - 25, dy, 52, 5, '#6b3d27'); R(c, cx - 25, dy, 52, 1, '#a96b46'); for (let i = 0; i < 5; i++) R(c, cx - 23 + i * 11, dy + 5, 4, H, '#54301f');
      c.globalAlpha = 0.24; R(c, 0, 0, W, H, '#120a24'); c.globalAlpha = 1; lueur(c, bx + 2, by - 17, 74 + f * 2, '#ffa64a', 0.42); lueur(c, px, py, 34, '#ffb84a', 0.2);
    },
  };

  // ---------- Petites toiles de l'appli ----------
  function casier(c, w, h, t, s) { // s : {secousse, coups, ouvert}
    R(c, 0, 0, w, h, '#123238'); const cx = w >> 1, cw = 30, bw = 58, bh = h - 29, bx = cx - (bw >> 1), by = 20;
    R(c, 0, 0, w, 16, '#0c2328'); R(c, 0, 16, w, 1, '#ffcf6b'); han(c, '行李', 6, -1, '#ffcf6b', 13); const jp = mot('ロッカー', '#7dd8c8', 11, CJK, '400'); c.drawImage(jp, w - jp.width - 5, 0);
    const porte = (x, y, l, k, n, vert) => { R(c, x, y, l, k, '#0b2025'); R(c, x + 1, y + 1, l - 2, k - 2, '#3f8f8a'); R(c, x + 1, y + 1, l - 2, 1, '#6fc0b5'); R(c, x + 1, y + 1, 1, k - 2, '#6fc0b5'); c.drawImage(mot(n, '#0b2025', 8), x + 4, y + 4); R(c, x + l - 7, y + 5, 3, 3, vert ? '#7dff9a' : '#ff6a5a'); R(c, x + l - 7, y + k - 12, 3, 5, '#ffcf6b'); };
    const k = Math.floor(bh / 3); let n = 4; for (let col = 0; col < 2; col++) for (let i = 0; i < 3; i++) porte(col ? bx + bw + 2 : bx - cw - 2, by + i * k, cw, k - 2, '0' + ((n++ % 8) + 1), i !== 1);
    const o = Math.round(s.secousse * Math.sin(t * 60) * 2); const f = 0.5 + 0.5 * Math.sin(t * 2.3);
    lueur(c, cx, by + bh / 2, 54, '#ffb84a', 0.25 + f * 0.2 + s.coups * 0.08);
    R(c, bx - 1, by - 1, bw + 2, bh, '#ffcf6b'); R(c, bx, by, bw, bh - 2, s.ouvert ? '#ffe9a8' : '#0b2025');
    if (s.ouvert) { for (let i = 0; i < 9; i++) { const p = (t * 0.3 + i / 9) % 1; R(c, bx + 6 + (i * 37) % (bw - 12), by + bh - 6 - p * (bh - 12), 1, 2, '#ffffff'); } lueur(c, cx, by + bh / 2, 60, '#ffd98a', 0.6); R(c, bx + bw, by, 7, bh - 2, '#c04a5a'); R(c, bx + bw + 6, by + 2, 1, bh - 6, '#7a2438'); }
    else { const x = bx + 1 + o; R(c, x, by + 1, bw - 2, bh - 4, '#c04a5a'); R(c, x, by + 1, bw - 2, 1, '#ef8f8f'); R(c, x, by + 1, 1, bh - 4, '#ef8f8f'); R(c, x + bw - 3, by + 1, 1, bh - 4, '#8a2c42');
      const m = mot('09', '#fff3dc', 16); c.drawImage(m, cx - (m.width >> 1) + 1 + o, by + 10); for (let i = 0; i < 4; i++) R(c, x + 14, by + bh - 20 + i * 3, bw - 30, 1, '#8a2c42');
      const cy = by + 40; R(c, cx - 6 + o, cy - 6, 2, 7, '#d8d4e6'); R(c, cx + 5 + o, cy - 6, 2, 7, '#d8d4e6'); R(c, cx - 5 + o, cy - 8, 11, 2, '#d8d4e6'); R(c, cx - 8 + o, cy, 17, 13, '#ffcf6b'); R(c, cx - 8 + o, cy + 11, 17, 2, '#c98a2f'); R(c, cx - 1 + o, cy + 4, 3, 3, '#5a3a10'); R(c, cx + o, cy + 6, 1, 3, '#5a3a10');
      R(c, bx + 8, by + bh - 4, bw - 16, 1, f > 0.4 ? '#fff0b8' : '#ffcf6b'); }
    R(c, 0, h - 8, w, 8, '#0c2328'); R(c, 0, h - 8, w, 1, '#2a5a60');
  }
  const DAME = ["S..............", ".S....HHHH.....", "..S..HHHHHH....", "..SS.HHSSSH....", "...S.HSESES....", "...SHHSSSSS....", "....SHHSSS.....", ".....YYSYY.SS..", ".....YYYYYSS...", "......YYYY.....", "......YYYY.....", ".....YYYYYY....", "....YYYYYYYY...", "...YYYyYYyYYY..", "..YYYyYYYyYYYY.", "..YYYYYYYYYYY..", ".....SS..SS....", ".....SS...SS...", "....SS.....SS..", "....OO......OO."];
  const LUI = ["..............S", ".....CCCC....S.", "....CCCCCC..S..", "....CSSSCC.SS..", "....SESESC.W...", "....SSSSSCWW...", ".....SSSSWW....", ".SS.WWTWWW.....", "...SWWTWWW.....", "....WWTWW......", "....WWTWW......", "....WWWWW......", "....NNNNN......", "....NNNNN......", "....NN.NN......", "...NN...NN.....", "...NN...NN.....", "..NN.....NN....", "..NN.....NN....", "..OOO....OOO..."];
  const DP = { ...LP, Y: '#ffd83f', y: '#e0a81f', O: '#f3efe6' }, UP = { S: '#dba077', E: '#241521', C: '#1f1518', W: '#ffffff', T: '#1d1330', N: '#26204a', O: '#120d1f' };
  let bal = null;
  function danse(c, w, h, t) {
    if (!bal || bal.w !== w) { const [cv, x] = toile(w, h); degrade(x, w, h, ['#1a1450', '#2f1f7a', '#54309c', '#8a4ab0', '#c86aa8']); const s = h - 22; colline(x, w, s - 8, 26, '#2a1c66', 1); const r = alea(8); R(x, 0, s - 14, w, 14, '#1d1548'); for (let i = 0; i < 90; i++) R(x, r() * w, s - 14 + r() * 13, 1, 1, ['#ffcf6b', '#ff9d6b', '#ffffff', '#c9a8ff'][r() * 4 | 0]); R(x, 0, s, w, 22, '#2a2258'); R(x, 0, s, w, 1, '#6a58a8'); const l = w - 22; const y = 38; R(x, l, y + 11, 3, s - y - 7, '#8a7fc0'); R(x, l - 2, s + 2, 7, 3, '#8a7fc0'); R(x, l - 3, y + 10, 9, 2, '#8a7fc0'); R(x, l - 3, y, 9, 10, '#fff6d8'); R(x, l - 1, y - 3, 5, 3, '#8a7fc0'); bal = { w, cv, s, l, y }; }
    c.drawImage(bal.cv, 0, 0); etoiles(c, w, h * 0.45, t, 22); lueur(c, bal.l + 1, bal.y + 5, 30, '#ffe9b0', 0.5);
    const b = Math.floor(t * 2.2), dx = Math.round(Math.sin(t * 1.1) * 5), cx = (w >> 1) - 10 + dx, y = bal.s - 10, inv = (b >> 2) % 2 === 1;
    c.globalAlpha = 0.35; R(c, cx - 15, y + 19, 34, 2, '#0d0a26'); c.globalAlpha = 1;
    sprite(c, DAME, DP, inv ? cx + 1 : cx - 15, y - (b % 2), inv); sprite(c, LUI, UP, inv ? cx - 14 : cx + 1, y - ((b + 1) % 2), inv);
    const g = mot('LALA LAND', '#ffcf6b', 8); c.drawImage(g, (w - g.width >> 1), 8);
  }
  const ICONES = {
    1: ["", "...CCCCCCCCCC...", "...C........C...", "...C.C....C.C...", "...C...CC...C...", "...C..C..C..C...", "...C..CCCC..C...", "...C..CCCC..C...", "...C..CCCC..C...", "...C........C...", "...C.CCCCCC.C...", "...C........C...", "...CCCCCCCCCC...", "....CC....CC...."],
    2: ["", "", "", ".CCCCCCCCCCCCCC.", ".CC..........CC.", ".C.C........C.C.", ".C..C......C..C.", ".C...C....C...C.", ".C....CCCC....C.", ".C.....CC.....C.", ".C............C.", ".C............C.", ".CCCCCCCCCCCCCC."],
    3: ["", ".............CC.", "...........CCCC.", ".........CCCCC..", "........CCCCC...", ".......CCCCC....", "......CCCCC.....", "......CCCC......", ".....CCCC.......", ".....CC.........", "....C...........", "...C............", "", ".CCCCCCCCCC....."],
    0: ["", ".....CCCCC......", "....CCCCCCC.....", "...CCC...CCC....", "...CC.....CC....", "..........CC....", ".........CCC....", "........CCC.....", ".......CCC......", ".......CC.......", ".......CC.......", "................", ".......CC.......", ".......CC......."],
    retour: ["", "", ".....CC.....", "....CC......", "...CC.......", "..CCCCCCCCC.", "..CCCCCCCCC.", "...CC.......", "....CC......", ".....CC....."],
    maison: ["", ".....CC.....", "....CCCC.C..", "...CC..CCC..", "..CC....CC..", ".CC......CC.", "CCCCCCCCCCCC", "..CC....CC..", "..CC.CC.CC..", "..CC.CC.CC..", "..CC.CC.CC.."],
    son: ["", "....C.......", "...CC..C....", ".CCCC...C...", ".CCCC.C.C...", ".CCCC.C.C...", ".CCCC.C.C...", ".CCCC...C...", "...CC..C....", "....C......."],
    muet: ["", "....C.......", "...CC.......", ".CCCC.C...C.", ".CCCC..C.C..", ".CCCC...C...", ".CCCC..C.C..", ".CCCC.C...C.", "...CC.......", "....C......."],
  };
  const EXA = [".....CCCCCC.....", "...CCCCCCCCCC...", "..CCCcCCCcCCCC..", "..CCCCCCCCCCCC..", "..CCSSSSSSSSCC..", "..CSSSSSSSSSSC..", "..CSEESSSSEESC..", "..SSSESSSSESSS..", "..SSSSSSSSSSSS..", "..SSSSSssSSSSS..", "...SCSSSSSSCS...", "...SSCLLLLCSS...", "....SCCCCCCS....", ".....SSSSSS.....", "..TTTTSSSSTTTT..", ".TTTTTTTTTTTTTT."];
  function avatar(c) { R(c, 0, 0, 16, 16, '#ffcf6b'); sprite(c, EXA, { C: '#2a1a18', c: '#4a302a', S: '#dba077', s: '#b97a55', E: '#1d1330', L: '#a8504a', T: '#1f6a78' }, 0, 0); }
  function icone(cv, nom, col) { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); sprite(c, ICONES[nom], { C: col }, 0, 0); }

  // ---------- Ouverture : fond qui s'illumine, boîte cadeau, salle de cinéma ----------
  const OUVRE = { k: 0, t0: -1, bouts: [] };
  Object.assign(OUVRE, {
    init(w, h) { Object.assign(OUVRE, { w, h, k: 0, go: false, bouts: [], cx: w / 2, cy: h * 0.5 }); const a = OUVRE.ang = new Float32Array(w * h), d = OUVRE.dist = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const dx = x - OUVRE.cx, dy = y - OUVRE.cy; a[y * w + x] = Math.atan2(dy, dx); d[y * w + x] = Math.hypot(dx, dy); } OUVRE.img = null; },
    eclate() { OUVRE.go = true; const r = Math.random; for (let i = 0; i < 70; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.6, v = 50 + r() * 130; OUVRE.bouts.push({ x: OUVRE.cx, y: OUVRE.cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: ['#ffcf6b', '#ff7a5c', '#5fb3a6', '#ef5f95', '#fff3dc'][i % 5], s: 1 + (r() * 2 | 0), v: 1.6 + r() * 1.6 }); } },
    draw(c, t, dt) {
      const { w, h, ang, dist } = OUVRE; if (OUVRE.go) OUVRE.k = Math.min(1, OUVRE.k + dt * 1.5); const im = OUVRE.img || (OUVRE.img = c.createImageData(w, h)), p = new Uint32Array(im.data.buffer), rayon = OUVRE.k * Math.hypot(w, h) * 0.6, tr = t * 0.18, N = 14 / (Math.PI * 2);
      const nuit = 0xff2e0f14, nuit2 = 0xff3a1520, r1 = 0xff5e2436, r2 = 0xff451828, bord = 0xff6bcfff; // ABGR
      for (let i = 0; i < p.length; i++) { const d = dist[i], y = (i / w) | 0, x = i % w; if (d < rayon) { p[i] = rayon - d < 3 && OUVRE.k < 1 ? bord : (((ang[i] + tr) * N + 28) | 0) % 2 ? r1 : r2; } else p[i] = (x + y) % 2 && d < 58 + Math.sin(t * 2) * 5 ? nuit2 : nuit; }
      c.putImageData(im, 0, 0); if (OUVRE.k < 1) { c.globalAlpha = 1 - OUVRE.k; etoiles(c, w, h * 0.9, t, 34); c.globalAlpha = 1; }
      OUVRE.bouts = OUVRE.bouts.filter((b) => (b.v -= dt) > 0); for (const b of OUVRE.bouts) { b.vy += 150 * dt; b.x += b.vx * dt; b.y += b.vy * dt; R(c, b.x, b.y, b.s, b.s, b.c); }
    },
  });
  function boite(cv, couvercle) {
    const c = cv.getContext('2d'); c.clearRect(0, 0, 44, 28);
    if (couvercle) { // nœud puis couvercle
      sprite(c, ["..GGGGG......GGGGG..", ".GWGGGGG....GGGGGWG.", ".GWGGOOGG..GGOOGGWG.", ".GGGGOOOGGGGOOOGGGG.", ".GGGGGOOGWWGOOGGGGG.", "..GGGGGGGWGGGGGGGG..", "...GGGGGGGGGGGGGG...", "......OGGGGGGO......", ".......OOOOOO......."], { G: '#ffcf6b', O: '#c07f26', W: '#fff0c4' }, 12, 1);
      R(c, 0, 10, 44, 12, '#e2574c'); R(c, 0, 10, 44, 2, '#ff8a78'); R(c, 0, 20, 44, 2, '#a8323a'); R(c, 40, 12, 4, 8, '#c5404a'); R(c, 18, 10, 8, 12, '#ffcf6b'); R(c, 18, 10, 2, 12, '#ffe6a8'); R(c, 24, 10, 2, 12, '#d9952f');
    } else { R(c, 2, 0, 40, 28, '#d04a48'); R(c, 2, 0, 40, 3, '#8f2832'); R(c, 2, 3, 3, 25, '#e8685c'); R(c, 36, 3, 6, 25, '#b33a42'); R(c, 2, 26, 40, 2, '#8f2832'); R(c, 18, 0, 8, 28, '#ffcf6b'); R(c, 18, 0, 8, 3, '#b87a28'); R(c, 18, 3, 2, 25, '#ffe6a8'); R(c, 24, 3, 2, 25, '#d9952f'); for (const [x, y] of [[9, 8], [13, 17], [8, 22], [30, 7], [32, 16], [29, 22]]) R(c, x, y, 2, 2, '#ff9c8a'); }
  }
  // Petite salle vue de face : l'écran, les rangées, et deux fauteuils dorés bien au milieu.
  function salle(c, t) {
    c.clearRect(0, 0, 84, 31); const p = 0.5 + Math.sin(t * 2.4) * 0.5; R(c, 20, 0, 44, 3, '#fff3dc'); R(c, 20, 3, 44, 1, '#8a7fc0');
    for (let y = 4; y < 20; y++) { const e = 4 + (20 - y) * 1.05; c.globalAlpha = 0.1 + p * 0.09; R(c, 42 - e, y, Math.round(e * 2), 1, '#ffcf6b'); } c.globalAlpha = 1;
    for (let l = 0; l < 3; l++) for (let i = 0; i < 12; i++) { const x = 6 + i * 6, y = 10 + l * 7 - Math.round(Math.abs(i - 5.5) * 0.35), or = l === 1 && (i === 5 || i === 6); if (or) { c.globalAlpha = 0.35 + p * 0.4; R(c, x - 1, y - 1, 7, 7, '#ffcf6b'); c.globalAlpha = 1; } R(c, x, y, 5, 5, or ? '#ffd97f' : '#56449a'); R(c, x, y + 3, 5, 2, or ? '#fff3c4' : '#6d5ab8'); R(c, x, y, 5, 1, or ? '#fffbe6' : '#6d5ab8'); }
  }

  window.PIX = {
    OUVRE, boite, salle, TITRE, RUE, CH, CIEL, CHAT, ECRIT, casier, danse, avatar, icone, bakeTitre, solRue,
    taille(w, h, hs) { W = w; H = h; HS = hs; },
  };
})();
(window.LOTS = window.LOTS || {}).pixels = 'f7167f7c'; // numéro de version, rempli par versions.py
