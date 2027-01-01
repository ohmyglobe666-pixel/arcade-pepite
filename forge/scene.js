// La scène de combat : qui bouge, comment, et tous les effets.
window.SCENE = (() => {
  const { SKILLS, WORLDS } = window.D;
  const A = window.ART, { glow, oval, shape, limb, INK } = A;
  const TAU = Math.PI * 2;
  let canvas, c, W = 360, H = 200, t = 0, scroll = 0;
  let attack = null, hurt = 0, mood = null, moodTime = 0, shake = 0, enter = 0;
  let floats = [], parts = [], shots = [], effects = [], banner = null;
  let looks = new WeakMap(), foes = [], petActs = {};
  const look = f => looks.get(f) || (looks.set(f, { x: 0, y: 0, hurt: 0, attack: null, dead: 0, seed: Math.random() * 9, size: 1 }), looks.get(f));
  const rand = (a, b) => a + Math.random() * (b - a);

  function init(el, holder) {
    canvas = el; c = el.getContext('2d');
    new ResizeObserver(() => {
      const r = Math.min(devicePixelRatio || 1, 2); W = el.clientWidth; H = el.clientHeight;
      if (!W || !H) return;
      el.width = W * r; el.height = H * r; c.setTransform(r, 0, 0, r, 0, 0);
    }).observe(holder);
  }
  const layout = () => {
    const ground = H * .8, k = Math.max(.6, Math.min(1.75, Math.min(H / 190, W / 300)));
    return { ground, k, hx: W * .24 };
  };
  function burst(x, y, color, n, speed = 120, size = 3, gravity = 260) {
    for (let i = 0; i < n && parts.length < 160; i++) { const a = rand(0, TAU), v = rand(.3, 1) * speed; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * .3, life: rand(.25, .6), age: 0, color, size: rand(.6, 1.4) * size, gravity }); }
  }
  const heroCenter = () => { const l = layout(); return [l.hx, l.ground - 46 * l.k]; };
  const foeCenter = f => { const v = look(f), l = layout(); return [v.x || W * .72, (v.y || l.ground) - (f.boss ? 70 : 38) * v.size]; };

  /* ---------- Ce que le jeu raconte ---------- */
  function event(e, fmt) {
    if (e.type === 'start') {
      const B = window.G.B; foes = B.foes.slice(); enter = .55; mood = null; attack = null; shots = []; effects = effects.filter(x => x.type === 'cast');
      if (B.foes[0]?.boss) banner = { text: 'BOSS', sub: WORLDS[world()][0], age: 0, color: '#ff5964' };
    } else if (e.type === 'lunge') {
      const era = window.G.S.gear.arme?.era ?? 0, style = window.G.S.gear.arme ? A.STYLE[era] : 'slash';
      const speed = Math.min(.42, .85 / (1 + window.G.stats().speed / 100) * .7);
      attack = { age: 0, time: speed, style, era, fired: false, foe: window.G.B.foes.find(f => f.hp > 0) || foes[0] };
    } else if (e.type === 'float') {
      const delay = e.hero ? .1 : .14;
      floats.push({ foe: e.foe, hero: e.hero, color: e.color, age: -delay, dx: rand(-18, 18), text: e.text || (e.minus ? '-' : '') + fmt(e.value) + (e.label || ''), big: e.label === ' !', hit: e.value > 0 });
    } else if (e.type === 'foehit') {
      const v = look(e.foe); v.attack = { age: 0, time: e.heavy ? .55 : .4 };
      if (e.kind === 'tir') { const from = foeCenter(e.foe); shots.push({ from, to: heroCenter(), age: -.05, time: .26, color: '#ff5964', size: 7, foe: true }); }
      if (e.heavy) { shake = .35; const l = layout(); effects.push({ type: 'quake', age: -.2, life: .6, x: l.hx, y: l.ground }); }
    } else if (e.type === 'charge') { banner = { text: '⚠ Attention !', sub: 'Gros coup en préparation', age: 0, color: '#ffcf45' }; }
    else if (e.type === 'phase') { shake = .4; banner = { text: e.phase === 3 ? 'FUREUR' : 'ENRAGÉ', sub: `Phase ${e.phase}`, age: 0, color: '#ff5964' }; const [x, y] = foeCenter(e.foe); burst(x, y, '#ff5964', 30, 220, 4); }
    else if (e.type === 'cast') {
      effects.push({ type: 'cast', key: e.key, age: 0, life: e.key === 'jugement' || e.key === 'trounoir' ? 1 : .75, targets: window.G.B.foes.filter(f => f.hp > 0 || look(f).dead < .2) });
      banner = banner && banner.color === '#ff5964' ? banner : { text: SKILLS.find(s => s[0] === e.key)[1], age: 0, color: '#8ff7ff', small: true };
      if (['jugement', 'fracture'].includes(e.key)) shake = .3;
    } else if (e.type === 'heal') { const [x, y] = heroCenter(); for (let i = 0; i < 12; i++) parts.push({ x: x + rand(-24, 24), y: y + rand(0, 30), vx: 0, vy: rand(-70, -30), life: rand(.5, .9), age: 0, color: '#b0f247', size: 3, gravity: 0, cross: true }); }
    else if (e.type === 'pet') {
      petActs[e.key] = 0; const color = window.P.petDef[e.key].color, [x, y] = heroCenter(), foe = window.G.B.foes.find(f => f.hp > 0);
      if (['frappe', 'nova', 'choc', 'gel'].includes(e.act) && foe) shots.push({ from: [x - 30, y + 20], to: foeCenter(foe), age: -.12, time: .22, color, size: e.act === 'nova' ? 9 : 6 });
      else burst(x, y, color, 14, 90, 3, -40);
    } else if (e.type === 'loot') {
      floats.push({ color: '#ffcf45', age: 0, dx: 0, text: `+${fmt(e.value)} or`, loot: true });
      mood = 'win'; moodTime = 0;
    } else if (e.type === 'sound' && e.name === 'ko') { mood = 'down'; moodTime = 0; }
  }
  const world = () => { const B = window.G.B; return Math.floor((B.mode === 'campaign' ? window.G.S.n : B.n || 0) / 10) % 10; };

  /* ---------- Effets des pouvoirs ---------- */
  function spell(e, l) {
    const p = Math.max(0, e.age / e.life), spots = e.targets.map(foeCenter);
    if (e.key === 'tempete') for (let i = 0; i < 14; i++) { const x = W * .42 + (i * 41 % (W * .56)), y = ((p * 1.7 + i * .13) % 1) * l.ground; glow(c, '#ff6b1f', x, y, 18, 'cc'); shape(c, '#ffd23f', [[x - 5, y], [x, y - 20], [x + 5, y], [x, y + 6]], 1.5); }
    if (e.key === 'prison') for (const [x, y] of spots) { c.globalAlpha = .85 * Math.min(1, (1 - p) * 3); for (let i = 0; i < 5; i++) { const dx = (i - 2) * 15, hh = (40 + (i % 2) * 22) * Math.min(1, p * 5) * l.k; shape(c, '#bfefff', [[x + dx - 8, l.ground], [x + dx, l.ground - hh], [x + dx + 8, l.ground]], 2); } c.globalAlpha = 1; }
    if (e.key === 'foudre') { let from = heroCenter(); if (p < .6) for (const to of spots.slice(0, 3)) { bolt(from, to, '#ffe14d'); glow(c, '#ffe14d', to[0], to[1], 30, 'cc'); from = to; } }
    if (e.key === 'trounoir') { const x = spots.length ? spots.reduce((s, v) => s + v[0], 0) / spots.length : W * .7, y = l.ground - 60 * l.k, r = 30 * l.k * Math.sin(Math.min(1, p) * Math.PI); glow(c, '#9a4dff', x, y, r * 2.4, 'cc'); oval(c, '#0b0616', x, y, r, r, 2); for (let i = 0; i < 4; i++) { c.lineWidth = 2.5; c.strokeStyle = '#d9b8ff'; c.beginPath(); c.arc(x, y, r * (1.25 + i * .22), t * 6 + i * 1.6, t * 6 + i * 1.6 + 2.2); c.stroke(); } }
    if (e.key === 'jugement') for (const [x] of spots) { const wd = 46 * Math.sin(Math.min(1, p) * Math.PI); const g = c.createLinearGradient(x - wd, 0, x + wd, 0); g.addColorStop(0, '#ffe58a00'); g.addColorStop(.5, '#ffffffee'); g.addColorStop(1, '#ffe58a00'); c.fillStyle = g; c.fillRect(x - wd, 0, wd * 2, l.ground); oval(c, '#fff2a8', x, l.ground, wd, wd * .22, 0); }
    if (e.key === 'temps') { const [x, y] = [W * .68, l.ground - 70 * l.k]; c.globalAlpha = 1 - p; for (const r of [30, 52, 74]) { c.lineWidth = 3; c.strokeStyle = '#8ff7ff'; c.beginPath(); c.arc(x, y, r * (1 - p * .5), 0, TAU); c.stroke(); } limb(c, '#fff', [[x, y], [x + Math.cos(-t * 9) * 45, y + Math.sin(-t * 9) * 45]], 3); limb(c, '#fff', [[x, y], [x + Math.cos(-t * 2) * 28, y + Math.sin(-t * 2) * 28]], 3); c.globalAlpha = 1; }
    if (e.key === 'barriere' || e.key === 'renaissance') { const [x, y] = heroCenter(), color = e.key === 'barriere' ? '#4de3e3' : '#b0f247'; glow(c, color, x, y, 90 * l.k * (1 - p * .4), '99'); c.lineWidth = 4; c.strokeStyle = color; c.globalAlpha = 1 - p; c.beginPath(); c.arc(x, y, 30 * l.k + p * 60, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    if (e.key === 'armee') for (let i = 0; i < 6; i++) { const x = l.hx + (i % 3) * 34 - 34 + p * W * .5, y = l.ground - 20 - (i % 2) * 50; c.globalAlpha = (1 - p) * .8; oval(c, '#c58bff', x, y - 22, 10, 12, 2); shape(c, '#c58bff', [[x - 12, y - 14], [x + 12, y - 14], [x + 8, y + 8], [x, y], [x - 8, y + 8]], 2); c.globalAlpha = 1; }
    if (e.key === 'fracture') { const [x, y] = spots[0] || [W * .72, l.ground - 60], s = Math.sin(Math.min(1, p) * Math.PI); glow(c, '#7c4dff', x, y, 90 * s, 'cc'); shape(c, '#14062b', [[x - 6 * s, y - 80 * s], [x + 10 * s, y - 30 * s], [x - 2, y], [x + 14 * s, y + 34 * s], [x + 4, y + 70 * s], [x - 10 * s, y + 24 * s], [x + 2, y - 4], [x - 14 * s, y - 36 * s]], 3); c.strokeStyle = '#8ff7ff'; c.lineWidth = 2; c.stroke(); }
  }
  function bolt([x1, y1], [x2, y2], color) {
    const pts = [[x1, y1]]; for (let i = 1; i < 6; i++) pts.push([x1 + (x2 - x1) * i / 6 + rand(-12, 12), y1 + (y2 - y1) * i / 6 + rand(-18, 18)]); pts.push([x2, y2]);
    c.lineCap = 'round'; for (const [wd, col] of [[7, color], [2.5, '#fff']]) { c.lineWidth = wd; c.strokeStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
  }
  function bar(x, y, w, ratio, color, label, mark) {
    c.fillStyle = INK; c.beginPath(); c.roundRect(x - w / 2 - 2, y - 2, w + 4, 13, 6); c.fill();
    c.fillStyle = color; c.beginPath(); c.roundRect(x - w / 2, y, Math.max(0, Math.min(1, ratio)) * w, 9, 4); c.fill();
    if (mark) for (const m of [.33, .66]) { c.fillStyle = INK; c.fillRect(x - w / 2 + w * m, y, 2, 9); }
    if (label) text(label, x, y - 5, 12, '#fff');
  }
  function text(s, x, y, size, color) { c.font = `${size}px 'Lilita One', 'Arial Black', sans-serif`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = Math.max(3, size / 4); c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y); }

  /* ---------- Image ---------- */
  function draw(dt, fmt) {
    const G = window.G, B = G.B; if (!B || !W) return;
    const S = G.S, calm = S.calm;
    t += dt; enter = Math.max(0, enter - dt); hurt = Math.max(0, hurt - dt * 4); shake = Math.max(0, shake - dt); moodTime += dt;
    const l = layout(), { ground, k, hx } = l;
    const cleared = B.pause > 0 && B.foes.every(f => f.hp <= 0);
    const walking = (cleared && moodTime > .35) || enter > 0;
    if (walking) scroll += dt * 190;
    c.save();
    if (shake > 0 && !calm) c.translate(rand(-1, 1) * shake * 14, rand(-1, 1) * shake * 10);
    A.background(c, world(), W, H, ground, scroll, t);

    // héros
    let pose = { walk: walking ? t * 13 : null, hurt, mood: mood === 'down' || (mood === 'win' && !walking) ? mood : null, moodTime };
    let dash = 0;
    if (attack) {
      attack.age += dt; const p = attack.age / attack.time;
      if (p >= 1) attack = null;
      else {
        pose = { ...pose, attack: p, style: attack.style, walk: null, mood: null };
        const target = attack.foe && look(attack.foe);
        if (attack.style !== 'shoot' && target && target.x) dash = Math.max(0, target.x - hx - (attack.foe.boss ? 110 : 68) * k) * Math.sin(Math.min(1, p / .85) * Math.PI);
        if (p >= .38 && !attack.fired) {
          attack.fired = true;
          if (attack.style === 'shoot' && attack.foe) { const from = [hx + (30 + A.MUZZLE[attack.era]) * k, ground - 48 * k]; shots.push({ from, to: foeCenter(attack.foe), age: 0, time: .12, color: A.SHOT[attack.era] || '#ffe14d', size: attack.era === 7 ? 9 : 5 }); burst(from[0], from[1], A.SHOT[attack.era] || '#ffe14d', 7, 90, 3, 0); }
          else if (attack.foe) effects.push({ type: 'slash', foe: attack.foe, age: 0, life: .2, color: S.gear.arme ? window.D.ERAS[attack.era][1] : '#fff', style: attack.style });
          if (attack.style === 'smash') { shake = .15; burst(hx + dash + 50 * k, ground, '#d9c4a0', 12, 110, 3); }
        }
      }
    }
    if (B.allies > 0) for (const i of [0, 1]) { const x = W * .08 + i * W * .1, y = ground - 30 - i * 40 + Math.sin(t * 5 + i * 2) * 6; c.globalAlpha = .7; oval(c, '#c58bff', x, y - 20, 11, 13, 2); shape(c, '#c58bff', [[x - 13, y - 12], [x + 13, y - 12], [x + 9, y + 10], [x, y + 2], [x - 9, y + 10]], 2); oval(c, '#fff', x + 3, y - 22, 3, 3, 0); c.globalAlpha = 1; }
    // familiers : deux derrière le héros, le troisième devant
    const pets = window.P.team(S), spot = [[-46, -3], [-28, 14], [24, 17]];
    const drawPet = i => {
      const p = pets[i], age = petActs[p.key] = (petActs[p.key] ?? 9) + dt, hop = age < .4 ? Math.sin(age / .4 * Math.PI) : 0;
      c.save(); c.translate(Math.max(18, hx + spot[i][0] * k) + hop * 26, ground + spot[i][1] - hop * 18 - (walking ? Math.abs(Math.sin(t * 9 + i)) * 7 : 0));
      c.scale(k * .72, k * .72); A.pet(c, window.P.petDef[p.key], window.P.stageOf(p.lvl), t, i * 1.7); c.restore();
    };
    for (let i = 0; i < Math.min(2, pets.length); i++) drawPet(i);
    oval(c, '#00000044', hx + dash, ground + 3, 26 * k, 5 * k, 0);
    if (S.mount && S.mounts?.[S.mount]) { c.save(); c.translate(hx + dash - hurt * 10 - 34 * k, ground + 4); c.scale(k * .9, k * .9); window.MONDE.paint(c, S.mount, t); c.restore(); }
    c.save(); c.translate(hx + dash - hurt * 10, ground + 2); c.scale(k, k); A.hero(c, S.gear, pose, t); c.restore();
    if (pets[2]) drawPet(2);
    if (B.hero.shield > 0) { c.fillStyle = '#4de3e322'; c.strokeStyle = '#8ff7ff'; c.lineWidth = 3; c.beginPath(); c.ellipse(hx + dash, ground - 44 * k, 42 * k, 56 * k, 0, 0, TAU); c.fill(); c.stroke(); }
    if (B.hero.burn > 0 && Math.random() < .4) burst(hx + rand(-20, 20), ground - rand(20, 70) * k, '#ff6b1f', 1, 40, 4, -80);

    // ennemis
    const n = foes.length, bossy = n === 1 && foes[0]?.boss;
    const size = k * (n > 3 ? .62 : n > 2 ? .82 : n > 1 ? .9 : bossy ? Math.min(1.05, (ground - 30) / (158 * k)) : 1);
    foes.forEach((f, i) => {
      const v = look(f), col = n > 3 ? i % 3 : i, row = n > 3 ? Math.floor(i / 3) : 0;
      v.size = size;
      const home = n === 1 ? W * (bossy ? .72 : .74) : n === 2 ? W * (.62 + col * .24) : W * (.52 + col * .18);
      v.x = home + (enter > 0 ? (enter / .55) ** 2 * W * .5 : 0); v.y = ground + 2 - row * 52 * k;
      v.hurt = Math.max(0, v.hurt - dt * 4);
      let p = null; if (v.attack) { v.attack.age += dt; p = v.attack.age / v.attack.time; if (p >= 1) { v.attack = null; p = null; } }
      if (f.hp <= 0) { if (!v.dead) { burst(v.x, v.y - 40 * size, '#ffffff', 10, 130, 4); if (!calm) burst(v.x, v.y - 40 * size, '#ffcf45', 10, 170, 4); } v.dead += dt; if (v.dead > .5) return; }
      else v.dead = 0;
      c.save(); c.translate(v.x + v.hurt * 9, v.y);
      if (v.dead) { c.globalAlpha = Math.max(0, 1 - v.dead * 2); c.translate(v.dead * 60, -Math.sin(v.dead * 6) * 30); c.rotate(v.dead * 3); }
      oval(c, '#00000044', 0, 2, (f.boss ? 50 : 26) * size, 5 * size, 0);
      c.scale(size, size);
      const data = { world: world(), kind: f.kind, attack: p, hurt: v.hurt, seed: v.seed, phase: f.phase, charge: f.charge, step: enter > 0 ? t * 14 : null };
      if (f.rival) A.robot(c, data, t); else if (f.boss) A.boss(c, data, t); else A.monster(c, data, t);
      if (f.slow > 0) { c.globalAlpha *= .35; oval(c, '#9be8ff', 0, f.boss ? -65 : -38, f.boss ? 62 : 38, f.boss ? 72 : 42, 0); c.globalAlpha = v.dead ? 1 - v.dead * 2 : 1; }
      if (f.stun > 0) for (let s = 0; s < 3; s++) { const a = t * 5 + s * 2.1; text('★', Math.cos(a) * 22, (f.boss ? -150 : -96) + Math.sin(a) * 6, 14, '#ffe14d'); }
      c.restore();
      if (f.hp > 0 && enter <= 0 && !f.boss) bar(v.x, v.y - (f.kind === 0 ? 100 : f.kind === 1 ? 82 : 98) * size - 4, n > 1 ? 46 : 80, f.hp / f.max, '#ff5964', n > 1 ? '' : fmt(f.hp));
    });

    // barres
    if (bossy && foes[0].hp > 0) { bar(W / 2, 30, Math.min(260, W * .72), foes[0].hp / foes[0].max, '#ff5964', '', true); text(`BOSS · ${fmt(foes[0].hp)}`, W / 2, 55, 12, '#fff'); }
    bar(hx, ground - 118 * k, 84, B.hero.hp / B.hero.max, '#b0f247', fmt(Math.max(0, B.hero.hp)));
    if (B.hero.shield > 0) bar(hx, ground - 118 * k + 13, 84, B.hero.shield / B.hero.max, '#4de3e3');

    // projectiles
    shots = shots.filter(s => (s.age += dt) < s.time);
    for (const s of shots) { if (s.age < 0) continue; const p = s.age / s.time, x = s.from[0] + (s.to[0] - s.from[0]) * p, y = s.from[1] + (s.to[1] - s.from[1]) * p; const tail = .22; limb(c, s.color, [[x - (s.to[0] - s.from[0]) * tail, y - (s.to[1] - s.from[1]) * tail], [x, y]], s.size * .7); glow(c, s.color, x, y, s.size * 4, 'cc'); oval(c, '#fff', x, y, s.size * .7, s.size * .7, 0); }
    // pouvoirs et coups
    effects = effects.filter(e => (e.age += dt) < e.life);
    for (const e of effects) {
      if (e.age < 0) continue;
      if (e.type === 'cast') { c.save(); if (calm) c.globalAlpha = .45; spell(e, l); c.restore(); }
      else if (e.type === 'quake') { const p = e.age / e.life; c.globalAlpha = 1 - p; c.lineWidth = 5; c.strokeStyle = '#fff'; c.beginPath(); c.ellipse(e.x, e.y, 20 + p * 90, 5 + p * 18, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
      else { const [x, y] = foeCenter(e.foe), p = e.age / e.life, r = 34 * look(e.foe).size; c.globalAlpha = 1 - p; c.lineCap = 'round';
        if (e.style === 'thrust') for (const dy of [-12, 0, 12]) limb(c, e.color, [[x - 60 + p * 30, y + dy], [x + p * 30, y + dy]], 3);
        else { c.lineWidth = 11 * (1 - p); c.strokeStyle = e.color; c.beginPath(); c.arc(x - 8, y, r, -2 + p, 1.2 + p); c.stroke(); c.lineWidth = 4 * (1 - p); c.strokeStyle = '#fff'; c.stroke(); }
        c.globalAlpha = 1; }
    }
    // étincelles
    parts = parts.filter(p => (p.age += dt) < p.life);
    for (const p of parts) { p.vy += p.gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = 1 - p.age / p.life; c.fillStyle = p.color; if (p.cross) { c.fillRect(p.x - 4, p.y - 1.5, 9, 3); c.fillRect(p.x - 1, p.y - 4.5, 3, 9); } else { c.beginPath(); c.arc(p.x, p.y, p.size, 0, TAU); c.fill(); } }
    c.globalAlpha = 1;
    // chiffres
    floats = floats.filter(f => (f.age += dt) < .85);
    if (floats.length > 30) floats.splice(0, floats.length - 30);
    for (const f of floats) {
      if (f.age < 0) continue;
      if (!f.shown) {
        f.shown = true; f.at = f.loot ? [W * .6, ground - 70 * k] : f.hero ? [hx, ground - 74 * k] : foeCenter(f.foe || foes[0] || {});
        if (f.hit) { const [x, y] = f.at; if (f.hero) { hurt = 1; burst(x, y, '#ff7b72', 6, 90); } else if (f.foe) { look(f.foe).hurt = 1; burst(x, y, f.color, f.big ? 16 : 6, f.big ? 200 : 100, f.big ? 4 : 2.5); if (f.big) shake = Math.max(shake, .18); } }
      }
      const pop = f.big ? 1 + Math.max(0, .16 - f.age) * 4 : 1;
      c.globalAlpha = Math.min(1, (.85 - f.age) * 3); text(f.text, f.at[0] + f.dx, f.at[1] - 10 - f.age * 46, (f.big ? 24 : 16) * pop, f.color); c.globalAlpha = 1;
    }
    c.restore();

    // recharge des pouvoirs
    if (H > 150) S.loadout.forEach((key, i) => {
      const def = SKILLS.find(s => s[0] === key), x = 22 + i * 40, y = H - 21, ready = 1 - Math.max(0, B.cds[key] || 0) / def[4];
      oval(c, '#2a2646', x, y, 17, 17); c.fillStyle = '#b0f24799'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, 16, -1.57, -1.57 + ready * TAU); c.fill();
      c.font = '17px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(def[2], x, y + 6);
    });
    if (banner && (banner.age += dt) < 1.1) {
      const p = banner.age, size = banner.small ? 17 : 30, x = W / 2 + (p < .15 ? (1 - p / .15) * W * .4 : 0), y = bossy ? 80 : banner.small ? 34 : H * .28;
      c.globalAlpha = Math.min(1, (1.1 - p) * 4); text(banner.text, x, y, size, banner.color); if (banner.sub) text(banner.sub, x, y + 18, 13, '#fff'); c.globalAlpha = 1;
    } else banner = null;
    if (mood === 'down') { c.fillStyle = `rgba(120, 10, 30, ${Math.min(.35, moodTime * .6)})`; c.fillRect(0, 0, W, H); text('K.O.', W / 2, H * .45, 40, '#ff7b72'); }
  }
  return { init, event, draw };
})();
