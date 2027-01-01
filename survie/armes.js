// Les armes principales : réglages, tirs et dessin de l'arme tenue en main.
window.ARMES = (() => {
  const TAU = Math.PI * 2, INK = '#12061f', rand = (a, b) => a + Math.random() * (b - a);
  const ALL = ['multi', 'arriere', 'cotes', 'perce', 'ricochet'];   // pouvoirs de tir utiles à l'arme
  // uses : pouvoirs de tir qui agissent sur cette arme (les autres ne sont pas proposés).
  const LIST = {
    blaster: { name: 'Blaster', text: 'Tire sur le plus proche', evo: ['Canon plasma', 'Tirs géants qui traversent tout'], with: 'degats', price: 0, uses: ALL },
    pompe: { name: 'Fusil à pompe', text: 'Une gerbe de plombs en éventail', evo: ['Souffle de braise', 'Plus de plombs, qui enflamment'], with: 'brasier', price: 0, uses: ALL },
    sniper: { name: 'Sniper', text: 'Lent, très puissant, traverse les rangs', evo: ['Rail céleste', 'Traverse tout, dégâts doublés'], with: 'critique', price: 260, uses: ['multi', 'arriere', 'cotes', 'perce'] },
    gatling: { name: 'Gatling', text: 'Accélère en tirant, puis surchauffe', evo: ['Tempête d’acier', 'Deux canons à pleine vitesse'], with: 'cadence', price: 300, uses: ALL },
    flammes: { name: 'Lance-flammes', text: 'Un cône de feu continu', evo: ['Feu bleu', 'Cône plus large et plus long'], with: 'coeur', price: 180, uses: [] },
    tesla: { name: 'Canon Tesla', text: 'Des arcs qui sautent de zombie en zombie', evo: ['Surtension', 'Deux arcs, beaucoup plus de rebonds'], with: 'perce', price: 220, uses: ['perce'] },
    katana: { name: 'Katana', text: 'De grands coups tout autour de toi', evo: ['Lame fantôme', 'Portée énorme et croissants volants'], with: 'basket', price: 80, uses: [] },
    arc: { name: 'Arc mystique', text: 'Des flèches guidées par la magie', evo: ['Arc céleste', 'Volées de flèches qui traversent'], with: 'multi', price: 120, uses: ALL },
    neant: { name: 'Bâton du néant', text: 'Des orbes qui attirent les ennemis', evo: ['Singularité', 'Orbes géants à forte attraction'], with: 'aimant', price: 400, uses: ['multi', 'arriere', 'cotes'] }
  };
  const RANGE = { blaster: 340, pompe: 210, sniper: 520, gatling: 310, flammes: 135, tesla: 240, katana: 95, arc: 380, neant: 320 };

  // Ajoute les tirs de côté, arrière et multiples à partir d'un angle.
  function spread(g, a, o, front, gap = .16) {
    const out = [];
    for (let i = 0; i < front; i++) out.push({ a: a + (i - (front - 1) / 2) * gap, o });
    for (let i = 0; i < g.lv('arriere'); i++) out.push({ a: a + Math.PI + (i - (g.lv('arriere') - 1) / 2) * .2, o });
    for (let i = 0; i < g.lv('cotes'); i++) for (const side of [-1, 1]) out.push({ a: a + side * (Math.PI / 2) + i * .25 * side, o });
    return out;
  }
  function launch(g, volley) { for (const v of volley) g.bullet(g.hero.x, g.hero.y, v.a, v.o); g.volley(volley); }

  // W = { lv, cd, evo, spin }. g = ce que le jeu permet à l'arme de faire.
  function fire(key, W, g, dt) {
    const h = g.hero, n = W.lv, evo = W.evo;
    const evoW = (key === 'katana' && evo ? 130 : key === 'flammes' && evo ? 185 : RANGE[key] + (key === 'katana' || key === 'flammes' ? n * 7 : 0)) * (key === 'flammes' ? 1 + (g.area() - 1) * .6 : 1);
    const t = g.closest(h.x, h.y, evoW);
    if (key === 'gatling') {
      // Surchauffe : après 6 s de tir (9 s une fois évoluée), elle doit refroidir 2,5 s.
      W.heat = Math.max(0, Math.min(1, (W.heat || 0) + (W.hot ? -dt / 2.5 : t ? dt / (evo ? 9 : 6) : -dt / 2)));
      if (W.heat >= 1) W.hot = true; else if (W.heat <= 0) W.hot = false;
      W.spin = Math.max(0, Math.min(1, (W.spin || 0) + (t && !W.hot ? dt / 3.2 : -dt)));
      if (W.hot) return;
    }
    if (!t || W.cd > 0) return;
    const a = Math.atan2(t.y - h.y, t.x - h.x), haste = g.haste(), boost = g.boost();
    const dmg = v => v * g.damage() * boost;
    h.aim = a; h.kick = .16;
    g.fired(key);
    if (key === 'blaster') {
      W.cd = (.55 - n * .035) * haste;
      launch(g, spread(g, a, { dmg: dmg((14 + n * 4.5) * (evo ? 2.4 : 1)), r: evo ? 11 : 5, pierce: evo ? 99 : g.lv('perce'), color: evo ? '#8ff3ff' : '#ffd23f' }, 1 + g.lv('multi') + (n >= 3 ? 1 : 0)));
      g.tone(520, 260, .05, .035, 'square');
    } else if (key === 'pompe') {
      W.cd = (.9 - n * .055) * haste;
      const count = 5 + Math.floor(n / 2) + (evo ? 4 : 0) + g.lv('multi') * 2;
      const o = { dmg: dmg(9 + n * 2.9), r: 4, life: .48, speed: 440, color: evo ? '#ff8a34' : '#ffe08a', burn: evo };
      const volley = [];
      for (let i = 0; i < count; i++) volley.push({ a: a + (i / (count - 1) - .5) * .85 + rand(-.03, .03), o });
      for (const back of spread(g, a, o, 0)) for (const d of [-.14, 0, .14]) volley.push({ a: back.a + d, o });
      launch(g, volley); g.shake(.06); g.tone(170, 60, .14, .12, 'sawtooth');
    } else if (key === 'sniper') {
      W.cd = (1.35 - n * .11) * haste;
      launch(g, spread(g, a, { dmg: dmg((66 + n * 27) * (evo ? 2 : 1)), r: evo ? 7 : 4, speed: 950, life: .6, pierce: evo ? 99 : 2 + n + g.lv('perce'), bounce: 0, color: evo ? '#ff9ad5' : '#ffffff', trail: true }, 1 + g.lv('multi'), .12));
      g.shake(.08); g.tone(900, 80, .2, .14, 'sawtooth');
    } else if (key === 'gatling') {
      W.cd = (.34 - .25 * W.spin) * haste;
      const o = { dmg: dmg(5.6 + n * 1.65), r: 3.5, speed: 520, color: evo ? '#ff5d73' : '#ffc23f' };
      const volley = spread(g, a + rand(-.09, .09), o, 1 + g.lv('multi'));
      if (evo) volley.push({ a: a + rand(-.12, .12), o });
      launch(g, volley); g.tone(300 + W.spin * 250, 180, .03, .025, 'square');
    } else if (key === 'flammes') {
      W.cd = .13 * haste; h.kick = .14;
      const half = evo ? .68 : .46;
      for (const f of g.near(h.x, h.y, evoW + 45)) {
        const d = Math.hypot(f.x - h.x, f.y - h.y), b = Math.atan2(f.y - h.y, f.x - h.x);
        if (d > evoW + f.r || Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) > half) continue;
        f.burn = 1.5; f.burnDmg = dmg(3 + n);
        g.touch(f, dmg(3 + n) * 4, .2);
        g.hurt(f, dmg((3.4 + n * 1.5) * (evo ? 1.5 : 1)), evo ? '#4ddcff' : '#ff8a34', Math.random() < .12);
      }
      for (let i = 0; i < 3; i++) g.flame(h.x + Math.cos(a) * 24, h.y + Math.sin(a) * 24, a + rand(-half, half) * .8, evoW * rand(2.6, 3.4), evo);
      // Instabilité : deux flammèches sautent sur des zombies à côté du cône.
      if (Math.random() < .08 * g.lv('instabilite')) g.split('flamme', t, dmg(9 + n * 4));
      if ((W.puffs = (W.puffs || 0) + 1) % 6 === 0) g.volley([-.2, 0, .2].map(d => ({ a: a + d, o: { dmg: dmg(8 + n * 3), r: 7, life: .4, speed: 300, color: '#ff8a34', burn: true } })));
      if (Math.random() < .25) g.tone(rand(90, 130), 60, .12, .05, 'sawtooth');
    } else if (key === 'tesla') {
      W.cd = (.85 - n * .06) * haste;
      const jumps = 2 + n + g.lv('perce') + (evo ? 4 : 0), seen = new Set();
      for (let arc = 0; arc < (evo ? 2 : 1); arc++) {
        let from = { x: h.x + Math.cos(a) * 22, y: h.y + Math.sin(a) * 22 }, target = g.closest(h.x, h.y, evoW, seen);
        for (let i = 0; i < jumps && target; i++) {
          seen.add(target); g.bolt(from.x, from.y, target.x, target.y, evo ? '#c58bff' : '#22c8ff');
          g.touch(target, dmg(17 + n * 6.5)); g.hurt(target, dmg((17 + n * 6.5) * (1 - i * .05)), '#8ff3ff'); from = target; target = g.closest(from.x, from.y, 120, seen);
        }
        g.arced([...seen], dmg(17 + n * 6.5));
        // Instabilité : au bout de l’arc, il se sépare en deux branches.
        if (from.K && Math.random() < .2 * g.lv('instabilite')) g.split('arc', from, dmg(10 + n * 4));
      }
      g.volley([{ a, o: { dmg: dmg(17 + n * 6.5), r: 5, life: .5, speed: 520, color: '#8ff3ff', pierce: 2 } }]);
      g.tone(1200, 300, .1, .07, 'sawtooth');
    } else if (key === 'katana') {
      W.cd = (.95 - n * .08) * haste; h.kick = .24;
      const r = evo ? 130 : 78 + n * 8;
      for (const f of g.near(h.x, h.y, r + 45)) {
        const d = Math.hypot(f.x - h.x, f.y - h.y) || 1;
        if (d > r + f.r) continue;
        g.touch(f, dmg(24 + n * 11)); g.hurt(f, dmg(24 + n * 11));
        if (!f.K.boss) { f.x += (f.x - h.x) / d * 14; f.y += (f.y - h.y) / d * 14; }
      }
      g.slash(r, a, evo);
      g.volley([{ a, o: { dmg: dmg(20 + n * 8), r: 10, life: .35, speed: 360, pierce: 4, color: '#e8eef7', kind: 'croissant' } }]);
      // Instabilité : deux coups éclairs de plus, sur deux autres zombies.
      if (Math.random() < .2 * g.lv('instabilite')) g.split('lame', t, dmg(20 + n * 8));
      if (evo) for (let i = 0; i < 4; i++) g.bullet(h.x, h.y, a + i * TAU / 4, { dmg: dmg(26), r: 10, pierce: 6, bounce: 0, life: .7, color: '#c9b6ff', kind: 'croissant' });
      g.tone(700, 1600, .09, .08, 'triangle');
    } else if (key === 'arc') {
      W.cd = (.75 - n * .05) * haste;
      launch(g, spread(g, a, { dmg: dmg(20 + n * 5.5), r: 5, speed: 340, life: 1.6, homing: true, color: evo ? '#ffd23f' : '#8be04a', pierce: (evo ? 3 : 0) + g.lv('perce'), kind: 'fleche' }, 1 + Math.floor(n / 3) + g.lv('multi') + (evo ? 2 : 0), .3));
      g.tone(600, 900, .07, .05, 'triangle');
    } else if (key === 'neant') {
      W.cd = (1.45 - n * .12) * haste;
      launch(g, spread(g, a, { dmg: dmg((36 + n * 13) * (evo ? 1.6 : 1)), r: evo ? 16 : 10, speed: evo ? 130 : 170, life: 2.2, pierce: 99, bounce: 0, color: '#9b6bff', kind: 'orbe', pull: evo ? 110 : 75 }, 1 + g.lv('multi'), .4));
      g.tone(200, 90, .25, .1, 'sine');
    }
  }

  /* ---------- Dessin : l'arme pointe vers la droite, la poignée est à l'origine ---------- */
  function draw(c, key, o = {}) {
    const { evo = false, kick = 0, time = 0, spin = 0 } = o, k = Math.min(1, kick / .16);
    c.save(); c.lineJoin = c.lineCap = 'round';
    const box = (x, y, w, h, fill, r = 2) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); };
    const poly = (pts, fill, line = 2) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };
    const disc = (x, y, r, fill, line = 2) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };
    const stroke = (pts, color, w) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = w; c.strokeStyle = color; c.stroke(); };
    const flash = x => { if (k > .4) poly([[x, -5], [x + 14 * k, -2], [x + 8, 0], [x + 14 * k, 3], [x, 5]], '#fff3a0', 0); };
    if (key !== 'katana') c.translate(-k * 4, 0);
    if (key === 'blaster') {
      box(-3, 0, 7, 11, '#7a4a2a'); box(-7, -7, 24, 10, evo ? '#2bb4e6' : '#64748b', 4); box(17, -5, 7, 6, '#334155'); disc(6, -2, 3, evo ? '#fff' : '#22d3ee', 1.5); box(-2, -11, 9, 4, '#ef4444'); flash(24);
    } else if (key === 'pompe') {
      poly([[-14, -2], [-3, -4], [-3, 4], [-14, 9]], '#8a5a2b'); box(-4, -5, 14, 9, '#475569'); box(9, -5, 22, 4, '#94a3b8'); box(9, 0, 18, 4, '#64748b'); box(13 - k * 5, 1, 10, 6, evo ? '#e2562b' : '#a9602a'); flash(32);
    } else if (key === 'sniper') {
      poly([[-16, -2], [-4, -3], [-4, 4], [-16, 8]], '#3f6b4a'); box(-5, -4, 17, 8, '#2f4a3a'); box(12, -2.5, 30, 4.5, '#64748b'); box(40, -4, 6, 7, '#334155'); box(-1, -12, 18, 6, '#1f2937', 3); disc(17, -9, 3.5, evo ? '#ff9ad5' : '#7fd8ff'); flash(47);
    } else if (key === 'gatling') {
      box(-10, -8, 20, 17, '#4b5563', 5); box(-6, -13, 10, 6, '#ef4444'); box(-8, 8, 9, 8, '#c9a14a');
      const roll = time * (6 + spin * 34);
      for (let i = 0; i < 3; i++) { const y = Math.sin(roll + i * TAU / 3) * 5; box(9, y - 2, 22, 4, i % 2 ? '#cbd5e1' : '#94a3b8', 1.5); }
      box(13, -8, 4, 16, '#334155'); box(28, -8, 4, 16, evo ? '#ef4444' : '#334155'); flash(33);
    } else if (key === 'flammes') {
      disc(-7, 3, 8, evo ? '#2b6fc9' : '#d9472b'); box(-3, -5, 18, 9, '#64748b', 3); box(14, -3, 12, 5, '#334155'); box(24, -6, 6, 11, '#94a3b8'); stroke([[-7, 11], [-2, 14], [4, 6]], INK, 4); stroke([[-7, 11], [-2, 14], [4, 6]], '#ffcc33', 2);
      disc(33, -1, 2.5 + Math.sin(time * 30) * 1.2, evo ? '#8ff3ff' : '#ffb347', 0);
    } else if (key === 'tesla') {
      box(-8, -6, 18, 12, '#3b4a6b', 4); box(10, -2, 16, 4, '#8d93a8'); for (const x of [13, 18, 23]) { c.beginPath(); c.ellipse(x, 0, 2.6, 7, 0, 0, TAU); c.fillStyle = '#e08a3a'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); }
      disc(31, 0, 5.5, evo ? '#c58bff' : '#4ddcff'); for (let i = 0; i < 2; i++) { const a = time * 17 + i * 3; stroke([[31, 0], [31 + Math.cos(a) * 9, Math.sin(a) * 9], [31 + Math.cos(a + .5) * 13, Math.sin(a + .5) * 12]], '#dff9ff', 1.5); }
    } else if (key === 'katana') {
      c.rotate(k ? -2.1 + (1 - Math.min(1, kick / .24)) * 3.9 : -.55);
      box(-9, -2.5, 13, 5, '#2b2440'); for (const x of [-6, -2, 2]) stroke([[x - 1, -2], [x + 1, 2]], '#e5484d', 1.5);
      box(4, -6, 4, 12, '#ffcf45'); poly([[8, -3], [34, -5], [45, -9], [39, -1], [8, 3]], evo ? '#c9b6ff' : '#e8eef7'); stroke([[10, -1], [36, -3]], '#fff', 1.2);
    } else if (key === 'arc') {
      c.beginPath(); c.arc(4, 0, 15, -1.35, 1.35); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = evo ? '#ffcf45' : '#7b4fd0'; c.stroke();
      const pull = 7 - k * 9; stroke([[7, -14.5], [pull - 6, 0], [7, 14.5]], '#fff', 1.2);
      stroke([[pull - 6, 0], [24, 0]], '#c89055', 2.2); poly([[23, -4], [31, 0], [23, 4]], evo ? '#fff3a0' : '#8be04a', 1.5); disc(19, -14, 2.4, '#8ff3ff', 1); disc(19, 14, 2.4, '#8ff3ff', 1);
    } else if (key === 'neant') {
      stroke([[-12, 6], [24, -3]], INK, 7); stroke([[-12, 6], [24, -3]], '#4a2f6b', 4);
      poly([[21, -9], [27, -15], [28, -7]], '#c9b6ff', 1.5); poly([[24, 3], [33, 4], [28, -2]], '#c9b6ff', 1.5);
      const pulse = 6.5 + Math.sin(time * 6) + k * 3; disc(30, -5, pulse, '#7b46d4'); disc(30, -5, pulse * .5, '#0b0618', 0);
      for (let i = 0; i < 3; i++) { const a = time * 5 + i * TAU / 3; disc(30 + Math.cos(a) * 11, -5 + Math.sin(a) * 7, 1.5, '#e9d5ff', 0); }
    }
    // la main qui tient l'arme
    if (o.hand) disc(0, 2, 3.6, o.hand, 1.6);
    c.restore();
  }
  return { LIST, fire, draw };
})();
