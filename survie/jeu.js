// Survie Zombie : survivre le plus longtemps possible. La difficulté monte sans limite.
(() => {
  const TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const icon = ART.icon;
  const KINDS = {
    marcheur: { r: 14, hp: 20, speed: 40, dmg: 6, xp: 1, look: 'image', skin: '#a3bf7c', shirt: '#467db0' },
    coureur: { r: 12, hp: 13, speed: 82, dmg: 5, xp: 1, look: 'maigre', skin: '#b5c27a', shirt: '#8f2d2d', from: 30 },
    cracheur: { r: 14, hp: 24, speed: 36, dmg: 7, xp: 2, look: 'crache', skin: '#6fb59a', shirt: '#5b3a7a', from: 75, spit: true },
    boum: { r: 17, hp: 22, speed: 52, dmg: 18, xp: 2, look: 'boum', skin: '#c9a26a', shirt: '#6b2d1a', from: 175, boom: true },
    costaud: { r: 23, hp: 110, speed: 30, dmg: 16, xp: 5, look: 'brute', skin: '#7d9a7c', shirt: '#2f3a52', from: 150 },
    enrage: { r: 14, hp: 18, speed: 58, dmg: 6, xp: 1, look: 'simple', skin: '#c4635a', shirt: '#3a1f2b', eye: '#ffffff', horde: true },
    chien: { r: 13, hp: 14, speed: 100, dmg: 7, xp: 1, look: 'chien', skin: '#8d7b78', from: 45 },
    colosse: { r: 36, hp: 480, speed: 36, dmg: 13, xp: 30, look: 'colosse', skin: '#93a35a', shirt: '#6e1730', boss: 'charge', name: 'Le Colosse' },
    reine: { r: 32, hp: 600, speed: 34, dmg: 12, xp: 30, look: 'reine', skin: '#66b3a6', shirt: '#3b1d7a', boss: 'crache', name: 'La Cracheuse' },
    fossoyeur: { r: 32, hp: 1000, speed: 30, dmg: 20, xp: 35, look: 'fossoyeur', skin: '#a8a3bd', shirt: '#1f2937', eye: '#ff3d3d', boss: 'appelle', name: 'Le Fossoyeur' }
  };
  const BOSSES = ['colosse', 'reine', 'fossoyeur'], ARENA = 215;

  /* ---------- Armes et pouvoirs ---------- */
  const SLOTS = 8;   // 8 compétences actives et 8 passives, pas une de plus
  // Une arme au niveau 5 évolue quand on possède le pouvoir associé.
  const WEAPONS = {
    ...ARMES.LIST,
    scies: { name: 'Scies', text: 'Des lames tournent autour de toi', evo: ['Cercle infernal', 'Deux anneaux de lames'], with: 'basket' },
    boomerang: { name: 'Boomerang', text: 'Part et revient en fauchant', evo: ['Cyclone', 'Une pluie de boomerangs'], with: 'cadence' },
    foudre: { name: 'Foudre', text: 'Frappe des zombies au hasard', evo: ['Orage', 'La foudre saute de zombie en zombie'], with: 'critique' },
    molotov: { name: 'Molotov', text: 'Laisse des flaques de feu', evo: ['Enfer', 'Des brasiers énormes'], with: 'brasier' },
    drone: { name: 'Drone', text: 'Un robot qui tire avec toi', evo: ['Escadron', 'Trois drones surarmés'], with: 'perce' },
    aura: { name: 'Champ', text: 'Brûle tout ce qui t’approche', evo: ['Zéro absolu', 'Le champ gèle les zombies'], with: 'givre' },
    missile: { name: 'Missiles', text: 'Explosent en zone', evo: ['Apocalypse', 'Des salves de gros missiles'], with: 'multi' }
  };
  const POWERS = {
    multi: { name: 'Multi-tir', text: '+1 tir de l’arme principale', max: 3, tier: 2 },
    arriere: { name: 'Tir arrière', text: 'Ton arme tire aussi derrière', max: 2, tier: 1 },
    cotes: { name: 'Tirs de côté', text: 'Ton arme tire à gauche et à droite', max: 2, tier: 1 },
    perce: { name: 'Perforant', text: 'Les tirs traversent 1 zombie de plus', max: 3, tier: 1 },
    ricochet: { name: 'Ricochet', text: 'Les tirs rebondissent sur un autre', max: 3, tier: 2 },
    givre: { name: 'Givre', text: 'Tirs et coups ralentissent', max: 3, tier: 1 },
    brasier: { name: 'Brasier', text: 'Tirs et coups enflamment', max: 3, tier: 1 },
    critique: { name: 'Critique', text: '+12 % de chance de frapper double', max: 5, tier: 1 },
    cadence: { name: 'Cadence', text: 'Toutes tes armes vont plus vite', max: 5, tier: 0 },
    degats: { name: 'Puissance', text: '+18 % de dégâts', max: 5, tier: 0 },
    basket: { name: 'Baskets', text: 'Tu cours plus vite', max: 4, tier: 0 },
    aimant: { name: 'Aimant', text: 'Les cristaux viennent de loin', max: 4, tier: 0 },
    coeur: { name: 'Gros cœur', text: '+25 PV max, tu te soignes', max: 6, tier: 0 },
    regen: { name: 'Régénération', text: 'Tu récupères de la vie', max: 4, tier: 1 },
    vampire: { name: 'Vampire', text: 'Chaque zombie peut te soigner', max: 3, tier: 2 },
    calme: { name: 'Sang-froid', text: 'Immobile : tu tires bien plus vite', max: 3, tier: 2 },
    catalyseur: { name: 'Catalyseur', text: 'Explosions et zones magiques +14 %', max: 4, tier: 1 },
    grimoire: { name: 'Grimoire ancien', text: 'Tes sorts se rechargent 8 % plus vite', max: 4, tier: 1 },
    familier: { name: 'Pacte du familier', text: 'Invocations plus fortes et plus longues', max: 4, tier: 1 },
    instabilite: { name: 'Instabilité', text: 'Tirs et coups peuvent frapper 2 zombies de plus', max: 3, tier: 2 },
    souffle: { name: 'Dernier souffle', text: 'Peu de PV : une onde de choc te dégage', max: 3, tier: 2 },
    execution: { name: 'Exécution', text: 'Achève les zombies ordinaires très affaiblis', max: 3, tier: 2 },
    cinetique: { name: 'Énergie cinétique', text: 'Courir renforce ton arme principale', max: 3, tier: 1 },
    resonance: { name: 'Résonance', text: 'Feu, glace et foudre peuvent exploser', max: 3, tier: 2 }
  };
  const ELEMENT = { '#ff8a34': '#ff8a34', '#ff6b35': '#ff8a34', '#8fe9ff': '#8fe9ff', '#8ff3ff': '#ffe45e', '#ffe45e': '#ffe45e', '#4ddcff': '#4ddcff' };

  /* ---------- Partie ---------- */
  let hero, foes, shots, spits, blades, zones, missiles, booms, gems, items, sparks, texts, decals, bolts;
  let firing, clock, kills, coins, level, xp, choice, stick, keys, spawnIn, bossIn, bossCount, waveIn, waves, shake, grid, game;

  let arena, banner, pack, me, bosses, colosseAt, corpses, flames, slashes, echoes, resonating, cuts;
  // Ce que la magie a le droit de faire dans la partie.
  const api = {
    get hero() { return hero; }, get foes() { return foes; },
    near: (x, y, r) => near(x, y, r), closest: (x, y, r, skip) => closest(x, y, r, skip), hurt: (f, v, color) => hurt(f, v, color),
    recharge: () => 1 - .08 * lv('grimoire'), area: () => area(), minion: () => 1 + .2 * lv('familier'),
    bullet: (x, y, a, o) => bullet(x, y, a, o), explode: (x, y, r, v) => explode(x, y, r, v), damage: () => damage(), heal: v => heal(v),
    bolt: (x1, y1, x2, y2, color) => { if (bolts.length < 40) bolts.push({ x1, y1, x2, y2, life: .15, color }); },
    shake: v => { shake = Math.max(shake, v); }, tone: (...a) => game.tone(...a), buzz: v => game.buzz(v),
    keepInArena: o => { if (arena) keep(o, 12); },
    lv: k => lv(k), slowed: () => MAGIE.slow() < 1, spits: () => spits, gems: () => gems, saws: () => blades,
    drones: () => hero.weapons.drone ? drones() : [], aura: () => hero.weapons.aura ? auraSize() : 60,
    missile: (x, y, a, dmg) => { if (missiles.length < 40) missiles.push({ x, y, a, speed: 120, life: 2.2, dmg, r: 55 }); }
  };
  const keep = (o, r) => { const dx = o.x - arena.x, dy = o.y - arena.y, d = Math.hypot(dx, dy), max = ARENA - r; if (d > max) { o.x = arena.x + dx / d * max; o.y = arena.y + dy / d * max; } };
  const magic = key => hero.magic[key] || 0;

  const lv = key => hero.powers[key] || 0;
  const need = () => Math.floor(3 + level * 3 + level ** 1.6);
  const damage = () => (1 + .18 * lv('degats') + me.damage + .08 * hero.over);
  const haste = () => (1 - .09 * lv('cadence')) * (1 - (me?.haste || 0));
  const area = () => 1 + .14 * lv('catalyseur') + (me?.area || 0);
  const near = (x, y, r) => {   // zombies autour d'un point, grâce à la grille
    const out = [];
    for (let i = Math.floor((x - r) / 80); i <= Math.floor((x + r) / 80); i++)
      for (let j = Math.floor((y - r) / 80); j <= Math.floor((y + r) / 80); j++) for (const f of grid.get(i + ',' + j) || []) if (!f.dead && !f.ally) out.push(f);
    return out;
  };
  const closest = (x, y, range, skip) => {
    let best = null, d = range;
    for (const f of foes) { const k = Math.hypot(f.x - x, f.y - y); if (!f.dead && !f.ally && k < d && !skip?.has(f)) { d = k; best = f; } }
    return best;
  };
  const say = (x, y, s, color = '#fff', size = 13) => { if (texts.length < 40) texts.push({ x, y, s, color, size, life: .6 }); };
  const burst = (x, y, color, n, power = 110) => { for (let i = 0; i < n && sparks.length < 260; i++) sparks.push({ x, y, vx: rand(-power, power), vy: rand(-power, power), life: rand(.2, .5), color }); };

  function spawn(kind, at, elite) {
    const K = KINDS[kind], a = rand(0, TAU), d = rand(400, 470);
    // Vie des zombies : monte avec le temps, puis de plus en plus vite. Aucune limite.
    const hard = (1 + clock / 130) * 1.13 ** (clock / 60) * 1.22 ** (Math.max(0, clock - 420) / 60);
    const hp = K.hp * hard * (elite ? 6 : 1) * (K.boss ? 1 + bossCount * .35 : 1);
    foes.push({ kind, K, x: at ? at.x : hero.x + Math.cos(a) * d, y: at ? at.y : hero.y + Math.sin(a) * d,
      hp, max: hp, r: K.r * (elite ? 1.45 : 1), speed: K.speed * rand(.9, 1.1) * Math.min(1.5, 1 + clock / 700),
      elite, atk: 0, ally: 0, chill: 0, hit: 0, cd: rand(1, 3), slow: 0, freeze: 0, curse: false, burn: 0, burnDmg: 0, saw: 0, dash: 0, t: rand(0, 9) });
    return foes[foes.length - 1];
  }

  function hurt(f, amount, color, quiet) {
    if (f.dead) return;
    const crit = Math.random() < .12 * lv('critique');
    const dealt = amount * (crit ? 2 : 1) * MAGIE.damageMult(f) * GRIMOIRE.mult(f);
    f.hp -= dealt; f.hit = .08;
    GRIMOIRE.hurtHook(f, color);
    if (crit) say(f.x, f.y - f.r - 6, Math.round(dealt), '#ffd23f', 18); else if (!quiet && (color || Math.random() < .35)) say(f.x, f.y - f.r - 4, Math.round(dealt), color || '#fff');
    // Résonance : mise en file et jouée plus tard, pour qu'une explosion n'en déclenche pas une autre.
    if (!resonating && ELEMENT[color] && lv('resonance') && echoes.length < 5 && Math.random() < .07 * lv('resonance')) echoes.push({ x: f.x, y: f.y, v: amount * .6, color: ELEMENT[color] });
    if (f.hp > 0 && !f.K.boss && !f.elite && f.hp < f.max * .07 * lv('execution')) { say(f.x, f.y - f.r - 14, 'ACHEVÉ', '#ff6b6b', 12); f.hp = 0; }
    if (f.hp <= 0) die(f);
    return crit;
  }
  function die(f) {
    f.dead = true; kills++; game.save(kills); MAGIE.killed(f);
    if (f.K.boss) { bosses++; if (f.kind === 'colosse' && colosseAt === null) colosseAt = clock; (hero.bossLog ||= []).push([f.kind, Math.round(clock), arena?.boss === f ? Math.round(arena.t) : 0]); }
    const K = f.K;
    if (corpses.length > 30) corpses.shift();
    corpses.push({ kind: f.kind, x: f.x, y: f.y, r: f.r, flip: f.dx2 < 0, t: 0, max: K.boss ? 1.1 : .5 });
    burst(f.x, f.y, K.skin, K.boss ? 40 : 7);
    if (decals.length > 60) decals.shift();
    decals.push({ x: f.x, y: f.y + f.r * .9, r: f.r * rand(.5, .8), born: clock });
    if (Math.random() < .25) game.tone(rand(120, 220), 60, .08, .06, 'sawtooth');
    gems.push({ x: f.x, y: f.y, v: K.xp * (f.elite ? 6 : 1) });
    const luck = Math.random();
    if (K.boss) { items.push({ x: f.x, y: f.y, type: 'coffre' }); shake = .5; coins += 25 + bossCount * 5; game.buzz(120); }
    else if (f.elite) { items.push({ x: f.x, y: f.y, type: 'coffre' }); coins += 5; }
    else if (luck < (clock < 360 ? .012 : .006)) items.push({ x: f.x, y: f.y, type: 'soin' });
    else if (luck < (clock < 360 ? .015 : .009)) items.push({ x: f.x, y: f.y, type: 'aimant' });
    else if (luck < .012) items.push({ x: f.x, y: f.y, type: 'bombe' });
    if (Math.random() < .08) coins++;
    if (Math.random() < .03 * lv('vampire')) heal(3);
    if (K.boom) explode(f.x, f.y, 62, 0, true);
  }
  const heal = v => { hero.hp = Math.min(hero.max, hero.hp + v); };
  function wound(amount) {
    if (hero.safe > 0 || hero.hp <= 0) return;
    if (Math.random() < me.dodge) { hero.safe = .5; GRIMOIRE.dodged(); return; }   // esquive de Nina
    let pain = Math.max(1, Math.round(amount * (1 + Math.max(0, clock - 120) / 260) * (1 - me.armor)));
    if (hero.shield) { const soak = Math.min(hero.shield, pain); hero.shield -= soak; pain -= soak; }   // Second battement
    hero.hp -= pain; hero.safe = .75; hero.ouch = .75; shake = .25;
    game.tone(160, 60, .2, .3, 'sawtooth'); game.buzz(60); MAGIE.wounded(); GRIMOIRE.wounded();
    if (lv('souffle') && hero.hp > 0 && hero.hp < hero.max * .35 && hero.breath <= 0) {
      hero.breath = 30 - lv('souffle') * 6; GRIMOIRE.souffle(); const r = (110 + lv('souffle') * 30) * area();
      slashes.push({ x: hero.x, y: hero.y, r, a: 0, life: .45, max: .45, full: true, color: '#38bdf8' }); say(hero.x, hero.y - 40, 'DERNIER SOUFFLE', '#38bdf8', 18); hero.safe = 1.6;
      for (const f of near(hero.x, hero.y, r + 45)) { const d = Math.hypot(f.x - hero.x, f.y - hero.y) || 1; if (d > r + f.r) continue; hurt(f, (40 + 30 * lv('souffle')) * damage()); if (!f.K.boss) { f.x += (f.x - hero.x) / d * 80; f.y += (f.y - hero.y) / d * 80; f.freeze = Math.max(f.freeze, .8); } }
    }
  }
  function explode(x, y, radius, amount, hostile) {
    if (!hostile) radius *= area();
    zones.push({ x, y, r: radius, life: .22, max: .22, type: 'boum' });
    burst(x, y, '#ff9d2e', 14, 180); shake = Math.max(shake, .15);
    if (hostile && Math.hypot(hero.x - x, hero.y - y) < radius + 10) wound(11);
    if (amount) for (const f of near(x, y, radius + 45)) if (Math.hypot(f.x - x, f.y - y) < radius + f.r) hurt(f, amount);
    game.tone(110, 40, .25, .18, 'sawtooth');
  }

  function bullet(x, y, angle, o = {}) {
    if (shots.length > 260) return;
    const speed = o.speed || 400;
    shots.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, dmg: o.dmg, r: o.r || 5, life: o.life || 1.1,
      pierce: o.pierce ?? lv('perce'), bounce: o.bounce ?? lv('ricochet'), seen: new Set(), color: o.color || '#ffd23f', magic: o.magic,
      homing: o.homing, pull: o.pull, burn: o.burn, kind: o.kind, trail: o.trail, noSplit: o.noSplit, royal: o.royal, src: o.src || (o.magic ? undefined : firing) });
  }

  // Ce que l'arme principale a le droit de faire.
  const gear = {
    get hero() { return hero; }, lv: k => lv(k), damage: () => damage(),
    haste: () => haste() * ((!hero.moving || hero.bastion > 0) && lv('calme') ? 1 - .18 * lv('calme') : 1),
    boost: () => 1 + hero.energy * .09 * lv('cinetique'), area: () => area(),
    fired: k => GRIMOIRE.fired(k), arced: (chain, dmg) => GRIMOIRE.arced(chain, dmg),
    closest: (x, y, r, skip) => closest(x, y, r, skip), near: (x, y, r) => near(x, y, r), hurt: (f, v, c, q) => hurt(f, v, c, q),
    bullet: (x, y, a, o) => bullet(x, y, a, o), volley: list => MAGIE.volley(list),
    bolt: (x1, y1, x2, y2, color) => { if (bolts.length < 40) bolts.push({ x1, y1, x2, y2, life: .15, color }); },
    flame: (x, y, a, speed, blue) => { if (flames.length < 90) flames.push({ x, y, vx: Math.cos(a) * speed * .45, vy: Math.sin(a) * speed * .45, t: 0, max: rand(.26, .36), blue }); },
    slash: (r, a, evo) => slashes.push({ x: hero.x, y: hero.y, r, a, life: .24, max: .24, color: evo ? '#c9b6ff' : '#ffffff' }),
    shake: v => { shake = Math.max(shake, v); }, tone: (...a) => game.tone(...a),
    touch: (f, v, rate) => touch(f, v, rate),
    split: (type, first, dmg) => split(type, first, dmg)
  };
  // Givre et Brasier sur les armes sans balles (katana, lance-flammes, Tesla).
  function touch(f, v, rate = 1) {
    if (Math.random() < rate) MAGIE.hit(f, {});   // Malédiction
    if (lv('givre')) f.slow = Math.max(f.slow, .5 + .4 * lv('givre'));
    if (lv('brasier')) { f.burn = Math.max(f.burn, 2); f.burnDmg = Math.max(f.burnDmg, v * .2 * lv('brasier')); }
  }
  // Instabilité : deux frappes de plus, juste après, sur les zombies voisins (elles ne se redivisent pas).
  function split(type, first, dmg) {
    const next = near(first.x, first.y, 150).filter(f => f !== first && !f.dead && Math.hypot(f.x - first.x, f.y - first.y) < 150)
      .sort((a, b) => Math.hypot(a.x - first.x, a.y - first.y) - Math.hypot(b.x - first.x, b.y - first.y)).slice(0, 2);
    let from = type === 'lame' ? hero : first;
    next.forEach((f, i) => { if (cuts.length < 12) cuts.push({ type, f, from: { x: from.x, y: from.y }, t: type === 'arc' ? 0 : .07 * (i + 1), dmg }); if (type === 'lame') from = f; });
  }
  function strikes(dt) {
    for (const k of cuts) {
      if ((k.t -= dt) > 0 || k.f.dead) continue;
      const { f, from } = k;
      if (k.type === 'lame') { const a = Math.atan2(f.y - from.y, f.x - from.x); slashes.push({ x: f.x, y: f.y, from, a, r: f.r + 16, life: .26, max: .26, cut: true, color: '#c9b6ff' }); game.tone(900, 1900, .06, .06, 'triangle'); }
      else if (k.type === 'arc') { if (bolts.length < 40) bolts.push({ x1: from.x, y1: from.y, x2: f.x, y2: f.y, life: .18, color: '#c58bff' }); }
      else for (let i = 0; i < 7 && flames.length < 90; i++) { const u = i / 6; flames.push({ x: from.x + (f.x - from.x) * u, y: from.y + (f.y - from.y) * u, vx: 0, vy: -20, t: u * .08, max: .32, blue: false }); }
      touch(f, k.dmg, k.type === 'flamme' ? .2 : 1); hurt(f, k.dmg, k.type === 'arc' ? '#8ff3ff' : k.type === 'flamme' ? '#ff8a34' : '#c9b6ff');
    }
    cuts = cuts.filter(k => k.t > 0);
  }
  function weapons(dt) {
    const w = hero.weapons;
    for (const key in w) {
      const W = w[key], n = W.lv, evo = W.evo;
      W.cd -= dt;
      const ready = every => { if (W.cd > 0) return false; W.cd = every * haste(); return true; };
      if (ARMES.LIST[key]) { firing = key; ARMES.fire(key, W, gear, dt); firing = undefined; continue; }
      else if (key === 'foudre') {
        if (!ready(2 - n * .15)) continue;
        const pool = foes.filter(f => !f.dead && !f.ally && Math.abs(f.x - hero.x) < 200 && Math.abs(f.y - hero.y) < 340).sort(() => Math.random() - .5);
        const glass = GRIMOIRE.bearers(); pool.sort((a, b) => glass.includes(b) - glass.includes(a)); pool.length = Math.min(pool.length, n + (evo ? 3 : 0));
        for (const f of pool) {
          let from = { x: f.x, y: f.y - 260 }, target = f; const seen = new Set();
          for (let jump = 0; jump < (evo ? 4 : 1) && target; jump++) {
            seen.add(target); bolts.push({ x1: from.x, y1: from.y, x2: target.x, y2: target.y, life: .15 });
            hurt(target, (18 + n * 7) * damage(), '#8ff3ff'); GRIMOIRE.struck(target); from = target; target = closest(from.x, from.y, 130, seen);
          }
        }
        if (pool.length) game.tone(1400, 200, .12, .09, 'sawtooth');
      } else if (key === 'boomerang') {
        if (!ready(2.3 - n * .16)) continue;
        const t = closest(hero.x, hero.y, 420), a = t ? Math.atan2(t.y - hero.y, t.x - hero.x) : rand(0, TAU);
        const count = evo ? 8 : 1 + Math.floor(n / 2);
        for (let i = 0; i < count; i++) booms.push({ x: hero.x, y: hero.y, a: a + i * (evo ? TAU / 8 : .5), t: 0, dmg: (16 + n * 6) * damage(), seen: new Set(), back: false });
      } else if (key === 'molotov') {
        if (!ready(3 - n * .2)) continue;
        for (let i = 0; i < (evo ? 3 : 1 + Math.floor(n / 3)); i++) {
          const t = foes[Math.floor(Math.random() * foes.length)];
          const x = t && Math.hypot(t.x - hero.x, t.y - hero.y) < 260 ? t.x : hero.x + rand(-140, 140), y = t && Math.hypot(t.x - hero.x, t.y - hero.y) < 260 ? t.y : hero.y + rand(-140, 140);
          zones.push({ x, y, r: (34 + n * 5) * (evo ? 1.6 : 1) * area(), life: 2.6, max: 2.6, type: 'feu', tick: 0, dmg: (7 + n * 3) * damage() });
        }
        game.tone(300, 90, .2, .08, 'triangle');
      } else if (key === 'missile') {
        if (!ready(2.6 - n * .18)) continue;
        for (let i = 0; i < (evo ? 5 : 1 + Math.floor(n / 2)); i++) missiles.push({ x: hero.x, y: hero.y, a: rand(0, TAU), speed: 90, life: 3, dmg: (20 + n * 8) * damage(), r: evo ? 80 : 48 + n * 4 });
      } else if (key === 'drone') {
        if (!ready(.7 - n * .06)) continue;
        for (const d of drones()) {
          const t = closest(d.x, d.y, 300);
          if (t) bullet(d.x, d.y, Math.atan2(t.y - d.y, t.x - d.x), { dmg: (6 + n * 3) * damage() * (evo ? 1.5 : 1) * (1 + .2 * lv('familier')), color: '#8ff3ff', bounce: evo ? 1 : 0, pierce: 0 });
        }
      } else if (key === 'aura') {
        if (!ready(.45)) continue;
        const r = auraSize();
        for (const f of near(hero.x, hero.y, r + 45)) if (Math.hypot(f.x - hero.x, f.y - hero.y) < r + f.r) { if (evo) f.slow = .8; hurt(f, (6 + n * 3.8) * damage()); }
      }
    }
    // Les scies blessent en continu.
    for (const b of (blades = bladeList())) for (const f of near(b.x, b.y, 60)) if (!f.saw && Math.hypot(f.x - b.x, f.y - b.y) < f.r + 13) { f.saw = .3; hurt(f, (10 + w.scies.lv * 4) * damage()); GRIMOIRE.sawHit(b); }
  }
  const auraSize = () => (48 + hero.weapons.aura.lv * 10 + (hero.weapons.aura.evo ? 30 : 0)) * area();
  function bladeList() {
    const W = hero.weapons.scies; if (!W) return [];
    const out = [];
    for (let ringNo = 0; ringNo < (W.evo ? 2 : 1); ringNo++) {
      const n = 2 + Math.floor(W.lv / 2) + (W.evo ? 2 : 0), r = 60 + ringNo * 48;
      for (let i = 0; i < n; i++) { const a = clock * (ringNo ? -2.2 : 3) + i * TAU / n; out.push({ x: hero.x + Math.cos(a) * r, y: hero.y + Math.sin(a) * r }); }
    }
    return out;
  }
  function drones() {
    const n = hero.weapons.drone.evo ? 3 : 1;
    return Array.from({ length: n }, (_, i) => ({ x: hero.x + Math.cos(clock * 1.4 + i * TAU / n) * 40, y: hero.y - 18 + Math.sin(clock * 1.4 + i * TAU / n) * 26 }));
  }

  /* ---------- Emplacements : 8 actives, 8 passives ---------- */
  const isPassive = k => !!MAGIE.SKILLS[k]?.passive;
  // Une fusion remplace ses deux ingrédients. Leurs effets restent.
  // Rangée : hors quota si une arme de départ participe ; sinon passive si les deux le sont (anciennes recettes : le premier décide).
  const passivePart = ([t, k]) => t === 'p' || (t === 's' && isPassive(k));
  const rowOf = (f, weapons) => { const F = MAGIE.FUSIONS[f]; return F.need.some(([t, k]) => t === 'w' && weapons?.[k]?.base) ? 'base' : (F.nouvelle ? F.need.every(passivePart) : passivePart(F.need[0])) ? 'passive' : 'active'; };
  const used = (fused = {}) => new Set(Object.keys(fused).flatMap(f => MAGIE.FUSIONS[f].need.map(n => n[1])));
  const merged = (fused = {}, row, weapons) => Object.keys(fused).filter(f => rowOf(f, weapons) === row);
  // Les armes du départ (arme principale, arme du survivant) ne prennent pas de place.
  const baseKeys = (weapons, fused) => { const gone = used(fused); return [...Object.keys(weapons).filter(k => weapons[k].base && !gone.has(k)), ...merged(fused, 'base', weapons)]; };
  const actives = (weapons, magics, fused) => { const gone = used(fused); return [...[...Object.keys(weapons).filter(k => !weapons[k].base), ...Object.keys(magics).filter(k => !isPassive(k))].filter(k => !gone.has(k)), ...merged(fused, 'active', weapons)]; };
  // Une recette avec une arme de départ n'est jamais passive : pas besoin des armes ici.
  const passives = (powers, magics, fused) => { const gone = used(fused); return [...[...Object.keys(powers), ...Object.keys(magics).filter(isPassive)].filter(k => !gone.has(k)), ...merged(fused, 'passive', hero?.weapons)]; };
  const partName = ([t, k]) => t === 's' ? MAGIE.SKILLS[k].name : t === 'w' ? WEAPONS[k].name : POWERS[k].name;
  // Tout ce qu'il faut pour afficher une compétence (en jeu comme en pause).
  function describe(key, run = hero) {
    const F = MAGIE.FUSIONS[key];
    if (F) return { key, name: F.name, level: 5, max: 5, special: true, lines: [F.text, `Fusion de ${F.need.map(partName).join(' et ')}.`] };
    const W = WEAPONS[key], P = POWERS[key], S = MAGIE.SKILLS[key], fused = Object.keys(run.fused).filter(f => MAGIE.FUSIONS[f].need.some(n => n[1] === key));
    // Chaque recette, avec le partenaire qui manque, son niveau, ou ce qui la bloque.
    const gone = used(run.fused);
    const links = Object.entries(MAGIE.FUSIONS).filter(([, f]) => f.need.some(n => n[1] === key)).map(([id, f]) => {
      const other = f.need.find(n => n[1] !== key), [t, k] = other;
      const have = t === 's' ? run.magic[k] || 0 : t === 'w' ? run.weapons[k]?.lv || 0 : run.powers[k] || 0, goal = t === 'p' ? POWERS[k].max : 5;
      return `Fusion ${f.name} : avec ${partName(other)} ${have}/${goal}` + (run.fused[id] ? ' (obtenue).' : f.need.some(n => gone.has(n[1])) ? ' (bloquée pour cette partie).' : '.');
    });
    if (W) { const w = run.weapons[key]; return { key, name: w.evo ? W.evo[0] : W.name, level: w.lv, max: 5, special: w.evo || fused.length > 0, lines: [w.evo ? W.evo[1] : W.text, w.evo ? 'Évolution obtenue.' : `Évolution « ${W.evo[0]} » : niveau 5 + ${POWERS[W.with].name}.`, ...links] }; }
    if (S) { const n = run.magic[key]; return { key, name: S.name, level: n, max: 5, special: fused.length > 0, lines: [...S.levels.slice(0, n), n < 5 ? `Prochain niveau : ${S.levels[n]}` : 'Niveau maximum.', ...links] }; }
    const evos = Object.values(WEAPONS).filter(w => w.with === key).map(w => w.name);
    return { key, name: P.name, level: run.powers[key], max: P.max, special: fused.length > 0, lines: [P.text, ...(evos.length ? [`Sert à faire évoluer : ${evos.join(', ')}.`] : []), ...links] };
  }

  /* ---------- Choix d'un pouvoir ---------- */
  // Ces quatre pouvoirs renforcent autre chose : sans cette chose, ils ne feraient rien.
  const BOOSTS = {
    familier: ['drone', 'dragon', 'necro', 'tourelle', 'marion', 'brodeuse', 'lanterne'],
    grimoire: ['pluie', 'dragon', 'trounoir', 'prison', 'temps', 'leurre', 'phenix', 'portails', 'marteau', 'lune', 'tourelle', 'sable', 'marion', 'cloche', 'brodeuse', 'maree', 'lanterne'],
    catalyseur: ['molotov', 'aura', 'missile', 'flammes', 'pluie', 'trounoir', 'tornade', 'marteau', 'lune', 'sable', 'cloche', 'brodeuse', 'maree', 'ancre'],
    resonance: ['flammes', 'tesla', 'foudre', 'dragon', 'prison', 'phenix', 'serpent', 'surcharge', 'sable', 'teleport', 'cloche']
  };
  const useful = key => !BOOSTS[key] || BOOSTS[key].some(k => hero.weapons[k] || hero.magic[k]);
  function cards() {
    const pool = [], main = Object.keys(hero.weapons).find(k => ARMES.LIST[k]);
    const freeA = actives(hero.weapons, hero.magic, hero.fused).length < SLOTS, freeP = passives(hero.powers, hero.magic, hero.fused).length < SLOTS, gone = used(hero.fused);
    for (const key in WEAPONS) {
      const W = hero.weapons[key], info = WEAPONS[key];
      if (!W) { if (freeA && !ARMES.LIST[key]) pool.push({ type: 'weapon', key, name: info.name, text: info.text, tag: 'NOUVELLE ARME', tier: 1, weight: 1.6 }); }
      else if (W.lv < 5) pool.push({ type: 'weapon', key, name: info.name, text: W.lv === 4 ? `Évolue avec ${POWERS[info.with].name}` : 'Plus forte et plus rapide', tag: `ARME NIV. ${W.lv + 1}`, tier: 1, weight: ARMES.LIST[key] ? 4.5 : 3 });
      else if (!W.evo && lv(info.with)) pool.push({ type: 'evo', key, name: info.evo[0], text: info.evo[1], tag: 'ÉVOLUTION !', tier: 3, weight: 60 });
    }
    for (const key in POWERS) {
      const p = POWERS[key];
      if (lv(key) >= p.max || (!lv(key) && !freeP) || (!lv(key) && !useful(key))) continue;
      // Un pouvoir de tir qui ne ferait rien à l'arme principale n'est pas proposé.
      if (['multi', 'arriere', 'cotes', 'perce', 'ricochet'].includes(key) && !ARMES.LIST[main].uses.includes(key) && !Object.keys(hero.weapons).some(w => WEAPONS[w].with === key)) continue;
      const wanted = Object.keys(hero.weapons).some(w => !hero.weapons[w].evo && WEAPONS[w].with === key);
      pool.push({ type: 'power', key, name: p.name, text: p.text, tag: lv(key) ? `NIV. ${lv(key) + 1}` : 'NOUVEAU PASSIF', tier: p.tier, weight: [3, 2, 1.1][p.tier] * (wanted && !lv(key) ? 1.5 : 1) });
    }
    for (const key in MAGIE.SKILLS) {
      const S = MAGIE.SKILLS[key], n = magic(key);
      if (n >= 5 || (!n && !(S.passive ? freeP : freeA))) continue;
      pool.push({ type: 'magic', key, name: S.name, text: S.levels[n], tag: n ? `${S.passive ? 'PASSIF' : 'MAGIE'} NIV. ${n + 1}` : S.passive ? 'NOUVEAU PASSIF' : 'NOUVELLE MAGIE', tier: n >= 4 ? 3 : 2, weight: n ? 4 : .8 });
    }
    for (const key in MAGIE.FUSIONS) if (!hero.fused[key] && MAGIE.FUSIONS[key].need.every(n => !gone.has(n[1]) && ready(n))) {
      const F = MAGIE.FUSIONS[key];
      pool.push({ type: 'fusion', key, name: F.name, text: F.text, tag: 'FUSION : 2 EN 1', tier: 3, weight: 80 });
    }
    const out = [];
    while (out.length < 3 && pool.length) {
      let pick = Math.random() * pool.reduce((s, c) => s + c.weight, 0), i = 0;
      while ((pick -= pool[i].weight) > 0) i++;
      out.push(...pool.splice(i, 1));
    }
    // Quand tout est au maximum, on peut continuer à grandir sans fin.
    for (const extra of [{ type: 'over', key: 'degats', name: 'Surpuissance', text: '+8 % de dégâts, sans limite', tag: 'INFINI', tier: 2 }, { type: 'heal', key: 'soin', name: 'Trousse', text: 'Toute ta vie revient', tag: 'SOIN', tier: 0 }, { type: 'coins', key: 'butin', name: 'Butin', text: '+25 pièces pour le camp', tag: 'BONUS', tier: 3 }]) if (out.length < 3) out.push(extra);
    return out;
  }
  const ready = ([type, key]) => type === 's' ? magic(key) >= 5 : type === 'w' ? hero.weapons[key]?.lv >= 5 : lv(key) >= POWERS[key].max;
  function offer(title) {
    choice = { list: cards(), wait: .5, title, info: null };   // petite attente : pas de choix par accident
    stick = null;
    [500, 700, 950].forEach((f, i) => game.tone(f, f, .12, .16, 'triangle', i * .08));
  }
  function apply(card) {
    if (card.type === 'weapon') { const W = hero.weapons[card.key]; W ? W.lv++ : hero.weapons[card.key] = { lv: 1, cd: 0, evo: false }; }
    else if (card.type === 'evo') hero.weapons[card.key].evo = true;
    else if (card.type === 'magic') hero.magic[card.key] = magic(card.key) + 1;
    else if (card.type === 'fusion') hero.fused[card.key] = true;
    else if (card.type === 'over') hero.over++;
    else if (card.type === 'heal') hero.hp = hero.max;
    else if (card.type === 'coins') coins += 25;
    else {
      hero.powers[card.key] = lv(card.key) + 1;
      if (card.key === 'coeur') { hero.max += 25; heal(45); }
    }
  }
  function pick(i) {
    if (!choice || choice.wait > 0 || !choice.list[i]) return;
    apply(choice.list[i]); choice = null; hero.safe = Math.max(hero.safe, .8); hero.glow = .8;
    game.tone(400, 1200, .2, .2);
  }
  // Une fusion est définitive : on la montre d'abord en entier.
  function choose(i) {
    if (!choice || choice.wait > 0 || !choice.list[i]) return;
    if (choice.list[i].type === 'fusion') { choice.confirm = i; choice.wait = .25; game.tone(600, 900, .08, .1); } else pick(i);
  }
  function reroll() {
    if (!choice || choice.wait > 0 || hero.rerolls <= 0) return;
    hero.rerolls--; choice.list = cards(); choice.wait = .25; game.tone(800, 400, .1, .15);
  }

  // Une rangée de 8 cases : icône, étoiles de niveau, contour doré si évolution ou fusion.
  const ROW_A = 578, ROW_P = 624, CELL = 42;
  // extra = armes de base, posées devant les 8 places : les cases rétrécissent pour que tout tienne.
  const cellWidth = extra => Math.min(CELL, 348 / (SLOTS + extra));
  function slotRow(c, keys, y, passive, extra = 0) {
    const n = SLOTS + extra, cell = cellWidth(extra), box = cell - 4;
    for (let i = 0; i < n; i++) {
      const x = 180 + (i - (n - 1) / 2) * cell, d = keys[i] && describe(keys[i]);
      c.fillStyle = d ? (passive ? '#2f4a55' : '#3d3566') : '#ffffff0d'; c.strokeStyle = d?.special ? '#ffcf45' : d ? '#111024' : '#ffffff33'; c.lineWidth = d?.special ? 3 : 2;
      if (!d) c.setLineDash([4, 4]);
      c.beginPath(); c.roundRect(x - box / 2, y - 19, box, 38, 8); c.fill(); c.stroke(); c.setLineDash([]);
      if (!d) continue;
      icon(c, d.key, x, y - 3, Math.min(27, box - 7));
      const step = Math.min(6.5, (box - 4) / d.max);
      for (let s = 0; s < d.max; s++) game.text('★', x + (s - (d.max - 1) / 2) * step, y + 18, 8, s < d.level ? '#ffd23f' : '#5b5470');
    }
  }

  const CARD_Y = 158, CARD_H = 112;
  const wrap = (c, text, width) => {
    const rows = []; let line = '';
    for (const word of text.split(' ')) { const next = line ? line + ' ' + word : word; if (line && c.measureText(next).width > width) { rows.push(line); line = word; } else line = next; }
    rows.push(line); return rows;
  };
  const clockText = () => `${Math.floor(clock / 60)}:${String(Math.floor(clock % 60)).padStart(2, '0')}`;

  /* ---------- Décor ---------- */
  const hash = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
  const mod = (v, m) => ((v % m) + m) % m;
  function prop(c, type, x, y, k) {
    const box = (bx, by, bw, bh, rad, fill) => { c.fillStyle = fill; c.strokeStyle = '#1a162c'; c.lineWidth = 3; c.beginPath(); c.roundRect(x + bx, y + by, bw, bh, rad); c.fill(); c.stroke(); };
    const dot = (bx, by, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x + bx, y + by, r, 0, TAU); c.fill(); };
    c.fillStyle = '#0004'; c.beginPath(); c.ellipse(x, y + 16, type === 'car' ? 46 : 18, type === 'car' ? 14 : 7, 0, 0, TAU); c.fill();
    if (type === 'car') {
      const paint = ['#b4525c', '#4f7fae', '#c9a14a', '#6d8f66'][Math.floor(k * 4)];
      box(-30, 6, 16, 14, 5, '#26232f'); box(14, 6, 16, 14, 5, '#26232f'); box(-44, -12, 88, 28, 10, paint); box(-22, -30, 46, 22, 9, paint);
      box(-17, -26, 16, 13, 3, '#9fc3d6'); box(3, -26, 16, 13, 3, '#4a5a6e'); dot(38, 0, 4, '#ffe9a8'); dot(-38, 0, 4, '#ff6b6b');
      c.strokeStyle = '#1a162c'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 8, y - 25); c.lineTo(x + 14, y - 19); c.lineTo(x + 10, y - 14); c.stroke();
    } else if (type === 'barrel') { box(-11, -18, 22, 34, 6, '#c2553f'); box(-12, -10, 24, 5, 2, '#8c3b30'); box(-12, 4, 24, 5, 2, '#8c3b30'); }
    else if (type === 'bin') { box(-13, -14, 26, 30, 4, '#5f8a6a'); box(-16, -20, 32, 8, 3, '#4a6e55'); }
    else if (type === 'lamp') { c.fillStyle = '#ffe9a81f'; c.beginPath(); c.arc(x + 14, y - 34, 46, 0, TAU); c.fill(); box(-3, -44, 6, 60, 2, '#3a3f52'); box(0, -48, 20, 10, 4, '#3a3f52'); dot(14, -38, 5, '#ffe9a8'); }
    else if (type === 'cone') { c.fillStyle = '#ff8a34'; c.strokeStyle = '#1a162c'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 18); c.lineTo(x + 12, y + 12); c.lineTo(x - 12, y + 12); c.closePath(); c.fill(); c.stroke(); box(-15, 11, 30, 7, 2, '#ff8a34'); c.fillStyle = '#fff'; c.fillRect(x - 6, y - 3, 12, 5); }
    else { box(-16, 2, 18, 9, 2, '#7d8296'); box(4, -6, 13, 11, 2, '#6b7085'); box(-4, 10, 22, 7, 2, '#8a5a3c'); }
  }
  function ground(c, ox, oy, left, top, w, h) {
    c.fillStyle = '#4a4e62'; c.fillRect(left, top, w, h);
    // Trottoirs tous les 560, lignes pointillées entre les deux.
    for (let X = mod(ox + 280, 560) + left - 560; X < left + w + 120; X += 560) {
      const sx = Math.round(X - mod(left, 560) + mod(left, 560));
      c.fillStyle = '#5d6178'; c.fillRect(sx - 40, top, 80, h); c.fillStyle = '#c9c2da55'; c.fillRect(sx - 44, top, 4, h); c.fillRect(sx + 40, top, 4, h);
    }
    c.fillStyle = '#e9c46a88';
    for (let X = mod(ox, 560) - 560 + Math.floor(left / 560) * 560; X < left + w + 560; X += 560)
      for (let Y = mod(oy, 90) - 90 + Math.floor(top / 90) * 90; Y < top + h; Y += 90) c.fillRect(X - 4, Y, 8, 44);
    // Fissures, flaques et objets abandonnés, toujours au même endroit du monde.
    const cell = 170;
    for (let i = Math.floor((left - ox) / cell) - 1; i * cell + ox < left + w + cell; i++)
      for (let j = Math.floor((top - oy) / cell) - 1; j * cell + oy < top + h + cell; j++) {
        const k = hash(i, j), k2 = hash(j + 7, i - 3), x = i * cell + ox + 30 + k2 * 110, y = j * cell + oy + 30 + hash(i + 11, j + 5) * 110;
        c.strokeStyle = '#2f3245'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 40, y + 30); c.lineTo(x - 18, y + 42); c.lineTo(x - 22, y + 58); c.lineTo(x, y + 66); c.stroke();
        if (k < .46) prop(c, k < .08 ? 'car' : k < .14 ? 'barrel' : k < .2 ? 'bin' : k < .25 ? 'lamp' : k < .31 ? 'cone' : 'debris', x, y, k2);
      }
  }

  // La partie en cours est gardée sur le téléphone, pour la reprendre si la page se ferme.
  const forget = () => { try { localStorage.removeItem('zombie-partie'); } catch {} };
  let keptAt = 0;
  function keepRun() {
    if (clock < 5 || hero.hp <= 0) return;
    keptAt = clock;
    game.write('partie', JSON.stringify({ hero, clock, kills, coins, level, xp, bosses, colosseAt, waves, waveIn,
      bossCount, bossIn, title: choice?.title || null, list: choice?.list || null, gems, items,
      foes: foes.filter(f => !f.dead).map(({ kind, x, y, hp, max, r, speed, elite, run }) => ({ kind, x, y, hp, max, r, speed, elite, run })),
      arena: arena && { x: arena.x, y: arena.y, t: arena.t, angry: arena.angry, boss: foes.filter(f => !f.dead).indexOf(arena.boss) } }));
  }
  function resumeRun() {
    let k = null; try { k = JSON.parse(game.read('partie', 'null')); } catch {}
    if (!k) return;
    rules.reset();
    Object.assign(hero, k.hero, { safe: 2 });
    for (const w of me.weapons) if (hero.weapons[w]) hero.weapons[w].base = true;   // parties commencées avant cette règle
    ({ clock, kills, coins, level, xp, bosses, colosseAt, waves, waveIn, bossCount, bossIn } = k);
    keptAt = clock; gems = k.gems || []; items = k.items || [];
    // Tout revient comme avant : quitter la page ne fait fuir ni la horde ni le boss.
    foes = [];
    for (const s of k.foes || []) Object.assign(spawn(s.kind, { x: s.x, y: s.y }), s);
    if (k.arena && foes[k.arena.boss]) arena = { x: k.arena.x, y: k.arena.y, t: k.arena.t, angry: k.arena.angry, boss: foes[k.arena.boss] };
    game.resume();
    if (k.title) { offer(k.title); if (k.list) choice.list = k.list; }
  }

  /* ---------- Historique : les dernières parties et les records de boss ---------- */
  function history() {
    let h = null; try { h = JSON.parse(game.read('historique', 'null')); } catch {}
    return { runs: h?.runs || [], boss: h?.boss || {} };
  }
  function remember() {
    if (clock < 20) return;   // un départ abandonné tout de suite ne compte pas
    const h = history(), levels = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v?.lv ?? v]));
    h.runs.unshift({ d: new Date().toLocaleDateString('fr-CA'), t: Math.round(clock), k: kills, n: level, a: { ...levels(hero.weapons), ...hero.magic }, p: { ...hero.powers }, f: Object.keys(hero.fused), b: hero.bossLog || [] });
    h.runs.length = Math.min(h.runs.length, 10);
    for (const [kind, , time] of hero.bossLog || []) if (time && !(h.boss[kind] <= time)) h.boss[kind] = time;
    game.write('historique', JSON.stringify(h));
  }

  // Fin de partie (mort ou abandon) : les gains sont versés au camp.
  function finish() {
    remember(); forget();
    const earned = Math.round((coins + Math.floor(clock / 10)) * me.coins);
    META.finish({ earned, kills, level, seconds: clock, bosses, colosseAt, time: clockText() });
    game.end(game.record ? 'Record !' : 'Fin de partie', `Tu as tenu ${clockText()} · ${kills} zombies · +${earned} pièces`);
    META.render();
  }

  const rules = {
    key: 'zombie',
    menu: mode => META.screen(mode, hero && { weapons: hero.weapons, magic: hero.magic, fused: hero.fused, powers: hero.powers }),
    reset() {
      me = META.stats();
      const weapons = Object.fromEntries(me.weapons.map(k => [k, { lv: 1, cd: 0, evo: false, base: true }]));
      hero = { x: 0, y: 0, hp: me.hp, max: me.hp, safe: 0, speed: 125 * me.speed, powers: {}, magic: {}, fused: {}, weapons, over: 0, rerolls: me.rerolls, face: 1, aim: 0, moving: false, energy: 0, breath: 0, kick: 0 };
      foes = []; shots = []; spits = []; blades = []; zones = []; missiles = []; booms = []; gems = []; items = []; sparks = []; texts = []; decals = []; bolts = []; corpses = []; flames = []; slashes = []; echoes = []; cuts = []; resonating = false;
      clock = 0; kills = 0; coins = 0; level = 1; xp = 0; choice = null; stick = null; keys = {}; spawnIn = .4; bossIn = 60; bossCount = 0; waveIn = 30; waves = 0; arena = null; banner = null; pack = null; shake = 0; grid = new Map(); bosses = 0; colosseAt = null;
      MAGIE.reset(api); SORTS.reset(api); GRIMOIRE.reset(api);
      // Pas de temps mort : quelques zombies arrivent tout de suite.
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + rand(-.2, .2), d = rand(230, 340); spawn('marcheur', { x: Math.cos(a) * d, y: Math.sin(a) * d }); }
    },
    stats: best => `Record : ${best} zombies`,
    step(dt) {
      if (choice) { choice.wait -= dt; return; }
      clock += dt; hero.safe = Math.max(0, hero.safe - dt); hero.ouch = Math.max(0, (hero.ouch || 0) - dt); hero.glow = Math.max(0, (hero.glow || 0) - dt); shake = Math.max(0, shake - dt);
      let mx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0), my = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
      if (stick) { mx = (stick.x - stick.ox) / 40; my = (stick.y - stick.oy) / 40; }
      const m = Math.max(1, Math.hypot(mx, my)), speed = hero.speed * (1 + .11 * lv('basket')) * GRIMOIRE.speed();
      hero.x += mx / m * speed * dt; hero.y += my / m * speed * dt;
      hero.moving = Math.hypot(mx, my) > .15;
      if (mx) hero.face = Math.sign(mx);
      hero.energy = clamp(hero.energy + (hero.moving ? dt / 2 : -dt), 0, 1);
      hero.kick = Math.max(0, hero.kick - dt); hero.breath = Math.max(0, hero.breath - dt);
      MAGIE.update(dt, hero.moving ? { x: mx / m, y: my / m } : { x: 0, y: 0 });
      SORTS.update(dt, shots);
      GRIMOIRE.update(dt, hero.moving ? { x: mx / m, y: my / m } : { x: 0, y: 0 });
      const tempo = MAGIE.slow(), et = dt * tempo;
      if (lv('regen')) heal(.7 * lv('regen') * dt);
      if (me.regen) heal(me.regen * dt);

      // Arrivées : de plus en plus nombreuses, avec des hordes, des meutes et des boss.
      if (banner && (banner.life -= dt) <= 0) banner = null;
      if ((spawnIn -= dt) <= 0 && (!arena || arena.angry)) {
        spawnIn = 1 / Math.min(clock > 420 ? 18 : 11, .9 + clock / 38);
        if (foes.length < 150) {
          const open = Object.keys(KINDS).filter(k => !KINDS[k].boss && !KINDS[k].horde && clock >= (KINDS[k].from || 0));
          const kind = Math.random() < .5 ? 'marcheur' : open[Math.floor(Math.random() * open.length)];
          spawn(kind, null, clock > 90 && Math.random() < .008);
        }
      }
      if (!arena && (waveIn -= dt) <= 0) {
        waveIn = 35;
        const dogs = waves++ % 2 === 0;
        banner = dogs ? { title: 'MEUTE !', text: 'Des chiens foncent sur toi', color: '#f97316', life: 2.6 } : { title: 'HORDE !', text: 'Ils t’encerclent, perce un trou', color: '#ff2d55', life: 2.6 };
        if (dogs) pack = { side: Math.random() < .5 ? -1 : 1, wait: 1.5, left: 3 };
        else {
          const n = Math.min(45, 10 + Math.floor(clock / 12));
          for (let i = 0; i < n && foes.length < 180; i++) spawn('enrage', { x: hero.x + Math.cos(i / n * TAU) * 370, y: hero.y + Math.sin(i / n * TAU) * 370 });
        }
        game.tone(dogs ? 500 : 140, dogs ? 900 : 60, .6, .3, 'sawtooth'); game.buzz(150);
      }
      // La meute arrive en trois vagues, d'un côté, et traverse tout droit.
      if (pack && (pack.wait -= dt) <= 0) {
        const n = Math.min(12, 5 + Math.floor(clock / 60));
        for (let i = 0; i < n; i++) {
          const f = spawn('chien', { x: hero.x + pack.side * (260 + rand(0, 90)), y: hero.y + (i - n / 2) * 34 + rand(-12, 12) });
          f.run = -pack.side; f.speed = rand(190, 230);
        }
        game.tone(700, 250, .25, .25, 'square');
        if (--pack.left > 0) pack.wait = .9; else pack = null;
      }
      if (!arena && (bossIn -= dt) <= 0) {
        // Une cage se ferme : on ne sort plus tant que le boss n'est pas battu.
        const kind = BOSSES[bossCount % BOSSES.length];
        for (const f of foes) if (!f.K.boss) { burst(f.x, f.y, f.K.skin, 3); gems.push({ x: f.x, y: f.y, v: f.K.xp, pull: true }); f.dead = true; }
        arena = { x: hero.x, y: hero.y, t: 0 }; pack = null; spits = [];
        arena.boss = spawn(kind, { x: hero.x, y: hero.y - ARENA + 60 }); bossCount++;
        banner = { title: 'BOSS !', text: KINDS[kind].name, color: '#a855f7', life: 2.4 };
        game.tone(90, 50, 1, .3, 'sawtooth'); game.buzz(200);
      }
      if (arena) {
        arena.t += dt;
        if (!arena.angry && arena.t > 30) {   // tourner en rond ne suffit plus
          arena.angry = true; arena.boss.speed *= 1.45;
          banner = { title: 'IL S’ÉNERVE !', text: 'Les zombies reviennent', color: '#ff2d55', life: 2.4 }; game.tone(120, 60, .8, .3, 'sawtooth');
        }
        keep(hero, 12); keep(arena.boss, arena.boss.r);
        if (arena.boss.dead) {
          arena = null; bossIn = 55; waveIn = Math.max(waveIn, 8);
          for (let i = 0; i < 16; i++) spawn('marcheur', { x: hero.x + Math.cos(i / 16 * TAU) * rand(290, 360), y: hero.y + Math.sin(i / 16 * TAU) * rand(290, 360) });
        }
      }

      grid = new Map();
      for (const f of foes) { const k = Math.floor(f.x / 80) + ',' + Math.floor(f.y / 80); (grid.get(k) || grid.set(k, []).get(k)).push(f); }

      for (const f of foes) {
        if (f.dead) continue;
        f.hit = Math.max(0, f.hit - dt); f.saw = Math.max(0, f.saw - dt); f.slow = Math.max(0, f.slow - dt); f.t += dt;
        if (f.burn > 0) { f.burn -= dt; f.hp -= f.burnDmg * dt; if (Math.random() < dt * 8) burst(f.x, f.y, '#ff6b35', 1, 30); if (f.hp <= 0) { die(f); continue; } }
        f.atk = Math.max(0, f.atk - dt);
        if (f.freeze > 0) { f.freeze -= dt; f.t -= dt; continue; }   // gelé : ni mouvement ni attaque
        if (f.ally > 0) {   // pantin : il attaque les siens puis s'effondre
          if ((f.ally -= dt) <= 0) { f.dead = true; burst(f.x, f.y, '#ff6fb0', 8); continue; }
          const t = closest(f.x, f.y, 240);
          if (t) { const k = Math.hypot(t.x - f.x, t.y - f.y) || 1; f.dx2 = t.x - f.x; if (k > f.r + t.r) { f.x += (t.x - f.x) / k * f.speed * 1.4 * dt; f.y += (t.y - f.y) / k * f.speed * 1.4 * dt; } else if (f.atk <= 0) { f.atk = .45; hurt(t, f.allyDmg, '#ff6fb0'); } }
          continue;
        }
        const bait = MAGIE.lure(f), to = bait || hero;
        let dx = to.x - f.x, dy = to.y - f.y;
        const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
        const d = Math.hypot(hero.x - f.x, hero.y - f.y) || 1;
        let v = f.speed * (f.slow ? .5 : 1);
        if (bait && dl < 14) v = 0;
        if (f.K.spit && d < 190) v = d < 130 ? -v * .6 : 0;
        if (f.run) {   // chien de meute : il ne tourne pas
          f.x += f.run * f.speed * (f.slow ? .5 : 1) * et; f.dx2 = f.run;
          if (d < f.r + 11) { f.atk = f.atk || .45; wound(f.K.dmg); }
          if (Math.abs(f.x - hero.x) > 520) f.dead = true;
          continue;
        }
        f.cd -= et;
        if (f.K.spit && f.cd <= 0 && d < 280) { f.cd = rand(2.6, 3.6); f.atk = .45; spits.push({ x: f.x, y: f.y, vx: dx * 150, vy: dy * 150, life: 3, dmg: f.K.dmg }); }
        if (f.K.boss === 'charge') {
          if (f.cd <= 0) { f.cd = 4.5; f.atk = .7; f.dash = 1.3; f.dx = dx; f.dy = dy; game.tone(200, 500, .5, .2, 'sawtooth'); }
          if (f.dash > 0) { f.dash -= et; dx = f.dx; dy = f.dy; v = f.dash > .6 ? 0 : 330; }   // il prévient, puis fonce
        } else if (f.K.boss === 'crache' && f.cd <= 0) {
          f.cd = 2.8; f.atk = .7; const n = 10 + Math.min(10, bossCount);
          for (let i = 0; i < n; i++) { const a = i / n * TAU + f.t; spits.push({ x: f.x, y: f.y, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130, life: 4, dmg: 9 }); }
        } else if (f.K.boss === 'appelle' && f.cd <= 0) {
          f.cd = 5; f.atk = .9;
          for (let i = 0; i < 6 && foes.length < 185; i++) spawn('coureur', { x: f.x + Math.cos(i) * 55, y: f.y + Math.sin(i) * 55 });
        }
        f.x += dx * v * et; f.y += dy * v * et; f.dx2 = dx;
        // Les zombies se poussent au lieu de se superposer.
        for (const o of near(f.x, f.y, 20)) if (o !== f && !o.K.boss) {
          const ex = o.x - f.x, ey = o.y - f.y, k = Math.hypot(ex, ey), min = (f.r + o.r) * .7;
          if (k < min && k > .01) { const push = (min - k) / k * .08; o.x += ex * push; o.y += ey * push; }
        }
        if (d < f.r + 11) { f.atk = f.atk || .45; wound(f.K.dmg * (f.elite ? 1.5 : 1)); if (f.K.boom) die(f); }
        // Trop loin : il revient de l'autre côté, pour ne pas traîner.
        if (d > 700 && !f.K.boss) { f.x = hero.x + dx * 440; f.y = hero.y + dy * 440; }
      }

      weapons(dt);

      for (const s of shots) {
        if (s.homing) { const t = closest(s.x, s.y, 200, s.seen); if (t) { const v = Math.hypot(s.vx, s.vy), a = Math.atan2(s.vy, s.vx), want = Math.atan2(t.y - s.y, t.x - s.x), na = a + clamp(Math.atan2(Math.sin(want - a), Math.cos(want - a)), -6 * dt, 6 * dt); s.vx = Math.cos(na) * v; s.vy = Math.sin(na) * v; } }
        if (s.pull) for (const f of near(s.x, s.y, s.pull)) if (!f.K.boss) { const k = Math.hypot(s.x - f.x, s.y - f.y) || 1; if (k < s.pull) { f.x += (s.x - f.x) / k * Math.min(k, 120 * dt); f.y += (s.y - f.y) / k * Math.min(k, 120 * dt); } }
        s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
        for (const f of near(s.x, s.y, 55)) {
          if (s.life <= 0 || s.seen.has(f) || Math.hypot(f.x - s.x, f.y - s.y) > f.r + s.r) continue;
          s.seen.add(f);
          MAGIE.hit(f, s);
          if (lv('givre')) f.slow = .5 + .4 * lv('givre');
          if (lv('brasier') || s.burn) { f.burn = 2; f.burnDmg = s.dmg * .2 * Math.max(1, lv('brasier')); }
          const crit = hurt(f, s.dmg, s.burn ? '#ff8a34' : undefined);
          GRIMOIRE.hit(f, s, crit);
          if (!s.noSplit && !s.magic && lv('instabilite') && Math.random() < .07 * lv('instabilite')) for (const d of [-.8, .8]) bullet(f.x, f.y, Math.atan2(s.vy, s.vx) + d, { dmg: s.dmg * .5, color: '#ffb347', magic: true, noSplit: true, pierce: 0, bounce: 0, life: .5 });
          const next = s.bounce > 0 && closest(f.x, f.y, 170, s.seen);
          if (next) { GRIMOIRE.bounced(f, next, s); s.bounce--; const a = Math.atan2(next.y - s.y, next.x - s.x); s.vx = Math.cos(a) * 400; s.vy = Math.sin(a) * 400; s.life = .6; s.dmg *= .75; }
          else if (s.pierce > 0) s.pierce--; else s.life = 0;
        }
      }
      shots = shots.filter(s => s.life > 0);
      // Résonance : les explosions mises en file, sans réaction en chaîne.
      if (echoes.length) { resonating = true; for (const e of echoes.splice(0, 5)) { explode(e.x, e.y, 42, e.v); slashes.push({ x: e.x, y: e.y, r: 46 * area(), a: 0, life: .25, max: .25, full: true, color: e.color }); } resonating = false; }
      for (const p of flames) { p.x += p.vx * dt; p.y += p.vy * dt; p.t += dt; }
      flames = flames.filter(p => p.t < p.max);
      strikes(dt);
      for (const p of slashes) p.life -= dt;
      slashes = slashes.filter(p => p.life > 0);
      for (const d of corpses) d.t += dt;
      corpses = corpses.filter(d => d.t < d.max);
      for (const b of booms) {
        b.t += dt;
        if (!b.back && b.t > .55) { b.back = true; b.seen.clear(); }
        if (b.back) { b.a = Math.atan2(hero.y - b.y, hero.x - b.x); if (Math.hypot(hero.x - b.x, hero.y - b.y) < 16) b.gone = true; }
        const v = b.back ? 340 : 360 * (1 - b.t);
        b.x += Math.cos(b.a) * v * dt; b.y += Math.sin(b.a) * v * dt;
        GRIMOIRE.boomerang(b);
        for (const f of near(b.x, b.y, 60)) if (!b.seen.has(f) && Math.hypot(f.x - b.x, f.y - b.y) < f.r + 15 + (b.fed || 0) * 4) { b.seen.add(f); hurt(f, b.dmg); }
      }
      booms = booms.filter(b => !b.gone && b.t < 4);
      for (const s of missiles) {
        const t = closest(s.x, s.y, 500);
        if (t) { const want = Math.atan2(t.y - s.y, t.x - s.x); s.a += clamp(Math.atan2(Math.sin(want - s.a), Math.cos(want - s.a)), -5 * dt, 5 * dt); }
        s.speed = Math.min(380, s.speed + 400 * dt); s.x += Math.cos(s.a) * s.speed * dt; s.y += Math.sin(s.a) * s.speed * dt; s.life -= dt;
        if (s.life <= 0 || (t && Math.hypot(t.x - s.x, t.y - s.y) < t.r + 8)) { s.gone = true; explode(s.x, s.y, s.r, s.dmg); }
      }
      missiles = missiles.filter(s => !s.gone);
      for (const z of zones) {
        z.life -= dt;
        if (z.type === 'feu' && (z.tick -= dt) <= 0) { z.tick = .4; for (const f of near(z.x, z.y, z.r + 45)) if (Math.hypot(f.x - z.x, f.y - z.y) < z.r + f.r * .5) hurt(f, z.dmg); }
      }
      for (const z of zones) if (z.life <= 0 && z.type === 'feu') GRIMOIRE.poolEnded(z);
      zones = zones.filter(z => z.life > 0);
      for (const s of spits) {
        s.x += s.vx * et; s.y += s.vy * et; s.life -= et;
        if (s.life > 0 && Math.hypot(hero.x - s.x, hero.y - s.y) < 15) { if (!GRIMOIRE.blocks()) wound(s.dmg); s.life = 0; }
      }
      spits = spits.filter(s => s.life > 0);
      foes = foes.filter(f => !f.dead);

      const magnet = 95 * me.magnet * (1 + .5 * lv('aimant'));
      for (const g of gems) {
        const d = Math.hypot(hero.x - g.x, hero.y - g.y) || 1;
        if (d < magnet) g.pull = true;
        if (g.pull) { g.x += (hero.x - g.x) / d * 420 * dt; g.y += (hero.y - g.y) / d * 420 * dt; }
        if (d < 18) { g.gone = true; xp += g.v * me.xp; MAGIE.crystal(); game.tone(900, 1500, .04, .04, 'triangle'); }
      }
      gems = gems.filter(g => !g.gone);
      if (gems.length > 220) { const old = gems.splice(0, 60); gems.push({ x: old[0].x, y: old[0].y, v: old.reduce((s, g) => s + g.v, 0) }); }
      for (const it of items) {
        if (Math.hypot(hero.x - it.x, hero.y - it.y) > 26) continue;
        it.gone = true; game.tone(600, 1400, .2, .2);
        if (it.type === 'soin') { heal(hero.max * .4); say(hero.x, hero.y - 30, '+ VIE', '#38e05a', 22); }
        else if (it.type === 'aimant') gems.forEach(g => g.pull = true);
        else if (it.type === 'bombe') { shake = .5; for (const f of near(hero.x, hero.y, 420)) hurt(f, f.K.boss ? f.max * .1 : f.max, '#ff9d2e'); burst(hero.x, hero.y, '#ffd23f', 60, 420); }
        else offer('COFFRE !');
        if (choice) break;
      }
      items = items.filter(it => !it.gone);

      for (const p of sparks) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
      sparks = sparks.filter(p => p.life > 0);
      for (const t of texts) { t.y -= 34 * dt; t.life -= dt; }
      texts = texts.filter(t => t.life > 0);
      for (const b of bolts) b.life -= dt;
      bolts = bolts.filter(b => b.life > 0);

      if (hero.hp <= 0) { finish(); return; }
      if (clock - keptAt > 2 || clock < keptAt) keepRun();
      if (!choice && xp >= need()) { xp -= need(); level++; offer(`NIVEAU ${level} !`); }
    },
    down(x, y) {
      if (choice) {
        if (choice.info) { if (choice.page + 1 < choice.pages) choice.page++; else choice.info = null; return; }
        if (choice.confirm !== undefined) {
          if (x > 60 && x < 300 && y > 470 && y < 518) pick(choice.confirm);
          else if (x > 60 && x < 300 && y > 526 && y < 568) choice.confirm = undefined;
          return;
        }
        const base = baseKeys(hero.weapons, hero.fused);
        for (const [rowY, keys, extra] of [[ROW_A, [...base, ...actives(hero.weapons, hero.magic, hero.fused)], base.length], [ROW_P, passives(hero.powers, hero.magic, hero.fused), 0]]) if (Math.abs(y - rowY) < 21) { const cell = cellWidth(extra), i = Math.floor((x - 180) / cell + (SLOTS + extra) / 2); if (keys[i]) { choice.info = keys[i]; choice.page = 0; } return; }
        if (y >= CARD_Y && y < CARD_Y + CARD_H * 3 && x > 14 && x < 346) choose(Math.floor((y - CARD_Y) / CARD_H));
        else if (y > 502 && y < 556 && x > 90 && x < 270) reroll();
        return;
      }
      const tp = MAGIE.teleport(), { x: vx, y: vy, h } = game.view;
      if (tp && Math.hypot(x - (44 - vx), y - (h - vy - 140)) < 36) { MAGIE.blink(); return; }
      if (MAGIE.tap(x, y)) return;
      stick = { ox: x, oy: y, x, y };
    },
    move(x, y) {
      if (!stick) return;
      stick.x = x; stick.y = y;
      const d = Math.hypot(x - stick.ox, y - stick.oy);
      if (d > 45) { stick.ox = x - (x - stick.ox) / d * 45; stick.oy = y - (y - stick.oy) / d * 45; }
    },
    up() { stick = null; },
    press(code) { keys[code] = true; if (code.startsWith('Digit')) choose(+code[5] - 1); if (code === 'KeyR') reroll(); if (code === 'Space' && !choice) MAGIE.blink(); },
    release(code) { if (keys) keys[code] = false; },
    draw(c) {
      const { x, y, w, h } = game.view;
      const jx = shake ? rand(-5, 5) * Math.min(1, shake * 4) : 0, jy = shake ? rand(-5, 5) * Math.min(1, shake * 4) : 0;
      const ox = 180 - hero.x + jx, oy = 320 - hero.y + jy;
      c.fillStyle = '#1b2233'; c.fillRect(-x, -y, w, h);
      ground(c, ox, oy, -x, -y, w, h);
      c.save(); c.translate(ox, oy);
      const disc = (px, py, r, fill, line) => { c.fillStyle = fill; c.beginPath(); c.arc(px, py, r, 0, TAU); c.fill(); if (line) { c.strokeStyle = '#12061f'; c.lineWidth = line; c.stroke(); } };
      const seen = o => Math.abs(o.x - hero.x - 0) < w / 2 + 60 && Math.abs(o.y - hero.y) < h / 2 + 60;
      for (const d of decals) { const age = clock - d.born; if (age > 6) continue; c.globalAlpha = .45 * (1 - age / 6); c.fillStyle = '#5a1420'; c.beginPath(); c.ellipse(d.x, d.y, d.r, d.r * .4, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
      MAGIE.drawGround(c); SORTS.drawGround(c); GRIMOIRE.drawGround(c);
      for (const z of zones) {
        if (z.type === 'feu') {
          disc(z.x, z.y, z.r, '#ff6b3544');
          for (let i = 0; i < 8; i++) { const a = i * 2.4, k = (i % 4 + 1) / 5; disc(z.x + Math.cos(a) * z.r * k, z.y + Math.sin(a) * z.r * k - Math.abs(Math.sin(clock * 9 + i)) * 7, 6 + (i % 3) * 2, i % 2 ? '#ffd23f' : '#ff6b35'); }
        } else { c.globalAlpha = z.life / z.max; disc(z.x, z.y, z.r * (1.2 - z.life / z.max * .5), '#ffb347'); disc(z.x, z.y, z.r * .5, '#fff3c4'); c.globalAlpha = 1; }
      }
      const aura = hero.weapons.aura;
      if (aura) { const r = auraSize() + Math.sin(clock * 6) * 2; disc(hero.x, hero.y, r, aura.evo ? '#8ff3ff22' : '#a066ff22'); c.strokeStyle = aura.evo ? '#8ff3ffaa' : '#c4a5ff88'; c.lineWidth = 3; c.stroke(); }
      for (const g of gems) if (seen(g)) {
        const big = g.v >= 20 ? 8 : g.v >= 5 ? 6.5 : 4.5;
        c.fillStyle = g.v >= 20 ? '#ff3d7f' : g.v >= 5 ? '#38e05a' : '#22c8ff';
        c.beginPath(); c.moveTo(g.x, g.y - big - 2); c.lineTo(g.x + big, g.y); c.lineTo(g.x, g.y + big + 2); c.lineTo(g.x - big, g.y); c.closePath(); c.fill();
        c.strokeStyle = '#12061f'; c.lineWidth = 1.5; c.stroke();
      }
      for (const it of items) {
        const bob = Math.sin(clock * 5) * 3;
        disc(it.x, it.y + 2, 17, '#fff3', 0);
        if (it.type === 'soin') icon(c, 'soin', it.x, it.y + bob, 30);
        else if (it.type === 'aimant') icon(c, 'aimant', it.x, it.y + bob, 28);
        else if (it.type === 'bombe') { disc(it.x, it.y + bob + 2, 11, '#2b2440', 2.5); disc(it.x + 7, it.y + bob - 10, 4, '#ff9d2e'); }
        else { c.fillStyle = '#b7791f'; c.strokeStyle = '#12061f'; c.lineWidth = 3; c.beginPath(); c.roundRect(it.x - 16, it.y - 12 + bob, 32, 24, 5); c.fill(); c.stroke(); c.fillStyle = '#ffd23f'; c.fillRect(it.x - 16, it.y - 3 + bob, 32, 5); c.fillRect(it.x - 3, it.y - 5 + bob, 7, 10); }
      }
      // La cage du boss : poteaux et grillage.
      if (arena) {
        const n = 36, drop = Math.max(0, 1 - arena.t * 3) * 60;
        const post = i => [arena.x + Math.cos(i / n * TAU) * (ARENA + 6), arena.y + Math.sin(i / n * TAU) * (ARENA + 6) - drop];
        c.strokeStyle = '#ff2d5533'; c.lineWidth = 16; c.beginPath(); c.arc(arena.x, arena.y, ARENA + 6, 0, TAU); c.stroke();
        for (const h of [0, -12, -24]) { c.strokeStyle = '#94a3b8'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i <= n; i++) { const [px, py] = post(i); i ? c.lineTo(px, py + h) : c.moveTo(px, py + h); } c.stroke(); }
        c.lineWidth = 1.2; c.strokeStyle = '#94a3b899';
        for (let i = 0; i < n; i++) { const [ax, ay] = post(i), [bx, by] = post(i + 1); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by - 24); c.moveTo(bx, by); c.lineTo(ax, ay - 24); c.stroke(); }
        for (let i = 0; i < n; i += 2) { const [px, py] = post(i); c.fillStyle = '#475569'; c.strokeStyle = '#12061f'; c.lineWidth = 2; c.beginPath(); c.roundRect(px - 4, py - 34, 8, 38, 3); c.fill(); c.stroke(); disc(px, py - 35, 3.5, i % 4 ? '#ff2d55' : '#ffd23f'); }
      }
      // Ceux qui tombent : ils basculent en arrière et s'écrasent.
      for (const d of corpses) {
        if (!seen(d)) continue;
        const F = ART.frames(KINDS[d.kind]), k = d.t / d.max, size = F.size * d.r / KINDS[d.kind].r * 1.15;
        c.save(); c.translate(d.x, d.y + d.r * 1.4); if (d.flip) c.scale(-1, 1);
        c.globalAlpha = 1 - k * k; c.rotate(-Math.min(1, k * 1.8) * (KINDS[d.kind].look === 'chien' ? .25 : 1.45)); c.scale(1 + k * .15, 1 - k * (KINDS[d.kind].look === 'chien' ? .8 : .35));
        c.drawImage(k < .14 ? F.flash[0] : F.walk[1], -size / 2, -size / 2 - d.r * 1.4, size, size); c.restore(); c.globalAlpha = 1;
      }
      // Les zombies du fond d'abord.
      for (const f of [...foes].sort((a, b) => a.y - b.y)) {
        if (!seen(f)) continue;
        const F = ART.frames(f.K), step = Math.floor(f.t * (f.run ? 15 : 3 + f.speed / 11)) % 6, size = F.size * f.r / f.K.r * 1.15;
        const span = f.K.boss ? .9 : .45, img = f.hit ? F.flash[step] : f.atk > 0 ? F.atk[Math.min(3, Math.floor(Math.max(0, 1 - f.atk / span) * 4))] : F.walk[step];
        if (f.dash > .6) { c.strokeStyle = '#ff3d7f88'; c.lineWidth = f.r * 1.4; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x + f.dx * 260, f.y + f.dy * 260); c.stroke(); }
        c.fillStyle = '#0006'; c.beginPath(); c.ellipse(f.x, f.y + f.r * 1.42, f.r, f.r * .32, 0, 0, TAU); c.fill();
        if (f.elite) disc(f.x, f.y, f.r * 1.55, '#ffd23f33');
        if (f.K.horde) disc(f.x, f.y, f.r * 1.4, '#ff2d5530');
        if (f.ally) disc(f.x, f.y, f.r * 1.5, '#ff6fb055');
        if (f.run) { c.strokeStyle = '#f9731688'; c.lineWidth = 3; c.beginPath(); for (const k of [-6, 3, 12]) { c.moveTo(f.x - f.run * 24, f.y + k); c.lineTo(f.x - f.run * 46, f.y + k); } c.stroke(); }
        c.save(); c.translate(f.x + (f.hit ? rand(-1.5, 1.5) : 0), f.y); if (f.dx2 < 0) c.scale(-1, 1); c.drawImage(img, -size / 2, -size / 2, size, size); c.restore();
        if (f.slow || f.freeze > 0) disc(f.x, f.y, f.r, '#8ff3ff44');
        if (f.ally) { c.strokeStyle = '#ff6fb0'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(f.x, f.y - f.r); c.lineTo(f.x, f.y - f.r * 3.4); c.stroke(); disc(f.x, f.y - f.r * 3.4, 3, '#ff6fb0'); }
        if (f.curse) { disc(f.x, f.y - f.r * 2, 7, '#7a3fbf', 2); disc(f.x - 2.5, f.y - f.r * 2 - 1, 1.6, '#fff'); disc(f.x + 2.5, f.y - f.r * 2 - 1, 1.6, '#fff'); }
        if (f.elite) { c.fillStyle = '#12061f'; c.fillRect(f.x - f.r, f.y - f.r * 2.5, f.r * 2, 5); c.fillStyle = '#ffd23f'; c.fillRect(f.x - f.r, f.y - f.r * 2.5, f.r * 2 * Math.max(0, f.hp / f.max), 5); }
      }
      for (const s of shots) {
        const a = Math.atan2(s.vy, s.vx);
        if (s.kind === 'orbe') { disc(s.x, s.y, s.r + 6 + Math.sin(clock * 14) * 2, '#9b6bff44'); disc(s.x, s.y, s.r, '#7b46d4', 2); disc(s.x, s.y, s.r * .5, '#0b0618'); c.strokeStyle = '#e9d5ff'; c.lineWidth = 2; c.beginPath(); c.arc(s.x, s.y, s.r + 3, clock * 9, clock * 9 + 2.4); c.stroke(); }
        else if (s.kind === 'fleche' || s.kind === 'oiseau') { c.save(); c.translate(s.x, s.y); c.rotate(a); c.strokeStyle = s.color + '66'; c.lineWidth = 6; c.beginPath(); c.moveTo(-22, 0); c.lineTo(0, 0); c.stroke(); c.fillStyle = s.color; c.strokeStyle = '#12061f'; c.lineWidth = 1.5; c.beginPath(); if (s.kind === 'oiseau') { c.moveTo(9, 0); c.lineTo(-4, -11 - Math.sin(clock * 20) * 3); c.lineTo(-2, 0); c.lineTo(-4, 11 + Math.sin(clock * 20) * 3); } else { c.moveTo(9, 0); c.lineTo(-2, -5); c.lineTo(1, 0); c.lineTo(-2, 5); } c.closePath(); c.fill(); c.stroke(); c.restore(); }
        else if (s.kind === 'croissant') { c.save(); c.translate(s.x, s.y); c.rotate(a); c.strokeStyle = s.color; c.lineWidth = 6; c.beginPath(); c.arc(-8, 0, 16, -1.2, 1.2); c.stroke(); c.restore(); }
        else { if (s.trail) { c.strokeStyle = s.color + '88'; c.lineWidth = s.r; c.beginPath(); c.moveTo(s.x - s.vx * .06, s.y - s.vy * .06); c.lineTo(s.x, s.y); c.stroke(); } disc(s.x - s.vx * .018, s.y - s.vy * .018, s.r * .7, s.color + '66'); disc(s.x, s.y, s.r, s.color, 1.5); }
      }
      for (const s of spits) disc(s.x, s.y, 7 + Math.sin(clock * 20) * 1, '#a3e635', 2.5);
      for (const b of booms) icon(c, 'boomerang', b.x, b.y, 34 + (b.fed || 0) * 7, clock * 22);
      for (const s of missiles) icon(c, 'missile', s.x, s.y, 24, s.a + Math.PI / 2);
      for (const b of blades) icon(c, 'scies', b.x, b.y, 30, clock * 14);
      if (!hero.ouch || Math.floor(hero.ouch * 14) % 2) {
        const step = hero.moving ? Math.sin(clock * 13) : 0, hy = hero.y - Math.abs(step) * 2.5;
        c.fillStyle = '#0007'; c.beginPath(); c.ellipse(hero.x, hero.y + 19, 15, 5, 0, 0, TAU); c.fill();
        c.strokeStyle = '#22d3ee88'; c.lineWidth = 2; c.beginPath(); c.ellipse(hero.x, hero.y + 19, 19, 7, 0, 0, TAU); c.stroke();
        const key = Object.keys(hero.weapons).find(k => ARMES.LIST[k]), W = hero.weapons[key];
        // L'arme passe derrière le survivant quand il vise vers le haut.
        const inHand = () => { c.save(); c.translate(hero.x + Math.cos(hero.aim) * 9, hy + 6 + Math.sin(hero.aim) * 7); const left = Math.cos(hero.aim) < 0; c.rotate(hero.aim); c.scale(1.15, left ? -1.15 : 1.15); ARMES.draw(c, key, { evo: W.evo, kick: hero.kick, time: clock, spin: W.spin || 0, hand: me.look.skin }); c.restore(); };
        if (Math.sin(hero.aim) < -.5) inHand();
        c.save(); c.translate(hero.x, hy); if (hero.face < 0) c.scale(-1, 1); ART.survivor(c, 0, 0, me.look, step, 1.05); c.restore();
        if (Math.sin(hero.aim) >= -.5) inHand();
        if (key === 'gatling' && W.heat > .05) {   // jauge de chaleur au-dessus du survivant
          c.fillStyle = '#111024'; c.fillRect(hero.x - 20, hy - 34, 40, 7);
          c.fillStyle = W.hot ? '#ff4d57' : W.heat > .7 ? '#ff8a34' : '#ffd23f'; c.fillRect(hero.x - 18, hy - 32.5, 36 * W.heat, 4);
          if (W.hot) game.text('SURCHAUFFE', hero.x, hy - 39, 11, '#ff4d57');
        }
      }
      if (hero.weapons.drone) for (const d of drones()) icon(c, 'drone', d.x, d.y, 22);
      if (hero.glow) {   // pouvoir pris : halo doré et étincelles qui montent
        const k = 1 - hero.glow / .8;
        c.globalAlpha = 1 - k; c.strokeStyle = '#ffd23f'; c.lineWidth = 5;
        for (const r of [18 + k * 70, 10 + k * 42]) { c.beginPath(); c.arc(hero.x, hero.y, r, 0, TAU); c.stroke(); }
        for (let i = 0; i < 10; i++) disc(hero.x + Math.cos(i * 2.4) * (18 + i % 3 * 8), hero.y + 18 - k * (50 + i % 4 * 14), 3.5, i % 2 ? '#fff3c4' : '#ffd23f');
        c.globalAlpha = 1;
      }
      MAGIE.drawOver(c); SORTS.drawOver(c); GRIMOIRE.drawOver(c);
      // cône de feu et coups de sabre
      for (const p of flames) { const k = p.t / p.max; c.globalAlpha = 1 - k * k; disc(p.x, p.y, 4 + k * 11, k < .3 ? (p.blue ? '#e8fbff' : '#fff3a0') : k < .65 ? (p.blue ? '#4ddcff' : '#ff9d2e') : (p.blue ? '#2b6fc9' : '#d9361f')); }
      c.globalAlpha = 1;
      for (const p of slashes) {
        const k = 1 - p.life / p.max; c.globalAlpha = p.life / p.max; c.strokeStyle = p.color; c.lineCap = 'round';
        if (p.cut) {   // ruée : une traînée jusqu'à la cible, puis une entaille en travers
          c.lineWidth = 9 * (1 - k) + 1; c.beginPath(); c.moveTo(p.from.x + (p.x - p.from.x) * k, p.from.y + (p.y - p.from.y) * k); c.lineTo(p.x, p.y); c.stroke();
          c.save(); c.translate(p.x, p.y); c.rotate(p.a + 1.1);
          for (const [color, wide] of [[p.color, 7], ['#fff', 3]]) { c.fillStyle = color; c.beginPath(); c.moveTo(-p.r * 1.3, 0); c.quadraticCurveTo(0, -wide * 1.6, p.r * 1.3, 0); c.quadraticCurveTo(0, wide * .5, -p.r * 1.3, 0); c.fill(); }
          c.restore(); c.globalAlpha = 1; c.lineCap = 'butt'; continue;
        }
        const from = p.full ? 0 : p.a - 2.4 + k * 2.2, to = p.full ? TAU : from + 4.2, px = p.full ? p.x : hero.x, py = p.full ? p.y : hero.y;
        c.lineWidth = 14 * (1 - k) + 2; c.beginPath(); c.arc(px, py, p.r * (p.full ? .4 + k * .6 : .86), from, to); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); c.globalAlpha = 1; c.lineCap = 'butt';
      }
      // Barre de vie sous le survivant.
      c.fillStyle = '#1a162c'; c.fillRect(hero.x - 23, hero.y + 27, 46, 8); c.fillStyle = hero.hp / hero.max < .3 ? '#ff4d57' : '#b0f247'; c.fillRect(hero.x - 21, hero.y + 29, 42 * clamp(hero.hp / hero.max, 0, 1), 4);
      for (const b of bolts) {
        for (const [color, width] of [[b.color || '#22c8ff', 6], ['#fff', 2]]) {
          c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(b.x1, b.y1);
          for (let i = 1; i < 5; i++) c.lineTo(b.x1 + (b.x2 - b.x1) * i / 5 + rand(-9, 9), b.y1 + (b.y2 - b.y1) * i / 5 + rand(-9, 9));
          c.lineTo(b.x2, b.y2); c.stroke();
        }
      }
      for (const p of sparks) { c.fillStyle = p.color; c.fillRect(p.x - 2.5, p.y - 2.5, 5, 5); }
      for (const t of texts) game.text(t.s, t.x, t.y, t.size, t.color);
      c.restore();

      // Un peu de nuit sur les bords.
      const night = c.createRadialGradient(180, 320, 190, 180, 320, Math.max(w, h) * .68);
      night.addColorStop(0, '#0b081800'); night.addColorStop(1, '#0b0818aa');
      c.fillStyle = night; c.fillRect(-x, -y, w, h);
      if (MAGIE.overlay()) { c.fillStyle = MAGIE.overlay(); c.fillRect(-x, -y, w, h); }
      if (hero.ouch > .3 && !choice) { c.fillStyle = '#ff002214'; c.fillRect(-x, -y, w, h); }
      if (stick) { c.strokeStyle = '#ffffff55'; c.lineWidth = 3; c.beginPath(); c.arc(stick.ox, stick.oy, 45, 0, TAU); c.stroke(); disc(stick.x, stick.y, 18, '#ffffff88'); }

      // Interface : bandeau du haut, compteur, armes en bas.
      c.fillStyle = '#1b1930'; c.fillRect(-x, -y, w, 62);
      game.text(`NIV. ${level}`, 14 - x, 30 - y, 17, '#b0f247', 'left');
      game.text(clockText(), 180, 33 - y, 24);
      c.fillStyle = '#111024'; c.beginPath(); c.roundRect(14 - x, 46 - y, w - 28, 8, 4); c.fill();
      c.fillStyle = '#4ddcff'; c.beginPath(); c.roundRect(14 - x, 46 - y, (w - 28) * Math.min(1, xp / need()), 8, 4); c.fill();
      c.fillStyle = '#1b1930dd'; c.beginPath(); c.roundRect(10 - x, 70 - y, 104, 24, 8); c.fill();
      game.text(`${kills} éliminés`, 62 - x, 87 - y, 13);
      const tile = (key, px, py, size, mark, gold) => {
        c.fillStyle = gold ? '#8a5a1ddd' : '#34344fdd'; c.strokeStyle = '#111024'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(px - size / 2, py - size / 2, size, size, 7); c.fill(); c.stroke();
        icon(c, key, px, py, size * .72); game.text(mark, px + size / 2 - 5, py + size / 2 - 1, 11, '#ffcf45');
      };
      const hud = (keys, py, size) => keys.forEach((key, i) => { const d = describe(key); tile(key, w - x - size / 2 - 8 - i * (size + 3), py, size, d.special ? '★' : d.level, d.special); });
      const up = [...baseKeys(hero.weapons, hero.fused), ...actives(hero.weapons, hero.magic, hero.fused)];
      hud(up, h - y - 28, Math.min(34, Math.floor((w - 16) / Math.max(1, up.length)) - 3));
      hud(passives(hero.powers, hero.magic, hero.fused), h - y - 66, 26);
      const tp = MAGIE.teleport();
      if (tp) {
        const px = 44 - x, py = h - y - 140;
        disc(px, py, 29, tp.charges ? '#8a6a1fee' : '#34344fdd', 3); icon(c, 'teleport', px, py, 34);
        game.text(tp.charges ? (tp.charges > 1 ? '×2' : '') : Math.ceil(tp.wait), px + 18, py + 24, 14, '#ffcf45');
      }
      const boss = foes.find(f => f.K.boss);
      if (boss) {
        game.text(boss.K.name, 180, 116 - y, 16, '#ff6f9c');
        c.fillStyle = '#111024'; c.fillRect(60, 121 - y, 240, 11); c.fillStyle = '#ff4d7f'; c.fillRect(62, 123 - y, 236 * clamp(boss.hp / boss.max, 0, 1), 7);
        const bx = boss.x - hero.x, by = boss.y - hero.y;
        if (Math.abs(bx) > 180 || Math.abs(by) > 300) { const a = Math.atan2(by, bx); game.text('!', 180 + Math.cos(a) * 150, 320 + Math.sin(a) * 250, 36, '#ff3d7f'); }
      } else if (bossIn < 6) game.text(`BOSS DANS ${Math.ceil(bossIn)}`, 180, 120 - y, 18, '#ff6f9c');
      if (pack) for (let i = 0; i < 5; i++) game.text(pack.side < 0 ? '»' : '«', 180 + pack.side * (160 + Math.sin(clock * 12) * 6), 220 + i * 55, 40, '#f97316');
      if (banner && !choice) {
        c.fillStyle = banner.color + 'dd'; c.fillRect(-x, 150, w, 78);
        c.fillStyle = '#12061f'; for (let i = -x; i < w - x; i += 28) { c.fillRect(i, 150, 14, 7); c.fillRect(i + 14, 221, 14, 7); }
        game.text(banner.title, 180, 196, 42); game.text(banner.text, 180, 217, 15);
      }

      if (choice) {
        c.fillStyle = '#15132aee'; c.fillRect(-x, -y, w, h);
        game.text(choice.title, 180, 108, 38);
        game.text('Choisis une amélioration', 180, 138, 16, '#ffcf45');
        choice.list.forEach((card, i) => {
          const top = CARD_Y + i * CARD_H, color = ['#c3c4e0', '#4ddcff', '#c58bff', '#ffcf45'][card.tier];
          const fill = card.type === 'fusion' ? '#8a4a1d' : card.type === 'evo' ? '#663a80' : card.type === 'magic' ? '#3d3566' : '#34344f';
          c.globalAlpha = choice.wait > 0 ? .7 : 1;
          c.fillStyle = fill; c.strokeStyle = card.tier === 3 ? '#ffcf45' : '#111024'; c.lineWidth = card.tier === 3 ? 3.5 : 3;
          c.beginPath(); c.roundRect(20, top, 320, CARD_H - 12, 14); c.fill(); c.stroke();
          icon(c, card.key, 62, top + 50, 58);
          c.textAlign = 'left'; c.textBaseline = 'alphabetic';
          c.fillStyle = color; c.font = '12px "Lilita One", sans-serif'; c.fillText(card.tag, 106, top + 25);
          c.fillStyle = '#fff'; c.font = '20px "Lilita One", sans-serif'; c.fillText(card.name, 106, top + 50, 224);
          c.fillStyle = '#dcdcf0'; c.font = '12.5px "Lilita One", sans-serif';
          const body = card.type === 'fusion' ? `${MAGIE.FUSIONS[card.key].need.map(partName).join(' + ')}. Touche pour voir.` : card.text;
          let size = 12.5, rows = wrap(c, body, 222);
          while (rows.length > 2 && size > 9) { c.font = `${size -= .5}px "Lilita One", sans-serif`; rows = wrap(c, body, 222); }
          rows.forEach((r, k) => c.fillText(r, 106, top + 68 + k * (size + 2.5)));
          c.globalAlpha = 1;
        });
        c.fillStyle = hero.rerolls ? '#ffcf45' : '#5b5470'; c.strokeStyle = '#111024'; c.lineWidth = 4;
        c.beginPath(); c.roundRect(90, 504, 180, 40, 12); c.fill(); c.stroke();
        c.fillStyle = '#111024'; c.textAlign = 'center'; c.font = '18px "Lilita One", sans-serif'; c.fillText(`Relancer (${hero.rerolls})`, 180, 530);
        const base = baseKeys(hero.weapons, hero.fused), A = actives(hero.weapons, hero.magic, hero.fused), P = passives(hero.powers, hero.magic, hero.fused);
        game.text(`ACTIVES ${A.length}/8`, 14, 555, 11, '#c58bff', 'left'); game.text('touche une icône', 346, 555, 10, '#8a86b0', 'right');
        slotRow(c, [...base, ...A], ROW_A, false, base.length); game.text(`PASSIVES ${P.length}/8`, 14, 603, 11, '#4ddcff', 'left'); slotRow(c, P, ROW_P, true);
        if (choice.info) {
          const d = describe(choice.info);
          c.fillStyle = '#0b0818ee'; c.fillRect(-x, -y, w, h);
          c.fillStyle = '#34344f'; c.strokeStyle = d.special ? '#ffcf45' : '#111024'; c.lineWidth = 3; c.beginPath(); c.roundRect(24, 110, 312, 420, 16); c.fill(); c.stroke();
          icon(c, d.key, 180, 165, 70); game.text(d.name, 180, 228, 24); game.text('★'.repeat(d.level) + '☆'.repeat(d.max - d.level), 180, 254, 18, '#ffd23f');
          c.textAlign = 'left'; c.font = '13px "Lilita One", sans-serif';
          // Les textes longs se répartissent sur plusieurs pages.
          const pages = [[]]; let ly = 284;
          for (const text of d.lines) {
            const rows = wrap(c, text, 276);
            if (ly + (rows.length - 1) * 16 > 515) { pages.push([]); ly = 284; }
            for (const r of rows) { pages[pages.length - 1].push([r, ly]); ly += 16; }
            ly += 7;
          }
          choice.pages = pages.length;
          c.fillStyle = '#dcdcf0';
          for (const [r, at] of pages[Math.min(choice.page || 0, pages.length - 1)]) c.fillText(r, 42, at);
          game.text((choice.page || 0) + 1 < pages.length ? `Touche pour la suite (${(choice.page || 0) + 1}/${pages.length})` : 'Touche pour fermer', 180, 558, 14, '#ffcf45');
        }
        if (choice.confirm !== undefined) {
          const card = choice.list[choice.confirm], F = MAGIE.FUSIONS[card.key];
          const after = { ...hero.fused, [card.key]: true }, gone = used(after);
          const lost = Object.entries(MAGIE.FUSIONS).filter(([id, f]) => !after[id] && f.need.some(n => F.need.some(m => m[1] === n[1]))).map(([, f]) => f.name);
          const a0 = actives(hero.weapons, hero.magic, hero.fused).length, a1 = actives(hero.weapons, hero.magic, after).length;
          const p0 = passives(hero.powers, hero.magic, hero.fused).length, p1 = passives(hero.powers, hero.magic, after).length;
          c.fillStyle = '#0b0818f2'; c.fillRect(-x, -y, w, h);
          c.fillStyle = '#5a3420'; c.strokeStyle = '#ffcf45'; c.lineWidth = 3; c.beginPath(); c.roundRect(24, 84, 312, 370, 16); c.fill(); c.stroke();
          icon(c, card.key, 180, 140, 78); game.text(F.name, 180, 208, 23);
          c.textAlign = 'center'; c.font = '13px "Lilita One", sans-serif';
          let ly = 232;
          const block = (text, color) => { c.fillStyle = color; for (const r of wrap(c, text, 280)) { c.fillText(r, 180, ly); ly += 16; } ly += 8; };
          block(F.need.map(partName).join(' + '), '#ffcf45');
          block(F.text, '#fff');
          block(`Places : actives ${a0} > ${a1}, passives ${p0} > ${p1}. Les effets des deux restent.`, '#b0f247');
          if (lost.length) block(`Tu ne pourras plus faire : ${lost.join(', ')}.`, '#ff9e9e');
          c.fillStyle = '#b0f247'; c.strokeStyle = '#111024'; c.lineWidth = 4; c.beginPath(); c.roundRect(60, 472, 240, 44, 12); c.fill(); c.stroke();
          c.fillStyle = '#34344f'; c.beginPath(); c.roundRect(60, 528, 240, 38, 12); c.fill(); c.stroke();
          game.text('FUSIONNER', 180, 502, 21, '#fff'); game.text('Retour', 180, 553, 16, '#fff');
        }
      }
    }
  };
  game = Arcade(rules);
  META.load(game);
  document.getElementById('quit').onclick = () => {
    if (game.mode === 'pause') { forget(); const earned = Math.round((coins + Math.floor(clock / 10)) * me.coins); META.finish({ earned, kills, level, seconds: clock, bosses, colosseAt, time: clockText() }); }
    game.home(); rules.reset();
  };
  document.getElementById('resume').onclick = resumeRun;
  // Une partie attend : « Nouvelle partie » demande un deuxième appui avant de l'effacer.
  let sure = 0;
  const playButton = document.getElementById('play');
  playButton.addEventListener('click', e => {
    if (game.mode !== 'menu' || !game.read('partie', null) || Date.now() - sure < 4000) return;
    sure = Date.now(); e.stopImmediatePropagation(); playButton.textContent = 'EFFACER L’ANCIENNE ?';
  }, true);
  const keepNow = () => { if (game.mode === 'run' || game.mode === 'pause') keepRun(); };
  addEventListener('pagehide', keepNow);
  document.addEventListener('visibilitychange', () => { if (document.hidden) keepNow(); });
  window.SURVIE = { choose, history, bossName: k => KINDS[k]?.name || k, finish, describe, baseKeys, actives, passives, cards, WEAPONS, POWERS, get counts() { return { shots: shots.length, flames: flames.length, corpses: corpses.length, ...SORTS.counts, grimoire: GRIMOIRE.counts }; }, give: (type, key, n = 1) => { for (let i = 0; i < n; i++) apply({ type, key }); }, get state() { return { hero, foes, shots, gems, items, kills, level, clock, choice, coins, arena, banner, mode: game.mode }; }, pick, keys: () => keys, step: dt => rules.step(dt) };
  game.start();
})();
