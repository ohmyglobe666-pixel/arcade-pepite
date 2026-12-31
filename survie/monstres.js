// Les ennemis, dessinés par le code puis préparés en images : marche, attaque, touché.
window.MONSTRES = (() => {
  const TAU = Math.PI * 2, INK = '#12061f';
  const mix = (hex, to, k) => { const n = parseInt(hex.slice(1), 16); return '#' + [16, 8, 0].map(s => Math.round(((n >> s) & 255) * (1 - k) + to * k).toString(16).padStart(2, '0')).join(''); };
  const dark = (h, k = .3) => mix(h, 0, k), light = (h, k = .3) => mix(h, 255, k);

  // Pinceau en unités « r » : formes ombrées avec contour épais.
  function pen(c, r, flash) {
    const col = f => flash ? '#fff' : f;
    const end = (fill, line) => { c.fillStyle = col(fill); c.fill(); if (line) { c.lineWidth = line * r; c.strokeStyle = INK; c.stroke(); } };
    const path = pts => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x * r, y * r) : c.moveTo(x * r, y * r)); };
    return {
      oval(x, y, rx, ry, fill, line = .11, a = 0) { c.beginPath(); c.ellipse(x * r, y * r, Math.abs(rx) * r, Math.abs(ry) * r, a, 0, TAU); end(fill, line); },
      poly(pts, fill, line = .11) { path(pts); c.closePath(); end(fill, line); },
      line(pts, color, w) { path(pts); c.lineWidth = w * r; c.strokeStyle = col(color); c.stroke(); },
      // membre : deux segments, contour puis couleur
      limb(pts, color, w) { path(pts); c.lineWidth = (w + .2) * r; c.strokeStyle = INK; c.stroke(); c.lineWidth = w * r; c.strokeStyle = col(color); c.stroke(); }
    };
  }

  const eye = (b, x, y, s, iris = INK, white = '#fff7d6') => { b.oval(x, y, s, s * 1.08, white, .07); b.oval(x + s * .3, y + s * .1, s * .42, s * .48, iris, 0); };
  const teeth = (b, x, y, n, w, down = true) => { for (let i = 0; i < n; i++) b.poly([[x + i * w, y], [x + i * w + w, y], [x + i * w + w / 2, y + (down ? w * 1.1 : -w * 1.1)]], '#fff3c4', .035); };

  /* p : avancement de la marche (0 à 1), a : avancement de l'attaque (0 = aucune) */
  function human(b, K, p, a) {
    const look = K.look, { skin, shirt } = K, pants = '#393347', far = dark(skin, .28);
    const s = Math.sin(p * TAU), co = Math.cos(p * TAU), hit = Math.sin(a * Math.PI);
    const brute = look === 'brute' || look === 'colosse';
    const G = {   // silhouette de chaque type
      image: { lean: .16, hip: .55, sh: -.25, w: .62, stride: .34, arm: .26, head: .66 },
      maigre: { lean: .62, hip: .42, sh: -.3, w: .4, stride: .66, arm: .17, head: .56 },
      crache: { lean: .08, hip: .58, sh: -.2, w: .66, stride: .28, arm: .25, head: .72 },
      boum: { lean: -.06, hip: .72, sh: -.2, w: .5, stride: .22, arm: .24, head: .55 },
      brute: { lean: .22, hip: .6, sh: -.45, w: 1.02, stride: .3, arm: .46, head: .48 },
      simple: { lean: .3, hip: .55, sh: -.22, w: .55, stride: .5, arm: .24, head: .64 },
      colosse: { lean: .25, hip: .6, sh: -.48, w: 1.08, stride: .32, arm: .48, head: .5 },
      reine: { lean: .05, hip: .55, sh: -.32, w: .7, stride: .24, arm: .24, head: .66 },
      fossoyeur: { lean: .12, hip: .55, sh: -.45, w: .68, stride: .3, arm: .27, head: .56 }
    }[look];
    // le marcheur boite : un pas court, un pas long, le buste qui tangue
    const limp = look === 'image' ? Math.max(0, s) * .18 : 0, bob = Math.abs(co) * .09 - limp;
    const jitter = look === 'simple' ? Math.sin(p * TAU * 3) * .07 : 0;
    const lean = G.lean + (look === 'image' ? s * .12 : 0) + hit * .22 + jitter;
    const hip = [-.05, G.hip - bob * .5], chest = [hip[0] + lean * .8, G.sh - bob + Math.abs(lean) * .1];
    const leg = (phase, color) => {
      const sw = Math.sin((p + phase) * TAU), lift = Math.max(0, Math.cos((p + phase) * TAU));
      const foot = [hip[0] + sw * G.stride * (look === 'image' && phase ? .5 : 1), 1.38 - lift * (look === 'maigre' ? .42 : .2)];
      const knee = [(hip[0] + foot[0]) / 2 + .16 + lift * .12, (hip[1] + foot[1]) / 2 - lift * .08];
      b.limb([hip, knee, foot], color, brute ? .34 : look === 'maigre' ? .17 : .27);
      b.oval(foot[0] + .12, foot[1] + .03, brute ? .34 : .25, .14, '#241f2e', .09);
    };
    const arm = (front, color) => {
      const sh = [chest[0] + (front ? G.w * .35 : -G.w * .45), chest[1] + .14];
      const sw = Math.sin((p + (front ? .5 : 0)) * TAU);
      let elbow, hand;
      if (look === 'maigre') { elbow = [sh[0] - .25 + sw * .5, sh[1] + .34]; hand = [elbow[0] - .12 + sw * .55, elbow[1] + .12 - Math.max(0, sw) * .5]; if (a) { elbow = [sh[0] + .35, sh[1] + .1]; hand = [sh[0] + .5 + hit * .55, sh[1] - .1 + hit * .3]; } }
      else if (brute) { elbow = [sh[0] + .1 + sw * .2, sh[1] + .55]; hand = [sh[0] + .35 + sw * .35, sh[1] + 1.05]; if (a) { const k = a < .55 ? a / .55 : 1 - (a - .55) / .45 * 1; elbow = [sh[0] + .2, sh[1] + .4 - k * 1.1]; hand = a < .55 ? [sh[0] + .25 + k * .1, sh[1] + .9 - k * 2.4] : [sh[0] + 1.05, sh[1] + 1.1]; } }
      else if (look === 'simple') { elbow = [sh[0] + .25, sh[1] - .1 + sw * .28]; hand = [sh[0] + .55 + hit * .3, sh[1] - .5 + sw * .45 + hit * .6]; }
      else if (look === 'image' && !front) { elbow = [sh[0] - .05 + sw * .12, sh[1] + .42]; hand = [sh[0] + .02 + sw * .22, sh[1] + .86]; }   // bras mort qui pend
      else { elbow = [sh[0] + .38, sh[1] + .18 + sw * .08]; hand = [sh[0] + .78 + hit * .4, sh[1] + .06 + sw * .12 - hit * .25]; }
      b.limb([sh, elbow], look === 'fossoyeur' || look === 'reine' ? shirt : front ? shirt : dark(shirt, .3), G.arm * 1.15);
      b.limb([elbow, hand], color, G.arm);
      const fist = brute ? G.arm * .92 : G.arm * .66;
      b.oval(hand[0], hand[1], fist, fist * .9, color, .09);
      if (!brute) for (const d of [-.09, .05]) b.line([[hand[0] + fist * .6, hand[1] + d], [hand[0] + fist + .14, hand[1] + d + .03]], INK, .055);
      else for (const d of [-.16, 0, .16]) b.line([[hand[0] + fist * .5, hand[1] + d], [hand[0] + fist * .95, hand[1] + d]], INK, .07);
      return hand;
    };

    if (look === 'fossoyeur') b.poly([[chest[0] - G.w, chest[1]], [chest[0] + G.w * .5, chest[1]], [hip[0] + .55, 1.15], [hip[0] + .2, .95], [hip[0] - .15, 1.22], [hip[0] - .5, .98], [hip[0] - .95 - s * .1, 1.15]], '#1d1930');
    leg(.5, dark(pants, .3));
    arm(false, far);
    leg(0, pants);
    // buste
    const top = chest[1], w = G.w, cx = chest[0];
    b.poly([[cx - w, top + .02], [cx - w * .4, top - .14], [cx + w * .55, top - .1], [cx + w * (brute ? .95 : .72), top + .24], [hip[0] + .42, hip[1] + .08], [hip[0] - .42, hip[1] + .12]], shirt);
    b.poly([[hip[0] - .42, hip[1] - .12], [hip[0] + .43, hip[1] - .14], [hip[0] + .42, hip[1] + .1], [hip[0] - .42, hip[1] + .14]], dark(shirt, .3), 0);
    // vêtements déchirés : bas en dents de scie et trou
    b.poly([[hip[0] - .42, hip[1] + .06], [hip[0] - .24, hip[1] + .3], [hip[0] - .08, hip[1] + .08], [hip[0] + .1, hip[1] + .26], [hip[0] + .26, hip[1] + .05], [hip[0] + .42, hip[1] + .2], [hip[0] + .42, hip[1]]], shirt, .07);
    if (look === 'image' || look === 'maigre' || look === 'simple') { b.poly([[cx + .02, top + .25], [cx + .34, top + .36], [cx + .16, top + .56], [cx - .08, top + .44]], skin, .06); b.line([[cx + .02, top + .36], [cx + .26, top + .44]], dark(skin, .4), .05); }
    if (look === 'maigre') for (let i = 0; i < 3; i++) b.line([[cx - .28, top + .2 + i * .17], [cx - .02, top + .28 + i * .17]], '#f3ead6', .06);
    if (look === 'boum') {   // ventre gonflé qui bat
      const pulse = .5 + .5 * Math.sin(p * TAU * 2), grow = 1 + pulse * .09 + hit * .25, bx = cx + .22, by = top + .66;
      b.oval(bx, by, .92 * grow, .86 * grow, '#b96f3f');
      b.oval(bx + .06, by + .04, .56 * grow, .52 * grow, light('#ff8a2a', pulse * .45), 0);
      b.oval(bx + .08, by + .06, .24 + pulse * .12, .22 + pulse * .12, '#fff0a0', 0);
      for (const [dx, dy] of [[-.55, -.3], [.5, -.45], [.35, .55]]) b.oval(bx + dx * grow, by + dy * grow, .14, .12, '#ffcc33', .06);
      b.line([[bx - .2, by - .6], [bx, by - .3], [bx - .1, by - .05]], '#5a2a18', .07);
    }
    if (look === 'colosse') {
      b.poly([[cx - .5, top + .1], [cx + .7, top + .1], [cx + .5, top + .8], [cx - .35, top + .85]], '#5b6478');
      for (const dx of [-.3, .1, .5]) b.oval(cx + dx, top + .26, .07, .07, '#ffcf45', .05);
      b.line([[cx - .8, top + .15], [cx - .2, top + .7], [cx + .6, top + .9]], '#aab6cc', .13);
    }
    if (look === 'fossoyeur') { b.line([[cx - .3, top + .2], [hip[0] + .15, hip[1] + .3]], '#4a4068', .14); b.oval(cx + .05, top + .62, .13, .15, '#e8e4d0', .06); b.oval(cx + .01, top + .6, .035, .04, INK, 0); b.oval(cx + .11, top + .6, .035, .04, INK, 0); }

    // tête
    const hr = G.head, hx = cx + (brute ? .42 : .2) + lean * .25 + (look === 'maigre' ? .35 : 0);
    const hy = top - hr * (brute ? .45 : .72) + (look === 'maigre' ? .3 : 0) + (look === 'image' ? Math.sin(p * TAU + 1) * .07 : 0) - (look === 'crache' && a ? (a < .5 ? a : 1 - a) * .5 : 0);
    if (look === 'reine') for (let i = 0; i < 5; i++) { const x = hx - .5 + i * .06, y = hy - .35 + i * .2, wave = Math.sin(p * TAU + i) * .14; b.limb([[x, y], [x - .45, y + .1 + wave], [x - .8, y + .35 - wave]], i % 2 ? '#7b46d4' : '#5b2aa8', .15); }
    if (look === 'fossoyeur') b.poly([[hx - hr * 1.4, hy + hr * .9], [hx - hr * 1.2, hy - hr * .7], [hx - hr * .1, hy - hr * 1.55], [hx + hr * 1.15, hy - hr * .8], [hx + hr * 1.2, hy + hr * .3]], '#2a2442');
    b.oval(hx, hy, hr, hr * .96, look === 'fossoyeur' ? '#cfcbe0' : skin);
    b.oval(hx - hr * .5, hy + hr * .05, hr * .17, hr * .2, dark(skin, .2), .06);   // oreille
    b.oval(hx - hr * .2, hy - hr * .55, hr * .22, hr * .13, dark(skin, .22), 0, -.4);
    const ex = hx + hr * .2, ey = hy - hr * .14;
    if (look === 'fossoyeur') { for (const dx of [0, hr * .55]) { b.oval(ex + dx, ey, hr * .2, hr * .24, INK, 0); b.oval(ex + dx + .02, ey, hr * .09, hr * .1, '#ff4d57', 0); } }
    else {
      const iris = look === 'simple' ? '#b3001b' : look === 'reine' ? '#7b1fa2' : INK;
      eye(b, ex, ey, hr * .25, iris, look === 'simple' ? '#ffe3e3' : '#fff7d6');
      eye(b, ex + hr * .55, ey + hr * .03, hr * .18, iris);
      b.line([[ex - hr * .3, ey - hr * (look === 'image' ? .24 : .42)], [ex + hr * .22, ey - hr * .3]], INK, .1);
      b.line([[ex + hr * .36, ey - hr * .2], [ex + hr * .78, ey - hr * (look === 'image' ? .38 : .28)]], INK, .1);
    }
    const mx = hx + hr * .12, my = hy + hr * .42;
    if (look === 'crache' || look === 'reine') {   // joues gonflées et bave fluorescente
      const puff = 1 + (a && a < .55 ? a * .9 : 0) + Math.sin(p * TAU) * .05;
      b.oval(hx - hr * .08, hy + hr * .38, hr * .36 * puff, hr * .34 * puff, light(skin, .12), .08);
      b.oval(mx + hr * .5, my, hr * .28, hr * (a >= .55 ? .36 : .2), '#2c0a18', .07);
      b.oval(mx + hr * .52, my + hr * .08, hr * .17, hr * .1, '#c8ff3d', 0);
      b.line([[mx + hr * .55, my + hr * .15], [mx + hr * .55, my + hr * (.55 + Math.sin(p * TAU) * .2)]], '#c8ff3d', .1);
      b.oval(mx + hr * .55, my + hr * (.66 + Math.sin(p * TAU) * .2), .08, .1, '#c8ff3d', 0);
      if (a >= .55) for (let i = 1; i < 4; i++) b.oval(mx + hr * .7 + i * .24, my - .05 + i * .04, .15 - i * .02, .13 - i * .02, '#c8ff3d', .05);
    } else {
      const open = .14 + (look === 'simple' ? .12 : 0) + hit * .16;
      b.poly([[mx, my - .06], [mx + hr * .72, my - .14], [mx + hr * .62, my + hr * open + .08], [mx + hr * .1, my + hr * open + .1]], '#2c0a18', .07);
      teeth(b, mx + .05, my - .08, 3, hr * .19);
      teeth(b, mx + hr * .16, my + hr * open + .09, 2, hr * .17, false);
    }
    // cheveux et accessoires
    if (look === 'image') { for (const [dx, h] of [[-.45, .42], [-.12, .55], [.22, .34]]) b.poly([[hx + hr * (dx - .16), hy - hr * .82], [hx + hr * (dx - .05), hy - hr * (.9 + h)], [hx + hr * (dx + .2), hy - hr * .86]], '#3d3126', .07); b.line([[hx - hr * .3, hy - hr * .72], [hx + hr * .05, hy - hr * .5]], INK, .06); for (const d of [0, 1, 2]) b.line([[hx - hr * .28 + d * .11, hy - hr * .72 + d * .07], [hx - hr * .34 + d * .11, hy - hr * .58 + d * .07]], INK, .05); }
    if (look === 'maigre') { b.poly([[hx - hr, hy - hr * .2], [hx - hr * .7, hy - hr * 1.1], [hx + hr * .4, hy - hr * 1.05], [hx + hr * .95, hy - hr * .55], [hx + hr * .1, hy - hr * .72], [hx - hr * .55, hy - hr * .1]], shirt, .09); b.line([[hx - hr * .9, hy - hr * .3], [hx - hr * 1.6 - Math.abs(s) * .15, hy - hr * .15 + s * .1]], dark(shirt, .2), .17); }
    if (look === 'simple') { for (let i = 0; i < 5; i++) b.poly([[hx - hr * .9 + i * hr * .33, hy - hr * .7], [hx - hr * 1.05 + i * hr * .33, hy - hr * (1.45 + (i % 2) * .2)], [hx - hr * .5 + i * hr * .33, hy - hr * .82]], '#1a162c', .06); b.line([[hx + hr * .05, hy - hr * .75], [hx + hr * .25, hy - hr * .55], [hx + hr * .1, hy - hr * .45]], '#ff5d5d', .07); if (p * 4 % 2 < 1) b.oval(hx - hr * 1.15, hy - hr * .7, .08, .13, '#bfe4ff', .04); }
    if (look === 'brute') { b.poly([[hx - hr, hy - hr * .35], [hx - hr * .8, hy - hr * 1.05], [hx + hr * .5, hy - hr * 1.1], [hx + hr, hy - hr * .5], [hx, hy - hr * .62]], '#5b6478', .09); b.line([[hx - hr * .8, hy - hr * .75], [hx + hr * .75, hy - hr * .75]], '#ffcf45', .09); for (const d of [-.7, .55]) { b.oval(cx + d * G.w, top + .08, .42, .32, '#7c8aa6'); b.poly([[cx + d * G.w - .1, top - .16], [cx + d * G.w + .02, top - .62], [cx + d * G.w + .18, top - .16]], '#e6edf7', .07); } }
    if (look === 'colosse') { for (const [d, k] of [[-.55, -1], [.6, 1]]) b.poly([[hx + d * hr, hy - hr * .65], [hx + d * hr + k * hr * 1.05, hy - hr * 1.55], [hx + d * hr + k * hr * .3, hy - hr * .55]], '#f3e3b5', .08); for (const d of [-.75, .62]) { b.oval(cx + d * G.w, top + .06, .5, .36, '#6b3550'); for (const k of [-.2, .12]) b.poly([[cx + d * G.w + k - .1, top - .22], [cx + d * G.w + k, top - .7], [cx + d * G.w + k + .12, top - .22]], '#e6edf7', .07); } }
    if (look === 'reine') { b.poly([[hx - hr * .75, hy - hr * .72], [hx - hr * .9, hy - hr * 1.6], [hx - hr * .35, hy - hr * 1.15], [hx, hy - hr * 1.85], [hx + hr * .35, hy - hr * 1.15], [hx + hr * .9, hy - hr * 1.6], [hx + hr * .7, hy - hr * .72]], '#ffcf45', .09); b.oval(hx, hy - hr * 1.05, .1, .12, '#c8ff3d', .05); b.oval(cx - .1, top + .75, .62, .5, '#2f7a63'); b.oval(cx - .1, top + .75, .36 + Math.sin(p * TAU) * .05, .28, '#a3f04a', 0); }
    const hand = arm(true, skin);
    if (look === 'fossoyeur') {   // grande pelle qu'il lève pour appeler
      const k = a ? (a < .6 ? a / .6 : 1 - (a - .6) / .4) : 0, ang = -1.25 - k * .75 + (a >= .6 ? .9 : 0);
      const tip = [hand[0] + Math.cos(ang) * 1.45, hand[1] + Math.sin(ang) * 1.45], butt = [hand[0] - Math.cos(ang) * .75, hand[1] - Math.sin(ang) * .75];
      b.limb([butt, tip], '#8a5a2b', .15);
      const nx = -Math.sin(ang), ny = Math.cos(ang), ux = Math.cos(ang), uy = Math.sin(ang);
      b.poly([[tip[0] + nx * .34, tip[1] + ny * .34], [tip[0] + ux * .5 + nx * .4, tip[1] + uy * .5 + ny * .4], [tip[0] + ux * .9, tip[1] + uy * .9], [tip[0] + ux * .5 - nx * .4, tip[1] + uy * .5 - ny * .4], [tip[0] - nx * .34, tip[1] - ny * .34]], '#b9c6dc');
      b.oval(hand[0], hand[1], .2, .2, skin, .08);
      if (k > .5) for (let i = 0; i < 4; i++) b.oval(-1 + i * .65, 1.3 - ((k * 3 + i) % 1) * .7, .09, .09, '#8be04a', 0);
    }
  }

  // Chien : quatre pattes articulées, galop, gueule qui claque.
  function dog(b, K, p, a) {
    const skin = K.skin, s = Math.sin(p * TAU), hit = Math.sin(a * Math.PI), lift = Math.abs(Math.cos(p * TAU)) * .2;
    const leg = (x, phase, color) => {
      const sw = Math.sin((p + phase) * TAU), up = Math.max(0, Math.cos((p + phase) * TAU)), back = x < 0;
      const hip = [x, .25 - lift], knee = [x + sw * .34 + (back ? -.22 : .1), .78 - up * .2 - lift * .5], foot = [x + sw * .72, 1.36 - up * .5];
      b.limb([hip, knee, foot], color, .23); b.oval(foot[0] + .1, foot[1] + .02, .2, .11, color, .08);
    };
    leg(-.7, .12, dark(skin, .35)); leg(.6, .62, dark(skin, .35));
    b.limb([[-1.05, -.05 - lift], [-1.45, -.35 - lift - s * .12], [-1.8, -.55 - lift + s * .3]], dark(skin, .12), .17);
    // corps : croupe, taille fine, poitrail
    b.poly([[-1.15, -.2 - lift], [-.7, -.48 - lift + s * .08], [.1, -.32 - lift], [.75, -.55 - lift - s * .08], [1.15, -.1 - lift], [.8, .48 - lift], [.15, .28 - lift], [-.55, .34 - lift], [-1.12, .24 - lift]], skin, .12);
    b.oval(-.3, -.02 - lift, .42, .23, '#6e1a24', .08);
    for (let i = 0; i < 3; i++) b.line([[-.52 + i * .2, -.2 - lift], [-.6 + i * .2, .2 - lift]], '#f3ead6', .08);
    for (let i = 0; i < 6; i++) b.poly([[-.9 + i * .29, -.38 - lift], [-.95 + i * .29, -.72 - lift], [-.68 + i * .29, -.4 - lift]], '#2b2440', .06);
    leg(-.55, 0, skin); leg(.75, .5, skin);
    // tête basse, museau long
    const x = 1.28 + hit * .35, y = -.34 - lift + s * .08;
    b.limb([[.8, -.25 - lift], [x, y]], skin, .46);
    b.poly([[x - .3, y - .28], [x - .42, y - .95], [x + .02, y - .45]], dark(skin, .22), .09);
    b.oval(x, y, .46, .42, skin, .11);
    b.poly([[x + .02, y - .34], [x + .06, y - .92], [x + .34, y - .32]], skin, .09);
    b.poly([[x + .22, y - .2], [x + .98, y - .08], [x + .96, y + .14], [x + .3, y + .12]], skin, .1);
    const jaw = .28 + hit * .36 + Math.max(0, s) * .08;
    b.poly([[x + .22, y + .14], [x + .9, y + .16], [x + .82, y + .14 + jaw], [x + .26, y + .2 + jaw * .6]], '#3b0a14', .09);
    teeth(b, x + .42, y + .13, 3, .13);
    teeth(b, x + .44, y + .14 + jaw * .8, 3, .11, false);
    b.line([[x + .3, y + .2 + jaw * .65], [x + .82, y + .18 + jaw]], dark(skin, .2), .14);
    b.oval(x + .99, y - .06, .12, .11, '#111827', .05);
    b.oval(x + .12, y - .12, .16, .13, '#24122e', 0); b.oval(x + .16, y - .12, .08, .08, '#ff3d4d', 0);
    b.line([[x - .06, y - .3], [x + .32, y - .18]], INK, .09);
    b.line([[x + .7, y + .2 + jaw * .5], [x + .72, y + .55 + jaw * .6 + s * .1]], '#c8ff3d', .07);
  }

  const WALK = 6, ATTACK = 4, cache = new Map();
  // { walk[], flash[], atk[], size } : size est le côté de l'image, en pixels du jeu, pour le rayon de base.
  function frames(K) {
    let f = cache.get(K);
    if (f) return f;
    const r = K.r, size = Math.ceil(r * 6), k = K.boss ? 2 : 2.4;
    const make = (p, a, flash) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = Math.ceil(size * k);
      const c = cv.getContext('2d'); c.scale(k, k); c.translate(size / 2 - r * .1, size / 2); c.lineJoin = c.lineCap = 'round';
      (K.look === 'chien' ? dog : human)(pen(c, r, flash), K, p, a);
      return cv;
    };
    const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
    f = { size, walk: list(WALK, i => make(i / WALK, 0)), flash: list(WALK, i => make(i / WALK, 0, true)), atk: list(ATTACK, i => make(.25, (i + .5) / ATTACK)) };
    cache.set(K, f);
    return f;
  }
  return { frames };
})();
