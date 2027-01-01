// Huit compétences et vingt-huit fusions : au moins une recette pour chaque élément.
// Le jeu appelle GRIMOIRE à chaque événement utile ; les attaques créées ici ne relancent jamais leur propre chaîne.
window.GRIMOIRE = (() => {
  const TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), INK = '#12061f';
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  Object.assign(MAGIE.SKILLS, {
    cloche: { name: 'Cloche fantôme', color: '#9be8d8', levels: ['Toutes les 8 s, une onde frappe la horde : les touchés résonnent 2 s', 'Rayon +25 %', 'Un marqué frappé émet une petite onde, une fois', 'Recharge 6 s', 'La cloche rappelle les marqués vers son centre'] },
    brodeuse: { name: 'Brodeuse astrale', color: '#ffb3f0', levels: ['Toutes les 5 s, un fil relie deux ennemis et blesse pendant 3 s', 'Fil 30 % plus long', 'Un troisième point forme un triangle', 'Le fil dure 4 s', 'Le triangle se referme et frappe son centre'] },
    maree: { name: 'Marée inversée', color: '#5aa9ff', levels: ['Toutes les 7 s, une vague part devant toi et repousse', 'Largeur +30 %', 'La vague revient sans repousser', 'Recharge 5 s', 'Le retour fait éclater les bulles laissées à l’aller'] },
    lanterne: { name: 'Lanterne vorace', color: '#ffb84d', levels: ['Une lanterne avale les tirs ennemis et les renvoie ; sinon elle crache une flamme', 'Avale 4 tirs au lieu de 2', 'Les tirs renvoyés visent les cracheurs', 'Décharge toutes les 3 s', 'Chaque décharge laisse un feu follet 2 s'] },
    ancre: { name: 'Ancre temporelle', color: '#7fd4ff', passive: true, levels: ['Après 2 s immobile, pose un repère qui ralentit quand tu pars', 'Rayon +20 %', 'Le repère attire les cristaux', 'Posé en 1 s', 'À la fin, il t’envoie les cristaux'] },
    prisme: { name: 'Prisme brisé', color: '#d6c2ff', passive: true, levels: ['Chaque 6e attaque laisse un éclat qui tire sur un voisin', 'Dégâts des éclats +25 %', 'Deux éclats par tir', 'Chaque 4e attaque', 'Sans voisin, l’éclat revient sur sa cible'] },
    mue: { name: 'Mue spectrale', color: '#c8f7c5', passive: true, levels: ['Blessé, une carapace bloque un tir pendant 3 s (recharge 10 s)', 'Bloque 2 tirs', 'La coque éclate à la fin', 'Recharge 7 s', 'L’éclatement repousse les ennemis'] },
    boussole: { name: 'Boussole maudite', color: '#ff9e7a', passive: true, levels: ['Toutes les 6 s, montre le côté le plus dégagé : y aller accélère 1 s', 'Accélération 1,5 s', 'Ta première attaque ensuite marque une cible : +15 % de dégâts', 'Recharge 4 s', 'Frôler un tir laisse un sillage qui ralentit'] }
  });

  const N = (name, a, b, text) => ({ name, need: [a, b], text });
  const S = k => ['s', k], W = k => ['w', k], P = k => ['p', k];
  const RECIPES = {
    exposition: N('Double exposition', W('blaster'), S('echo'), 'Une salve répétée laisse un canon fantôme qui tire sur l’ennemi le plus proche.'),
    belier: N('Bélier roulant', W('pompe'), P('cinetique'), 'Lancé à fond, ta gerbe pousse les ennemis. Ceux qui se percutent prennent un choc.'),
    faille: N('Ligne de faille', W('sniper'), P('critique'), 'Un critique trace une ligne rouge derrière la cible. Elle se fend après un instant.'),
    soupape: N('Soupape solaire', W('gatling'), P('cadence'), 'À chaque surchauffe, un anneau brûlant. La gatling doit quand même refroidir.'),
    fournaise: N('Fournaise', W('flammes'), P('catalyseur'), 'Garder le feu 1 s au même endroit allume un brasier. Deux au maximum.'),
    circuit: N('Circuit fermé', W('tesla'), P('resonance'), 'Un arc qui touche trois ennemis revient au premier en frappant le trajet.'),
    paslune: N('Pas de lune', W('katana'), P('basket'), 'Après 2 s de course, la prochaine coupe lance un croissant tout droit.'),
    chasse: N('Chasse royale', W('arc'), P('execution'), 'Une flèche qui achève repart une fois vers le plus blessé.'),
    horizon: N('Horizon figé', W('neant'), S('temps'), 'Pendant la Distorsion, les orbes accumulent, puis libèrent une impulsion.'),
    meule: N('Meule orbitale', W('scies'), P('degats'), 'Tous les trois contacts, une grande scie traverse la horde et revient.'),
    retour: N('Retour chargé', W('boomerang'), P('aimant'), 'Le boomerang ramasse les cristaux et grossit avec eux.'),
    encre: N('Encre de feu', W('molotov'), P('grimoire'), 'Une flaque éteinte laisse une rune. Ton prochain sort la rallume.'),
    jardin: N('Jardin de vie', W('aura'), P('regen'), 'La régénération fait fleurir des bourgeons qui éclatent au contact.'),
    batterie: N('Batterie orbitale', W('missile'), S('surcharge'), 'Chaque onde de Surcharge lance un missile sur quatre cibles.'),
    fractal: N('Bouquet fractal', P('multi'), P('instabilite'), 'Toutes les 5 salves, le premier impact projette trois éclats.'),
    garde: N('Garde croisée', P('arriere'), P('cotes'), 'Toutes les 4 s, trois sentinelles se posent et tirent vers toi.'),
    couture: N('Couture balistique', P('perce'), P('ricochet'), 'Un rebond relie ses deux victimes par un fil coupant.'),
    battement: N('Second battement', P('coeur'), P('souffle'), 'Dernier souffle donne aussi un bouclier de 15 % des PV pendant 4 s.'),
    chambre: N('Chambre sourde', P('calme'), S('echo'), 'Après 1 s immobile, le prochain Écho part aussi de ton dernier arrêt.'),
    nid: N('Nid des braises', S('dragon'), P('familier'), 'Au troisième souffle, un petit dragon éclot et défend la zone.'),
    carillon: N('Carillon en chaîne', S('cloche'), P('resonance'), 'Une réaction de feu, glace ou foudre sur un marqué fait sonner tous les autres.'),
    metier: N('Métier à lames', S('brodeuse'), W('scies'), 'Une scie qui croise un fil y lance une lame spectrale.'),
    banquise: N('Banquise mobile', S('maree'), P('givre'), 'La vague pose de la glace. La suivante la brise en éventails.'),
    phare: N('Phare de garde', S('lanterne'), W('drone'), 'Le drone prend la décharge de la lanterne et balaie un rayon de lumière.'),
    bastion: N('Bastion suspendu', S('ancre'), P('calme'), 'Poser le repère tire une salve et garde Sang-froid 3 s en partant.'),
    orage: N('Orage de verre', S('prisme'), W('foudre'), 'La foudre fait exploser un éclat en six rayons.'),
    chrysalide: N('Chrysalide épineuse', S('mue'), S('ronces'), 'Chaque tir absorbé charge la coque, qui éclate en épines.'),
    passage: N('Passage secret', S('boussole'), S('teleport'), 'Se téléporter du côté indiqué ouvre un passage qui aspire les cristaux et repousse.')
  };
  for (const key in RECIPES) { RECIPES[key].nouvelle = true; MAGIE.FUSIONS[key] = RECIPES[key]; }

  let G, t, st, cd;
  const L = k => G.hero.magic[k] || 0;
  const F = k => !!G.hero.fused[k];
  const power = k => (L(k) >= 2 ? 1.4 : 1) * G.damage();
  const every = (key, time) => { if ((cd[key] ??= 1.5) > 0) return false; cd[key] = time; return true; };
  const spell = (key, time) => { if (!every(key, time * G.recharge())) return false; cast(); return true; };
  const around = (p, r) => G.near(p.x, p.y, r + 45).filter(f => dist(f, p) < r + f.r);
  const add = (list, item, max = 30) => { if (list.length < max) list.push(item); };
  const ring = (x, y, r, color, life = .4) => add(st.rings, { x, y, r, color, life, max: life }, 30);
  // Un boss ne se déplace jamais de force : il est seulement ralenti.
  const shove = (f, dx, dy) => { if (f.K.boss) f.slow = Math.max(f.slow, .5); else { f.x += dx; f.y += dy; } };
  const away = (f, from, force) => { const d = dist(f, from) || 1; shove(f, (f.x - from.x) / d * force, (f.y - from.y) / d * force); };
  const strike = (p, r, v, color) => { for (const f of around(p, r)) G.hurt(f, v, color); };
  const shard = (x, y, a, v, color, o = {}) => G.bullet(x, y, a, { dmg: v, color, magic: true, pierce: 0, bounce: 0, life: .6, ...o });
  const crowd = (range = 230) => {
    const h = G.hero, seen = G.foes.filter(f => !f.dead && !f.ally && Math.abs(f.x - h.x) < range && Math.abs(f.y - h.y) < range * 1.4);
    let best = null, score = -1;
    for (let i = 0; i < Math.min(12, seen.length); i++) { const f = seen[Math.floor(Math.random() * seen.length)], n = G.near(f.x, f.y, 70).length + (f.K.boss ? 6 : 0); if (n > score) { score = n; best = f; } }
    return best;
  };
  // Distance d'un point à un segment : sert aux fils et aux lignes.
  const onLine = (p, a, b, wide) => { const dx = b.x - a.x, dy = b.y - a.y, k = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k) < wide; };
  const cutLine = (a, b, v, color, done, wide = 10) => { const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; for (const f of around(m, dist(a, b) / 2 + wide)) if (!done?.has(f) && onLine(f, a, b, f.r + wide)) { done?.add(f); G.hurt(f, v, color); } };

  function reset(api) {
    G = api; t = 0; cd = {};
    st = { rings: [], lines: [], threads: [], waves: [], bubbles: [], plates: [], marks: [], shards: [], ghosts: [], guards: [], buds: [], pools: [], runes: [], discs: [], dragons: [], passages: [], wisps: [], trail: [], beams: [],
      lantern: { x: 0, y: 0, stock: 0 }, anchor: null, shell: null, compass: null, still: 0, run: 0, last: { x: 0, y: 0 }, moveDir: { x: 1, y: 0 }, attacks: 0, salvos: 0, fractal: false, saws: 0, breaths: 0, hot: false, stored: 0, storedAt: null, wasSlow: false, fire: 0, fireAim: undefined, mark: false, boost: 0, passDir: null, stitch: 0, belier: false, bell: 0 };
  }

  /* ---------- Mise à jour ---------- */
  function update(dt, move) {
    t += dt;
    const h = G.hero;
    for (const k in cd) cd[k] -= dt;
    const moving = !!(move.x || move.y);
    if (moving) { st.moveDir = move; st.still = 0; st.run += dt; }
    else { if (st.run > 0) st.last = { x: h.x, y: h.y }; st.still += dt; st.run = 0; }
    st.stitch = Math.max(0, st.stitch - dt); st.boost = Math.max(0, st.boost - dt);
    h.bastion = Math.max(0, (h.bastion || 0) - dt);
    if (h.shield) { h.shieldTime -= dt; if (h.shieldTime <= 0) h.shield = 0; }
    let n;

    // Cloche fantôme
    if ((n = L('cloche')) && G.foes.length && spell('cloche', n >= 4 ? 6 : 8)) {
      const at = crowd();
      if (at) {
        const r = (n >= 2 ? 112 : 90) * G.area(), c = { x: at.x, y: at.y };
        st.bell++; ring(c.x, c.y, r, '#9be8d8', .55); G.tone(620, 180, .7, .18, 'sine');
        for (const f of around(c, r)) { G.hurt(f, 30 * power('cloche'), '#9be8d8'); f.reso = t + 2; f.bell = st.bell; f.echoed = false; f.home = n >= 5 ? c : null; }
        if (n >= 5) add(st.marks, { ...c, r: r + 60, life: 1.6 });
      }
    }
    for (const m of st.marks) { m.life -= dt; for (const f of around(m, m.r)) if (f.reso > t && f.home) { const d = dist(f, f.home) || 1; shove(f, (f.home.x - f.x) / d * Math.min(d, 90 * dt), (f.home.y - f.y) / d * Math.min(d, 90 * dt)); } }
    st.marks = st.marks.filter(m => m.life > 0);

    // Brodeuse astrale
    if ((n = L('brodeuse')) && G.foes.length > 1 && spell('brodeuse', 5)) {
      const a = crowd();
      if (a) {
        const reach = n >= 2 ? 190 : 145;
        const far = G.foes.filter(f => !f.dead && !f.ally && f !== a && dist(f, a) < reach).sort((x, y) => dist(y, a) - dist(x, a));
        const b = far[0] || { x: a.x + reach * .7, y: a.y };
        const pts = [{ x: a.x, y: a.y }, { x: b.x, y: b.y }];
        if (n >= 3) { const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, ang = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2; pts.push({ x: mx + Math.cos(ang) * reach * .6, y: my + Math.sin(ang) * reach * .6 }); }
        const life = n >= 4 ? 4 : 3;
        add(st.threads, { pts, life, max: life, tick: 0, close: n >= 5, used: false }, 6);
        G.tone(900, 1500, .2, .1, 'triangle');
      }
    }
    for (const o of st.threads) {
      o.life -= dt;
      if ((o.tick -= dt) <= 0) {
        o.tick = .4; const done = new Set();
        for (let i = 0; i < (o.pts.length > 2 ? 3 : 1); i++) cutLine(o.pts[i], o.pts[(i + 1) % o.pts.length], 13 * power('brodeuse') * G.minion(), '#ffb3f0', done, 9);
      }
      if (F('metier') && !o.used) {
        const saw = G.saws().find(s => o.pts.some((p, i) => onLine(s, p, o.pts[(i + 1) % o.pts.length], 18)));
        if (saw) { o.used = true; for (let i = 0; i < (o.pts.length > 2 ? 3 : 1); i++) add(st.discs, { x: o.pts[i].x, y: o.pts[i].y, to: o.pts[(i + 1) % o.pts.length], speed: 420, r: 20, dmg: 55 * G.damage(), seen: new Set(), color: '#ffb3f0' }, 8); }
      }
      if (o.life <= 0 && o.close && o.pts.length > 2) {
        const c = { x: (o.pts[0].x + o.pts[1].x + o.pts[2].x) / 3, y: (o.pts[0].y + o.pts[1].y + o.pts[2].y) / 3 };
        const r = 75 * G.area(); ring(c.x, c.y, r, '#ffb3f0', .5); strike(c, r, 60 * power('brodeuse'), '#ffb3f0');
      }
    }
    st.threads = st.threads.filter(o => o.life > 0);

    // Marée inversée
    if ((n = L('maree')) && spell('maree', n >= 4 ? 5 : 7)) {
      const d = st.moveDir, wide = (n >= 2 ? 104 : 80) * G.area();
      add(st.waves, { x: h.x, y: h.y, dx: d.x, dy: d.y, wide, gone: 0, back: false, seen: new Set() }, 4);
      G.tone(180, 520, .6, .16, 'sine');
      if (F('banquise')) {
        const old = st.plates; st.plates = [];
        for (const p of old) { ring(p.x, p.y, 40, '#dff9ff'); const base = Math.atan2(p.y - h.y, p.x - h.x); for (let i = -2; i <= 2; i++) shard(p.x, p.y, base + i * .28, 22 * G.damage(), '#dff9ff', { pierce: 2 }); }
        for (let i = 1; i <= 3; i++) add(st.plates, { x: h.x + d.x * i * 75, y: h.y + d.y * i * 75, life: 12 }, 6);
      }
    }
    for (const w of st.waves) {
      const step = 300 * dt; w.gone += step; w.x += w.dx * step * (w.back ? -1 : 1); w.y += w.dy * step * (w.back ? -1 : 1);
      for (const f of around(w, w.wide)) {
        const along = (f.x - w.x) * w.dx + (f.y - w.y) * w.dy, side = Math.abs((f.x - w.x) * w.dy - (f.y - w.y) * w.dx);
        if (Math.abs(along) > 22 + f.r || side > w.wide || w.seen.has(f)) continue;
        w.seen.add(f); G.hurt(f, 24 * power('maree'), '#5aa9ff');
        if (!w.back) { shove(f, w.dx * 55, w.dy * 55); if (L('maree') >= 5) add(st.bubbles, { x: f.x, y: f.y }, 24); }
      }
      if (!w.back && w.gone > 330 && L('maree') >= 3) { w.back = true; w.gone = 0; w.seen = new Set(); }
      else if (w.back && w.gone > 330) { w.end = true; for (const b of st.bubbles.splice(0)) { ring(b.x, b.y, 38, '#5aa9ff'); strike(b, 36 * G.area(), 22 * power('maree'), '#5aa9ff'); } }
      else if (!w.back && w.gone > 330) w.end = true;
    }
    st.waves = st.waves.filter(w => !w.end);
    for (const p of st.plates) { p.life -= dt; for (const f of around(p, 30)) f.slow = Math.max(f.slow, .4); }
    st.plates = st.plates.filter(p => p.life > 0);

    // Lanterne vorace
    if ((n = L('lanterne'))) {
      const l = st.lantern;
      l.x += (h.x - h.face * 34 - l.x) * Math.min(1, dt * 5); l.y += (h.y - 34 - l.y) * Math.min(1, dt * 5);
      const cap = n >= 2 ? 4 : 2, spits = G.spits();
      for (const s of spits) if (l.stock < cap && s.life > 0 && (dist(s, l) < 55 || dist(s, h) < 50)) { s.life = 0; l.stock++; ring(l.x, l.y, 18, '#ffb84d', .2); }
      if (spell('lanterne', n >= 4 ? 3 : 4)) {
        const spitter = n >= 3 && G.foes.filter(f => !f.dead && !f.ally && f.K.spit).sort((a, b) => dist(a, l) - dist(b, l))[0];
        const target = spitter || G.closest(l.x, l.y, 280);
        if (target) {
          const a = Math.atan2(target.y - l.y, target.x - l.x), shots = Math.max(1, l.stock);
          for (let i = 0; i < shots; i++) shard(l.x, l.y, a + (i - (shots - 1) / 2) * .16, (l.stock ? 34 : 22) * power('lanterne') * G.minion(), '#ffb84d', { r: 8, speed: 320, life: 1.2, pierce: 1, burn: true });
          if (F('phare')) { const d = G.drones()[0] || l; add(st.beams, { x: d.x, y: d.y, a: a - Math.PI / 4, life: .6, max: .6, len: 210, dmg: (30 + l.stock * 10) * G.damage(), seen: new Set() }, 3); }
          l.stock = 0; G.tone(400, 140, .15, .12, 'sawtooth');
          if (n >= 5) add(st.wisps, { x: l.x, y: l.y, life: 2, tick: 0 }, 6);
        }
      }
    }
    for (const w of st.wisps) { w.life -= dt; const f = G.closest(w.x, w.y, 160); if (f) { const d = dist(f, w) || 1; w.x += (f.x - w.x) / d * 70 * dt; w.y += (f.y - w.y) / d * 70 * dt; } if ((w.tick -= dt) <= 0) { w.tick = .35; strike(w, 22, 10 * power('lanterne'), '#ffb84d'); } }
    st.wisps = st.wisps.filter(w => w.life > 0);
    for (const b of st.beams) {
      b.life -= dt; const a = b.a + (1 - Math.max(0, b.life) / b.max) * Math.PI / 2; b.now = a;
      cutLine(b, { x: b.x + Math.cos(a) * b.len, y: b.y + Math.sin(a) * b.len }, b.dmg, '#fff3a0', b.seen, 12);
    }
    st.beams = st.beams.filter(b => b.life > 0);

    // Ancre temporelle
    if ((n = L('ancre'))) {
      const r = (n >= 2 ? 108 : 90) * G.area();
      if (!st.anchor && st.still >= (n >= 4 ? 1 : 2)) {
        st.anchor = { x: h.x, y: h.y, r, life: 0, active: false };
        ring(h.x, h.y, r, '#7fd4ff', .5); G.tone(300, 600, .2, .1, 'sine');
        if (F('bastion')) for (let i = 0; i < 10; i++) shard(h.x, h.y, i * TAU / 10, 28 * G.damage(), '#7fd4ff', { pierce: 1, life: .7 });
      }
      const m = st.anchor;
      if (m) {
        if (!m.active && dist(m, h) > 30) { m.active = true; m.life = 2; if (F('bastion')) h.bastion = 3; }
        if (n >= 3) for (const g of G.gems()) if (dist(g, m) < m.r * 1.8 && !g.pull) { const d = dist(g, m) || 1; g.x += (m.x - g.x) / d * Math.min(d, 160 * dt); g.y += (m.y - g.y) / d * Math.min(d, 160 * dt); }
        if (m.active) {
          m.life -= dt; for (const f of around(m, m.r)) f.slow = Math.max(f.slow, .25);
          if (m.life <= 0) { if (n >= 5) for (const g of G.gems()) if (dist(g, m) < m.r * 1.8) g.pull = true; st.anchor = null; }
        }
      }
    }

    // Prisme brisé : les éclats posés tirent après 2 s.
    for (const o of st.shards) {
      o.time -= dt;
      if (o.time > 0) continue;
      o.done = true;
      const other = G.closest(o.f.x, o.f.y, 170, new Set([o.f])), v = 24 * power('prisme');
      if (other) {
        const a = Math.atan2(other.y - o.f.y, other.x - o.f.x);
        for (const d of L('prisme') >= 3 ? [-.35, .35] : [0]) { add(st.lines, { a: { x: o.f.x, y: o.f.y }, b: { x: o.f.x + Math.cos(a + d) * 170, y: o.f.y + Math.sin(a + d) * 170 }, life: .18, color: '#d6c2ff' }); cutLine(o.f, { x: o.f.x + Math.cos(a + d) * 170, y: o.f.y + Math.sin(a + d) * 170 }, v, '#d6c2ff', new Set([o.f]), 8); }
      } else if (L('prisme') >= 5 && !o.f.dead) G.hurt(o.f, v * (L('prisme') >= 3 ? 2 : 1), '#d6c2ff');
    }
    st.shards = st.shards.filter(o => !o.done);

    // Mue spectrale
    if (st.shell && (st.shell.life -= dt) <= 0) burstShell();

    // Boussole maudite
    if ((n = L('boussole'))) {
      if (every('boussole', n >= 4 ? 4 : 6)) {
        let best = 0, score = 1e9;
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, k = G.near(h.x + Math.cos(a) * 110, h.y + Math.sin(a) * 110, 100).length + Math.random() * .5; if (k < score) { score = k; best = a; } }
        st.compass = { a: best, life: 2.5, used: false }; st.passDir = best;
      }
      const c = st.compass;
      if (c) {
        c.life -= dt;
        if (!c.used && moving && move.x * Math.cos(c.a) + move.y * Math.sin(c.a) > .8) { c.used = true; st.boost = n >= 2 ? 1.5 : 1; if (n >= 3) st.mark = true; G.tone(700, 1300, .15, .1, 'triangle'); }
        if (c.life <= 0) st.compass = null;
      }
      if (n >= 5) for (const s of G.spits()) if (s.life > 0 && !s.grazed && dist(s, h) < 30 && dist(s, h) > 15) { s.grazed = true; dodged(); }
    }
    for (const p of st.trail) { p.life -= dt; for (const f of around(p, 30)) f.slow = Math.max(f.slow, .4); }
    st.trail = st.trail.filter(p => p.life > 0);

    // Passage secret
    for (const p of st.passages) {
      p.life -= dt;
      for (const g of G.gems()) if (dist(g, p) < 190) g.pull = true;
      for (const f of around(p, 80)) away(f, p, 120 * dt);
    }
    st.passages = st.passages.filter(p => p.life > 0);

    // Soupape solaire : un anneau au début de chaque surchauffe.
    const gat = h.weapons.gatling;
    if (F('soupape') && gat) {
      if (gat.hot && !st.hot) { const r = 130 * G.area(); ring(h.x, h.y, r, '#ff9d2e', .6); for (const f of around(h, r)) { G.hurt(f, (60 + gat.lv * 14) * G.damage(), '#ff8a34'); f.burn = 3; f.burnDmg = 10 * G.damage(); } G.shake(.3); G.tone(120, 500, .5, .25, 'sawtooth'); }
      st.hot = gat.hot;
    }

    // Fournaise : le cône tenu au même endroit.
    if (F('fournaise') && h.weapons.flammes) {
      if (G.closest(h.x, h.y, 230)) {
        const turned = st.fireAim === undefined || Math.abs(Math.atan2(Math.sin(h.aim - st.fireAim), Math.cos(h.aim - st.fireAim))) > 1.1;
        if (turned) { st.fireAim = h.aim; st.fire = 0; }
        else if ((st.fire += dt) >= 1) { st.fire = 0; add(st.pools, { x: h.x + Math.cos(h.aim) * 80, y: h.y + Math.sin(h.aim) * 80, r: 48 * G.area(), life: 3, tick: 0, dmg: 14 * G.damage() }, 40); if (st.pools.filter(p => !p.wisp).length > 2) st.pools.shift(); G.tone(110, 60, .25, .15, 'sawtooth'); }
      } else st.fire = 0;
    }
    for (const p of st.pools) { p.life -= dt; if ((p.tick -= dt) <= 0) { p.tick = .4; strike(p, p.r, p.dmg, '#ff6b35'); } }
    st.pools = st.pools.filter(p => p.life > 0);
    for (const r of st.runes) r.life -= dt;
    st.runes = st.runes.filter(r => r.life > 0);

    // Horizon figé
    const slowed = G.slowed();
    if (F('horizon') && st.wasSlow && !slowed && st.stored) {
      const p = st.storedAt || h, r = 120 * G.area(); ring(p.x, p.y, r, '#9b6bff', .6); strike(p, r, Math.min(st.stored, 600 * G.damage()), '#9b6bff'); G.shake(.3); st.stored = 0;
    }
    st.wasSlow = slowed;

    // Meules, lames du métier : des disques qui vont d'un point à un autre.
    for (const d of st.discs) {
      const to = d.back ? h : d.to, k = dist(d, to) || 1, step = d.speed * dt;
      d.x += (to.x - d.x) / k * Math.min(k, step); d.y += (to.y - d.y) / k * Math.min(k, step);
      for (const f of around(d, d.r)) if (!d.seen.has(f)) { d.seen.add(f); G.hurt(f, d.dmg, d.color); }
      if (k <= step) { if (d.home && !d.back) { d.back = true; d.seen = new Set(); } else d.done = true; }
    }
    st.discs = st.discs.filter(d => !d.done);

    // Jardin de vie
    if (F('jardin') && h.weapons.aura && h.hp < h.max && every('jardin', 3)) {
      const r = G.aura(), a0 = rand(0, TAU);
      for (let i = 0; i < 3; i++) add(st.buds, { x: h.x + Math.cos(a0 + i * TAU / 3) * r, y: h.y + Math.sin(a0 + i * TAU / 3) * r, life: 8 }, 12);
    }
    for (const b of st.buds) { b.life -= dt; if (G.closest(b.x, b.y, 24)) { b.life = 0; ring(b.x, b.y, 48, '#8be04a'); strike(b, 44 * G.area(), 42 * G.damage(), '#8be04a'); } }
    st.buds = st.buds.filter(b => b.life > 0);

    // Garde croisée
    if (F('garde') && G.foes.length && every('garde', 4)) {
      const a = Math.atan2(st.moveDir.y, st.moveDir.x);
      for (const d of [Math.PI / 2, -Math.PI / 2, Math.PI]) add(st.guards, { x: h.x + Math.cos(a + d) * 85, y: h.y + Math.sin(a + d) * 85, wait: .6, life: .9 }, 9);
    }
    for (const g of st.guards) {
      g.life -= dt; if (g.wait > 0 && (g.wait -= dt) <= 0) { const a = Math.atan2(h.y - g.y, h.x - g.x); for (const d of [-.14, 0, .14]) shard(g.x, g.y, a + d, 26 * G.damage(), '#7fd4ff', { pierce: 3, life: .5 }); }
    }
    st.guards = st.guards.filter(g => g.life > 0);

    // Double exposition : le canon fantôme tire une fois.
    for (const g of st.ghosts) { if ((g.wait -= dt) <= 0) { g.done = true; const f = G.closest(g.x, g.y, 300); if (f) shard(g.x, g.y, Math.atan2(f.y - g.y, f.x - g.x), g.dmg, '#c79bff', { r: 9, pierce: 2, life: .9 }); } }
    st.ghosts = st.ghosts.filter(g => !g.done);

    // Nid des braises
    for (const d of st.dragons) {
      d.life -= dt; const f = G.closest(d.x, d.y, 170);
      if (f && (d.shot -= dt) <= 0) { d.shot = .45; const a = Math.atan2(f.y - d.y, f.x - d.x); for (const k of [-.15, .15]) shard(d.x, d.y, a + k, 14 * G.damage() * G.minion(), '#ff8a34', { burn: true, life: .55 }); }
    }
    st.dragons = st.dragons.filter(d => d.life > 0);

    for (const l of st.lines) { l.life -= dt; if (l.fuse !== undefined && (l.fuse -= dt) <= 0) { l.fuse = undefined; l.color = '#fff'; l.life = .15; cutLine(l.a, l.b, l.dmg, '#ff4d57', new Set([l.skip]), 13); } if (l.cut && (l.tick -= dt) <= 0) { l.tick = .25; cutLine(l.a, l.b, l.cut, '#7fd4ff', l.done, 9); } }
    st.lines = st.lines.filter(l => l.life > 0);
    for (const r of st.rings) r.life -= dt;
    st.rings = st.rings.filter(r => r.life > 0);
  }

  function burstShell() {
    const s = st.shell; st.shell = null;
    const h = G.hero, n = L('mue');
    if (F('chrysalide') && s.charge) { const count = 8 * s.charge; for (let i = 0; i < count; i++) shard(h.x, h.y, i * TAU / count, 24 * G.damage(), '#8be04a', { pierce: 2, life: .8, r: 6 }); ring(h.x, h.y, 90, '#8be04a'); }
    if (n >= 3) { const r = 80 * G.area(); ring(h.x, h.y, r, '#c8f7c5'); for (const f of around(h, r)) { G.hurt(f, 30 * G.damage(), '#c8f7c5'); if (n >= 5) away(f, h, 70); } }
  }

  /* ---------- Événements envoyés par le jeu ---------- */
  function cast() {
    for (const r of st.runes.splice(0)) { add(st.pools, { x: r.x, y: r.y, r: r.r, life: 2.4, tick: 0, dmg: r.dmg, wisp: true }, 40); ring(r.x, r.y, r.r, '#ff6b35'); }
  }
  // Une flaque de Molotov vient de s'éteindre.
  function poolEnded(z) { if (F('encre')) add(st.runes, { x: z.x, y: z.y, r: z.r, dmg: z.dmg, life: 3 }, 12); }
  // L'arme principale vient d'attaquer.
  function fired(key) {
    const h = G.hero;
    st.attacks++;
    if (F('fractal') && ++st.salvos >= 5) { st.salvos = 0; st.fractal = true; }
    if (key === 'pompe' && F('belier') && h.energy >= .99) {
      h.energy = 0;
      const pushed = [];
      for (const f of around(h, 130)) { const b = Math.atan2(f.y - h.y, f.x - h.x); if (Math.abs(Math.atan2(Math.sin(b - h.aim), Math.cos(b - h.aim))) < .7) pushed.push(f); }
      for (const f of pushed) away(f, h, 75);
      const hit = new Set();
      for (const f of pushed) for (const o of around(f, f.r + 4)) if (o !== f) for (const x of [f, o]) if (!hit.has(x)) { hit.add(x); G.hurt(x, 55 * G.damage(), '#ffe08a'); }
      ring(h.x + Math.cos(h.aim) * 80, h.y + Math.sin(h.aim) * 80, 60, '#ffe08a'); G.shake(.25);
    }
    if (key === 'katana' && F('paslune') && st.run >= 2) { st.run = 0; G.bullet(h.x, h.y, h.aim, { dmg: 80 * G.damage(), r: 24, speed: 330, life: 1.4, pierce: 99, bounce: 0, color: '#c9b6ff', kind: 'croissant', magic: true }); }
  }
  // Un tir a touché. `crit` et `killed` viennent du coup porté.
  function hit(f, shot, crit) {
    const main = !shot.magic, h = G.hero;
    if (main && L('prisme') && st.attacks >= (L('prisme') >= 4 ? 4 : 6)) {
      st.attacks = 0; add(st.shards, { f, time: 2 }, 10);
    }
    if (main && st.mark && !f.dead) { st.mark = false; f.marked = t + 2; }
    if (main && st.fractal) { st.fractal = false; const a = Math.atan2(shot.vy, shot.vx); for (const d of [-.6, 0, .6]) shard(f.x, f.y, a + d, shot.dmg * .6, '#ffb347', { noSplit: true, pierce: 1 }); }
    if (F('faille') && shot.src === 'sniper' && crit && st.lines.length < 20) {
      const d = Math.hypot(shot.vx, shot.vy) || 1, a = { x: f.x, y: f.y };
      st.lines.push({ a, b: { x: f.x + shot.vx / d * 150, y: f.y + shot.vy / d * 150 }, life: .7, fuse: .5, dmg: shot.dmg * .8, color: '#ff4d57', skip: f });
    }
    if (F('chasse') && shot.src === 'arc' && f.dead && !shot.royal) {
      const prey = G.foes.filter(o => !o.dead && !o.ally && dist(o, f) < 260).sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
      if (prey) G.bullet(f.x, f.y, Math.atan2(prey.y - f.y, prey.x - f.x), { dmg: shot.dmg, color: '#ffd23f', magic: true, royal: true, src: 'arc', speed: 420, life: 1, pierce: 0, bounce: 0, kind: 'fleche', homing: true });
    }
    if (F('horizon') && shot.src === 'neant' && G.slowed()) { st.stored += shot.dmg * .5; st.storedAt = { x: f.x, y: f.y }; }
    return h;
  }
  // Tout coup porté à un zombie.
  function hurtHook(f, color) {
    if (f.reso > t && L('cloche')) {
      if (F('carillon') && color && ['#ff8a34', '#ff6b35', '#8fe9ff', '#8ff3ff', '#ffe45e', '#4ddcff'].includes(color) && st.bell !== st.rang) {
        st.rang = st.bell;
        for (const o of G.foes) if (!o.dead && o !== f && o.bell === f.bell && o.reso > t) add(st.lines, { a: { x: f.x, y: f.y }, b: { x: o.x, y: o.y }, life: .15, color: '#9be8d8', ring: o }, 40);
        for (const l of st.lines.filter(l => l.ring)) { const o = l.ring; l.ring = null; ring(o.x, o.y, 34, '#9be8d8'); st.pending ||= []; st.pending.push(o); }
        G.tone(880, 440, .5, .2, 'sine');
      }
      if (L('cloche') >= 3 && !f.echoed && color !== '#9be8d8') { f.echoed = true; (st.pending ||= []).push(f); }
    }
  }
  // Les ondes en attente sont jouées après coup, pour éviter les réactions en chaîne.
  function flush() {
    const list = st.pending; if (!list) return;
    st.pending = null;
    for (const f of list) { f.echoed = true; ring(f.x, f.y, 40, '#9be8d8', .3); strike(f, 36, 12 * power('cloche'), '#9be8d8'); }
  }
  function bounced(from, to, shot) {
    if (F('couture') && !st.stitch && !shot.magic) { st.stitch = .45; add(st.lines, { a: { x: from.x, y: from.y }, b: { x: to.x, y: to.y }, life: 1, cut: shot.dmg * .45, tick: 0, done: new Set(), color: '#7fd4ff' }, 24); }
  }
  // Une salve se répète (Écho).
  function echo(x, y, list) {
    const h = G.hero;
    if (F('exposition')) add(st.ghosts, { x, y, wait: .6, dmg: (list[0]?.o.dmg || 10) * 1.5 }, 4);
    if (F('chambre') && st.armed) { st.armed = false; for (const s of list) G.bullet(st.last.x, st.last.y, s.a, { ...s.o, dmg: s.o.dmg * .65, color: '#b88cff', magic: true }); ring(st.last.x, st.last.y, 30, '#b88cff'); }
    return h;
  }
  // Un arc Tesla a touché toute une chaîne d'ennemis.
  function arced(chain, dmg) {
    if (!F('circuit') || chain.length < 3) return;
    const a = chain[chain.length - 1], b = chain[0];
    add(st.lines, { a: { x: a.x, y: a.y }, b: { x: b.x, y: b.y }, life: .2, color: '#ffe45e' });
    cutLine(a, b, dmg * .7, '#ffe45e', new Set(), 14);
  }
  function struck(f) {
    if (!F('orage')) return;
    const o = st.shards.find(s => s.f === f); if (!o || f.glass) return;
    f.glass = true; o.done = true;
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6, b = { x: f.x + Math.cos(a) * 120, y: f.y + Math.sin(a) * 120 }; add(st.lines, { a: { x: f.x, y: f.y }, b, life: .2, color: '#d6c2ff' }); cutLine(f, b, 32 * G.damage(), '#d6c2ff', new Set([f]), 9); }
  }
  const bearers = () => F('orage') ? st.shards.filter(o => !o.f.dead).map(o => o.f) : [];
  // Un contact de scie : la meule part tous les trois contacts.
  function sawHit(saw) {
    if (!F('meule') || ++st.saws < 3 || st.discs.some(d => d.home)) return;
    st.saws = 0; const h = G.hero, a = Math.atan2(saw.y - h.y, saw.x - h.x);
    add(st.discs, { x: saw.x, y: saw.y, to: { x: h.x + Math.cos(a) * 230, y: h.y + Math.sin(a) * 230 }, home: true, speed: 380, r: 24, dmg: 40 * G.damage(), seen: new Set(), color: '#ffcf45' }, 8);
  }
  // Le boomerang ramasse les cristaux.
  function boomerang(b) {
    if (!F('retour')) return;
    for (const g of G.gems()) if (!g.boomed && Math.hypot(g.x - b.x, g.y - b.y) < 34) { g.boomed = g.pull = true; b.fed = Math.min(5, (b.fed || 0) + 1); b.dmg *= b.fed < 5 ? 1.08 : 1; }
  }
  function surge() {
    if (!F('batterie')) return;
    const h = G.hero;
    const pool = G.foes.filter(f => !f.dead && !f.ally && dist(f, h) < 330).sort((a, b) => b.hp - a.hp).slice(0, 4);
    for (const f of pool) G.missile(h.x, h.y, Math.atan2(f.y - h.y, f.x - h.x), 55 * G.damage());
  }
  function breath(at) {
    if (!F('nid') || ++st.breaths < 3) return;
    st.breaths = 0;
    add(st.dragons, { x: at.x, y: at.y, life: 5 * G.minion(), shot: .3 }, 3);
    if (st.dragons.length > 2) st.dragons.shift();
    ring(at.x, at.y, 30, '#ff8a34');
  }
  function teleported(from, to) {
    if (!F('passage') || st.passDir === null) return;
    const a = Math.atan2(to.y - from.y, to.x - from.x);
    if (Math.cos(a - st.passDir) > .6) add(st.passages, { x: from.x, y: from.y, life: 3 }, 2);
  }
  function souffle() {
    if (!F('battement') || (cd.battement || 0) > 0) return;
    cd.battement = 30; const h = G.hero; h.shield = Math.round(h.max * .15); h.shieldTime = 4; ring(h.x, h.y, 40, '#ff6fb0');
  }
  function wounded() {
    const n = L('mue');
    if (!n || st.shell || (cd.mue || 0) > 0) return;
    cd.mue = n >= 4 ? 7 : 10;
    st.shell = { blocks: n >= 2 ? 2 : 1, life: 3, charge: 0 };
  }
  // La carapace arrête-t-elle ce tir ?
  function blocks() {
    const s = st.shell; if (!s) return false;
    s.blocks--; s.charge++; ring(G.hero.x, G.hero.y, 30, '#c8f7c5', .25);
    if (s.blocks <= 0) burstShell();
    return true;
  }
  function dodged() { if (L('boussole') >= 5) for (let i = 0; i < 4; i++) add(st.trail, { x: G.hero.x - st.moveDir.x * i * 26, y: G.hero.y - st.moveDir.y * i * 26, life: 2.5 }, 16); }
  // Chambre sourde : armée après 1 s sans bouger.
  function arm() { if (F('chambre') && st.still >= 1) st.armed = true; }

  const mult = f => f.marked > t ? 1.15 : 1;
  const speed = () => st.boost > 0 ? 1.3 : 1;

  /* ---------- Dessin ---------- */
  const disc = (c, x, y, r, fill, line) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };
  const seg = (c, a, b, color, width) => { c.strokeStyle = color; c.lineWidth = width; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); };
  const dashed = (c, x, y, r, color) => { c.strokeStyle = color; c.lineWidth = 2.5; c.setLineDash([7, 7]); c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.setLineDash([]); };

  function drawGround(c) {
    for (const p of st.plates) { c.globalAlpha = .65; disc(c, p.x, p.y, 28, '#bfeaff', 0); seg(c, { x: p.x - 18, y: p.y }, { x: p.x + 18, y: p.y }, '#fff', 2); seg(c, { x: p.x, y: p.y - 18 }, { x: p.x, y: p.y + 18 }, '#fff', 2); c.globalAlpha = 1; }
    for (const p of st.pools) { c.globalAlpha = Math.min(1, p.life); disc(c, p.x, p.y, p.r, '#ff6b3555'); for (let i = 0; i < 5; i++) { const a = i * 2.4; disc(c, p.x + Math.cos(a) * p.r * .55, p.y + Math.sin(a) * p.r * .45 - Math.abs(Math.sin(t * 9 + i)) * 7, 5 + i % 3 * 2, i % 2 ? '#ffd23f' : '#ff6b35'); } c.globalAlpha = 1; }
    for (const r of st.runes) { dashed(c, r.x, r.y, r.r * .6, '#ff8a34'); seg(c, { x: r.x - 10, y: r.y + 8 }, { x: r.x, y: r.y - 12 }, '#ff8a34', 3); seg(c, { x: r.x, y: r.y - 12 }, { x: r.x + 10, y: r.y + 8 }, '#ff8a34', 3); }
    if (st.anchor) { const m = st.anchor; dashed(c, m.x, m.y, m.r, '#7fd4ff99'); ART.icon(c, 'ancre', m.x, m.y + 6, 26); }
    for (const p of st.passages) { for (let i = 0; i < 3; i++) { c.strokeStyle = '#ff9e7a'; c.lineWidth = 4; c.beginPath(); c.arc(p.x, p.y, 14 + i * 13, t * (5 - i), t * (5 - i) + 4); c.stroke(); } }
    for (const p of st.trail) { c.globalAlpha = Math.min(.5, p.life / 2.5); disc(c, p.x, p.y + 14, 22, '#ff9e7a'); c.globalAlpha = 1; }
  }

  function drawOver(c) {
    const h = G.hero;
    for (const o of st.threads) for (let i = 0; i < (o.pts.length > 2 ? 3 : 1); i++) { const a = o.pts[i], b = o.pts[(i + 1) % o.pts.length]; seg(c, a, b, '#ffb3f066', 6); seg(c, a, b, '#fff', 1.5); disc(c, a.x, a.y, 4, '#ffb3f0', 2); }
    for (const w of st.waves) {
      const nx = -w.dy, ny = w.dx, mx = w.x + w.dx * 16 * (w.back ? -1 : 1), my = w.y + w.dy * 16 * (w.back ? -1 : 1);
      c.strokeStyle = w.back ? '#5aa9ff88' : '#5aa9ffdd'; c.lineWidth = 9; c.beginPath(); c.moveTo(w.x + nx * w.wide, w.y + ny * w.wide); c.quadraticCurveTo(mx + w.dx * 24, my + w.dy * 24, w.x - nx * w.wide, w.y - ny * w.wide); c.stroke(); c.strokeStyle = '#dff9ff'; c.lineWidth = 2.5; c.stroke();
    }
    for (const b of st.bubbles) { disc(c, b.x, b.y, 8, '#5aa9ff55', 0); c.strokeStyle = '#dff9ff'; c.lineWidth = 1.5; c.stroke(); }
    for (const l of st.lines) { seg(c, l.a, l.b, l.color + '88', l.cut ? 4 : 6); seg(c, l.a, l.b, '#ffffffcc', 1.5); }
    for (const b of st.beams) { const a = b.now ?? b.a, end = { x: b.x + Math.cos(a) * b.len, y: b.y + Math.sin(a) * b.len }; seg(c, b, end, '#fff3a055', 18); seg(c, b, end, '#fff3a0', 5); }
    for (const d of st.discs) ART.icon(c, 'scies', d.x, d.y, d.r * 2.1, t * 18);
    for (const b of st.buds) { for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t; disc(c, b.x + Math.cos(a) * 6, b.y + Math.sin(a) * 6, 4.5, '#ff9ad5', 1.5); } disc(c, b.x, b.y, 4, '#ffd23f', 1.5); }
    for (const w of st.wisps) { disc(c, w.x, w.y, 11 + Math.sin(t * 12) * 2, '#ffb84d66'); disc(c, w.x, w.y, 5, '#fff3c4'); }
    for (const g of st.guards) { c.globalAlpha = Math.min(1, g.life * 3); ART.icon(c, 'garde', g.x, g.y, 28); c.globalAlpha = 1; }
    for (const g of st.ghosts) { c.globalAlpha = .65; ART.icon(c, 'blaster', g.x, g.y, 30); c.globalAlpha = 1; dashed(c, g.x, g.y, 16, '#c79bff'); }
    for (const d of st.dragons) ART.icon(c, 'dragon', d.x, d.y + Math.sin(t * 7 + d.x) * 4, 24);
    for (const o of st.shards) ART.icon(c, 'prisme', o.f.x, o.f.y - o.f.r - 8, 17, Math.sin(t * 6) * .2);
    for (const f of G.foes) {
      if (f.reso > t) { c.strokeStyle = '#9be8d8'; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, f.r * 1.2 + Math.sin(t * 14) * 2, 0, TAU); c.stroke(); }
      if (f.marked > t) dashed(c, f.x, f.y, f.r * 1.5, '#ff9e7a');
    }
    if (L('lanterne')) { const l = st.lantern; disc(c, l.x, l.y, 22, '#ffb84d22'); ART.icon(c, 'lanterne', l.x, l.y, 24); for (let i = 0; i < l.stock; i++) disc(c, l.x - 9 + i * 6, l.y + 15, 2.5, '#a3e635'); }
    if (st.shell) { c.strokeStyle = '#c8f7c5cc'; c.lineWidth = 3.5; for (let i = 0; i < st.shell.blocks + 1; i++) { c.beginPath(); c.arc(h.x, h.y, 27, t * 3 + i * TAU / (st.shell.blocks + 1), t * 3 + i * TAU / (st.shell.blocks + 1) + 1.6); c.stroke(); } }
    if (h.shield) { c.strokeStyle = '#ff6fb0'; c.lineWidth = 3; c.beginPath(); c.arc(h.x, h.y, 31, 0, TAU); c.stroke(); }
    if (st.compass && !st.compass.used) { const a = st.compass.a; c.save(); c.translate(h.x + Math.cos(a) * 52, h.y + Math.sin(a) * 52); c.rotate(a); c.fillStyle = '#ff9e7a'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.moveTo(12, 0); c.lineTo(-7, -9); c.lineTo(-2, 0); c.lineTo(-7, 9); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    for (const r of st.rings) { const k = 1 - r.life / r.max; c.globalAlpha = r.life / r.max; c.strokeStyle = r.color; c.lineWidth = 7 * (1 - k) + 2; c.beginPath(); c.arc(r.x, r.y, r.r * (.3 + k * .7), 0, TAU); c.stroke(); c.globalAlpha = 1; }
  }

  return { reset, update: (dt, move) => { update(dt, move); arm(); flush(); }, cast, poolEnded, fired, hit, hurtHook, bounced, echo, arced, struck, bearers, sawHit, boomerang, surge, breath, teleported, souffle, wounded, blocks, dodged, mult, speed, drawGround, drawOver,
    get counts() { return Object.fromEntries(Object.entries(st).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.length])); } };
})();
