// Huit compétences actives et huit fusions de plus. Branchées sur MAGIE.
window.SORTS = (() => {
  const TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), INK = '#12061f';
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  Object.assign(MAGIE.SKILLS, {
    phenix: { name: 'Phénix', color: '#ff7a1f', levels: ['Un phénix traverse le terrain en laissant du feu', 'Feu plus brûlant', 'La traînée dure plus longtemps', 'Passe plus souvent', 'Phénix géant'] },
    portails: { name: 'Portails', color: '#a066ff', levels: ['Un portail s’ouvre dans la horde : tes tirs en ressortent aussi', 'Ses éclairs partent plus vite', 'Les tirs copiés font plus mal', 'Portails plus fréquents', 'Grands portails durables'] },
    marteau: { name: 'Marteau divin', color: '#ffd23f', levels: ['Un marteau géant frappe la horde', 'Onde de choc plus forte', 'Étourdit les survivants', 'Frappe plus souvent', 'Marteau colossal'] },
    serpent: { name: 'Serpent électrique', color: '#4ddcff', levels: ['Un serpent chasse et grandit à chaque victime', 'Morsure plus forte', 'Plus rapide', 'Peut grandir davantage', 'Longueur maximale et décharges'] },
    lune: { name: 'Lune sanglante', color: '#e5384f', levels: ['Aspire la vie des zombies proches', 'Aspiration plus forte', 'Te soigne davantage', 'Plus souvent', 'Portée immense'] },
    tourelle: { name: 'Tourelle mécanique', color: '#94a3b8', levels: ['En courant, tu poses des tourelles', 'Balles plus puissantes', 'Trois tourelles à la fois', 'Posées plus souvent', 'Double canon'] },
    sable: { name: 'Tempête de sable', color: '#e0b060', levels: ['Une tempête ralentit et blesse', 'Grains plus tranchants', 'Dure plus longtemps', 'Revient plus vite', 'Tempête géante'] },
    marion: { name: 'Marionnettiste', color: '#ff6fb0', levels: ['Contrôle 2 zombies ordinaires', 'Tes pantins frappent plus fort', 'Contrôle 3 zombies', 'Plus souvent', 'Contrôle 5 zombies'] }
  });
  Object.assign(MAGIE.FUSIONS, {
    immortel: { name: 'Phénix immortel', need: [['s', 'phenix'], ['s', 'necro']], text: 'Le phénix renaît en explosant et lâche des oiseaux spectraux.' },
    colere: { name: 'Colère divine', need: [['s', 'marteau'], ['w', 'foudre']], text: 'Chaque coup de marteau déclenche plusieurs éclairs.' },
    leviathan: { name: 'Léviathan céleste', need: [['s', 'serpent'], ['s', 'dragon']], text: 'Un dragon électrique géant traverse les hordes.' },
    eclipse: { name: 'Éclipse', need: [['s', 'lune'], ['s', 'trounoir']], text: 'La lune noire attire les zombies et boit leur vie.' },
    forteresse: { name: 'Forteresse volante', need: [['s', 'tourelle'], ['w', 'drone']], text: 'Une plateforme à quatre canons te suit.' },
    blizzard: { name: 'Blizzard', need: [['s', 'sable'], ['s', 'prison']], text: 'La tempête gèle peu à peu les ennemis.' },
    possession: { name: 'Possession', need: [['s', 'marion'], ['s', 'clone']], text: 'Les pantins créent des doubles temporaires.' },
    arsenal: { name: 'Arsenal dimensionnel', need: [['s', 'portails'], ['s', 'epees']], text: 'Des épées jaillissent de portails autour des ennemis.' }
  });

  let A, cd, time, birds, fire, portals, hammers, snake, turrets, storms, doubles, rings, blades, moon, moved, fort;
  const L = k => A.hero.magic[k] || 0;
  const F = k => !!A.hero.fused[k];
  const power = k => (L(k) >= 2 ? 1.4 : 1) * A.damage();
  const ready = (key, every) => { if ((cd[key] ??= 1) > 0) return false; cd[key] = every * A.recharge(); window.GRIMOIRE?.cast(); return true; };
  const around = (p, r) => A.near(p.x, p.y, r + 45).filter(f => dist(f, p) < r + f.r);
  const ring = (x, y, r, color, life = .4) => { if (rings.length < 20) rings.push({ x, y, r, color, life, max: life }); };
  const ash = z => { if (fire.length < 50) fire.push(z); };
  const cluster = () => {
    const h = A.hero, seen = A.foes.filter(f => !f.dead && !f.ally && Math.abs(f.x - h.x) < 190 && Math.abs(f.y - h.y) < 290);
    let best = null, score = -1;
    for (let i = 0; i < Math.min(12, seen.length); i++) { const f = seen[Math.floor(Math.random() * seen.length)], n = A.near(f.x, f.y, 70).length + (f.K.boss ? 6 : 0); if (n > score) { score = n; best = f; } }
    return best && { x: best.x, y: best.y };
  };

  function reset(api) { A = api; cd = {}; time = 0; birds = []; fire = []; portals = null; hammers = []; snake = null; turrets = []; storms = []; doubles = []; rings = []; blades = []; moon = { pulse: 0 }; moved = 0; fort = null; }

  function update(dt, shots) {
    time += dt;
    const h = A.hero;
    for (const k in cd) cd[k] -= dt;
    let n;

    if ((n = L('phenix')) && ready('phenix', n >= 4 ? 6.5 : 9)) {
      const side = Math.random() < .5 ? -1 : 1, y = h.y + rand(-90, 90);
      birds.push({ x: h.x + side * 300, y, vx: -side * 340, vy: rand(-40, 40), life: 1.75, big: n >= 5, hit: new Set(), drop: 0, spirit: false });
      A.tone(500, 1500, .5, .12, 'sawtooth');
    }
    for (const b of birds) {
      b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const r = b.big ? 46 : 28;
      for (const f of around(b, r)) if (!b.hit.has(f)) { b.hit.add(f); A.hurt(f, 48 * power('phenix'), '#ff8a34'); }
      if (!b.spirit && (b.drop -= dt) <= 0) { b.drop = .07; ash({ x: b.x, y: b.y + 8, r: r * .7, life: n >= 3 ? 3.4 : 2, tick: 0, dmg: 9 * power('phenix') }); }
      if (b.life <= 0 && F('immortel') && !b.spirit) {
        const at = { x: h.x + rand(-80, 80), y: h.y + rand(-120, 80) };
        A.explode(at.x, at.y, 100, 120 * A.damage()); ring(at.x, at.y, 130, '#ffcc33');
        for (let i = 0; i < 8; i++) A.bullet(at.x, at.y, i * TAU / 8, { dmg: 30 * A.damage(), color: '#8ff3ff', homing: true, life: 1.8, speed: 260, magic: true, kind: 'oiseau', bounce: 0, pierce: 2 });
      }
    }
    birds = birds.filter(b => b.life > 0);
    for (const z of fire) { z.life -= dt; if ((z.tick -= dt) <= 0) { z.tick = .45; for (const f of around(z, z.r)) A.hurt(f, z.dmg, '#ff6b35'); } }
    fire = fire.filter(z => z.life > 0);

    if ((n = L('portails')) && !portals && ready('portails', n >= 4 ? 6 : 8)) {
      const out = cluster();
      if (out) { portals = { a: { x: h.x + h.face * 55, y: h.y }, b: { x: out.x, y: out.y - 40 }, life: n >= 5 ? 5 : 3.2, r: n >= 5 ? 36 : 26, tick: 0, used: new WeakSet() }; A.tone(300, 900, .3, .15, 'sine'); }
    }
    if (portals) {
      const p = portals; p.life -= dt;
      p.a.x += (h.x + h.face * 55 - p.a.x) * Math.min(1, dt * 4); p.a.y += (h.y - p.a.y) * Math.min(1, dt * 4);
      // Automatique : un de tes tirs sur deux est copié à la sortie. Ni les tirs des clones ni les autres magies.
      for (const s of shots.filter(s => !p.used.has(s) && Math.hypot(s.x - h.x, s.y - h.y) < 70)) {
        p.used.add(s);
        if (s.magic || (p.count = (p.count || 0) + 1) % 2) continue;
        const t = A.closest(p.b.x, p.b.y, 260), a = t ? Math.atan2(t.y - p.b.y, t.x - p.b.x) : rand(0, TAU), n2 = shots.length;
        A.bullet(p.b.x, p.b.y, a, { dmg: s.dmg * (L('portails') >= 3 ? .7 : .5), r: s.r, color: '#c58bff', speed: Math.hypot(s.vx, s.vy), life: .8, pierce: s.pierce, bounce: 0, burn: s.burn, kind: s.kind, magic: true });
        if (shots.length > n2) p.used.add(shots[n2]);
      }
      // La sortie frappe aussi toute seule, avec n'importe quelle arme.
      if ((p.tick -= dt) <= 0) { p.tick = L('portails') >= 2 ? .4 : .7; const t = A.closest(p.b.x, p.b.y, 200); if (t) { A.bolt(p.b.x, p.b.y, t.x, t.y, '#a066ff'); A.hurt(t, 18 * power('portails')); } }
      if (F('arsenal') && blades.length < 10 && Math.random() < dt * 9) {
        const t = A.closest(h.x + rand(-160, 160), h.y + rand(-220, 220), 220);
        if (t) { const a = rand(0, TAU); blades.push({ x: t.x + Math.cos(a) * 70, y: t.y + Math.sin(a) * 70, a: a + Math.PI, life: .32, hit: new Set() }); }
      }
      if (p.life <= 0) portals = null;
    }
    for (const s of blades) { s.life -= dt; if (s.life < .22) { s.x += Math.cos(s.a) * 520 * dt; s.y += Math.sin(s.a) * 520 * dt; for (const f of around(s, 18)) if (!s.hit.has(f)) { s.hit.add(f); A.hurt(f, 40 * A.damage(), '#c9b6ff'); } } }
    blades = blades.filter(s => s.life > 0);

    if ((n = L('marteau')) && ready('marteau', n >= 4 ? 5 : 7)) {
      const at = cluster();
      if (at) hammers.push({ x: at.x, y: at.y, t: .6, r: (n >= 5 ? 125 : 80) * A.area(), after: .35, done: false });
    }
    for (const m of hammers) {
      if (!m.done && (m.t -= dt) <= 0) {
        m.done = true; A.shake(.3); ring(m.x, m.y, m.r * 1.3, '#ffd23f', .45); A.tone(80, 30, .4, .3, 'sawtooth');
        for (const f of around(m, m.r)) { A.hurt(f, 75 * power('marteau'), '#ffd23f'); if (L('marteau') >= 3 && !f.K.boss) f.freeze = Math.max(f.freeze, .9); }
        if (F('colere')) for (const f of A.near(m.x, m.y, 200).filter(f => !f.dead).slice(0, 7)) { A.bolt(f.x, f.y - 240, f.x, f.y, '#ffe45e'); A.hurt(f, 55 * A.damage(), '#ffe45e'); }
      } else if (m.done) m.after -= dt;
    }
    hammers = hammers.filter(m => !m.done || m.after > 0);

    if ((n = L('serpent'))) {
      const big = F('leviathan'), max = big ? 34 : n >= 5 ? 28 : n >= 4 ? 22 : 16;
      snake ||= { x: h.x, y: h.y, a: 0, len: 6, path: [], hits: new Map(), kills: 0, zap: 0 };
      const s = snake, t = A.closest(s.x, s.y, 260) || h;
      const want = Math.atan2(t.y - s.y, t.x - s.x) + Math.sin(time * 6) * .5;
      s.a += clamp(Math.atan2(Math.sin(want - s.a), Math.cos(want - s.a)), -5 * dt, 5 * dt);
      const v = (n >= 3 ? 190 : 150) * (big ? 1.25 : 1);
      s.x += Math.cos(s.a) * v * dt; s.y += Math.sin(s.a) * v * dt;
      if (dist(s, h) > 340) { s.x = h.x; s.y = h.y; s.path.length = 0; }
      if (!s.path.length || dist(s.path[0], s) > (big ? 11 : 8)) s.path.unshift({ x: s.x, y: s.y });
      s.path.length = Math.min(s.path.length, Math.min(max, s.len));
      for (const [f, left] of s.hits) left - dt <= 0 ? s.hits.delete(f) : s.hits.set(f, left - dt);
      for (let i = 0; i < s.path.length; i += 3) for (const f of around(s.path[i], big ? 24 : 11)) {
        if (s.hits.has(f)) continue;
        s.hits.set(f, .55); A.hurt(f, 26 * power('serpent') * (big ? 2.2 : 1), '#4ddcff');
        if (f.dead) s.len = Math.min(max, s.len + 1);
      }
      if ((n >= 5 || big) && (s.zap -= dt) <= 0) { s.zap = big ? .35 : .8; const f = A.closest(s.x, s.y, 140); if (f) { A.bolt(s.x, s.y, f.x, f.y); A.hurt(f, 22 * power('serpent'), '#8ff3ff'); } }
    }

    if ((n = L('lune'))) {
      const eclipse = F('eclipse'), r = (n >= 5 ? 230 : 160) * A.area() * (eclipse ? 1.15 : 1);
      moon.pulse = Math.max(0, moon.pulse - dt); moon.r = r;
      if (eclipse) for (const f of around({ x: h.x, y: h.y - 100 }, r)) if (!f.K.boss) { const dx = h.x - f.x, dy = h.y - 100 - f.y, d = Math.hypot(dx, dy) || 1; f.x += dx / d * 34 * dt; f.y += dy / d * 34 * dt; }
      if (ready('lune', eclipse ? 2.6 : n >= 4 ? 3.8 : 5)) {
        moon.pulse = .7; let got = 0;
        for (const f of around(h, r)) { A.hurt(f, 26 * power('lune') * (eclipse ? 2 : 1), '#e5384f'); if (got < (eclipse ? 14 : n >= 3 ? 10 : 5)) got++; }
        if (got) A.heal(got * .7);
        A.tone(130, 260, .45, .14, 'sine');
      }
    }

    if ((n = L('tourelle'))) {
      moved = h.moving ? moved + dt : 0;
      if (F('forteresse')) {
        fort ||= { x: h.x, y: h.y - 70, shot: 0, a: 0 };
        fort.x += (h.x - fort.x) * Math.min(1, dt * 3); fort.y += (h.y - 80 - fort.y) * Math.min(1, dt * 3);
        const t = A.closest(fort.x, fort.y, 330);
        if (t && (fort.shot -= dt) <= 0) {
          fort.shot = .26; fort.a = Math.atan2(t.y - fort.y, t.x - fort.x);
          for (const d of [-20, -7, 7, 20]) A.bullet(fort.x + d, fort.y + 4, Math.atan2(t.y - fort.y - 4, t.x - fort.x - d), { dmg: 10 * power('tourelle') * A.minion(), color: '#ffcf45', magic: true, pierce: 0, bounce: 0, speed: 480 });
        }
      } else if (moved > .6 && ready('tourelle', n >= 4 ? 3.5 : 5)) {
        turrets.push({ x: h.x, y: h.y + 8, life: 8, shot: .2, a: 0 });
        if (turrets.length > (n >= 3 ? 3 : 2)) turrets.shift();
        A.tone(500, 250, .12, .12, 'square');
      }
      for (const o of turrets) {
        o.life -= dt; const t = A.closest(o.x, o.y, 250);
        if (t && (o.shot -= dt) <= 0) {
          o.shot = .5; o.a = Math.atan2(t.y - o.y, t.x - o.x);
          for (const d of n >= 5 ? [-.08, .08] : [0]) A.bullet(o.x, o.y - 8, o.a + d, { dmg: 15 * power('tourelle') * A.minion(), color: '#ffcf45', magic: true, pierce: 0, bounce: 0 });
        }
      }
      turrets = turrets.filter(o => o.life > 0);
    }

    if ((n = L('sable')) && ready('sable', n >= 4 ? 7.5 : 10)) {
      const at = cluster();
      if (at) storms.push({ x: at.x, y: at.y, r: (n >= 5 ? 130 : 82) * A.area(), life: n >= 3 ? 6.5 : 4.5, max: n >= 3 ? 6.5 : 4.5, tick: 0 });
    }
    for (const o of storms) {
      o.life -= dt; const t = A.closest(o.x, o.y, 220);
      if (t) { const d = dist(t, o) || 1; o.x += (t.x - o.x) / d * 38 * dt; o.y += (t.y - o.y) / d * 38 * dt; }
      const tick = (o.tick -= dt) <= 0; if (tick) o.tick = .4;
      for (const f of around(o, o.r)) {
        f.slow = Math.max(f.slow, .3);
        if (F('blizzard') && !f.K.boss) { f.chill = (f.chill || 0) + dt; if (f.chill > 1.6) { f.chill = 0; f.freeze = Math.max(f.freeze, 1.5); } }
        if (tick) A.hurt(f, 9 * power('sable') * (F('blizzard') ? 1.6 : 1), F('blizzard') ? '#8fe9ff' : undefined);
      }
    }
    storms = storms.filter(o => o.life > 0);

    if ((n = L('marion')) && ready('marion', n >= 4 ? 6 : 8)) {
      const count = n >= 5 ? 5 : n >= 3 ? 3 : 2, dur = 6 * A.minion();
      const pool = A.foes.filter(f => !f.dead && !f.ally && !f.K.boss && !f.K.boom && !f.elite && !f.run && dist(f, h) < 230).slice(0, count);
      for (const f of pool) { f.ally = dur; f.allyDmg = 14 * power('marion') * A.minion(); ring(f.x, f.y, 34, '#ff6fb0'); if (F('possession') && doubles.length < 8) doubles.push({ x: f.x, y: f.y, life: 4 * A.minion(), hit: 0 }); }
      if (pool.length) A.tone(900, 400, .3, .14, 'triangle');
    }
    for (const g of doubles) {
      g.life -= dt; const t = A.closest(g.x, g.y, 240);
      if (!t) continue;
      const d = dist(g, t) || 1;
      if (d > t.r + 10) { g.x += (t.x - g.x) / d * 120 * dt; g.y += (t.y - g.y) / d * 120 * dt; }
      else if ((g.hit -= dt) <= 0) { g.hit = .5; A.hurt(t, 18 * A.damage() * A.minion(), '#ff6fb0'); }
    }
    doubles = doubles.filter(g => g.life > 0);

    for (const r of rings) r.life -= dt;
    rings = rings.filter(r => r.life > 0);
  }

  /* ---------- Dessin ---------- */
  const disc = (c, x, y, r, fill, line) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };
  const poly = (c, pts, fill, line = 2) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };

  function drawGround(c) {
    for (const z of fire) { c.globalAlpha = Math.min(1, z.life) * .8; disc(c, z.x, z.y, z.r, '#ff6b3555'); for (let i = 0; i < 3; i++) { const a = i * 2.4 + z.x, up = Math.abs(Math.sin(time * 9 + i + z.y)) * 9; poly(c, [[z.x + Math.cos(a) * z.r * .5 - 5, z.y + Math.sin(a) * z.r * .4], [z.x + Math.cos(a) * z.r * .5, z.y + Math.sin(a) * z.r * .4 - 8 - up], [z.x + Math.cos(a) * z.r * .5 + 5, z.y + Math.sin(a) * z.r * .4]], i % 2 ? '#ffd23f' : '#ff6b35', 0); } }
    c.globalAlpha = 1;
    for (const m of hammers) if (!m.done) { c.strokeStyle = '#ffd23f'; c.lineWidth = 3; c.setLineDash([9, 7]); c.beginPath(); c.arc(m.x, m.y, m.r, 0, TAU); c.stroke(); c.setLineDash([]); }
    for (const t of turrets) {
      c.save(); c.translate(t.x, t.y); disc(c, 0, 6, 13, '#0004'); poly(c, [[-12, 8], [-7, -4], [7, -4], [12, 8]], '#64748b'); c.translate(0, -8); c.rotate(t.a); c.fillStyle = '#334155'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(0, -4, 18, 8, 3); c.fill(); c.stroke(); disc(c, 0, 0, 8, '#ffcf45', 2); c.restore();
      c.fillStyle = '#12061f'; c.fillRect(t.x - 11, t.y + 11, 22, 4); c.fillStyle = '#ffcf45'; c.fillRect(t.x - 10, t.y + 12, 20 * t.life / 8, 2);
    }
    if (portals) for (const [p, color] of [[portals.a, '#ff9d2e'], [portals.b, '#a066ff']]) {
      const r = portals.r * Math.min(1, portals.life * 3);
      c.save(); c.translate(p.x, p.y); c.scale(.62, 1); disc(c, 0, 0, r, color, 3); disc(c, 0, 0, r * .72, '#150a2a'); c.strokeStyle = color; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 0, r * (.25 + i * .18), time * (6 - i) + i, time * (6 - i) + i + 3.4); c.stroke(); } c.restore();
    }
  }

  function drawBird(c, x, y, a, s, color) {
    const flap = Math.sin(time * 18);
    c.save(); c.translate(x, y); if (Math.cos(a) < 0) c.scale(-1, 1);
    for (const d of [-1, 1]) { poly(c, [[-2 * s, 0], [-14 * s, d * (16 + flap * 9) * s], [-4 * s, d * 9 * s], [4 * s, d * (19 + flap * 10) * s], [8 * s, 0]], color); poly(c, [[0, 0], [-6 * s, d * (10 + flap * 6) * s], [5 * s, d * 7 * s]], '#ffe08a', 0); }
    for (const d of [-4, 0, 4]) poly(c, [[-6 * s, d * s * .5], [-26 * s - Math.sin(time * 12 + d) * 4, d * 2 * s], [-8 * s, d * s]], d ? '#ff3d2e' : '#ffcc33', 1.5);
    disc(c, 4 * s, 0, 7 * s, color, 2); disc(c, 12 * s, -2 * s, 5 * s, color, 2); poly(c, [[16 * s, -3 * s], [23 * s, -1 * s], [16 * s, 1 * s]], '#ffcc33', 1.5); disc(c, 13 * s, -3 * s, 1.4 * s, INK);
    c.restore();
  }

  function drawOver(c) {
    const h = A.hero;
    for (const b of birds) drawBird(c, b.x, b.y, Math.atan2(b.vy, b.vx), b.big ? 2 : 1.25, '#ff7a1f');
    if (snake && L('serpent')) {
      const s = snake, big = F('leviathan'), base = big ? 15 : 7.5;
      for (let i = s.path.length - 1; i >= 0; i--) {
        const p = s.path[i], r = base * (1 - i / (s.path.length + 4) * .65);
        disc(c, p.x, p.y, r + 1.5, INK); disc(c, p.x, p.y, r, i % 2 ? (big ? '#3f6fd9' : '#2bb4e6') : '#8ff3ff');
        if (big && i % 3 === 0) poly(c, [[p.x - 4, p.y - r], [p.x, p.y - r - 9], [p.x + 4, p.y - r]], '#ffe45e', 1.5);
      }
      c.save(); c.translate(s.x, s.y); c.rotate(s.a); const k = big ? 1.9 : 1;
      c.scale(k, k); poly(c, [[-7, -8], [9, -5], [13, 0], [9, 5], [-7, 8]], big ? '#4a7fe8' : '#4ddcff'); for (const d of [-1, 1]) { disc(c, 3, d * 4, 2.4, '#fff', 1); disc(c, 4, d * 4, 1.1, INK); if (big) poly(c, [[-2, d * 7], [-12, d * 15], [-8, d * 6]], '#ffe45e', 1.5); }
      c.strokeStyle = '#ff4d7f'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(13, 0); c.lineTo(19, Math.sin(time * 20) * 3); c.stroke(); c.restore();
    }
    for (const m of hammers) {
      const k = m.done ? 0 : m.t / .6, y = m.y - k * 260, s = m.r / 80;
      c.save(); c.translate(m.x, y); c.scale(s, s); c.rotate(k * .7);
      c.fillStyle = '#8a5a2b'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.roundRect(-7, -92, 14, 62, 5); c.fill(); c.stroke();
      c.fillStyle = '#e9b949'; c.beginPath(); c.roundRect(-38, -40, 76, 40, 9); c.fill(); c.stroke();
      c.fillStyle = '#fff3c4'; c.beginPath(); c.roundRect(-30, -34, 60, 9, 4); c.fill(); disc(c, 0, -16, 8, '#4ddcff', 2.5); c.restore();
    }
    for (const s of blades) { c.save(); c.translate(s.x, s.y); c.rotate(s.a); disc(c, -20, 0, 8, '#a066ff55'); poly(c, [[19, 0], [7, -5], [-9, -4], [-9, 4], [7, 5]], '#dff9ff'); poly(c, [[-9, -8], [-5, -8], [-5, 8], [-9, 8]], '#ffcc33'); c.restore(); }
    for (const g of doubles) { c.globalAlpha = .65; disc(c, g.x, g.y + 14, 10, '#0005'); disc(c, g.x, g.y - 9, 9, '#3b2a6e', 2); poly(c, [[g.x - 9, g.y + 12], [g.x - 6, g.y - 2], [g.x + 6, g.y - 2], [g.x + 9, g.y + 12], [g.x, g.y + 7]], '#3b2a6e'); disc(c, g.x - 3, g.y - 10, 2, '#ff6fb0'); disc(c, g.x + 4, g.y - 10, 2, '#ff6fb0'); c.globalAlpha = 1; }
    if (fort && F('forteresse')) {
      const x = fort.x, y = fort.y + Math.sin(time * 3) * 4;
      disc(c, x, h.y + 24, 26, '#0003');
      for (const d of [-30, 30]) { c.fillStyle = '#cbd5e188'; c.beginPath(); c.ellipse(x + d, y - 12, 17 * Math.abs(Math.sin(time * 30)) + 4, 4, 0, 0, TAU); c.fill(); }
      poly(c, [[x - 34, y - 8], [x + 34, y - 8], [x + 24, y + 10], [x - 24, y + 10]], '#475569', 3);
      poly(c, [[x - 16, y - 8], [x - 10, y - 20], [x + 10, y - 20], [x + 16, y - 8]], '#64748b');
      disc(c, x, y - 11, 4, '#4ddcff', 2);
      for (const d of [-20, -7, 7, 20]) { poly(c, [[x + d - 3, y + 8], [x + d + 3, y + 8], [x + d + 3, y + 17], [x + d - 3, y + 17]], '#ffcf45'); }
    }
    for (const o of storms) {
      const cold = F('blizzard'), k = Math.min(1, o.life, o.max - o.life + .2);
      c.globalAlpha = .26 * k; disc(c, o.x, o.y, o.r, cold ? '#bfeaff' : '#e0b060'); c.globalAlpha = .9 * k;
      for (let i = 0; i < 26; i++) { const a = time * (2.6 + i % 3) + i * 1.7, r = o.r * (.18 + (i * 37 % 80) / 100); c.fillStyle = cold ? (i % 2 ? '#fff' : '#8fe9ff') : (i % 2 ? '#ffe2a0' : '#b9883f'); c.fillRect(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r * .75, 5, cold ? 5 : 3); }
      c.strokeStyle = cold ? '#dff9ff' : '#e8c27a'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(o.x, o.y, o.r * (.45 + i * .22), o.r * (.3 + i * .15), 0, time * 4 + i * 2, time * 4 + i * 2 + 2.2); c.stroke(); } c.globalAlpha = 1;
    }
    if (L('lune')) {
      const eclipse = F('eclipse'), x = h.x + (eclipse ? 0 : 46), y = h.y - (eclipse ? 100 : 78) + Math.sin(time * 2) * 4, r = eclipse ? 24 : 15;
      disc(c, x, y, r + 7 + Math.sin(time * 5) * 2, eclipse ? '#a066ff44' : '#e5384f33');
      disc(c, x, y, r, eclipse ? '#120820' : '#e5384f', 2.5); if (eclipse) { c.strokeStyle = '#ff6f9c'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r + 2, time * 2, time * 2 + 4); c.stroke(); } else for (const [dx, dy, s] of [[-5, -4, 3.5], [4, 3, 2.5], [3, -7, 1.8]]) disc(c, x + dx, y + dy, s, '#a11f34');
      if (moon.pulse > 0) { const k = moon.pulse / .7; c.globalAlpha = k; c.strokeStyle = '#ff4d6a'; c.lineWidth = 4; c.beginPath(); c.arc(h.x, h.y, moon.r * k, 0, TAU); c.stroke(); for (let i = 0; i < 12; i++) disc(c, h.x + Math.cos(i * .52) * moon.r * k * .8, h.y + Math.sin(i * .52) * moon.r * k * .8, 3, '#ff6f7f'); c.globalAlpha = 1; }
    }
    for (const r of rings) { const k = 1 - r.life / r.max; c.globalAlpha = r.life / r.max; c.strokeStyle = r.color; c.lineWidth = 7 * (1 - k) + 2; c.beginPath(); c.arc(r.x, r.y, r.r * (.3 + k * .7), 0, TAU); c.stroke(); c.globalAlpha = 1; }
  }

  return { reset, update, drawGround, drawOver, get counts() { return { birds: birds.length, fire: fire.length, turrets: turrets.length, storms: storms.length, doubles: doubles.length, snake: snake?.path.length || 0 }; } };
})();
