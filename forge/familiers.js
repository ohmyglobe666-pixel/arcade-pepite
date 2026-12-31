// Les 20 familiers dessinés en code. Pieds en (0,0), tournés vers la droite, environ 50 px de haut.
(() => {
  const A = window.ART, { shape, oval, box, limb, glow, shade, INK } = A;
  const TAU = Math.PI * 2;

  function eyes(c, x, y, t, seed, gap = 11, r = 4.6) {
    const shut = (t + seed) % 3.4 < .12;
    for (const dx of [0, gap]) {
      if (shut) { limb(c, INK, [[x + dx - r * .7, y], [x + dx + r * .7, y]], 1); continue; }
      oval(c, '#fff', x + dx, y, r, r * 1.15, 2); oval(c, INK, x + dx + r * .3, y + .5, r * .55, r * .65, 0); oval(c, '#fff', x + dx + r * .45, y - r * .3, r * .2, r * .2, 0);
    }
  }
  // Ce qui grandit avec l'évolution : [ailes, cornes, couronne]
  function wings(c, col, x, y, stage, t) { if (stage < 1) return; const f = Math.sin(t * 7) * 5, s = stage === 2 ? 1.35 : 1; shape(c, shade(col, .35), [[x, y], [x - 16 * s, y - 16 * s - f], [x - 14 * s, y - 2 - f * .5], [x - 22 * s, y + 2], [x - 6, y + 9]], 2.5); }
  function crown(c, x, y) { shape(c, '#ffd23f', [[x - 9, y], [x - 11, y - 11], [x - 4, y - 6], [x, y - 13], [x + 4, y - 6], [x + 11, y - 11], [x + 9, y]], 2.5); oval(c, '#ff5964', x, y - 3, 2, 2, 0); }

  const BODIES = {
    renard(c, col, stage, t) {
      const w = Math.sin(t * 4) * 4;
      shape(c, col, [[-10, -12], [-30, -24 + w], [-32, -10 + w], [-18, -2]]); shape(c, '#fff', [[-30, -24 + w], [-32, -15 + w], [-25, -18 + w]], 0);
      limb(c, shade(col, -.3), [[-9, -8], [-9, -1]], 5); limb(c, shade(col, -.3), [[9, -8], [9, -1]], 5);
      oval(c, col, -2, -14, 15, 11);
      shape(c, col, [[2, -34], [3, -52], [12, -40]]); shape(c, col, [[16, -40], [25, -52], [25, -34]]);
      oval(c, col, 14, -28, 15, 13); oval(c, '#fff', 19, -22, 9, 6, 0); oval(c, INK, 27, -25, 2.6, 2.2, 0);
      return { eye: [10, -31], head: [14, -40], back: [-6, -20], gap: 11 };
    },
    golem(c, col, stage, t) {
      box(c, shade(col, -.25), -15, -11, 11, 11, 3); box(c, shade(col, -.25), 5, -11, 11, 11, 3);
      shape(c, col, [[-18, -10], [-20, -30], [-10, -40], [12, -42], [21, -30], [18, -10]]);
      shape(c, shade(col, .25), [[-14, -30], [-7, -36], [-4, -27]], 1.5); limb(c, shade(col, -.3), [[-10, -18], [-2, -15], [-5, -10]], 1);
      oval(c, shade(col, -.1), 21, -17 + Math.sin(t * 3) * 2, 7, 8); oval(c, shade(col, -.1), -21, -17 - Math.sin(t * 3) * 2, 6, 7);
      return { eye: [0, -28], head: [0, -42], back: [-16, -30], gap: 12 };
    },
    blob(c, col, stage, t) {
      const s = 1 + Math.sin(t * 4) * .06;
      c.beginPath(); c.moveTo(-21 * s, 0); c.bezierCurveTo(-24 * s, -24 / s, -10, -40 / s, 2, -40 / s); c.bezierCurveTo(16, -40 / s, 25 * s, -22 / s, 21 * s, 0); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      oval(c, shade(col, .45), -10, -28, 4, 7, 0, .5); oval(c, '#ff8fa3', -10, -12, 3.5, 2.2, 0); oval(c, '#ff8fa3', 16, -12, 3.5, 2.2, 0);
      limb(c, INK, [[0, -11], [3, -8], [6, -11]], 1);
      return { eye: [-3, -20], head: [2, -39], back: [-17, -20], gap: 13 };
    },
    oiseau(c, col, stage, t) {
      const f = Math.sin(t * 9) * 6;
      limb(c, '#ff9f1c', [[-5, -10], [-6, -1], [-1, -1]], 2.5); limb(c, '#ff9f1c', [[6, -10], [5, -1], [10, -1]], 2.5);
      shape(c, shade(col, -.2), [[-13, -20], [-28, -28], [-25, -16], [-28, -9], [-12, -11]]);
      oval(c, col, 0, -24, 16, 17); oval(c, shade(col, .45), 4, -17, 9, 8, 0);
      shape(c, '#ff9f1c', [[13, -28], [27, -24], [13, -19]], 2.5);
      shape(c, shade(col, -.2), [[-11, -24], [2, -22 + f], [-13, -10 + f]], 2.5);
      return { eye: [0, -31], head: [0, -41], back: [-10, -28], gap: 10 };
    },
    insecte(c, col, stage, t) {
      const f = Math.sin(t * 22) * .25;
      for (const x of [-10, 0, 10]) limb(c, INK, [[x, -9], [x + 4, -1]], 2);
      for (const [dx, a] of [[-6, -.7 + f], [3, -.2 - f]]) { c.globalAlpha = .65; oval(c, '#dff6ff', dx - 4, -34, 7, 14, 2, a); c.globalAlpha = 1; }
      oval(c, col, -8, -16, 15, 12); for (const x of [-13, -5]) limb(c, shade(col, -.45), [[x, -26], [x - 2, -6]], 2);
      oval(c, shade(col, .15), 12, -21, 13, 13);
      for (const dx of [7, 17]) { limb(c, INK, [[dx, -32], [dx + 4, -43]], 1.5); oval(c, '#ffe14d', dx + 4, -44, 3, 3, 2); }
      return { eye: [9, -23], head: [12, -33], back: [-8, -24], gap: 10 };
    },
    fantome(c, col, stage, t) {
      const y = Math.sin(t * 2.5) * 3 - 6, w = Math.sin(t * 6) * 2;
      glow(c, col, 0, -22 + y, 34, '55');
      c.beginPath(); c.moveTo(-17, -22 + y); c.bezierCurveTo(-17, -48 + y, 19, -48 + y, 19, -22 + y); c.lineTo(20, -2 + y); c.lineTo(11, -8 + y + w); c.lineTo(3, -1 + y - w); c.lineTo(-6, -8 + y + w); c.lineTo(-22, -3 + y); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      oval(c, INK, 7, -16 + y, 3.5, 4, 0);
      return { eye: [-1, -28 + y], head: [1, -42 + y], back: [-15, -24 + y], gap: 12 };
    },
    poisson(c, col, stage, t) {
      const y = Math.sin(t * 3) * 3 - 6, w = Math.sin(t * 6) * 4;
      shape(c, shade(col, -.15), [[-14, -20 + y], [-30, -33 + y + w], [-25, -20 + y], [-30, -7 + y + w]]);
      shape(c, shade(col, -.15), [[-6, -32 + y], [4, -46 + y], [9, -32 + y]]);
      oval(c, col, 2, -20 + y, 20, 15); oval(c, shade(col, .45), 5, -13 + y, 13, 6, 0);
      for (const x of [-8, -1]) { c.beginPath(); c.arc(x, -20 + y, 6, -1.1, 1.1); c.lineWidth = 2; c.strokeStyle = shade(col, -.35); c.stroke(); }
      oval(c, '#ff8fa3', 19, -15 + y, 3, 4, 2);
      if ((t * .8) % 1 < .6) oval(c, '#ffffff88', 27, -24 + y - (t * .8) % 1 * 30, 3, 3, 1);
      return { eye: [5, -23 + y], head: [3, -35 + y], back: [-8, -24 + y], gap: 10 };
    },
    dragon(c, col, stage, t) {
      const w = Math.sin(t * 3) * 3;
      limb(c, col, [[-10, -10], [-22, -4], [-30, -14 + w]], 7); shape(c, '#ffd23f', [[-30, -19 + w], [-37, -18 + w], [-31, -10 + w]], 2);
      limb(c, shade(col, -.3), [[-6, -8], [-7, -1], [-1, -1]], 6); limb(c, shade(col, -.3), [[8, -8], [8, -1], [14, -1]], 6);
      oval(c, col, 0, -16, 14, 13); oval(c, shade(col, .5), 4, -13, 8, 9, 0);
      shape(c, '#ffe58a', [[6, -40], [2, -52], [13, -42]], 2.5); shape(c, '#ffe58a', [[16, -41], [20, -52], [22, -39]], 2.5);
      oval(c, col, 13, -32, 14, 12); oval(c, col, 24, -28, 8, 6); oval(c, INK, 28, -30, 1.3, 1.3, 0);
      return { eye: [9, -35], head: [13, -43], back: [-6, -24], gap: 10 };
    }
  };
  // La petite touche propre à chacun.
  const MARKS = {
    braisou: (c, p, t) => flame(c, p.head[0] - 12, p.head[1] + 14, t),
    caillou: (c, p) => { shape(c, '#7ccf5a', [[p.head[0] - 2, p.head[1]], [p.head[0] + 4, p.head[1] - 12], [p.head[0] + 8, p.head[1]]], 2); },
    bulle: (c, p, t) => { for (const i of [0, 1]) { c.globalAlpha = .7; oval(c, '#cdf2ff', p.head[0] - 16 + i * 30, p.head[1] - 2 - Math.sin(t * 2 + i * 3) * 5, 4 + i, 4 + i, 1.5); c.globalAlpha = 1; } },
    piaf: (c, p) => limb(c, '#ff8a3d', [[p.head[0], p.head[1]], [p.head[0] - 6, p.head[1] - 9], [p.head[0] - 12, p.head[1] - 7]], 2.5),
    moussu: (c, p, t) => { const [x, y] = p.head; limb(c, '#4c8b3a', [[x, y + 1], [x + Math.sin(t * 2) * 2, y - 8]], 2); oval(c, '#ff8fa3', x + Math.sin(t * 2) * 2, y - 11, 5, 5, 2); oval(c, '#ffd23f', x + Math.sin(t * 2) * 2, y - 11, 2, 2, 0); },
    clic: (c, p, t) => { const [x, y] = p.back; c.save(); c.translate(x, y - 2); c.rotate(t * 2); for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); box(c, '#ffd23f', -2, -9, 4, 6, 1, 1.5); } oval(c, '#ffd23f', 0, 0, 5, 5, 2); c.restore(); },
    grelot: (c, p) => { oval(c, '#ffd23f', p.eye[0] + 7, p.eye[1] + 22, 5, 5, 2); limb(c, INK, [[p.eye[0] + 7, p.eye[1] + 22], [p.eye[0] + 7, p.eye[1] + 26]], 1); },
    nageot: (c, p) => shape(c, '#ffd23f', [[p.back[0] + 2, p.back[1] + 8], [p.back[0] - 6, p.back[1] + 20], [p.back[0] + 10, p.back[1] + 14]], 2),
    givrelin: (c, p) => { for (const dx of [-8, 0, 8]) shape(c, '#eaffff', [[p.back[0] + dx - 3, p.back[1] + 3], [p.back[0] + dx - 2, p.back[1] - 9 + Math.abs(dx) / 2], [p.back[0] + dx + 4, p.back[1] + 2]], 1.5); },
    voltaire: (c, p, t) => { const [x, y] = p.back; if (Math.sin(t * 11) > -.3) shape(c, '#fff', [[x - 8, y - 14], [x - 16, y - 4], [x - 11, y - 4], [x - 15, y + 7], [x - 3, y - 7], [x - 9, y - 7]], 1.5); },
    ombrine: (c, p, t) => { glow(c, '#2a0f55', p.head[0], p.head[1] + 20, 30, '66'); shape(c, '#3b1d7a', [[p.head[0] - 12, p.head[1] + 4], [p.head[0] - 20, p.head[1] - 10], [p.head[0] - 4, p.head[1]]], 2); shape(c, '#3b1d7a', [[p.head[0] + 6, p.head[1]], [p.head[0] + 20, p.head[1] - 10], [p.head[0] + 14, p.head[1] + 5]], 2); },
    ferraille: (c, p) => { box(c, '#ff8a3d', p.eye[0] - 9, p.eye[1] - 10, 31, 5, 2, 2); for (const dx of [-12, 8]) oval(c, '#dfe6f5', p.head[0] + dx, p.head[1] + 24, 2.5, 2.5, 1.5); },
    corailon: (c, p) => { for (const [dx, h] of [[-10, 10], [-2, 15], [6, 9]]) limb(c, '#ffb199', [[p.head[0] + dx, p.head[1] + 3], [p.head[0] + dx - 3, p.head[1] - h], [p.head[0] + dx + 3, p.head[1] - h + 3]], 2.5); },
    plumard: (c, p, t) => { for (const i of [-1, 0, 1]) shape(c, ['#ff6f91', '#ffd23f', '#b0f247'][i + 1], [[p.head[0], p.head[1] + 2], [p.head[0] + i * 9 - 5, p.head[1] - 12 - Math.sin(t * 3 + i) * 2], [p.head[0] + i * 9 + 3, p.head[1] - 9]], 2); },
    pyrodon: (c, p, t) => flame(c, p.eye[0] + 26, p.eye[1] + 9, t),
    cristalin: (c, p, t) => { glow(c, '#7ff5f5', p.head[0], p.head[1] - 4, 22, '88'); for (const [dx, h, w] of [[-9, 12, 5], [1, 19, 6], [11, 10, 4]]) shape(c, '#c9ffff', [[p.head[0] + dx - w, p.head[1] + 3], [p.head[0] + dx, p.head[1] - h], [p.head[0] + dx + w, p.head[1] + 3]], 2); },
    lunaire: (c, p, t) => { const x = p.head[0] - 16, y = p.head[1] - 4 + Math.sin(t * 2) * 3; glow(c, '#fff1b8', x, y, 15, 'aa'); c.beginPath(); c.arc(x, y, 7, .6, TAU - .6); c.quadraticCurveTo(x - 2, y, x + 6, y + 4); c.fillStyle = '#fff1b8'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); },
    meduse: (c, p, t) => { for (const i of [0, 1, 2]) limb(c, '#ffc2ec', [[p.back[0] + 7 + i * 9, p.back[1] + 20], [p.back[0] + 7 + i * 9 + Math.sin(t * 4 + i) * 4, p.back[1] + 30]], 2.5); },
    solarion: (c, p, t) => { const [x, y] = [p.head[0], p.head[1] - 6]; glow(c, '#ffd23f', x, y, 24, 'aa'); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t; limb(c, '#ffe58a', [[x + Math.cos(a) * 9, y + Math.sin(a) * 4], [x + Math.cos(a) * 15, y + Math.sin(a) * 7]], 1.5); } },
    aurore: (c, p, t) => { const [x, y] = p.head; glow(c, '#ff9ed8', x, y + 14, 36, '44'); c.lineWidth = 3; c.strokeStyle = '#ffd23f'; c.beginPath(); c.ellipse(x, y - 8 + Math.sin(t * 3) * 2, 12, 4, 0, 0, TAU); c.stroke(); }
  };
  function flame(c, x, y, t) { const f = Math.sin(t * 12) * 3; glow(c, '#ff8a3d', x, y - 4, 15, 'aa'); shape(c, '#ff6b1f', [[x - 6, y], [x - 4, y - 8], [x + f, y - 16], [x + 5, y - 7], [x + 6, y]], 2); shape(c, '#ffd23f', [[x - 3, y], [x + f * .4, y - 8], [x + 3, y]], 0); }

  A.pet = (c, def, stage, t, seed = 0, shadow = true) => {
    const size = [.78, .95, 1.1][stage];
    if (shadow) oval(c, '#00000044', 0, 1, 20 * size, 4 * size, 0);
    c.save(); c.scale(size, size); c.translate(0, -Math.abs(Math.sin(t * 2.6 + seed)) * 2);
    if (stage === 2) glow(c, def.color, 0, -22, 44, '66');
    if (!['oiseau', 'insecte'].includes(def.body)) wings(c, def.color, -10, -22, def.body === 'dragon' ? Math.max(1, stage) : stage, t + seed);
    const p = BODIES[def.body](c, def.color, stage, t + seed);
    eyes(c, p.eye[0], p.eye[1], t, seed, p.gap, stage ? 4.6 : 5.4);
    MARKS[def.key]?.(c, p, t + seed);
    if (stage === 2) crown(c, p.head[0] + 1, p.head[1] - 1);
    c.restore();
  };
  A.egg = (c, kind, t = 0) => {
    const col = { bois: '#c98a54', argent: '#cfd8ee', or: '#ffd23f' }[kind];
    c.save(); c.rotate(Math.sin(t * 5) * (Math.sin(t * 1.3) > .6 ? .12 : 0));
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-24, 0, -20, -46, 0, -46); c.bezierCurveTo(20, -46, 24, 0, 0, 0); c.fillStyle = col; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    limb(c, shade(col, -.35), [[-14, -20], [-7, -15], [0, -21], [7, -15], [14, -20]], 2.5);
    oval(c, shade(col, .5), -7, -33, 3.5, 7, 0, .4);
    c.restore();
  };
})();
