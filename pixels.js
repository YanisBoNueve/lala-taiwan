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
  const MONDE = 800, HM = 190;
  const RUE = { x: 24, cam: 0, marche: false, bloque: false, the: false, dist: 0, STOP: 262, PORTE: 690, FIN: MONDE };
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
    facade(c, 236, 74, 134, '#5a3a5e', '#42294a', 31); facade(c, 310, 70, 160, '#414070', '#2d2c56', 44); facade(c, 380, 62, 126, '#6a4664', '#4e3250', 51);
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
    // machine à pinces
    R(c, 388, HM - 50, 30, 50, '#ff5f9f'); R(c, 390, HM - 44, 26, 26, '#1d1838'); R(c, 390, HM - 49, 26, 4, '#ffe08a'); for (let i = 0; i < 6; i++) R(c, 391 + i * 4, HM - 23 - (i % 2) * 2, 4, 5 + (i % 2) * 2, ['#ffcf6b', '#8fd6e8', '#ef6f8f'][i % 3]); R(c, 392, HM - 15, 12, 3, '#c63f77'); R(c, 407, HM - 14, 6, 9, '#7a1f4a');
    // temple
    R(c, 440, HM - 14, 124, 14, '#7a7694'); R(c, 436, HM - 6, 132, 6, '#8d8aa8'); R(c, 448, HM - 62, 108, 48, '#7a1c22'); R(c, 486, HM - 50, 32, 36, '#2a0d12'); R(c, 488, HM - 48, 28, 34, '#ffb84a'); R(c, 494, HM - 34, 16, 20, '#c5401d'); R(c, 499, HM - 42, 6, 8, '#ffe08a');
    for (const x of [448, 476, 522, 550]) { R(c, x, HM - 62, 6, 48, '#d23a3a'); R(c, x + 1, HM - 62, 1, 48, '#ff7a63'); for (let k = 0; k < 6; k++) R(c, x + (k % 2 ? 1 : 3), HM - 56 + k * 7, 2, 4, '#ffcf6b'); }
    R(c, 446, HM - 68, 112, 7, '#1f5f7a'); for (let i = 0; i < 14; i++) R(c, 449 + i * 8, HM - 66, 4, 3, i % 2 ? '#ffcf6b' : '#7dd8c8');
    toit(c, 436, HM - 69, 132, '#d9713a', '#b3542a'); R(c, 472, HM - 96, 60, 18, '#7a1c22'); han(c, '平', 484, HM - 97, '#ffe08a', 14); han(c, '安', 504, HM - 97, '#ffe08a', 14); toit(c, 464, HM - 96, 76, '#d9713a', '#b3542a');
    for (const x of [462, 540]) { R(c, x - 1, HM - 112, 4, 2, '#3fae8a'); R(c, x + 1, HM - 114, 3, 2, '#3fae8a'); }
    R(c, 494, HM - 14, 16, 8, '#b8862f'); R(c, 492, HM - 15, 20, 2, '#ffcf6b'); for (let i = 0; i < 3; i++) R(c, 498 + i * 4, HM - 21, 1, 6, '#ff9d6b');
    // banian + scooter
    R(c, 588, HM - 56, 7, 56, '#4a3428'); R(c, 582, HM - 50, 3, 26, '#4a3428'); R(c, 598, HM - 50, 2, 34, '#4a3428'); const r = alea(3); for (let i = 0; i < 90; i++) { const a = r() * 6.3, d = Math.sqrt(r()); R(c, 590 + Math.cos(a) * d * 27, HM - 74 + Math.sin(a) * d * 22, 6, 5, ['#1f5a44', '#2c7a55', '#3f9a66'][r() * 3 | 0]); }
    scooter(c, 606, '#7a8fe0');
    // immeuble de Lala
    facade(c, 640, 110, 178, '#7a4a5e', '#5a3348', 61); R(c, 640, HM - 42, 110, 42, '#5a3348'); R(c, 640, HM - 44, 110, 3, '#c98a55');
    R(c, 686, HM - 38, 26, 38, '#c98a55'); R(c, 688, HM - 36, 22, 36, '#2f6b6b'); R(c, 690, HM - 34, 8, 14, '#ffdf9a'); R(c, 700, HM - 34, 8, 14, '#ffdf9a'); R(c, 706, HM - 17, 2, 3, '#ffcf6b'); R(c, 683, HM - 3, 32, 3, '#8d8aa8');
    R(c, 653, HM - 35, 20, 20, '#c5303a'); han(c, '春', 655, HM - 35, '#ffe08a', 14); R(c, 724, HM - 30, 14, 18, '#8d8aa8'); for (let i = 0; i < 4; i++) R(c, 726, HM - 28 + i * 4, 10, 2, '#4a4664');
    facade(c, 750, 50, 140, '#3b3a68', '#2a2a50', 77);
    return cv;
  }
  function bakeFondRue() {
    const [s, sc] = toile(W, H); degrade(sc, W, H, ['#0d0a26', '#17103a', '#2a1a55', '#52307c', '#8a4a86', '#8a4a86']);
    const LG = 330, [v, c] = toile(LG, 210); immeubles(c, LG, 210, 30, 78, '#2d1f55', 19, 0.22); tour(c, 118, 206, 8); immeubles(c, LG, 210, 16, 44, '#241848', 23, 0.3);
    return { s, v };
  }
  const VEND = ["...WWWWWW...", "..WWWWWWWW..", "..DDDDDDDD..", "..DSSSSSSD..", "..SSESSESS..", "..SSESSESS..", "..SMSSSSMS..", "...SSLLSS...", "....SSSS....", "..GGWWWWGG..", ".GGGWWWWGGG.", ".SGGWWWWGGS.", ".S.GWWWWG.S."], VP = { ...LP, D: '#1d1622', W: '#ffffff', G: '#2f9e8a' };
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
      for (const x of [462, 512, 540]) if (ici(x)) { const y = sol - 60; lueur(c, X(x) + 3, y + 5, 16, '#ff5a3c', 0.4); R(c, X(x), y, 8, 9, '#e2362f'); R(c, X(x) + 2, y, 2, 9, '#ff8a5c'); R(c, X(x) + 1, y - 1, 6, 1, '#ffcf6b'); R(c, X(x) + 1, y + 9, 6, 1, '#ffcf6b'); }
      if (ici(270, 60)) { sprite(c, VEND, VP, X(284), sol - 31 + (Math.sin(t * 2.4) > 0.3 ? -1 : 0)); R(c, X(278), sol - 18, 26, 3, '#c98a55'); lueur(c, X(279), sol - 38, 34, '#ffcf7a', 0.28); }
      if (ici(348, 60)) { lueur(c, X(348), sol - 38, 30, '#ffcf7a', 0.25); for (let i = 0; i < 6; i++) { const p = (t * 0.35 + i / 6) % 1; c.globalAlpha = (1 - p) * 0.6; R(c, X(338 + i * 4) + Math.sin(t * 2 + i) * 4, sol - 26 - p * 42, 3 + (p * 4 | 0), 2 + (p * 3 | 0), '#a5e67a'); c.globalAlpha = 1; } }
      if (ici(403)) { const px = X(402) + Math.round(Math.sin(t) * 8), py = sol - 44; R(c, px, py, 1, 7, '#ddd'); R(c, px - 2, py + 7, 5, 1, '#ddd'); R(c, px - 2, py + 8, 1, 2, '#ddd'); R(c, px + 2, py + 8, 1, 2, '#ddd'); lueur(c, X(403), sol - 30, 24, '#ff5f9f', 0.35); }
      if (ici(502, 70)) for (let i = 0; i < 5; i++) { const p = (t * 0.25 + i / 5) % 1; c.globalAlpha = (1 - p) * 0.4; R(c, X(500) + Math.sin(t + i * 2) * 5, sol - 22 - p * 40, 3 + p * 5 | 0, 3, '#d9d2ea'); c.globalAlpha = 1; }
      if (ici(612)) { const x = X(608), y = sol - 17, q = Math.sin(t * 2) > 0 ? 0 : 1; sprite(c, ["C...C...", "CCCCC..q", "CECEC..q", "CCCCCCCC", ".CWWCCC.", ".C.C.CC."], { C: '#f0a24a', E: '#241521', W: '#fff3dc', q: '#f0a24a' }, x, y); if (q) R(c, x + 8, y, 1, 2, '#f0a24a'); }
      if (ici(699, 60)) lueur(c, X(699), sol - 26, 32, '#ffcf7a', 0.35);
      const clig = Math.sin(t * 13) > -0.85 || Math.sin(t * 0.7) < 0.5; if (!clig && ici(166)) R(c, X(158), sol - 128, 16, 31, 'rgba(20,10,30,.6)');
      lueur(c, X(112), sol - 82, 24, '#3dff9a', 0.16); if (clig) lueur(c, X(166), sol - 112, 28, '#ff4fc8', 0.24);
      // trottoir puis bitume mouillé avec reflets
      R(c, 0, sol, W, 9, '#54496f'); R(c, 0, sol, W, 1, '#8478a3'); for (let x = -(cam % 14); x < W; x += 14) R(c, x, sol + 1, 1, 8, '#43395c'); R(c, 0, sol + 9, W, 2, '#2a2140');
      R(c, 0, sol + 11, W, H - sol, '#15102a');
      c.globalAlpha = 0.42; for (let y = 0; y < H - sol - 11; y++) { const o = Math.round(Math.sin(y * 0.6 + t * 2.2) * (0.6 + y * 0.03)); c.drawImage(c.canvas, 0, Math.max(0, sol - 2 - Math.round(y * 1.9)), W, 1, o, sol + 11 + y, W, 1); } c.globalAlpha = 1;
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
    if (!bal || bal.w !== w) { const [cv, x] = toile(w, h); degrade(x, w, h, ['#1a1450', '#2f1f7a', '#54309c', '#8a4ab0', '#c86aa8']); const s = h - 22; colline(x, w, s - 8, 26, '#2a1c66', 1); const r = alea(8); R(x, 0, s - 14, w, 14, '#1d1548'); for (let i = 0; i < 90; i++) R(x, r() * w, s - 14 + r() * 13, 1, 1, ['#ffcf6b', '#ff9d6b', '#ffffff', '#c9a8ff'][r() * 4 | 0]); R(x, 0, s, w, 22, '#2a2258'); R(x, 0, s, w, 1, '#6a58a8'); const l = w - 22; R(x, l, s - 58, 3, 62, '#8a7fc0'); R(x, l - 2, s + 2, 7, 3, '#8a7fc0'); R(x, l - 3, s - 60, 9, 2, '#8a7fc0'); R(x, l - 3, s - 70, 9, 10, '#fff6d8'); R(x, l - 1, s - 73, 5, 3, '#8a7fc0'); bal = { w, cv, s, l }; }
    c.drawImage(bal.cv, 0, 0); etoiles(c, w, h * 0.45, t, 22); lueur(c, bal.l + 1, bal.s - 65, 34, '#ffe9b0', 0.5);
    const b = Math.floor(t * 2.2), dx = Math.round(Math.sin(t * 1.1) * 5), cx = (w >> 1) - 10 + dx, y = bal.s - 10, inv = (b >> 2) % 2 === 1;
    c.globalAlpha = 0.35; R(c, cx - 15, y + 19, 34, 2, '#0d0a26'); c.globalAlpha = 1;
    sprite(c, DAME, DP, inv ? cx + 1 : cx - 15, y - (b % 2), inv); sprite(c, LUI, UP, inv ? cx - 14 : cx + 1, y - ((b + 1) % 2), inv);
    const g = mot('LALA LAND', '#ffcf6b', 8); c.drawImage(g, (w - g.width >> 1), 10);
  }
  const ICONES = {
    1: ["", "...CCCCCCCCCC...", "...C........C...", "...C.C....C.C...", "...C...CC...C...", "...C..C..C..C...", "...C..CCCC..C...", "...C..CCCC..C...", "...C..CCCC..C...", "...C........C...", "...C.CCCCCC.C...", "...C........C...", "...CCCCCCCCCC...", "....CC....CC...."],
    2: ["", "", "", ".CCCCCCCCCCCCCC.", ".CC..........CC.", ".C.C........C.C.", ".C..C......C..C.", ".C...C....C...C.", ".C....CCCC....C.", ".C.....CC.....C.", ".C............C.", ".C............C.", ".CCCCCCCCCCCCCC."],
    3: ["", ".............CC.", "...........CCCC.", ".........CCCCC..", "........CCCCC...", ".......CCCCC....", "......CCCCC.....", "......CCCC......", ".....CCCC.......", ".....CC.........", "....C...........", "...C............", "", ".CCCCCCCCCC....."],
    son: ["", "....C.......", "...CC..C....", ".CCCC...C...", ".CCCC.C.C...", ".CCCC.C.C...", ".CCCC.C.C...", ".CCCC...C...", "...CC..C....", "....C......."],
    muet: ["", "....C.......", "...CC.......", ".CCCC.C...C.", ".CCCC..C.C..", ".CCCC...C...", ".CCCC..C.C..", ".CCCC.C...C.", "...CC.......", "....C......."],
  };
  const EXA = [".....CCCCCC.....", "...CCCCCCCCCC...", "..CCCcCCCcCCCC..", "..CCCCCCCCCCCC..", "..CCSSSSSSSSCC..", "..CSSSSSSSSSSC..", "..CSEESSSSEESC..", "..SSSESSSSESSS..", "..SSSSSSSSSSSS..", "..SSSSSssSSSSS..", "...SCSSSSSSCS...", "...SSCLLLLCSS...", "....SCCCCCCS....", ".....SSSSSS.....", "..TTTTSSSSTTTT..", ".TTTTTTTTTTTTTT."];
  function avatar(c) { R(c, 0, 0, 16, 16, '#ffcf6b'); sprite(c, EXA, { C: '#2a1a18', c: '#4a302a', S: '#dba077', s: '#b97a55', E: '#1d1330', L: '#a8504a', T: '#1f6a78' }, 0, 0); }
  function icone(cv, nom, col) { const c = cv.getContext('2d'); c.clearRect(0, 0, cv.width, cv.height); sprite(c, ICONES[nom], { C: col }, 0, 0); }

  window.PIX = {
    TITRE, RUE, CH, CIEL, casier, danse, avatar, icone, bakeTitre, solRue,
    taille(w, h, hs) { W = w; H = h; HS = hs; },
  };
})();
