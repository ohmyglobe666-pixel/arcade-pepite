// Les 16 pouvoirs magiques et leurs 8 fusions. Cinq niveaux chacun :
// 1 déblocage, 2 puissance, 3 nouveau comportement, 4 fréquence ou portée, 5 transformation.
window.MAGIE = (() => {
  const TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const INK = '#1a162c', SLOTS = 6;

  const SKILLS = {
    pluie: { name: 'Pluie céleste', color: '#ff8a34', levels: ['Un météore tombe sur les zombies toutes les 6 s', 'Impacts plus puissants', 'Trois météores à la fois', 'Toutes les 4,5 s', 'Météores géants et sol en feu'] },
    dragon: { name: 'Dragon spectral', color: '#a58bff', levels: ['Un dragon crache des flammes sur les groupes', 'Flammes plus chaudes', 'Ses victimes continuent de brûler', 'Crache plus souvent et plus loin', 'Dragon adulte à double souffle'] },
    trounoir: { name: 'Trou noir', color: '#7b5cd6', levels: ['Aspire les zombies puis explose', 'Explosion plus forte', 'Blesse pendant l’aspiration', 'Plus large et plus souvent', 'Deux trous noirs à la fois'] },
    epees: { name: 'Épées spirituelles', color: '#4ddcff', levels: ['Deux épées foncent et reviennent', 'Lames plus tranchantes', 'Quatre épées qui enchaînent deux cibles', 'Attaquent plus souvent', 'Six épées dorées'] },
    prison: { name: 'Prison de glace', color: '#8fe9ff', levels: ['Gèle 3 zombies, la glace éclate', 'Éclats plus puissants', 'Gèle 6 zombies et projette des fragments', 'Toutes les 6 s', 'Gèle 10 zombies, grands cristaux'] },
    necro: { name: 'Nécromancie', color: '#8be04a', levels: ['10 % : un zombie revient en allié', 'Spectres plus forts', 'Ils explosent en disparaissant', '16 % de chances', 'Grands spectres tireurs'] },
    teleport: { name: 'Téléportation', color: '#ffcc33', levels: ['Double toucher : saut électrique (8 s)', 'Décharges plus fortes', 'Invulnérable après le saut', 'Plus loin, toutes les 6 s', 'Deux charges'] },
    clone: { name: 'Clone des ombres', color: '#5b4a8a', levels: ['Un double copie tes tirs (35 %)', 'Ses tirs font 45 %', 'Son contact blesse les zombies', 'Il te suit de plus près', 'Deux clones'] },
    temps: { name: 'Distorsion', color: '#dff9ff', levels: ['Ralentit les ennemis 3 s toutes les 12 s', 'Ralentissement plus fort', 'Ennemis ralentis : +25 % de dégâts', 'Toutes les 9 s', 'Temps presque arrêté pendant 4 s'] },
    fissure: { name: 'Fissure infernale', color: '#ff6b35', levels: ['Tes pas laissent de la lave', 'Lave plus brûlante', 'Elle entre en éruption avant de s’éteindre', 'Plus large et plus longue', 'Rivière de lave'] },
    tornade: { name: 'Tornade', color: '#4ddcff', levels: ['Une tornade aspire et projette', 'Vents plus violents', 'Deux tornades', 'Toutes les 7 s', 'Tornades géantes'] },
    malediction: { name: 'Malédiction', color: '#b06ae8', levels: ['Tes tirs et coups maudissent : la malédiction se propage', 'Maudits : +45 % de dégâts', 'Les maudits explosent', 'Maudit plus souvent', 'Se propage à 5 zombies'] },
    echo: { name: 'Écho', color: '#b88cff', levels: ['Une salve sur 5 se répète', 'Écho plus fort (65 %)', 'L’écho traverse un zombie de plus', 'Une salve sur 4', 'Double écho'] },
    leurre: { name: 'Leurre', color: '#c79bff', levels: ['En courant, tu laisses un double qui attire', 'Il attire de plus loin', 'Il explose à la fin', 'Toutes les 13 s', 'Dure 4 s, grosse explosion'] },
    surcharge: { name: 'Surcharge', color: '#4ddcff', levels: ['12 cristaux : onde électrique', 'Onde plus forte', 'Elle étourdit', 'Tous les 9 cristaux', 'Double onde'] },
    ronces: { name: 'Ronces', color: '#8be04a', levels: ['Quand tu es touché : 8 épines', 'Épines plus piquantes', 'Elles traversent les zombies', 'Recharge de 2 s', '16 épines'] }
  };

  // Ces pouvoirs prennent une place de compétence passive (défense, effets, renfort des attaques).
  for (const k of ['teleport', 'temps', 'malediction', 'echo', 'leurre', 'surcharge', 'ronces']) SKILLS[k].passive = true;

  // need : [type, clé] — s = magie niveau 5, w = arme niveau 5, p = pouvoir au maximum.
  const FUSIONS = {
    effondrement: { name: 'Effondrement cosmique', need: [['s', 'trounoir'], ['s', 'pluie']], text: 'Le trou noir aspire, puis une météorite géante l’écrase.' },
    tempete: { name: 'Dragon des tempêtes', need: [['s', 'dragon'], ['w', 'foudre']], text: 'Le dragon crache des éclairs qui rebondissent.' },
    armee: { name: 'Armée des ombres', need: [['s', 'necro'], ['s', 'clone']], text: 'Des soldats spectraux tirent avec toi.' },
    ouragan: { name: 'Ouragan infernal', need: [['s', 'tornade'], ['p', 'brasier']], text: 'Tornade enflammée qui laisse une traînée de feu.' },
    jugement: { name: 'Jugement polaire', need: [['s', 'epees'], ['p', 'givre']], text: 'Les épées gèlent, les zombies gelés explosent.' },
    mirage: { name: 'Mirage dimensionnel', need: [['s', 'teleport'], ['s', 'leurre']], text: 'Chaque saut laisse un clone explosif.' },
    pacte: { name: 'Pacte sanguin', need: [['s', 'malediction'], ['p', 'vampire']], text: 'Les maudits te soignent et projettent du sang.' },
    eruption: { name: 'Éruption volcanique', need: [['s', 'ronces'], ['s', 'fissure']], text: 'Être touché déclenche des jets de lave.' }
  };

  let A, t, ghosts, swords, meteors, holes, tornados, lava, fx, decoys, queue, trail, ringList, cd, moved, volleys, crystals, slowTime, charges, fill, taught, lastTap, step, curses;

  const L = k => A.hero.magic[k] || 0;
  const F = k => !!A.hero.fused[k];
  const power = k => (L(k) >= 2 ? 1.4 : 1) * A.damage();
  const later = (delay, run) => { if (queue.length < 80) queue.push({ at: t + delay, run }); };
  const around = (p, r) => A.near(p.x, p.y, r + 45).filter(f => dist(f, p) < r + f.r);

  // Le point où il y a le plus de zombies, parmi ceux qu'on voit.
  function cluster(range = 230) {
    const seen = A.foes.filter(f => !f.dead && Math.abs(f.x - A.hero.x) < range && Math.abs(f.y - A.hero.y) < range * 1.4);
    let best = null, score = -1;
    for (let i = 0; i < Math.min(14, seen.length); i++) {
      const f = seen[Math.floor(Math.random() * seen.length)], n = A.near(f.x, f.y, 70).length + (f.K.boss ? 6 : 0);
      if (n > score) { score = n; best = f; }
    }
    return best && { x: best.x, y: best.y };
  }

  function reset(api) {
    A = api; t = 0; ghosts = []; swords = []; meteors = []; holes = []; tornados = []; lava = []; fx = []; decoys = []; queue = []; trail = []; ringList = [];
    cd = {}; moved = 0; volleys = 0; crystals = 0; slowTime = 0; charges = 0; fill = 0; taught = 0; lastTap = { at: -9, x: 0, y: 0 }; step = { x: 0, y: 0 }; curses = 0;
  }

  // Un sort part : Encre de feu s'en sert (pas les simples contacts des clones).
  const ready = (key, every) => { if ((cd[key] ??= 1.2) > 0) return false; cd[key] = every * A.recharge(); if (!key.startsWith('clonehit')) window.GRIMOIRE?.cast(); return true; };
  const ring = (x, y, r, color, life = .35) => { if (ringList.length < 24) ringList.push({ x, y, r, color, life, max: life }); };

  function meteor(at, giant, delay = .8) {
    const n = L('pluie') || 5, r = (giant ? 120 : n >= 5 ? 88 : 58) * A.area();
    meteors.push({ x: at.x, y: at.y, r, t: delay, max: delay, giant, dmg: (giant ? 260 : 60) * power('pluie') });
  }
  function impact(m) {
    A.explode(m.x, m.y, m.r, m.dmg);
    ring(m.x, m.y, m.r * 1.25, '#ffcc33');
    if (lava.length < 60) lava.push({ x: m.x, y: m.y, r: m.r * .75, life: L('pluie') >= 5 ? 4 : 1.8, tick: 0, dmg: 9 * power('pluie') });
    if (m.giant) A.shake(.6);
  }

  function blink() {
    const n = L('teleport');
    if (!n || charges <= 0 || A.hero.hp <= 0) return false;
    const h = A.hero, from = { x: h.x, y: h.y }, len = n >= 4 ? 175 : 130;
    let { x, y } = step; if (!x && !y) x = h.face;
    const m = Math.hypot(x, y);
    charges--;
    h.x += x / m * len; h.y += y / m * len;
    A.keepInArena(h);
    for (const p of [from, { x: h.x, y: h.y }]) {
      ring(p.x, p.y, 75, '#ffcc33');
      for (const f of around(p, 70)) { A.hurt(f, 45 * power('teleport'), '#ffcc33'); if (!f.K.boss) f.freeze = Math.max(f.freeze, .6); }
    }
    A.bolt(from.x, from.y, h.x, h.y);
    window.GRIMOIRE?.teleported(from, { x: h.x, y: h.y });
    if (n >= 3) h.safe = Math.max(h.safe, 1);
    if (F('mirage')) decoys.push({ x: from.x, y: from.y, life: 2.5, boom: 110, dmg: 150 * A.damage(), explosive: true });
    A.tone(300, 1400, .18, .25, 'sawtooth'); A.buzz(30);
    return true;
  }
  function tap(x, y) {
    const double = t - lastTap.at < .32 && Math.hypot(x - lastTap.x, y - lastTap.y) < 70;
    lastTap = { at: double ? -9 : t, x, y };
    return double && blink();
  }

  function update(dt, move) {
    t += dt;
    const h = A.hero;
    if (move.x || move.y) step = move;
    for (const k in cd) cd[k] -= dt;
    for (let i = queue.length - 1; i >= 0; i--) if (queue[i].at <= t) queue.splice(i, 1)[0].run();
    trail.push({ x: h.x, y: h.y, aim: h.aim, face: h.face }); if (trail.length > 100) trail.shift();
    slowTime = Math.max(0, slowTime - dt);
    let n;

    if ((n = L('pluie')) && ready('pluie', n >= 4 ? 4.5 : 6)) {
      const count = n >= 3 ? 3 : 1;
      for (let i = 0; i < count; i++) later(i * .25, () => { const at = cluster(); if (at) meteor({ x: at.x + rand(-25, 25), y: at.y + rand(-25, 25) }); });
    }

    if ((n = L('dragon'))) {
      const d = dragonPos();
      if (ready('dragon', n >= 4 ? 1.2 : 1.6)) {
        const range = n >= 4 ? 190 : 145, at = cluster(range);
        if (at) {
          const aims = [Math.atan2(at.y - d.y, at.x - d.x)];
          if (n >= 5) aims.push(aims[0] + Math.PI * .7);
          for (const a of aims) {
            if (F('tempete')) {
              let from = d; const hit = new Set();
              for (let j = 0; j < 6; j++) {
                const next = A.closest(from.x, from.y, j ? 120 : range + 40, hit);
                if (!next) break;
                hit.add(next); A.bolt(from.x, from.y, next.x, next.y); A.hurt(next, 55 * power('dragon'), '#8fe9ff'); from = next;
              }
              break;
            }
            const spread = n >= 5 ? .65 : .5;
            fx.push({ type: 'cone', x: d.x, y: d.y, a, spread, range, life: .3, max: .3 });
            for (const f of around(d, range)) {
              const b = Math.atan2(f.y - d.y, f.x - d.x);
              if (Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))) > spread) continue;
              if (n >= 3) { f.burn = 2.5; f.burnDmg = 8 * power('dragon'); }
              A.hurt(f, 24 * power('dragon') * A.minion(), '#ff8a34');
            }
          }
          window.GRIMOIRE?.breath(d);
          A.tone(240, 80, .2, .06, 'sawtooth');
        }
      }
    }

    if ((n = L('trounoir')) && ready('trounoir', n >= 4 ? 7.5 : 10)) {
      for (let i = 0; i < (n >= 5 ? 2 : 1); i++) later(i * .5, () => {
        const at = cluster(); if (!at) return;
        holes.push({ x: at.x, y: at.y, r: (n >= 4 ? 145 : 112) * A.area(), life: 3, tick: 0 });
        A.tone(90, 30, 1.2, .2, 'sine');
      });
    }
    for (const o of holes) {
      o.life -= dt;
      const tick = n >= 3 && (o.tick -= dt) <= 0; if (tick) o.tick = .35;
      for (const f of around(o, o.r)) {
        const d = dist(o, f) || 1, k = (f.K.boss ? .12 : 1) * Math.min(d, 170 * dt) / d;
        f.x += (o.x - f.x) * k; f.y += (o.y - f.y) * k;
        if (tick) A.hurt(f, 8 * power('trounoir'));
      }
      if (o.life <= 0) {
        A.explode(o.x, o.y, o.r * .7, 70 * power('trounoir')); ring(o.x, o.y, o.r, '#a58bff', .5);
        if (F('effondrement')) meteor(o, true, .5);
      }
    }
    holes = holes.filter(o => o.life > 0);

    if ((n = L('epees'))) {
      const count = n >= 5 ? 6 : n >= 3 ? 4 : 2;
      while (swords.length < count) swords.push({ x: h.x, y: h.y, a: 0, mode: 'idle', wait: swords.length * .25, hits: new Set() });
      swords.forEach((s, i) => {
        const home = { x: h.x - h.face * (24 + (i % 3) * 11), y: h.y - 30 + Math.floor(i / 3) * 22 + (i % 3) * 6 + Math.sin(t * 3 + i) * 4 };
        if (s.mode === 'idle') {
          s.x += (home.x - s.x) * Math.min(1, dt * 12); s.y += (home.y - s.y) * Math.min(1, dt * 12); s.a = -Math.PI / 2;
          if ((s.wait -= dt) > 0) return;
          const target = A.closest(h.x + rand(-60, 60), h.y + rand(-60, 60), 250);
          if (target) { s.mode = 'go'; s.chain = n >= 3 ? 1 : 0; aimSword(s, target); }
          return;
        }
        if (s.mode === 'back') s.a = Math.atan2(home.y - s.y, home.x - s.x);
        s.x += Math.cos(s.a) * 520 * dt; s.y += Math.sin(s.a) * 520 * dt; s.left -= 520 * dt;
        for (const f of around(s, 14)) {
          if (s.hits.has(f)) continue;
          s.hits.add(f);
          if (F('jugement')) {
            if (f.freeze > 0 && !f.K.boss) { A.explode(f.x, f.y, 55, 55 * power('epees')); f.freeze = 0; }
            else if (f.K.boss) f.slow = 1.2; else f.freeze = 1.4;
          }
          A.hurt(f, 26 * power('epees'), F('jugement') ? '#8fe9ff' : undefined);
        }
        if (s.mode === 'go' && s.left <= 0) {
          const next = s.chain-- > 0 && A.closest(s.x, s.y, 170, s.hits);
          if (next) aimSword(s, next); else { s.mode = 'back'; s.hits.clear(); }
        } else if (s.mode === 'back' && dist(s, home) < 18) { s.mode = 'idle'; s.wait = n >= 4 ? 1 : 1.5; s.hits.clear(); }
      });
    }

    if ((n = L('prison')) && ready('prison', n >= 4 ? 6 : 8)) {
      const count = n >= 5 ? 10 : n >= 3 ? 6 : 3;
      const pool = A.foes.filter(f => !f.dead && dist(f, h) < 240).sort(() => Math.random() - .5).slice(0, count);
      for (const f of pool) {
        if (f.K.boss) f.slow = 2; else f.freeze = 2;
        fx.push({ type: 'ice', f, r: f.r * (n >= 5 ? 2 : 1.5), life: 2, max: 2 });
        later(2, () => {
          if (f.dead) return;
          ring(f.x, f.y, 46, '#8fe9ff');
          for (const o of around(f, 42)) A.hurt(o, 30 * power('prison'), '#8fe9ff');
          if (n >= 3) for (let i = 0; i < 6; i++) A.bullet(f.x, f.y, i * TAU / 6, { dmg: 10 * power('prison'), color: '#8fe9ff', pierce: 0, bounce: 0, magic: true, r: n >= 5 ? 7 : 4 });
        });
      }
      if (pool.length) A.tone(1200, 2200, .25, .12, 'triangle');
    }

    // Spectres alliés.
    for (const g of ghosts) {
      g.life -= dt;
      const target = A.closest(g.x, g.y, 260);
      const to = target || h, d = dist(g, to) || 1;
      if (d > 16) { g.x += (to.x - g.x) / d * 135 * dt; g.y += (to.y - g.y) / d * 135 * dt; }
      if (target && d < target.r + 22 && (g.hit -= dt) <= 0) { g.hit = .5; A.hurt(target, 16 * power('necro') * A.minion(), '#8be04a'); }
      if (target && (F('armee') || L('necro') >= 5) && (g.shoot -= dt) <= 0) {
        g.shoot = F('armee') ? .55 : 1.3;
        A.bullet(g.x, g.y, Math.atan2(target.y - g.y, target.x - g.x), { dmg: (F('armee') ? 20 : 11) * A.damage(), color: '#c79bff', magic: true, pierce: 0, bounce: 0 });
      }
      if (g.life <= 0 && L('necro') >= 3) { A.explode(g.x, g.y, 52, 30 * power('necro')); }
    }
    ghosts = ghosts.filter(g => g.life > 0);

    if ((n = L('teleport'))) {   // les charges reviennent une par une
      const max = n >= 5 ? 2 : 1;
      if (!taught) { taught = max; charges = max; }
      if (max > taught) { taught = max; charges++; }
      if (charges < max && (fill += dt) >= (n >= 4 ? 6 : 8)) { charges++; fill = 0; }
    }

    if ((n = L('clone'))) {
      for (const c of cloneList()) if (n >= 3 && ready('clonehit' + c.i, .5)) for (const f of around(c, 20)) A.hurt(f, 12 * power('clone'), '#a58bff');
    }

    if ((n = L('temps')) && ready('temps', n >= 4 ? 9 : 12)) { slowTime = n >= 5 ? 4 : 3; A.tone(900, 120, .7, .2, 'sine'); }

    if ((n = L('fissure')) && h.moving) {
      const last = lava.findLast(z => z.step);
      if (!last || dist(last, h) > 26) {
        const z = { x: h.x, y: h.y + 14, r: n >= 5 ? 30 : n >= 4 ? 22 : 16, life: n >= 4 ? 4 : 3, tick: 0, dmg: 6 * power('fissure'), step: true, a: rand(0, TAU) };
        if (lava.length < 60) lava.push(z);
      }
    }
    for (const z of lava) {
      z.life -= dt;
      if ((z.tick -= dt) <= 0) { z.tick = .45; for (const f of around(z, z.r)) A.hurt(f, z.dmg); }
      if (z.life <= 0 && z.step && L('fissure') >= 3 && Math.random() < .35) A.explode(z.x, z.y, z.r * 2, 18 * power('fissure'));
    }
    lava = lava.filter(z => z.life > 0);

    if ((n = L('tornade')) && ready('tornade', n >= 4 ? 7 : 9)) {
      for (let i = 0; i < (n >= 3 ? 2 : 1); i++) {
        const target = A.closest(h.x, h.y, 320), a = (target ? Math.atan2(target.y - h.y, target.x - h.x) : rand(0, TAU)) + i * Math.PI * .8;
        tornados.push({ x: h.x, y: h.y, a, r: (n >= 5 ? 56 : 34) * A.area(), life: 4, tick: 0, fire: 0 });
      }
      A.tone(200, 700, .6, .12, 'triangle');
    }
    for (const o of tornados) {
      o.life -= dt;
      const target = A.closest(o.x, o.y, 160);
      if (target) { const want = Math.atan2(target.y - o.y, target.x - o.x); o.a += clamp(Math.atan2(Math.sin(want - o.a), Math.cos(want - o.a)), -2.5 * dt, 2.5 * dt); }
      o.x += Math.cos(o.a) * 70 * dt; o.y += Math.sin(o.a) * 70 * dt;
      const tick = (o.tick -= dt) <= 0; if (tick) o.tick = .3;
      for (const f of around(o, o.r * 1.8)) {
        const d = dist(o, f) || 1;
        if (!f.K.boss) { f.x += (o.x - f.x) / d * Math.min(d, 120 * dt); f.y += (o.y - f.y) / d * Math.min(d, 120 * dt); }
        if (tick && d < o.r + f.r) A.hurt(f, 13 * power('tornade'), F('ouragan') ? '#ff8a34' : undefined);
      }
      if (F('ouragan') && (o.fire -= dt) <= 0 && lava.length < 60) { o.fire = .18; lava.push({ x: o.x, y: o.y, r: o.r * .7, life: 2.2, tick: 0, dmg: 14 * power('tornade') }); }
      if (o.life <= 0) for (const f of around(o, o.r * 1.8)) if (!f.K.boss) { const d = dist(o, f) || 1; f.x += (f.x - o.x) / d * 90; f.y += (f.y - o.y) / d * 90; A.hurt(f, 22 * power('tornade')); }
    }
    tornados = tornados.filter(o => o.life > 0);

    if ((n = L('leurre'))) {
      moved = h.moving ? moved + dt : 0;
      if (moved > 2 && ready('leurre', n >= 4 ? 13 : 18)) decoys.push({ x: h.x, y: h.y, life: n >= 5 ? 4 : 2, boom: n >= 5 ? 130 : 80, dmg: (n >= 5 ? 130 : 55) * power('leurre'), explosive: n >= 3 });
    }
    for (const d of decoys) { d.life -= dt; if (d.life <= 0 && d.explosive) { A.explode(d.x, d.y, d.boom, d.dmg); ring(d.x, d.y, d.boom, '#c79bff'); } }
    decoys = decoys.filter(d => d.life > 0);

    for (const r of ringList) r.life -= dt;
    ringList = ringList.filter(r => r.life > 0);
    for (const e of fx) e.life -= dt;
    fx = fx.filter(e => e.life > 0 && !(e.f && e.f.dead));
    for (const m of meteors) { m.t -= dt; if (m.t <= 0) impact(m); }
    meteors = meteors.filter(m => m.t > 0);
  }
  function aimSword(s, target) { s.a = Math.atan2(target.y - s.y, target.x - s.x); s.left = dist(s, target) + 60; s.hits.clear(); }
  const dragonPos = () => ({ x: A.hero.x + Math.cos(t * 1.1) * 52, y: A.hero.y - 46 + Math.sin(t * 1.7) * 14 });
  const cloneList = () => {
    const n = L('clone'); if (!n || !trail.length) return [];
    const lag = n >= 4 ? 30 : 55;
    return Array.from({ length: n >= 5 ? 2 : 1 }, (_, i) => { const p = trail[Math.max(0, trail.length - 1 - lag * (i + 1) / (n >= 5 ? 1.4 : 1) | 0)]; return { x: p.x - (i ? -28 : 28), y: p.y + 6, aim: p.aim, face: p.face, i }; });
  };

  /* ---------- Réactions aux événements du jeu ---------- */
  // Chaque salve du blaster : clones et écho. Leurs tirs ne redéclenchent rien.
  function volley(list) {
    const n = L('clone');
    if (n) for (const c of cloneList()) for (const s of list) A.bullet(c.x, c.y, s.a, { ...s.o, dmg: s.o.dmg * (n >= 2 ? .35 : .28), color: '#a58bff', magic: true });
    const e = L('echo');
    if (e && ++volleys >= (e >= 4 ? 4 : 5)) {
      volleys = 0;
      const x = A.hero.x, y = A.hero.y;
      window.GRIMOIRE?.echo(x, y, list);
      for (let k = 1; k <= (e >= 5 ? 2 : 1); k++) later(.25 * k, () => { ring(x, y, 26, '#b88cff', .25); for (const s of list) A.bullet(x, y, s.a, { ...s.o, dmg: s.o.dmg * (e >= 2 ? .65 : .5), pierce: (s.o.pierce || 0) + (e >= 3 ? 1 : 0), color: '#b88cff', magic: true }); });
    }
  }
  function hit(f, shot) {
    const n = L('malediction');
    if (n && !shot.magic && !f.curse && Math.random() < (n >= 4 ? .25 : .15)) f.curse = true;
  }
  const damageMult = f => (f.curse ? (L('malediction') >= 2 ? 1.45 : 1.3) : 1) * (slowTime && L('temps') >= 3 ? 1.25 : 1);
  function killed(f) {
    const n = L('necro');
    if (n && ghosts.length < 5 && Math.random() < (n >= 4 ? .16 : .1)) ghosts.push({ x: f.x, y: f.y, life: 8 * A.minion(), hit: 0, shoot: .5 });
    if (!f.curse) return;
    const m = L('malediction'), at = { x: f.x, y: f.y };
    curses++;
    // Différé : une réaction en chaîne se déroule image après image, sans boucle infinie.
    later(.08, () => {
      const nextOnes = A.near(at.x, at.y, 150).filter(o => !o.curse && dist(o, at) < 140).sort((a, b) => dist(a, at) - dist(b, at)).slice(0, m >= 5 ? 5 : 3);
      for (const o of nextOnes) { o.curse = true; A.bolt(at.x, at.y, o.x, o.y, '#b06ae8'); }
      if (m >= 3) { ring(at.x, at.y, 42, '#b06ae8'); for (const o of around(at, 40)) A.hurt(o, 16 * power('malediction')); }
      if (F('pacte')) {
        if (Math.random() < .25) A.heal(2);
        if (curses % 3 === 0) for (let i = 0; i < 4; i++) A.bullet(at.x, at.y, i * TAU / 4 + rand(0, 1), { dmg: 16 * A.damage(), color: '#ff4d57', magic: true, pierce: 1, bounce: 0 });
      }
    });
  }
  function wounded() {
    const n = L('ronces');
    if (!n || (cd.ronces || 0) > 0) return;
    cd.ronces = n >= 4 ? 2 : 3;
    const h = A.hero, count = n >= 5 ? 16 : 8;
    for (let i = 0; i < count; i++) A.bullet(h.x, h.y, i * TAU / count, { dmg: 18 * power('ronces'), color: '#8be04a', magic: true, pierce: n >= 3 ? 3 : 0, bounce: 0, r: 6 });
    if (F('eruption')) for (let i = 0; i < 8; i++) later(i * .06, () => meteors.push({ x: h.x + Math.cos(i * TAU / 8) * rand(60, 130), y: h.y + Math.sin(i * TAU / 8) * rand(60, 130), r: 48, t: .45, max: .45, dmg: 70 * power('ronces') }));
  }
  function crystal() {
    const n = L('surcharge');
    if (!n || ++crystals < (n >= 4 ? 9 : 12)) return;
    crystals = 0;
    const wave = () => {
      const h = A.hero, r = (n >= 4 ? 165 : 130) * A.area();
      ring(h.x, h.y, r, '#4ddcff', .45);
      for (const f of around(h, r)) { A.hurt(f, 30 * power('surcharge'), '#4ddcff'); if (n >= 3 && !f.K.boss) f.freeze = Math.max(f.freeze, .8); }
      A.tone(200, 1600, .25, .18, 'sawtooth');
    };
    wave(); window.GRIMOIRE?.surge();
    if (n >= 5) later(.35, wave);
  }

  /* ---------- Questions posées par le jeu ---------- */
  const slow = () => slowTime ? (L('temps') >= 5 ? .2 : L('temps') >= 2 ? .3 : .4) : 1;
  function lure(f) {
    if (f.K.boss) return null;
    return decoys.find(d => dist(d, f) < (L('leurre') >= 2 ? 300 : 230)) || null;
  }

  /* ---------- Dessin ---------- */
  const disc = (c, x, y, r, fill, line) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };

  function drawGround(c) {
    for (const z of lava) {
      const k = Math.min(1, z.life);
      c.globalAlpha = .85 * k;
      if (z.step) {
        disc(c, z.x, z.y, z.r * .9, '#3b1d1a');
        c.strokeStyle = L('fissure') >= 5 ? '#ffcc33' : '#ff6b35'; c.lineWidth = L('fissure') >= 5 ? 7 : 4;
        c.beginPath(); for (let i = 0; i < 3; i++) { const a = z.a + i * 2.1; c.moveTo(z.x, z.y); c.lineTo(z.x + Math.cos(a) * z.r, z.y + Math.sin(a) * z.r * .7); } c.stroke();
      } else {
        disc(c, z.x, z.y, z.r, '#ff6b3566');
        for (let i = 0; i < 5; i++) { const a = i * 2.4; disc(c, z.x + Math.cos(a) * z.r * .5, z.y + Math.sin(a) * z.r * .4 - Math.abs(Math.sin(t * 9 + i)) * 8, 5 + i % 3 * 2, i % 2 ? '#ffd23f' : '#ff6b35'); }
      }
    }
    c.globalAlpha = 1;
    for (const m of meteors) {
      c.strokeStyle = '#ff4d57'; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.arc(m.x, m.y, m.r, 0, TAU); c.stroke(); c.setLineDash([]);
      disc(c, m.x, m.y, m.r * (1 - m.t / m.max), '#ff4d5744');
    }
    for (const o of holes) {
      disc(c, o.x, o.y, o.r, '#7b5cd622');
      disc(c, o.x, o.y, 30, '#5b3db0'); disc(c, o.x, o.y, 17, '#0b0618');
      c.strokeStyle = '#c9b6ff'; c.lineWidth = 3;
      for (let i = 0; i < 4; i++) { const k = 1 - ((t * .9 + i / 4) % 1), a = t * 5 + i * TAU / 4; c.beginPath(); c.arc(o.x, o.y, 26 + k * (o.r - 26), a, a + 1.6); c.stroke(); }
    }
    for (const d of decoys) {
      disc(c, d.x, d.y + 18, 18, '#c79bff44');
      c.globalAlpha = .6 + Math.sin(t * 14) * .2; ART.survivor(c, d.x, d.y, { shirt: '#8b5cf6', hat: '#5b4a8a', hair: '#3b2a5e', skin: '#c9b6ff', style: 'casquette' }, 0, 1.05); c.globalAlpha = 1;
    }
    for (const p of cloneList()) {
      c.globalAlpha = .7;
      c.save(); c.translate(p.x, p.y); if (p.face < 0) c.scale(-1, 1); ART.survivor(c, 0, 0, { shirt: '#3b2a6e', hat: '#1a162c', hair: '#1a162c', skin: '#7b6bb0', style: 'casquette' }, Math.sin(t * 11), 1); c.restore();
      c.globalAlpha = 1;
    }
  }

  function drawOver(c) {
    for (const e of fx) {
      if (e.type === 'cone') {
        for (const [color, k] of [['#ff6b35', 1], ['#ffcc33', .72], ['#fff3c4', .4]]) {
          c.globalAlpha = e.life / e.max; c.fillStyle = color; c.beginPath(); c.moveTo(e.x, e.y); c.arc(e.x, e.y, e.range * k * (1.1 - e.life / e.max * .35), e.a - e.spread * k, e.a + e.spread * k); c.fill();
        }
        c.globalAlpha = 1;
      } else {
        const f = e.f, r = e.r;
        c.fillStyle = '#8fe9ff88'; c.strokeStyle = '#dff9ff'; c.lineWidth = 2.5;
        c.beginPath(); [[0, -1.5], [.9, -.6], [.75, 1.1], [0, 1.45], [-.75, 1.1], [-.9, -.6]].forEach(([x, y], i) => i ? c.lineTo(f.x + x * r, f.y + y * r) : c.moveTo(f.x + x * r, f.y + y * r)); c.closePath(); c.fill(); c.stroke();
      }
    }
    for (const o of tornados) {
      const colors = F('ouragan') ? ['#ff4d57', '#ff8a34', '#ffcc33'] : ['#4ddcff', '#8fe9ff', '#dff9ff'];
      for (let i = 0; i < 5; i++) {
        const w = o.r * (.35 + i * .22), y = o.y + 16 - i * o.r * .36, x = o.x + Math.sin(t * 9 + i) * 5;
        c.strokeStyle = colors[i % 3] + 'cc'; c.lineWidth = 6; c.beginPath(); c.ellipse(x, y, w, w * .3, 0, t * 12 + i, t * 12 + i + 4.6); c.stroke();
      }
    }
    for (const g of ghosts) {
      const big = L('necro') >= 5 ? 1.35 : 1;
      c.globalAlpha = .82; ART.icon(c, F('armee') ? 'armee' : 'leurre', g.x, g.y - 6 + Math.sin(t * 6 + g.x) * 3, 27 * big); c.globalAlpha = 1;
    }
    for (const s of swords) {
      if (!L('epees')) break;
      const color = F('jugement') ? '#dff9ff' : L('epees') >= 5 ? '#ffcc33' : '#4ddcff';
      c.save(); c.translate(s.x, s.y); c.rotate(s.a);
      if (s.mode !== 'idle') { c.strokeStyle = color + '66'; c.lineWidth = 7; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-42, 0); c.stroke(); }
      c.fillStyle = color; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(19, 0); c.lineTo(9, -5); c.lineTo(-6, -4); c.lineTo(-6, 4); c.lineTo(9, 5); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ffcc33'; c.fillRect(-10, -8, 5, 16); c.strokeRect(-10, -8, 5, 16); c.fillStyle = '#ff4d57'; c.fillRect(-18, -2.5, 8, 5);
      c.restore();
    }
    if (L('dragon')) {
      const d = dragonPos(), s = L('dragon') >= 5 ? 46 : 34;
      disc(c, d.x, A.hero.y + 22, s * .3, '#0004');
      ART.icon(c, F('tempete') ? 'tempete' : 'dragon', d.x, d.y + Math.sin(t * 8) * 3, s);
    }
    for (const r of ringList) {
      const k = 1 - r.life / r.max;
      c.globalAlpha = r.life / r.max; c.strokeStyle = r.color; c.lineWidth = 8 * (1 - k) + 2; c.beginPath(); c.arc(r.x, r.y, r.r * (.3 + k * .7), 0, TAU); c.stroke(); c.globalAlpha = 1;
    }
    for (const m of meteors) {
      const k = m.t / m.max, s = m.giant ? 34 : 15, x = m.x + k * 130, y = m.y - k * 260;
      c.strokeStyle = '#ff8a3499'; c.lineWidth = s; c.beginPath(); c.moveTo(x + 26, y - 52); c.lineTo(x, y); c.stroke();
      disc(c, x, y, s, '#ff8a34', 3); disc(c, x + 3, y + 3, s * .5, '#ffcc33');
    }
  }

  // Voile à l'écran pendant la distorsion, et bouton de téléportation.
  const overlay = () => slowTime ? '#4ddcff1c' : null;
  const teleport = () => L('teleport') ? { charges, wait: charges ? 0 : (L('teleport') >= 4 ? 6 : 8) - fill } : null;

  return { SKILLS, FUSIONS, SLOTS, reset, update, volley, hit, damageMult, killed, wounded, crystal, slow, lure, tap, blink, drawGround, drawOver, overlay, teleport,
    get counts() { return { ghosts: ghosts.length, swords: swords.length, lava: lava.length, decoys: decoys.length, holes: holes.length, tornados: tornados.length }; } };
})();
