// Toutes les illustrations, dessinées en code : objets, héros, ennemis, décors, forge, icônes.
window.ART = (() => {
  const { ERAS, WORLDS } = window.D;
  const INK = '#14101f';
  const TAU = Math.PI * 2;

  /* ---------- Briques ---------- */
  function path(c, points) { c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); }
  function shape(c, fill, points, w = 3) { path(c, points); c.fillStyle = fill; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } }
  function oval(c, fill, x, y, rx, ry = rx, w = 3, a = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fillStyle = fill; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } }
  function box(c, fill, x, y, wd, ht, r = 3, w = 3) { c.beginPath(); c.roundRect(x, y, wd, ht, r); c.fillStyle = fill; c.fill(); if (w) { c.lineWidth = w; c.strokeStyle = INK; c.stroke(); } }
  // Membre ou manche : trait épais avec son contour.
  function limb(c, color, points, width) {
    c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
    c.lineWidth = width + 5; c.strokeStyle = INK; c.stroke(); c.lineWidth = width; c.strokeStyle = color; c.stroke();
  }
  function arc(c, color, x, y, r, from, to, width, ink = true) {
    c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, from, to);
    if (ink) { c.lineWidth = width + 4; c.strokeStyle = INK; c.stroke(); }
    c.lineWidth = width; c.strokeStyle = color; c.stroke();
  }
  function glow(c, color, x, y, r, alpha = 'aa') { if (color.length === 4) color = '#' + [...color.slice(1)].map(h => h + h).join(''); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color + alpha); g.addColorStop(1, color + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  const shade = (hex, k) => '#' + [1, 3, 5].map(i => { const v = parseInt(hex.substr(i, 2), 16); return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('');
  const eraColor = era => ERAS[era][1];

  /* ---------- Armes : la poignée est à (0,0), la pointe vers la droite ---------- */
  const STYLE = ['smash', 'slash', 'shoot', 'shoot', 'shoot', 'slash', 'slash', 'shoot', 'thrust', 'slash'];
  const MUZZLE = [0, 0, 44, 40, 30, 0, 0, 40, 0, 0];
  const SHOT = [null, null, '#ffb347', '#ffe14d', '#ff4d6d', null, null, '#7c8cff', null, null];
  const METAL = ['#8f8a80', '#dfe6f5', '#c98a54', '#565d75', '#e9ecf8', '#4b2a7a', '#2c6d78', '#3a447a', '#5a2a20', '#fff3c4'];
  const BASE = ['#8a6644', '#c9d2e6', '#27406b', '#59643c', '#e9ecf8', '#4b2a7a', '#1d5b63', '#232a52', '#3b1d18', '#fff3c4'];
  // Modèles 1 et 2 : haches et lances pour les ères de mêlée, fusils longs et lance-projectiles pour les autres.
  function otherWeapon(c, era, t, v) {
    const col = eraColor(era), m = METAL[era], wood = era < 3 ? '#8a5a34' : shade(m, -.35);
    if (era >= 5) glow(c, col, 34, 0, 30, '66');
    if (STYLE[era] === 'shoot') {
      if (v === 1) { shape(c, wood, [[-16, -3], [4, -6], [4, 4], [-4, 6], [-14, 12], [-18, 9]]); box(c, m, 2, -5, 32, 8, 2, 2.5); box(c, shade(m, .25), 32, -3, 24, 4, 1, 2); box(c, col, 8, -13, 18, 6, 3, 2); oval(c, '#fff', 26, -10, 2.5, 2.5, 1.5); shape(c, col, [[10, 3], [17, 3], [19, 13], [12, 13]], 2); }
      else { box(c, m, -14, -11, 46, 17, 7); box(c, col, -6, -13, 8, 21, 2, 2); box(c, col, 14, -13, 8, 21, 2, 2); oval(c, shade(m, -.4), 34, -2.5, 6, 11, 3); oval(c, col, 35, -2.5, 3, 6, 0); box(c, wood, -2, 5, 8, 11, 2, 2); }
    } else if (v === 1) {
      limb(c, wood, [[-12, 0], [36, 0]], 6); shape(c, col, [[24, -4], [30, -20], [46, -14], [50, -2], [36, -4]]); shape(c, m, [[24, 4], [30, 16], [40, 13], [44, 3], [34, 4]]); oval(c, '#ffd35a', 31, 0, 4, 4, 2); limb(c, col, [[-8, -3], [-8, 3]], 3);
    } else {
      limb(c, wood, [[-22, 0], [42, 0]], 5); shape(c, m, [[38, -5], [62, 0], [38, 5], [43, 0]]); shape(c, col, [[40, -3], [30, -12], [34, -2]], 2); shape(c, col, [[40, 3], [30, 12], [34, 2]], 2); shape(c, col, [[20, 0], [10, 14 + Math.sin(t * 5) * 2], [24, 9]], 2);
    }
  }
  function weapon(c, era, t = 0, v = 0) {
    if (v) return otherWeapon(c, era, t, v);
    const col = eraColor(era);
    if (era === 0) { limb(c, '#8a5a34', [[-4, 0], [24, 0]], 7); shape(c, '#a8733f', [[18, -7], [34, -12], [46, -5], [44, 8], [30, 11], [18, 5]]); for (const [x, y] of [[30, -11], [42, -6], [36, 10]]) shape(c, col, [[x - 3, y], [x, y + (y < 0 ? -8 : 8)], [x + 3, y]], 2); }
    else if (era === 1) { limb(c, '#6b4a33', [[-7, 0], [3, 0]], 5); box(c, '#ffd35a', 4, -10, 5, 20, 2, 2); shape(c, '#dfe6f5', [[9, -5], [42, -4], [52, 0], [42, 4], [9, 5]]); c.fillStyle = col; c.fillRect(12, -1.5, 28, 3); oval(c, col, -10, 0, 4, 4, 2); }
    else if (era === 2) { shape(c, '#8a5a34', [[-12, 2], [2, -5], [30, -4], [30, 3], [6, 5], [-6, 12], [-13, 10]]); box(c, '#5d6170', 8, -8, 34, 5, 1, 2); box(c, col, 40, -10, 5, 9, 1, 2); oval(c, '#ffd35a', 8, -6, 4, 4, 2); }
    else if (era === 3) { shape(c, '#3a3f52', [[-12, -5], [28, -7], [30, 1], [6, 2], [2, 12], [-6, 11], [-3, 2], [-12, 6]]); box(c, '#565d75', 24, -6, 18, 5, 1, 2); shape(c, col, [[8, 2], [16, 2], [20, 15], [12, 16]], 2); box(c, INK, 6, -12, 14, 5, 2, 0); }
    else if (era === 4) { shape(c, '#e9ecf8', [[-6, -7], [22, -9], [28, -3], [22, 3], [4, 3], [1, 13], [-7, 12], [-4, 3], [-8, 1]]); box(c, col, 2, -6, 18, 5, 2, 2); oval(c, '#ffd0d6', 28, -3, 3, 5, 2); }
    else if (era === 5) { limb(c, '#3a3154', [[-8, 0], [6, 0]], 6); oval(c, '#3a3154', 8, 0, 5, 9, 2); glow(c, col, 32, 0, 30, '88'); shape(c, col, [[11, -6], [46, -8], [56, 0], [46, 6], [11, 6]]); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(14, 0); c.lineTo(46, -1); c.stroke(); }
    else if (era === 6) { limb(c, '#2c4f57', [[-18, 0], [38, 0]], 5); shape(c, col, [[34, -2], [46, -8], [52, 2], [48, 22], [46, 8], [38, 4], [32, 5]]); glow(c, col, 46, 4, 18, '77'); oval(c, '#fff', 36, 0, 3, 3, 1); }
    else if (era === 7) { box(c, '#232a52', -10, -9, 34, 17, 6); shape(c, '#3a447a', [[-2, 8], [6, 8], [3, 17], [-5, 16]], 2); box(c, col, 22, -11, 8, 21, 3, 2); box(c, col, 34, -9, 6, 17, 3, 2); oval(c, '#fff', 6, -1, 4 + Math.sin(t * 8), 4 + Math.sin(t * 8), 2); }
    else if (era === 8) { limb(c, '#3b1d18', [[-20, 0], [34, 0]], 5); shape(c, col, [[32, -4], [36, -14], [54, -16], [44, -9], [42, -4], [58, 0], [42, 4], [44, 9], [54, 16], [36, 14], [32, 4]]); glow(c, '#ff5a1f', 46, 0, 22, '88'); }
    else { limb(c, '#f3ead0', [[-20, 0], [26, 0]], 5); glow(c, col, 42, 0, 34, '99'); shape(c, '#fff3c4', [[24, -5], [40, -14], [64, -2], [50, 9], [24, 5], [32, 0]]); shape(c, col, [[20, -10], [28, -4], [28, 4], [20, 10], [24, 0]], 2); }
  }

  /* ---------- Casques : centrés sur la tête (rayon 17) ---------- */
  function otherHelmet(c, era, t, v) {
    const col = eraColor(era), m = BASE[era];
    if (era >= 7) glow(c, col, 0, -10, 30, '55');
    if (v === 1) {   // capuche ou bandeau, visage dégagé
      shape(c, m, [[-21, 12], [-22, -8], [-12, -22], [6, -25], [19, -15], [21, -6], [8, -11], [-6, -8], [-9, 4], [-8, 14]]);
      shape(c, col, [[-20, -9], [20, -13], [20, -6], [-20, -1]], 2); shape(c, col, [[-19, -5], [-34, -2 + Math.sin(t * 4) * 2], [-30, 8], [-19, 2]], 2); oval(c, '#fff', 8, -9, 3, 3, 1.5);
    } else {   // grand casque à crête
      shape(c, col, [[-6, -20], [-22, -34], [-14, -38], [-4, -30], [2, -42], [9, -30], [20, -36], [15, -20]], 2.5);
      shape(c, m, [[-21, 9], [-21, -11], [-10, -23], [11, -23], [21, -10], [21, -4], [13, -6], [10, -11], [-3, -9], [-4, 7], [-10, 13]]);
      box(c, col, -20, -13, 41, 5, 2, 2); oval(c, '#ffd35a', 3, -18, 4, 4, 2); oval(c, col, -12, 4, 3.5, 3.5, 1.5);
    }
  }
  function helmet(c, era, t = 0, v = 0) {
    if (v) return otherHelmet(c, era, t, v);
    const col = eraColor(era);
    if (era === 0) { shape(c, '#7a5232', [[-19, 2], [-18, -13], [-8, -21], [10, -20], [19, -9], [8, -10], [-6, -8], [-10, 6]]); for (const s of [-1, 1]) shape(c, '#f1e6c8', [[s * 10, -16], [s * 27, -28], [s * 17, -10]], 2.5); oval(c, col, 2, -14, 4, 4, 2); }
    else if (era === 1) { shape(c, '#c9d2e6', [[-20, 10], [-20, -10], [-9, -22], [9, -22], [20, -9], [19, -5], [4, -5], [2, 14], [-6, 14]]); box(c, '#8d96b0', -19, -8, 38, 4, 1, 2); shape(c, col, [[-6, -21], [-22, -36], [-30, -22], [-20, -24], [-16, -14]], 2.5); }
    else if (era === 2) { shape(c, '#2f3347', [[-29, -8], [-10, -13], [-12, -25], [12, -25], [11, -13], [29, -12], [18, -5], [-18, -4]]); box(c, col, -12, -15, 23, 4, 1, 2); shape(c, '#fff', [[-9, -24], [-18, -36], [-4, -30], [2, -25]], 2); }
    else if (era === 3) { c.beginPath(); c.arc(0, -4, 21, Math.PI, 0); c.closePath(); c.fillStyle = '#6d7a4a'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); box(c, '#545f38', -22, -6, 45, 5, 2, 2.5); box(c, col, 2, -18, 13, 8, 3, 2.5); }
    else if (era === 4) { c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fillStyle = '#bfe9ff44'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); arc(c, '#fff', 0, 0, 18, 3.5, 4.4, 3, false); box(c, '#e9ecf8', -18, 15, 36, 8, 3); oval(c, col, -22, 1, 5, 8, 2.5); }
    else if (era === 5) { shape(c, '#4b2a7a', [[-20, 6], [-20, -12], [-4, -22], [16, -18], [20, -8], [8, -10], [-6, -6], [-8, 10]]); shape(c, col, [[-2, -21], [-26, -40], [-18, -18]]); shape(c, col, [[8, -20], [2, -34], [14, -19]], 2); box(c, '#8ff7ff', -1, -9, 22, 8, 4, 2.5); }
    else if (era === 6) { shape(c, col, [[-18, -8], [-10, -21], [12, -21], [20, -6], [6, -12], [-6, -8]]); shape(c, '#e9fffd', [[2, -10], [20, -7], [17, 8], [6, 11]], 2.5); for (let i = 0; i < 3; i++) { const a = t * 1.6 + i * 2.1; shape(c, col, [[Math.cos(a) * 29 - 3, -18 + Math.sin(a) * 7], [Math.cos(a) * 29, -24 + Math.sin(a) * 7], [Math.cos(a) * 29 + 3, -18 + Math.sin(a) * 7]], 1.5); } }
    else if (era === 7) { box(c, '#232a52', -19, -23, 34, 15, 5); box(c, col + 'cc', -3, -11, 26, 11, 3, 2.5); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(1, -6); c.lineTo(19, -6); c.stroke(); limb(c, col, [[-12, -23], [-16, -33]], 2); oval(c, '#fff', -16, -34, 3, 3, 2); }
    else if (era === 8) { shape(c, '#3b1d18', [[-20, 4], [-18, -14], [-4, -22], [16, -17], [20, -6], [6, -9], [-7, -6], [-10, 8]]); for (const s of [-1, 1]) shape(c, col, [[s * 8, -18], [s * 29, -24], [s * 27, -40], [s * 19, -29], [s * 6, -26]], 2.5); oval(c, '#ffb347', 3, -14, 3, 4, 2); }
    else { shape(c, '#fff3c4', [[-19, 4], [-18, -13], [-5, -22], [14, -18], [19, -7], [5, -10], [-8, -5], [-10, 8]]); for (const [x, s] of [[-18, 1], [-12, .7]]) shape(c, '#fff', [[x, -8], [x - 20 * s, -26 * s], [x - 12 * s, -12], [x - 22 * s, -8]], 2); c.beginPath(); c.ellipse(0, -32 + Math.sin(t * 3), 17, 5, 0, 0, TAU); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3.5; c.strokeStyle = col; c.stroke(); }
  }

  /* ---------- Plastrons : torse entre y=-16 et y=17 ---------- */
  function chest(c, era, t = 0, v = 0) {
    const col = eraColor(era);
    if (v === 1) {   // gilet ouvert et ceinture
      const m = BASE[era];
      shape(c, shade(m, -.3), [[-15, -16], [15, -16], [18, -6], [13, 17], [-13, 17], [-18, -6]]);
      for (const s of [-1, 1]) shape(c, col, [[s * 14, -16], [s * 4, -15], [s * 7, 16], [s * 13, 17], [s * 18, -6]], 2);
      box(c, m, -14, 7, 28, 6, 2, 2); oval(c, '#ffd35a', 0, 10, 3.5, 3.5, 2); return;
    }
    if (v === 2) {   // armure à plaques
      const m = BASE[era];
      shape(c, m, [[-17, -17], [17, -17], [20, -6], [14, 18], [-14, 18], [-20, -6]]);
      for (const [y, w] of [[-9, 15], [1, 13], [10, 11]]) shape(c, shade(m, .2), [[-w, y], [w, y], [w - 3, y + 6], [0, y + 9], [-w + 3, y + 6]], 2);
      shape(c, col, [[0, -16], [8, -8], [0, 2], [-8, -8]], 2.5); oval(c, '#fff', -2, -10, 2, 2, 0); return;
    }
    const base = ['#8a6644', '#c9d2e6', '#27406b', '#59643c', '#e9ecf8', '#4b2a7a', '#1d5b63', '#232a52', '#3b1d18', '#fff3c4'][era];
    shape(c, base, [[-15, -16], [15, -16], [18, -6], [13, 17], [-13, 17], [-18, -6]]);
    if (era === 0) { shape(c, shade(base, .25), [[-15, -16], [15, -16], [10, -7], [3, -11], [-4, -5], [-11, -10]], 2); limb(c, '#4d3522', [[-12, -10], [11, 13]], 2.5); oval(c, col, 0, 2, 3, 4, 2); }
    else if (era === 1) { shape(c, col, [[-7, -15], [7, -15], [7, 16], [0, 21], [-7, 16]], 2); limb(c, '#ffd35a', [[0, -8], [0, 8]], 2.5); limb(c, '#ffd35a', [[-5, -2], [5, -2]], 2.5); }
    else if (era === 2) { limb(c, col, [[-12, -13], [9, 14]], 4); for (const y of [-8, 0, 8]) oval(c, '#ffd35a', 5, y, 2.2, 2.2, 1.5); }
    else if (era === 3) { box(c, '#3f4730', -11, -9, 9, 11, 2, 2); box(c, '#3f4730', 2, -9, 9, 11, 2, 2); box(c, col, -13, 8, 26, 5, 1, 2); }
    else if (era === 4) { box(c, col, -9, -9, 18, 12, 3, 2); for (let i = 0; i < 3; i++) oval(c, ['#ff4d6d', '#ffe14d', '#7cffb0'][i], -5 + i * 5, -4, 1.8, 1.8, 0); }
    else if (era === 5) { shape(c, col, [[-12, -12], [0, -3], [12, -12], [6, 8], [-6, 8]], 2); oval(c, '#8ff7ff', 0, 0, 4, 4, 2); }
    else if (era === 6) { c.lineWidth = 3; c.strokeStyle = col; for (const r of [4, 9]) { c.beginPath(); c.arc(0, 0, r, t * 2 + r, t * 2 + r + 4.4); c.stroke(); } oval(c, '#fff', 0, 0, 2, 2, 0); }
    else if (era === 7) { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, -8); c.lineTo(-3, -8); c.lineTo(-3, 6); c.lineTo(10, 6); c.moveTo(12, -8); c.lineTo(4, -8); c.lineTo(4, 0); c.stroke(); oval(c, '#fff', -3, 6, 2.5, 2.5, 0); }
    else if (era === 8) { shape(c, col, [[-10, -10], [0, -5], [10, -10], [5, 5], [0, 13], [-5, 5]], 2); for (const s of [-4, 4]) oval(c, '#ffd23f', s, -4, 2, 2.5, 0); }
    else { glow(c, '#ff8c1a', 0, 0, 18, 'cc'); shape(c, col, [[0, -12], [4, -3], [12, -1], [4, 3], [0, 13], [-4, 3], [-12, -1], [-4, -3]], 2); }
  }
  const PAULDRON = ['#a8733f', '#dfe6f5', '#ffd35a', '#545f38', '#e9ecf8', '#a855f7', '#4de3e3', '#7c8cff', '#8a4b2a', '#ffd35a'];
  function pauldron(c, era, v = 0) {
    if (v === 1) return oval(c, eraColor(era), 0, 1, 6, 5);
    if (v === 2) { shape(c, METAL[era], [[-11, 3], [-10, -6], [-6, -15], [-2, -8], [3, -18], [6, -7], [12, -10], [11, 4], [0, 8]]); return oval(c, eraColor(era), 0, -1, 4, 4, 2); }
    oval(c, PAULDRON[era], 0, 0, 9, 8); if (era >= 8) shape(c, PAULDRON[era], [[-6, -5], [-3, -16], [2, -7]], 2); else if (era >= 4) oval(c, '#fff', 0, -1, 3, 3, 1.5); }

  /* ---------- Cape ---------- */
  function cape(c, era, t, run, v = 0) {
    const col = eraColor(era), w = k => Math.sin(t * (run ? 11 : 3.5) + k) * (run ? 6 : 2.5), lift = run ? 14 : 0;
    const pts = [[-4, -16], [-22 - lift, -2 + w(0)], [-30 - lift, 22 - lift + w(1)], [-22 - lift, 19 - lift + w(2)], [-18 - lift / 2, 30 - lift / 2 + w(3)], [-6, 20]];
    if (era >= 6) glow(c, col, -18, 6, 34, '55');
    if (v === 1) {   // lambeaux
      const torn = [[-4, -16], [-22 - lift, -2 + w(0)], [-31 - lift, 20 - lift + w(1)], [-24 - lift, 16 - lift], [-23 - lift, 30 - lift + w(2)], [-17 - lift / 2, 20 - lift / 2], [-14 - lift / 2, 33 - lift / 2 + w(3)], [-10, 19], [-5, 26]];
      shape(c, shade(BASE[era], -.1), torn); shape(c, col, [torn[0], torn[1], [-14, 6 + w(1)], [-5, 2]], 0); limb(c, col, [[-18 - lift / 2, 8], [-9, 14]], 2); return;
    }
    if (v === 2) {   // long manteau à col relevé
      const big = [[-3, -18], [-26 - lift, -4 + w(0)], [-37 - lift, 28 - lift + w(1)], [-22 - lift / 2, 34 - lift / 2 + w(2)], [-3, 26]];
      shape(c, shade(col, -.3), big); shape(c, col, [[-6, -14], [-22 - lift, 0 + w(0)], [-29 - lift, 26 - lift + w(1)], [-12, 22]], 0);
      limb(c, '#ffd35a', [[-35 - lift, 26 - lift + w(1)], [-22 - lift / 2, 31 - lift / 2 + w(2)], [-5, 23]], 2.5); shape(c, BASE[era], [[-10, -12], [-14, -27], [-2, -18], [8, -25], [6, -12]], 2.5); return;
    }
    shape(c, era === 0 ? '#8a6644' : shade(col, -.18), pts);
    shape(c, era === 0 ? '#a8835a' : col, [pts[0], pts[1], [-16 - lift / 2, 12 + w(1)], [-6, 0]], 0);
    if (era === 9 || era === 6) for (let i = 0; i < 3; i++) oval(c, '#fff', -20 - lift / 2 + i * 4, 4 + i * 6 + w(i), 1.5, 1.5, 0);
  }

  /* ---------- Héros : les pieds sont à (0,0) ----------
     pose : { walk (phase ou null), attack (0→1 ou null), style, hurt (0→1), mood: 'win' | 'down' | null, moodTime } */
  function hero(c, gear, pose, t) {
    const g = slot => gear[slot], col = (slot, fallback) => g(slot) ? eraColor(g(slot).era) : fallback;
    const skin = '#f7a468', hair = '#5a342c', dark = '#2a1512', cloth = '#fbe8c6', apron = '#a9602a', walk = pose.walk, a = pose.attack, style = pose.style || 'slash';
    let lean = pose.hurt ? -pose.hurt * .25 : walk != null ? .12 : 0, bob = walk != null ? -Math.abs(Math.sin(walk)) * 4 : Math.sin(t * 2.6) * 1.2, jump = 0;
    // main qui tient l'arme : position autour de l'épaule et angle de l'arme
    let hand = [15, 17], angle = -.35, off = [-6, 20];
    if (walk != null) { hand = [13 + Math.sin(walk) * 6, 16]; off = [-4 - Math.sin(walk) * 12, 18]; }
    if (a != null) {
      const wind = Math.min(1, a / .35), hit = Math.max(0, Math.min(1, (a - .35) / .3));
      if (style === 'slash') { hand = a < .35 ? [15 - wind * 20, 17 - wind * 32] : [-5 + hit * 31, -15 + hit * 30]; angle = a < .35 ? -.35 - wind * 1.8 : -2.15 + hit * 3; lean += a < .35 ? -.12 * wind : .2; }
      else if (style === 'smash') { hand = a < .35 ? [6 - wind * 8, -4 - wind * 18] : [-2 + hit * 27, -22 + hit * 40]; angle = a < .35 ? -1.2 - wind : -2.2 + hit * 2.9; lean += a < .35 ? -.15 * wind : .25; if (a > .35) jump = Math.sin(hit * Math.PI) * 6; }
      else if (style === 'thrust') { hand = a < .35 ? [2 - wind * 8, 10] : [-6 + hit * 34, 8]; angle = -.05; lean += a < .35 ? -.1 : .22; }
      else { const kick = a > .35 ? Math.sin(hit * Math.PI) * 6 : 0; hand = [19 - kick, 6]; angle = -.03 - kick * .035; off = [15 - kick, 10]; lean -= kick * .012; }
    }
    if (pose.mood === 'win') { jump = Math.abs(Math.sin(pose.moodTime * 7)) * 14; hand = [10, -20]; angle = -1.45; off = [-12, -16]; }
    c.save();
    if (pose.mood === 'down') { const f = Math.min(1, pose.moodTime / .45); c.translate(-14 * f, -4 * f); c.rotate(-1.45 * f * f); }
    c.translate(0, -jump);
    const hip = -25 + bob, shoulder = [Math.sin(lean) * 22, hip - Math.cos(lean) * 22], run = walk != null;
    const neck = [shoulder[0] + Math.sin(lean) * 8 + 1, shoulder[1] - 2], wave = k => Math.sin(t * (run ? 12 : 3.2) + k) * (run ? 4.5 : 1.8), fly = run ? 12 : 0;
    const leg = (side, phase) => {
      const swing = walk != null ? Math.sin(walk + phase) : 0, lift = walk != null ? Math.max(0, Math.cos(walk + phase)) * 8 : 0;
      const stance = walk == null ? side * 8 : swing * 14, foot = [stance, -4 - lift + jump * .2], knee = [stance * .55 + 3 + lift * .5, (hip + foot[1]) / 2];
      limb(c, side < 0 ? shade(col('jambieres', '#44558a'), -.2) : col('jambieres', '#44558a'), [[side * 5, hip], knee, foot], 9);
      if (g('jambieres')) oval(c, shade(col('jambieres'), .35), knee[0], knee[1], g('jambieres').v === 2 ? 6 : 4, g('jambieres').v === 2 ? 6 : 4, 2);
      if (g('jambieres')?.v === 1) limb(c, BASE[g('jambieres').era], [[side * 5 - 3, hip + 6], [side * 5 + 5, hip + 9]], 2);
      const boot = col('bottes', '#8a4a2a');
      shape(c, side < 0 ? shade(boot, -.2) : boot, [[foot[0] - 7, foot[1] - 7], [foot[0] + 4, foot[1] - 7], [foot[0] + 12, foot[1]], [foot[0] + 12, foot[1] + 5], [foot[0] - 7, foot[1] + 5]], 2.5);
      if (g('bottes')?.v === 1) box(c, BASE[g('bottes').era], foot[0] - 7, foot[1] - 6, 12, 4, 2, 1.5);
      if (g('bottes')?.v === 2) shape(c, METAL[g('bottes').era], [[foot[0] + 5, foot[1] - 3], [foot[0] + 17, foot[1] - 5], [foot[0] + 12, foot[1] + 4]], 2);
      if (g('bottes') && g('bottes').era >= 4) glow(c, col('bottes'), foot[0] - 4, foot[1] + 6, 9, 'cc');
    };
    const arm = (from, to, front) => {
      const elbow = [(from[0] + to[0]) / 2 - 4, (from[1] + to[1]) / 2 + 6], sleeve = col('plastron', cloth);
      limb(c, front ? sleeve : shade(sleeve, -.25), [from, elbow], 9); limb(c, front ? skin : shade(skin, -.15), [elbow, to], 7);
      oval(c, front ? sleeve : shade(sleeve, -.25), elbow[0], elbow[1], 5.5, 5.5, 2);   // manche retroussée
      const glove = col('gants', skin); oval(c, front ? glove : shade(glove, -.2), to[0], to[1], g('gants') ? (g('gants').v === 2 ? 8 : 7) : 6, g('gants') ? (g('gants').v === 2 ? 8 : 7) : 6, 2.5);
      if (g('gants')?.v === 1) for (const dy of [-4, 0, 4]) limb(c, '#f1e6c8', [[to[0] + 4, to[1] + dy], [to[0] + 10, to[1] + dy + 2]], 1);
    };
    if (g('cape')) { c.save(); c.translate(shoulder[0] - 4, shoulder[1] + 5); c.scale(1, .9); cape(c, g('cape').era, t, run, g('cape').v); c.restore(); }
    // pan de l'écharpe, qui flotte derrière
    c.save(); c.translate(...neck);
    shape(c, '#c92a2f', [[-4, -3], [-19 - fly, -1 + wave(0)], [-30 - fly, -6 + wave(1.4)], [-25 - fly, 2 + wave(1)], [-31 - fly, 9 + wave(2.2)], [-16 - fly / 2, 7 + wave(.6)], [-5, 4]], 2.5);
    c.restore();
    arm([shoulder[0] - 9, shoulder[1] + 4], [shoulder[0] + off[0], shoulder[1] + off[1]], false);
    leg(-1, Math.PI); leg(1, 0);
    c.save(); c.translate(shoulder[0] / 2, (hip + shoulder[1]) / 2); c.rotate(lean);
    if (g('plastron')) { c.save(); c.scale(1.02, .8); chest(c, g('plastron').era, t, g('plastron').v); c.restore(); }
    else {   // chemise et tablier de forgeron
      shape(c, cloth, [[-12, -13], [12, -13], [15, -4], [12, 12], [-12, 12], [-15, -4]]);
      shape(c, apron, [[-7, -6], [9, -6], [10, 2], [13, 3], [12, 15], [-11, 15], [-12, 3], [-7, 2]], 2.5);
      for (const s of [-6, 8]) { limb(c, apron, [[s, -6], [s * .8, -12]], 2); oval(c, '#5a3017', s, -3.5, 1.6, 1.6, 0); }
      c.strokeStyle = '#5a3017'; c.lineWidth = 1.5; c.beginPath(); c.roundRect(-4, 6, 10, 6, 2); c.stroke();
    }
    if (g('collier')) { arc(c, '#ffd35a', 0, -10, 10, .5, 2.6, 2); oval(c, col('collier'), 1, 1, 3.5, 4, 2); }
    c.restore();
    // tête : grosse, cheveux en épis, tournée vers la droite
    const head = [shoulder[0] + Math.sin(lean) * 16 + 2, shoulder[1] - 18];
    c.save(); c.translate(...head); c.rotate(lean * .45);
    const bare = !g('casque');
    if (bare) shape(c, hair, [[-19, 9], [-22, -1], [-30, -4], [-22, -10], [-22, -21], [-12, -24], [-6, -33], [0, -28], [15, -36], [13, -26], [28, -25], [19, -18], [21, -6], [4, -10], [-10, 4], [-12, 13]]);
    oval(c, skin, 1, 1, 19, 17.5);
    shape(c, dark, [[-19, -10], [2, -15], [-4, -6], [-5, 6], [-10, 0], [-17, 9]], 0);
    if (bare) shape(c, hair, [[-19, -6], [-20, -18], [-9, -23], [-5, -30], [1, -25], [14, -32], [13, -23], [25, -22], [19, -16], [21, -7], [15, -10], [13, -5], [6, -13], [2, -8], [-6, -13], [-12, -7]], 2);
    oval(c, skin, -9, 4, 5.5, 6.5, 2.5); arc(c, '#c96f45', -8, 4, 2.6, 1.2, 4.6, 1.6, false);
    const blink = (t % 3.4) < .12;
    for (const x of [4, 15]) {
      if (pose.mood === 'down') { limb(c, INK, [[x - 2, -2], [x + 2, 2]], .5); limb(c, INK, [[x + 2, -2], [x - 2, 2]], .5); }
      else if (pose.hurt > .3 || blink) limb(c, INK, [[x - 2.5, 0], [x + 2.5, 0]], .5);
      else { oval(c, dark, x, 0, x > 10 ? 2.2 : 2.9, 4.4, 0); oval(c, '#fff', x + .8, -1.6, .9, .9, 0); }
    }
    if (bare) { limb(c, dark, [[0, -8.5], [8, a != null ? -5.5 : -7]], 1); limb(c, dark, [[13, a != null ? -6 : -7.5], [18, -9]], 1); }
    oval(c, '#d97b4f', 13, 6, 3.2, 2.3, 0);
    if (pose.mood === 'win') { c.beginPath(); c.arc(7, 8, 5, 0, Math.PI); c.fillStyle = '#7a1f2e'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
    else { c.beginPath(); c.moveTo(3, pose.hurt ? 12 : 10); c.quadraticCurveTo(7, pose.hurt ? 9 : 13.5, 12, pose.hurt ? 12 : 10); c.lineWidth = 1.8; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); }
    if (!bare) { c.save(); c.translate(1, 0); c.scale(1.13, 1.1); helmet(c, g('casque').era, t, g('casque').v); c.restore(); }
    c.restore();
    // tour de cou de l'écharpe, par-dessus le plastron
    c.save(); c.translate(...neck); c.rotate(lean);
    shape(c, '#d62d32', [[-12, -4], [-2, -1], [13, -3], [16, 2], [7, 8], [-2, 7], [-11, 4]], 2.5);
    limb(c, '#a81f28', [[-7, 1], [4, 4]], .8);
    c.restore();
    // bras et arme devant
    const palm = [shoulder[0] + 7 + hand[0], shoulder[1] + 4 + hand[1]];
    c.save(); c.translate(...palm); c.rotate(angle); if (g('arme')) weapon(c, g('arme').era, t, g('arme').v); c.restore();
    arm([shoulder[0] + 9, shoulder[1] + 4], palm, true);
    if (g('anneau')) { glow(c, col('anneau'), palm[0] + 2, palm[1], 9, 'cc'); oval(c, col('anneau'), palm[0] + 3, palm[1] - 2, 2, 2, 1); }
    if (g('plastron')) { c.save(); c.translate(shoulder[0] + 8, shoulder[1] + 9); c.scale(.75, .75); pauldron(c, g('plastron').era, g('plastron').v); c.restore(); }
    c.restore();
    if (g('artefact')) { const x = -36 + Math.sin(t * 1.7) * 4, y = -88 + Math.sin(t * 2.9) * 5; c.save(); c.translate(x, y); glow(c, col('artefact'), 0, 0, 20, '99'); trinket(c, g('artefact').era, .28, g('artefact').v); c.restore(); }
  }

  /* ---------- Icônes d'objets (repère 120×120, centre en 0,0) ---------- */
  function trinket(c, era, k, v = 0) {
    const col = eraColor(era); c.save(); c.scale(k, k);
    if (v === 1) {   // livre ou tablette
      box(c, shade(col, -.35), -34, -38, 66, 78, 8, 6); box(c, '#f3ead0', 26, -32, 10, 66, 2, 4); box(c, col, -28, -32, 50, 66, 5, 0); shape(c, '#fff', [[-3, -18], [11, 0], [-3, 18], [-17, 0]], 4); for (const y of [-24, 26]) box(c, '#ffd35a', -26, y, 46, 6, 2, 3); c.restore(); return;
    }
    if (v === 2) {   // orbe sur son socle
      glow(c, col, 0, -8, 54, '99'); shape(c, METAL[era], [[-30, 42], [-18, 18], [18, 18], [30, 42]], 6); oval(c, col, 0, -8, 34, 34, 6); oval(c, '#fff', 0, -8, 9, 22, 0); oval(c, INK, 0, -8, 4, 15, 0); oval(c, '#fff', -15, -22, 7, 7, 0); c.restore(); return;
    }
    if (era === 0) { shape(c, '#8f8a80', [[-34, 30], [-38, 0], [-16, -30], [20, -34], [38, -6], [30, 30]], 6); limb(c, col, [[-10, -10], [2, 4], [-6, 18]], 4); limb(c, col, [[2, 4], [16, -8]], 4); }
    else if (era < 4) { shape(c, col, [[-30, -34], [30, -34], [18, 0], [6, 6], [6, 26], [24, 38], [-24, 38], [-6, 26], [-6, 6], [-18, 0]], 6); oval(c, '#fff', 0, -20, 9, 9, 4); }
    else if (era < 8) { oval(c, '#232a52', 0, 0, 30, 30, 6); c.lineWidth = 8; c.strokeStyle = col; c.beginPath(); c.ellipse(0, 0, 46, 16, -.4, 0, TAU); c.stroke(); oval(c, col, 0, 0, 16, 16, 4); oval(c, '#fff', -6, -6, 5, 5, 0); }
    else { shape(c, col, [[0, -46], [13, -14], [44, -10], [20, 12], [28, 42], [0, 26], [-28, 42], [-20, 12], [-44, -10], [-13, -14]], 6); oval(c, '#fff', 0, 2, 11, 11, 4); }
    c.restore();
  }
  function item(c, slot, era, x, y, k, v = 0) {
    const col = eraColor(era), dark = shade(col, -.45), tier = era < 2 ? 0 : era < 4 ? 1 : era < 8 ? 2 : 3;
    c.save(); c.translate(x, y); c.scale(k, k);
    if (era >= 6) glow(c, col, 0, 0, 58, '88');
    if (slot === 'arme') { c.rotate(-.75); c.scale(1.6, 1.6); c.translate(-(v ? 18 : era === 0 ? 20 : era < 5 ? 14 : 18), 0); if (v) c.scale(.9, .9); weapon(c, era, 0, v); }
    else if (slot === 'casque') { c.translate(0, 14); c.scale(1.75, 1.75); oval(c, '#2a2646', 0, 0, 16, 16, 2); helmet(c, era, 1, v); }
    else if (slot === 'plastron') { c.scale(2.3, 2.3); chest(c, era, 1, v); for (const s of [-1, 1]) { c.save(); c.translate(s * 17, -10); pauldron(c, era, v); c.restore(); } }
    else if (slot === 'cape') { c.translate(32, -4); c.scale(2.1, 2.1); cape(c, era, 1, false, v); oval(c, '#ffd35a', -5, -15, 3.5, 3.5, 2); }
    else if (slot === 'artefact') trinket(c, era, 1, v);
    else if (v) otherItem(c, slot, era, v);
    else if (slot === 'jambieres') { shape(c, col, [[-30, -40], [30, -40], [34, 42], [8, 42], [0, -6], [-8, 42], [-34, 42]], 6); shape(c, dark, [[-30, -40], [30, -40], [31, -27], [-31, -27]], 4); for (const s of [-20, 20]) oval(c, tier >= 2 ? '#fff' : dark, s, 10, 8, 8 + tier * 2, 4); }
    else if (slot === 'gants') { shape(c, col, [[-30, 6], [-32, -26], [-20, -32], [-14, -16], [-10, -40], [3, -40], [5, -16], [11, -36], [23, -33], [20, -8], [34, -18], [40, -6], [22, 18], [18, 26], [-24, 26]], 6); box(c, dark, -27, 24, 49, 20, 5, 6); if (tier >= 1) for (const dx of [-18, -3, 12]) oval(c, tier >= 2 ? '#fff' : shade(col, .5), dx, 2, 4, 4, 3); }
    else if (slot === 'bottes') { shape(c, col, [[-24, -40], [8, -40], [10, 2], [40, 12], [44, 30], [-24, 30]], 6); box(c, dark, -27, 29, 74, 14, 5, 6); box(c, shade(col, .4), -27, -44, 39, 13, 4, 5); if (tier >= 2) shape(c, '#ffb347', [[-24, 6], [-50, 14], [-34, 20], [-48, 34], [-24, 30]], 4); if (tier === 3) shape(c, '#fff', [[-22, -20], [-52, -36], [-42, -16], [-54, -10], [-22, -4]], 4); }
    else if (slot === 'anneau') { arc(c, era < 1 ? '#e9dfc4' : '#ffd35a', 0, 12, 27, 0, TAU, 13); shape(c, col, [[-19, -20], [-9, -40], [9, -40], [19, -20], [0, -5]], 5); oval(c, '#fff', -6, -28, 4, 4, 0); if (tier >= 2) for (const s of [-1, 1]) oval(c, col, s * 26, -4, 6, 6, 4); }
    else { arc(c, '#ffd35a', 0, -28, 34, .15, 3, 5); if (tier === 0) for (const dx of [-20, 0, 20]) shape(c, '#f1e6c8', [[dx - 8, 5], [dx + 8, 5], [dx, 34]], 4); else { shape(c, col, [[0, -2], [21, 19], [0, 46], [-21, 19]], 6); oval(c, '#fff', -6, 14, 5, 5, 0); } }
    c.restore();
  }

  // Modèles 1 et 2 des petites pièces.
  function otherItem(c, slot, era, v) {
    const col = eraColor(era), m = BASE[era], light = shade(col, .5), dark = shade(col, -.45);
    if (slot === 'jambieres') {
      if (v === 1) { shape(c, m, [[-30, -36], [30, -36], [42, 30], [26, 20], [14, 40], [0, 22], [-14, 40], [-26, 20], [-42, 30]], 6); shape(c, col, [[-30, -36], [30, -36], [32, -20], [-32, -20]], 5); for (const x of [-16, 16]) limb(c, col, [[x, -12], [x * 1.3, 18]], 5); }
      else { shape(c, m, [[-32, -40], [32, -40], [36, 42], [8, 42], [0, -8], [-8, 42], [-36, 42]], 6); for (const s of [-1, 1]) { for (const y of [-22, -4, 14]) shape(c, col, [[s * 7, y], [s * 33, y - 3], [s * 31, y + 13], [s * 10, y + 15]], 4); oval(c, '#ffd35a', s * 21, 34, 7, 7, 4); } }
    } else if (slot === 'gants') {
      if (v === 1) { shape(c, m, [[-26, 40], [-28, 0], [-12, -12], [18, -10], [24, 12], [18, 40]], 6); for (const [x, y] of [[-20, -10], [-4, -16], [12, -12]]) shape(c, light, [[x - 6, y], [x + 8, y - 34], [x + 8, y + 2]], 4); box(c, col, -29, 24, 50, 14, 5, 5); }
      else { box(c, m, -28, 14, 46, 30, 8, 6); oval(c, col, -2, -6, 34, 28, 6); oval(c, col, 30, 6, 13, 15, 5); for (const x of [-20, -2, 16]) oval(c, light, x, -26 + Math.abs(x + 2) * .25, 8, 8, 4); box(c, dark, -30, 16, 48, 9, 3, 4); }
    } else if (slot === 'bottes') {
      if (v === 1) { shape(c, col, [[-30, -6], [-2, -12], [14, 6], [40, 14], [42, 30], [-30, 30]], 6); box(c, light, -32, 29, 76, 11, 5, 5); for (const x of [-8, 2, 12]) limb(c, m, [[x, -4 + x * .5], [x - 9, 6 + x * .5]], 4); box(c, m, -32, -14, 34, 12, 4, 5); }
      else { shape(c, m, [[-26, -40], [8, -40], [12, 0], [38, 8], [56, 2], [46, 32], [-26, 32]], 6); for (const y of [-26, -10, 6]) box(c, col, -28, y, 40, 10, 3, 4); box(c, dark, -29, 30, 76, 14, 4, 6); shape(c, '#ffd35a', [[34, 12], [52, -2], [44, 20]], 4); }
    } else if (slot === 'anneau') {
      const ring = era < 1 ? '#b8b0a0' : '#ffd35a';
      if (v === 1) { for (const [y, w] of [[6, 9], [22, 7]]) arc(c, ring, 0, y, 26, 0, TAU, w); oval(c, col, 0, -22, 17, 17, 5); oval(c, '#fff', -6, -28, 5, 5, 0); }
      else { arc(c, ring, 0, 14, 26, 0, TAU, 15); oval(c, m, 0, -18, 25, 21, 6); shape(c, col, [[0, -34], [6, -23], [18, -21], [9, -13], [11, -2], [0, -8], [-11, -2], [-9, -13], [-18, -21], [-6, -23]], 3); }
    } else {
      if (v === 1) { arc(c, '#ffd35a', 0, -30, 34, .1, 3.04, 5); oval(c, col, 0, 22, 24, 24, 6); oval(c, m, 0, 22, 14, 14, 4); shape(c, light, [[0, 11], [8, 22], [0, 33], [-8, 22]], 3); }
      else { for (let i = 0; i <= 8; i++) { const a = .1 + i * .36; oval(c, i % 2 ? '#ffd35a' : light, Math.cos(a) * 36, -28 + Math.sin(a) * 34, 6, 6, 3); } shape(c, col, [[0, -4], [8, 14], [28, 16], [13, 28], [18, 47], [0, 36], [-18, 47], [-13, 28], [-28, 16], [-8, 14]], 5); oval(c, '#fff', -4, 20, 4, 4, 0); }
    }
  }

  /* ---------- Ennemis : les pieds à (0,0), tournés vers la gauche ---------- */
  const HIDE = ['#7cae4a', '#8d96a8', '#c4604a', '#d0a53c', '#d9534f', '#9a6cf0', '#45d0c8', '#7c8cff', '#d4521e', '#f0a928'];
  function eyes(c, x, y, angry, hurt, r = 5) {
    for (const dx of [0, r * 2.1]) {
      if (hurt) { limb(c, INK, [[x + dx - r * .7, y - r * .5], [x + dx + r * .7, y + r * .3]], 1); continue; }
      oval(c, '#fff', x + dx, y, r, r * 1.15, 2); oval(c, angry ? '#d81e3c' : INK, x + dx - r * .35, y + 1, r * .48, r * .6, 0);
      limb(c, INK, [[x + dx - r, y - r * (dx ? 1.6 : 1.1)], [x + dx + r, y - r * (dx ? 1.1 : 1.6)]], 1);
    }
  }
  function mouth(c, x, y, w, open) { shape(c, '#3a1020', [[x - w, y], [x + w, y - 1], [x + w * .6, y + 4 + open], [x - w * .6, y + 4 + open]], 2); shape(c, '#fff', [[x - w * .6, y], [x - w * .35, y + 4], [x - w * .1, y]], 1); shape(c, '#fff', [[x + w * .2, y], [x + w * .45, y + 4], [x + w * .7, y - 1]], 1); }
  function headgear(c, w, x, y) {   // ce qui dit de quel monde vient l'ennemi
    if (w === 0) limb(c, '#f1e6c8', [[x - 14, y - 2], [x + 14, y - 12]], 4);
    else if (w === 1) { shape(c, '#9aa4c0', [[x - 15, y + 2], [x - 12, y - 9], [x, y - 14], [x + 12, y - 9], [x + 15, y + 2]], 2.5); shape(c, '#ef4444', [[x, y - 13], [x + 16, y - 24], [x + 9, y - 8]], 2); }
    else if (w === 2) { shape(c, '#c9314a', [[x - 17, y + 1], [x - 10, y - 11], [x + 8, y - 12], [x + 17, y], [x + 27, y + 5], [x + 14, y + 4]], 2.5); oval(c, '#fff', x - 3, y - 4, 3, 3, 1.5); }
    else if (w === 3) { shape(c, '#2f3347', [[x - 22, y + 2], [x - 12, y - 2], [x - 10, y - 12], [x + 12, y - 11], [x + 16, y + 2]], 2.5); }
    else if (w === 4) { c.beginPath(); c.arc(x, y + 9, 22, Math.PI * .95, Math.PI * 2.05); c.lineWidth = 3; c.strokeStyle = '#e9ecf8'; c.stroke(); limb(c, '#e9ecf8', [[x + 6, y - 11], [x + 12, y - 20]], 2); oval(c, '#ff4d6d', x + 12, y - 21, 3, 3, 1.5); }
    else if (w === 5) for (const s of [-1, 1]) { limb(c, '#c58bff', [[x + s * 7, y], [x + s * 14, y - 16]], 2.5); oval(c, '#8ff7ff', x + s * 14, y - 17, 4, 4, 2); }
    else if (w === 6) for (let i = -1; i < 2; i++) shape(c, '#b9fffb', [[x + i * 11 - 4, y - 6], [x + i * 11, y - 20 + Math.abs(i) * 6], [x + i * 11 + 4, y - 6]], 2);
    else if (w === 7) { box(c, '#c9ceff', x - 9, y - 18, 16, 14, 2, 2.5); box(c, '#7c8cff', x - 2, y - 24, 12, 10, 2, 2); }
    else if (w === 8) for (const s of [-1, 1]) shape(c, '#3b1d18', [[x + s * 6, y - 2], [x + s * 21, y - 8], [x + s * 18, y - 22], [x + s * 12, y - 11]], 2.5);
    else { c.beginPath(); c.ellipse(x, y - 12, 15, 4.5, 0, 0, TAU); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#fff3c4'; c.stroke(); }
  }
  // f : { world, kind 0 brute | 1 bête | 2 volant, attack (0→1 ou null), hurt (0→1), step }
  function monster(c, f, t) {
    const w = f.world, col = HIDE[w], dark = shade(col, -.3), a = f.attack ?? 0, strike = Math.sin(a * Math.PI), walk = f.step ?? null;
    c.save(); c.translate(-strike * 22, 0); c.scale(1 + (f.hurt || 0) * .08, 1 - (f.hurt || 0) * .1);
    const bob = Math.sin(t * 3 + f.seed) * 2, run = walk != null ? Math.sin(walk) * 8 : 0;
    if (f.kind === 0) {   // brute debout avec une arme
      for (const s of [-1, 1]) { limb(c, dark, [[s * 9, -24], [s * 12 + run * s, -5]], 10); shape(c, INK, [[s * 12 + run * s - 11, -4], [s * 12 + run * s + 6, -4], [s * 12 + run * s + 6, 2], [s * 12 + run * s - 11, 2]], 1); }
      limb(c, dark, [[14, -42 + bob], [24, -30], [22, -18]], 9);
      shape(c, col, [[-18, -54 + bob], [16, -56 + bob], [22, -28], [10, -18], [-14, -18], [-22, -30]]);
      shape(c, shade(col, .35), [[-14, -36 + bob], [4, -36 + bob], [6, -22], [-12, -22]], 0);
      oval(c, col, -4, -62 + bob, 18, 17); headgear(c, w, -4, -75 + bob); eyes(c, -14, -64 + bob, false, f.hurt > .2); mouth(c, -9, -54 + bob, 8, strike * 6);
      c.save(); c.translate(-20, -34 + bob); c.rotate(-1.9 - a * 1.2 + (a > .4 ? (a - .4) * 4 : 0)); limb(c, '#8a5a34', [[0, 0], [24, 0]], 5); shape(c, w < 3 ? '#cfd6e8' : shade(col, .5), [[18, -4], [28, -13], [36, 0], [28, 13], [18, 4]], 2.5); c.restore();
      limb(c, col, [[-14, -44 + bob], [-24, -36], [-21, -33 + bob]], 9);
    } else if (f.kind === 1) {   // bête à quatre pattes
      for (const [x, p] of [[-18, 0], [-6, 3], [14, 1.5], [26, 4.5]]) limb(c, p > 2 ? dark : col, [[x, -22], [x + (walk != null ? Math.sin(walk + p) * 8 : 0) - 2, -2]], 8);
      shape(c, dark, [[28, -34], [46, -48 + Math.sin(t * 5) * 4], [34, -24]]);
      oval(c, col, 6, -30 + bob, 28, 18);
      for (let i = 0; i < 3; i++) shape(c, shade(col, .4), [[-2 + i * 10, -45 + bob], [5 + i * 10, -58 + bob], [10 + i * 10, -43 + bob]], 2);
      c.save(); c.translate(-18, -40 + bob); oval(c, col, 0, 0, 17, 15); shape(c, col, [[6, -12], [12, -24], [15, -8]], 2); headgear(c, w, 0, -13); eyes(c, -11, -3, false, f.hurt > .2, 4.5); mouth(c, -9, 6, 9, strike * 9); c.restore();
    } else {   // créature volante
      const y = -56 + Math.sin(t * 4 + f.seed) * 7, flap = Math.sin(t * (walk != null ? 16 : 10) + f.seed);
      for (const s of [-1, 1]) shape(c, s < 0 ? shade(col, .15) : dark, [[s * 14, y - 4], [s * 40, y - 24 - flap * 14], [s * 36, y - 6 - flap * 6], [s * 46, y + 2 - flap * 8], [s * 30, y + 4], [s * 14, y + 8]]);
      oval(c, col, 0, y, 19, 19); shape(c, shade(col, .4), [[-9, y + 9], [9, y + 9], [0, y + 20]], 0); headgear(c, w, 0, y - 16); eyes(c, -11, y - 5, false, f.hurt > .2); mouth(c, -5, y + 7, 9, strike * 7);
      for (const s of [-1, 1]) limb(c, dark, [[s * 7, y + 17], [s * 9, y + 27]], 3);
    }
    c.restore();
  }
  function boss(c, f, t) {
    const w = f.world, rage = f.phase || 1, col = rage === 3 ? shade(HIDE[w], -.15) : HIDE[w], dark = shade(col, -.35), a = f.attack ?? 0, strike = Math.sin(a * Math.PI);
    const bob = Math.sin(t * (1.6 + rage) + 1) * 3, charge = f.charge || 0;
    c.save(); c.translate(-strike * 30 + (charge ? Math.sin(t * 60) * 2 : 0), 0); c.scale(1 + (f.hurt || 0) * .04, 1 - (f.hurt || 0) * .05);
    if (rage > 1) glow(c, rage === 3 ? '#ff2d55' : '#ffb347', 0, -60, 90, '66');
    for (const s of [-1, 1]) { limb(c, dark, [[s * 18, -36], [s * 24, -8]], 20); box(c, INK, s * 24 - 18, -10, 32, 12, 4, 0); }
    const armUp = charge ? 34 : 0;
    limb(c, dark, [[28, -76 + bob], [52, -56], [48, -30 - armUp]], 17); oval(c, dark, 48, -28 - armUp, 13, 13);
    const build = w % 3;
    if (build === 0) shape(c, col, [[-34, -92 + bob], [30, -94 + bob], [44, -60], [24, -28], [-24, -28], [-42, -60]], 4);
    else if (build === 1) oval(c, col, -2, -62 + bob * .5, 47, 39, 4);
    else shape(c, col, [[-52, -96 + bob], [48, -96 + bob], [26, -58], [22, -28], [-22, -28], [-28, -58]], 4);
    shape(c, shade(col, .3), [[-24, -60 + bob], [14, -60 + bob], [12, -32], [-20, -32]], 0);
    if (w === 3 || w === 4 || w === 7) { box(c, shade(col, -.5), -26, -82 + bob, 44, 18, 6, 3); oval(c, rage === 3 ? '#ff5964' : '#8ff7ff', -4, -73 + bob, 7, 7, 2.5); }
    for (const x of [-30, 30]) {
      if (build === 0) shape(c, shade(col, -.5), [[x - 12, -86 + bob], [x, -108 + bob], [x + 12, -86 + bob]], 3);
      else if (build === 1) for (const dy of [-2, 14]) oval(c, shade(col, -.45), x * 1.25, -78 + dy + bob, 6, 6, 2.5);
      else oval(c, shade(col, -.45), x * 1.45, -92 + bob, 15, 13, 3);
    }
    c.save(); c.translate(-6, -104 + bob);
    for (const s of [-1, 1]) shape(c, '#f3ead0', [[s * 14, -12], [s * 38, -20], [s * 34, -46], [s * 24, -28], [s * 8, -22]], 3);
    oval(c, col, 0, 0, 27, 25, 4); headgear(c, w, 0, -20); eyes(c, -18, -5, true, f.hurt > .35, 7.5); mouth(c, -9, 10, 15, strike * 10 + (charge ? 8 : 0));
    c.restore();
    c.save(); c.translate(-42, -52 + bob - armUp); c.rotate(charge ? -1.7 : -2.4 + strike * 1.6);
    c.scale(-1, 1); c.rotate(Math.PI); c.scale(1.55, 1.55); weapon(c, w, t); c.restore();
    limb(c, col, [[-30, -76 + bob], [-46, -62], [-42, -52 + bob - armUp]], 17); oval(c, col, -42, -52 + bob - armUp, 13, 13);
    c.restore();
  }
  function robot(c, f, t) {
    const a = f.attack ?? 0, bob = Math.sin(t * 3) * 2;
    c.save(); c.translate(-Math.sin(a * Math.PI) * 24, 0);
    for (const s of [-1, 1]) { limb(c, '#6b7390', [[s * 9, -26], [s * 13, -4]], 10); box(c, INK, s * 13 - 10, -5, 19, 7, 3, 0); }
    box(c, '#9aa4c0', -23, -58 + bob, 46, 34, 9); box(c, '#ff5964', -10, -48 + bob, 20, 9, 3, 2);
    box(c, '#c9d2e6', -19, -88 + bob, 38, 28, 10); box(c, INK, -15, -80 + bob, 28, 11, 5, 0); oval(c, '#ff5964', -9, -74 + bob, 3, 3, 0); oval(c, '#ff5964', 1, -74 + bob, 3, 3, 0);
    limb(c, '#9aa4c0', [[-22, -50 + bob], [-34, -38], [-38, -44 + bob]], 9); shape(c, '#8ff7ff', [[-42, -46 + bob], [-62, -60 + bob], [-36, -52 + bob]], 2.5);
    c.restore();
  }

  /* ---------- Décors : ciel, lointain, proche, sol. « x » est le défilement. ---------- */
  const rnd = i => (Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1 * .5 + .5;
  function loop(c, W, offset, gap, draw) { const first = Math.floor(offset / gap) - 1; for (let i = first; i * gap - offset < W + gap; i++) draw(i * gap - offset, i); }
  function mountains(c, W, base, off, gap, high, color, snow) {
    loop(c, W, off, gap, (x, i) => { const h = high * (.55 + rnd(i) * .7); shape(c, color, [[x - gap, base], [x, base - h], [x + gap, base]], 0); if (snow) shape(c, snow, [[x - gap * .22, base - h * .78], [x, base - h], [x + gap * .22, base - h * .78], [x + gap * .08, base - h * .72], [x - gap * .06, base - h * .8]], 0); });
  }
  function background(c, w, W, H, ground, x, t) {
    const [, sky, soil] = WORLDS[w];
    const low = ['#e9d9c8', '#dfe4f0', '#ffe0b0', '#c9b8d8', '#3b3b66', '#7a3f9a', '#2aa6a0', '#3a4aa0', '#ff7a2e', '#fff6dc'][w];
    const g = c.createLinearGradient(0, 0, 0, ground); g.addColorStop(0, sky); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const h = ground;
    if (w >= 4 && w <= 7) for (let i = 0; i < 26; i++) { c.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 1.5 + i)); oval(c, '#fff', (rnd(i) * W * 1.6 - x * .03 % W + W) % W, rnd(i + 50) * h * .75, 1 + rnd(i + 9), 1 + rnd(i + 9), 0); c.globalAlpha = 1; }
    if (w === 0) { glow(c, '#fff2b0', W * .8, h * .2, 46, 'ff'); mountains(c, W, h, x * .1, 120, h * .55, '#a9a7bd', '#f4f4ff'); shape(c, '#8c7a78', [[W * .14 - 8, h], [W * .14 + 40, h * .45], [W * .14 + 58, h * .45], [W * .14 + 106, h]], 0); for (let i = 0; i < 4; i++) { c.globalAlpha = .5 - i * .1; oval(c, '#6b6b74', W * .14 + 50 + i * 9 + Math.sin(t + i) * 4, h * .4 - i * 11 - (t * 6 % 11), 7 + i * 3, 7 + i * 2, 0); c.globalAlpha = 1; }
      loop(c, W, x * .45, 130, (px, i) => { const s = .7 + rnd(i) * .5; limb(c, '#8a5a34', [[px, h], [px + 5, h - 26 * s], [px + 2, h - 50 * s]], 5); for (const a of [-2.7, -1.9, -1.1, -.4]) shape(c, '#4f8f45', [[px + 2, h - 50 * s], [px + 2 + Math.cos(a + Math.sin(t + i) * .06) * 28 * s, h - 50 * s + Math.sin(a) * 20 * s], [px + 4 + Math.cos(a) * 14 * s, h - 45 * s]], 2); limb(c, '#f1e6c8', [[px + 52, h - 3], [px + 68, h - 8]], 3); }); }
    else if (w === 1) { mountains(c, W, h, x * .08, 150, h * .4, '#7d8cab'); loop(c, W, x * .2, 210, (px, i) => { for (const [dx, hh, wd] of [[0, .5, 24], [24, .34, 40], [64, .62, 22]]) { box(c, '#6f7893', px + dx, h - h * hh, wd, h * hh, 1, 2); for (let k = 0; k < wd; k += 9) box(c, '#6f7893', px + dx + k, h - h * hh - 6, 5, 7, 0, 1.5); box(c, '#ffd98a', px + dx + wd / 2 - 3, h - h * hh + 10, 6, 10, 3, 0); } shape(c, '#ef4444', [[px + 75, h - h * .62 - 24], [px + 98 + Math.sin(t * 4 + i) * 4, h - h * .62 - 18], [px + 75, h - h * .62 - 12]], 1.5); limb(c, INK, [[px + 75, h - h * .62], [px + 75, h - h * .62 - 24]], .5); }); loop(c, W, x * .5, 96, (px, i) => { limb(c, '#5d4330', [[px, h], [px, h - 16]], 6); for (let k = 0; k < 3; k++) shape(c, '#3d6b47', [[px - 18 + k * 3, h - 12 - k * 14], [px, h - 36 - k * 14], [px + 18 - k * 3, h - 12 - k * 14]], 2); }); }
    else if (w === 2) { oval(c, '#ffe08a', W * .65, h * .62, h * .2, h * .2, 0); c.fillStyle = '#2f7f99'; c.fillRect(0, h * .66, W, h * .34); for (let r = 0; r < 4; r++) loop(c, W, x * .1 + t * (8 + r * 3), 46, px => arc(c, '#ffffff55', px + r * 13, h * (.7 + r * .075), 9, 3.5, 5.9, 2, false)); loop(c, W, x * .2 + t * 3, 260, (px, i) => { const y = h * .7 + Math.sin(t * 1.4 + i) * 3; shape(c, '#6b4230', [[px - 30, y - 12], [px + 34, y - 12], [px + 22, y + 4], [px - 20, y + 4]], 2.5); for (const [dx, hh] of [[-10, 46], [14, 36]]) { limb(c, '#4d3020', [[px + dx, y - 12], [px + dx, y - 12 - hh]], 3); shape(c, '#f3ead0', [[px + dx + 2, y - 10 - hh], [px + dx + 22, y - 20 - hh * .4], [px + dx + 2, y - 18]], 2); } shape(c, INK, [[px - 10, y - 58], [px + 6, y - 55], [px - 10, y - 50]], 1); }); loop(c, W, x * .7, 150, (px, i) => { box(c, '#8a5a34', px, h - 22, 22, 22, 5, 2.5); box(c, '#c9a15a', px - 1, h - 17, 24, 4, 1, 1.5); if (rnd(i) > .5) box(c, '#8a5a34', px + 12, h - 40, 18, 18, 4, 2.5); }); }
    else if (w === 3) { loop(c, W, x * .12, 46, (px, i) => { const hh = h * (.3 + rnd(i) * .45); box(c, '#5c6285', px, h - hh, 40, hh, 2, 0); }); loop(c, W, x * .35, 72, (px, i) => { const hh = h * (.25 + rnd(i + 7) * .45); box(c, '#3d4264', px, h - hh, 56, hh, 3, 2); for (let yy = h - hh + 8; yy < h - 10; yy += 14) for (let k = 0; k < 4; k++) { c.fillStyle = rnd(i * 31 + k + yy) > .55 ? '#ffd35a' : '#252a44'; c.fillRect(px + 7 + k * 12, yy, 6, 7); } }); loop(c, W, x * .7, 170, px => { limb(c, '#2a2e40', [[px, h], [px, h - 52], [px + 14, h - 56]], 3); glow(c, '#fff2b0', px + 15, h - 52, 22, 'cc'); }); }
    else if (w === 4) { oval(c, '#3b82f6', W * .78, h * .24, h * .15, h * .15, 0); oval(c, '#3fae6a', W * .76, h * .21, h * .06, h * .045, 0); oval(c, '#3fae6a', W * .81, h * .29, h * .04, h * .03, 0); mountains(c, W, h, x * .1, 110, h * .28, '#565673'); loop(c, W, x * .35, 190, (px, i) => { c.beginPath(); c.arc(px, h, 40, Math.PI, 0); c.fillStyle = '#c9d2e6'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); for (const k of [-18, 0, 18]) box(c, Math.sin(t * 2 + i + k) > -.3 ? '#8ff7ff' : '#4a5a7a', px + k - 5, h - 18, 10, 10, 5, 1.5); limb(c, '#8f8fa0', [[px + 60, h], [px + 60, h - 42]], 3); oval(c, t % 1.2 < .6 ? '#ff4d6d' : '#5a2a36', px + 60, h - 45, 4, 4, 1.5); }); }
    else if (w === 5) { for (const [px, py, col] of [[.2, .3, '#c04dff'], [.75, .45, '#4d7bff'], [.5, .15, '#ff4da6']]) glow(c, col, W * px + Math.sin(t * .3 + px * 9) * 10, h * py, h * .42, '55'); oval(c, '#e59a5a', W * .2, h * .26, h * .1, h * .1, 2); c.lineWidth = 4; c.strokeStyle = '#ffd9a0'; c.beginPath(); c.ellipse(W * .2, h * .26, h * .17, h * .04, -.35, 0, TAU); c.stroke(); mountains(c, W, h, x * .12, 100, h * .3, '#3a2a66'); loop(c, W, x * .5, 120, (px, i) => { const hh = 26 + rnd(i) * 34; glow(c, '#c58bff', px, h - hh / 2, 30, '66'); shape(c, '#b07cf5', [[px - 10, h], [px - 6, h - hh], [px + 2, h - hh - 12], [px + 9, h - hh + 4], [px + 11, h]], 2.5); shape(c, '#d9b8ff', [[px - 6, h - hh], [px + 2, h - hh - 12], [px, h]], 0); }); }
    else if (w === 6) { for (const px of [.18, .8]) { c.save(); c.translate(W * px, h * .3); for (let i = 0; i < 4; i++) { c.lineWidth = 3; c.strokeStyle = ['#4de3e3', '#b9fffb', '#8a6cff', '#fff'][i]; c.beginPath(); c.ellipse(0, 0, 30 - i * 7, 40 - i * 9, 0, t * (1 + i * .5) + i, t * (1 + i * .5) + i + 4.6); c.stroke(); } c.restore(); } loop(c, W, x * .2, 150, (px, i) => { const y = h * (.45 + rnd(i) * .25) + Math.sin(t + i) * 6; shape(c, '#5a4a7a', [[px - 34, y], [px + 34, y], [px + 14, y + 16], [px + 2, y + 30], [px - 14, y + 14]], 2); shape(c, '#4fae7a', [[px - 34, y], [px + 34, y], [px + 30, y - 6], [px - 30, y - 6]], 2); shape(c, '#b9fffb', [[px - 6, y - 6], [px, y - 28], [px + 6, y - 6]], 2); }); }
    else if (w === 7) { c.strokeStyle = '#7c8cff55'; c.lineWidth = 1.5; for (let i = 0; i < 6; i++) { const y = h * (.45 + (i / 6) ** 1.4 * .55); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } loop(c, W, x * .3, 44, px => { c.beginPath(); c.moveTo(px, h * .45); c.lineTo(W / 2 + (px - W / 2) * 2, h); c.stroke(); }); loop(c, W, x * .25, 120, (px, i) => { const s = 12 + rnd(i) * 14, y = h * (.2 + rnd(i + 3) * .3) + Math.sin(t * 1.3 + i) * 8; c.save(); c.translate(px, y); c.rotate(t * .5 + i); glow(c, '#7c8cff', 0, 0, s * 1.6, '55'); c.strokeStyle = '#c9ceff'; c.lineWidth = 2; c.strokeRect(-s / 2, -s / 2, s, s); c.strokeRect(-s / 4, -s / 4, s / 2, s / 2); c.restore(); }); loop(c, W, x * .6, 90, (px, i) => { c.fillStyle = '#4d5ce0'; c.fillRect(px, h - 20 - rnd(i) * 30, 4, 60); oval(c, '#fff', px + 2, h - (t * 30 + i * 17) % 60, 2, 3, 0); }); }
    else if (w === 8) { shape(c, '#2a0f0c', [[W * .45, h], [W * .66, h * .34], [W * .74, h * .38], [W * .8, h * .33], [W * 1.02, h]], 0); glow(c, '#ff7a2e', W * .73, h * .33, 44, 'dd'); mountains(c, W, h, x * .15, 80, h * .36, '#3a1512'); loop(c, W, x * .5, 110, (px, i) => { const hh = 24 + rnd(i) * 40; shape(c, '#1c0b09', [[px - 12, h], [px - 6, h - hh], [px, h - hh + 10], [px + 6, h - hh - 8], [px + 12, h]], 2); oval(c, '#ffb347', px + 34, h - 2, 18, 4, 0); }); for (let i = 0; i < 18; i++) { const y = h - (t * (18 + rnd(i) * 30) + i * 23) % h; oval(c, i % 2 ? '#ffd23f' : '#ff6b1f', (rnd(i) * W + Math.sin(t + i) * 8), y, 1.8, 1.8, 0); } }
    else { c.save(); c.translate(W * .7, -10); for (let i = 0; i < 9; i++) { c.rotate(.001); const a = .5 + i * .26 + Math.sin(t * .4) * .06; shape(c, '#ffffff38', [[0, 0], [Math.cos(a) * W, Math.sin(a) * W], [Math.cos(a + .09) * W, Math.sin(a + .09) * W]], 0); } c.restore(); loop(c, W, x * .2, 170, px => { box(c, '#f6f0e0', px, h * .42, 18, h * .58, 2, 2); box(c, '#ffd35a', px - 5, h * .42 - 8, 28, 9, 2, 2); for (const k of [5, 10, 14]) limb(c, '#d9cfb6', [[px + k, h * .48], [px + k, h - 6]], .5); }); loop(c, W, x * .45 + t * 6, 84, (px, i) => { const y = h - 4 - rnd(i) * 12; for (const [dx, r] of [[0, 17], [18, 22], [40, 15]]) oval(c, '#fff', px + dx, y, r, r * .8, 0); }); }
    // sol
    c.fillStyle = soil; c.fillRect(0, h, W, H - h);
    c.fillStyle = shade(soil, .3); c.fillRect(0, h, W, 5); c.fillStyle = INK; c.fillRect(0, h - 1.5, W, 2);
    loop(c, W, x, 38, (px, i) => { const y = h + 12 + rnd(i) * Math.max(4, H - h - 20); c.fillStyle = rnd(i + 4) > .5 ? shade(soil, -.25) : shade(soil, .18); c.beginPath(); c.ellipse(px, y, 7 + rnd(i + 2) * 8, 3, 0, 0, TAU); c.fill(); });
  }

  /* ---------- Forge : enclume, marteau et foyer, à l'image de la plus haute ère trouvée ---------- */
  // k : temps depuis la frappe (secondes). L'impact a lieu à 0,12 s.
  function forge(c, W, H, era, k, t, auto) {
    const col = eraColor(era);
    const wall = ['#4a3a2e', '#3f4458', '#4d3a2a', '#373c48', '#232a44', '#2c1c4a', '#123c44', '#161d46', '#3a1712', '#6a5a86'][era];
    c.clearRect(0, 0, W, H); c.fillStyle = wall; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#00000038'; c.lineWidth = 2;
    for (let y = 0, r = 0; y < H; y += 18, r++) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); for (let x = r % 2 * 22; x < W; x += 44) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 18); c.stroke(); } }
    const floor = H - 10; c.fillStyle = shade(wall, -.45); c.fillRect(0, floor, W, 10);
    // foyer à gauche
    const fx = Math.max(38, W * .15), fire = era < 4 ? ['#ff6b1f', '#ffb347', '#fff2a8'] : [shade(col, -.2), col, '#fff'];
    glow(c, fire[1], fx, floor - 30, 70, '77');
    if (era < 4) { box(c, ['#6b625a', '#6f6f86', '#8a5a3a', '#4d5468'][era], fx - 32, floor - 58, 64, 58, era === 0 ? 24 : 6); if (era >= 2) box(c, '#3a3f52', fx - 10, floor - 82, 20, 26, 3); }
    else if (era < 8) { box(c, '#2a3050', fx - 30, floor - 64, 60, 64, 16); for (const y of [-58, -8]) box(c, col, fx - 34, floor + y, 68, 7, 3, 2); }
    else if (era === 8) { shape(c, '#2b1010', [[fx - 36, floor], [fx - 30, floor - 62], [fx - 18, floor - 50], [fx, floor - 72], [fx + 18, floor - 50], [fx + 30, floor - 62], [fx + 36, floor]]); }
    else { box(c, '#fff3c4', fx - 30, floor - 60, 60, 60, 26); box(c, '#ffd35a', fx - 36, floor - 8, 72, 8, 3, 2); }
    c.beginPath(); c.roundRect(fx - 19, floor - 42, 38, 34, [19, 19, 4, 4]); c.fillStyle = '#1a0c08'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    for (let i = 0; i < 3; i++) { const hh = [30, 22, 12][i] * (1 + Math.sin(t * 11 + i * 2) * .14 + (k < .5 ? .3 : 0)), ww = [15, 10, 5][i]; shape(c, fire[i], [[fx - ww, floor - 10], [fx - ww * .5, floor - 10 - hh * .6], [fx + Math.sin(t * 9 + i) * 3, floor - 10 - hh], [fx + ww * .5, floor - 10 - hh * .55], [fx + ww, floor - 10]], 0); }
    // enclume
    const ax = W * .54, ay = floor - 32, hit = k >= .12 && k < .3 ? 1 - (k - .12) / .18 : 0;
    c.save(); c.translate(ax, ay + hit * 3);
    const metal = era < 2 ? '#6b6678' : era < 4 ? '#565d75' : era < 8 ? '#3a447a' : era === 8 ? '#3b1d18' : '#d9b64a';
    box(c, '#4d3522', -30, 18, 62, 14 - hit * 3, 4);
    shape(c, metal, [[-58, -16], [34, -16], [62, -10], [36, 2], [18, 4], [14, 14], [26, 19], [-28, 19], [-16, 14], [-20, 4], [-44, -2]], 3.5);
    shape(c, shade(metal, .35), [[-54, -16], [32, -16], [34, -10], [-52, -10]], 0);
    if (era >= 4) { glow(c, col, 0, 6, 30, '99'); oval(c, col, -2, 7, 5, 5, 2); }
    // métal chauffé
    const heat = k < 1.2 ? 1 - k / 1.2 : auto ? .5 : .25;
    glow(c, era < 4 ? '#ffb347' : col, -10, -20, 26, heat > .5 ? 'cc' : '66');
    box(c, era < 4 ? shade('#ff7a1f', heat * .5) : shade(col, heat * .6), -26, -23, 34, 8, 3, 2);
    c.restore();
    // marteau : armé, frappe, rebond
    const swing = k < .12 ? -1.1 + (k / .12) * 1.55 : k < .45 ? .45 - (k - .12) / .33 * 1.2 : -.75 + Math.sin(t * 2) * .05;
    c.save(); c.translate(ax + 52, ay - 30); c.rotate(swing);
    limb(c, '#8a5a34', [[0, 0], [-50, 0]], 8); box(c, era < 4 ? '#cfd6e8' : col, -68, -20, 22, 40, 6, 3.5); box(c, '#ffffff66', -65, -16, 6, 32, 3, 0);
    c.restore();
    // râtelier à droite
    const rx = W - Math.max(34, W * .12);
    box(c, '#4d3522', rx - 26, 16, 52, 6, 2, 2);
    c.save(); c.translate(rx - 16, 24); c.rotate(1.57); c.scale(.8, .8); weapon(c, era, t); c.restore();
    c.save(); c.translate(rx + 12, 52); c.scale(.75, .75); helmet(c, era, t); c.restore();
    box(c, '#4d3522', rx - 26, 66, 52, 6, 2, 2);
    if (k >= .12 && k < .2) glow(c, '#fff', ax - 10, ay - 22, 46, 'ee');
    return { x: ax - 10, y: ay - 22, color: era < 4 ? '#ffd23f' : col };
  }

  /* ---------- Icônes d'interface ---------- */
  const svg = body => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#14101f" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
  const ICONS = {
    heros: svg('<circle cx="12" cy="13" r="8" fill="#f7a468"/><path d="M4 13q-1-8 6-9l1-2 3 2 6-1-2 3q3 2 2 7l-5-4-2 2-2-2z" fill="#5a342c"/><path d="M5 19q7 4 14 0l-2 3H7z" fill="#d62d32"/><circle cx="10" cy="14" r="1" fill="#14101f"/><circle cx="15" cy="14" r="1" fill="#14101f"/>'),
    sac: svg('<path d="M9 7V4h6v3" /><path d="M5 9q0-2 3-2h8q3 0 3 2l1 10q0 2-2 2H6q-2 0-2-2z" fill="#d98a4a"/><path d="M8 13h8v4H8z" fill="#ffd35a"/>'),
    forge: svg('<path d="M3 10h14l4 1.5-5 3h-2l1 3 3 2H6l3-2 1-3H7z" fill="#aaa6c8"/><path d="M8 3h7v4H8z" fill="#ffd35a"/><path d="M11 7v3"/>'),
    pouvoirs: svg('<path d="M13 2 4 14h6l-1 8 11-13h-7z" fill="#ffe14d"/>'),
    modes: svg('<path d="M4 3l4 1 11 11-3 3L5 7z" fill="#dfe6f5"/><path d="M20 3l-4 1L5 15l3 3L19 7z" fill="#dfe6f5"/><path d="M5 17l2 2M19 17l-2 2" stroke="#ffd35a" stroke-width="3"/>'),
    plus: svg('<path d="M6 3h11q3 0 3 3v2h-4v11q0 2-2 2H5q-2 0-2-2v-2h4V5q0-2-1-2z" fill="#f3ead0"/><path d="M10 8h4M10 12h4"/>'),
    progres: svg('<circle cx="12" cy="5" r="3" fill="#b0f247"/><circle cx="5" cy="18" r="3" fill="#5aa9ff"/><circle cx="19" cy="18" r="3" fill="#ff6f61"/><path d="M12 8v4M5 15v-3h14v3" stroke="#c9d2e6" stroke-width="2.4"/>'),
    gold: svg('<circle cx="12" cy="12" r="9" fill="#ffcf45"/><circle cx="12" cy="12" r="5" fill="#ffe58a"/><path d="M12 9v6"/>'),
    gems: svg('<path d="M7 4h10l4 6-9 11-9-11z" fill="#4de3e3"/><path d="M3 10h18M9 10l3 10 3-10-3-6z"/>'),
    mats: svg('<path d="M4 15l4-9h8l4 9-4 4H8z" fill="#aab3cc"/><path d="M8 6l3 7 9 2M11 13l-3 6"/>'),
    essence: svg('<path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="#c58bff"/>'),
    frags: svg('<path d="M12 2l6 9-6 11-6-11z" fill="#ff6fae"/><path d="M6 11l6 3 6-3M12 2v12"/>'),
    tokens: svg('<path d="M7 3h10v6q0 5-5 5T7 9z" fill="#ffcf45"/><path d="M7 5H3q0 5 4 5M17 5h4q0 5-4 5M12 14v4M8 21h8l-1-3H9z"/>'),
    hammers: svg('<path d="M4 6l7-4 5 5-4 7z" fill="#cfd6e8"/><path d="M11 10l9 10" stroke="#a8733f" stroke-width="3.5"/>')
  };

  return { shape, oval, box, limb, glow, shade, weapon, helmet, item, hero, monster, boss, robot, background, forge, ICONS, STYLE, MUZZLE, SHOT, INK };
})();
