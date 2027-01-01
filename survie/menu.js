// Le camp : tout ce qui reste d'une partie à l'autre, et les écrans autour du jeu.
window.META = (() => {
  const HEROES = [
    { id: 'leo', name: 'Léo', role: 'Équilibré · Arme principale', perk: 'Débrouillard : 2 relances de plus et +10 % d’expérience', rerolls: 2, xp: .1, price: 0, weapons: ['blaster'], look: { shirt: '#3b82f6', hat: '#e11d48', hair: '#5b3a1e', skin: '#ffcf9f', style: 'casquette' } },
    { id: 'nina', name: 'Nina', role: 'Vitesse +12 % · Arme principale et Molotov', perk: 'Insaisissable : 12 % de chances d’esquiver un coup', dodge: .12, price: 150, weapons: ['blaster', 'molotov'], speed: .12, look: { shirt: '#f97316', hat: '#be123c', hair: '#7a1023', skin: '#f3bd8c', style: 'couettes' } },
    { id: 'bruno', name: 'Bruno', role: '+40 PV · Arme principale et Scies', perk: 'Peau dure : 10 % de protection', armor: .1, price: 320, weapons: ['blaster', 'scies'], hp: 40, speed: -.08, look: { shirt: '#166534', hat: '#1f2937', hair: '#7a4a2a', skin: '#d99a6c', style: 'barbe' } },
    { id: 'sam', name: 'Sam', role: 'Aimant +40 % · Arme principale et Drone', perk: 'Récupérateur : +20 % de pièces', coins: .2, price: 550, weapons: ['blaster', 'drone'], magnet: .4, look: { shirt: '#7c3aed', hat: '#facc15', hair: '#111827', skin: '#b97a50', style: 'lunettes' } },
    { id: 'maya', name: 'Maya', role: 'Arme principale et Foudre', perk: 'Survoltée : +12 % de dégâts', dmg: .12, price: 700, weapons: ['blaster', 'foudre'], look: { shirt: '#0ea5e9', hat: '#fde047', hair: '#fde047', skin: '#8d5a3b', style: 'couettes' } },
    { id: 'karim', name: 'Karim', role: 'Arme principale et Champ', perk: 'Secouriste : +0,8 PV par seconde', regen: .8, price: 850, weapons: ['blaster', 'aura'], look: { shirt: '#e5e7eb', hat: '#dc2626', hair: '#111827', skin: '#c68a5e', style: 'barbe' } },
    { id: 'tina', name: 'Tina', role: 'Arme principale et Boomerang', perk: 'Vive : tes armes vont 12 % plus vite', haste: .12, price: 1000, weapons: ['blaster', 'boomerang'], look: { shirt: '#14b8a6', hat: '#0f172a', hair: '#ec4899', skin: '#ffd9b3', style: 'lunettes' } },
    { id: 'max', name: 'Max', role: 'Arme principale et Missiles', perk: 'Artificier : explosions et zones 20 % plus larges', area: .2, price: 1300, weapons: ['blaster', 'missile'], look: { shirt: '#ca8a04', hat: '#14532d', hair: '#92400e', skin: '#f0b98d', style: 'casquette' } }
  ];
  const SLOTS = { casque: ['Casque', 'PV', 14, 'Casque de chantier'], veste: ['Veste', '% de protection', 6, 'Veste en cuir'], gants: ['Gants', '% de dégâts', 7, 'Gants de choc'], bottes: ['Bottes', '% de vitesse', 3, 'Bottes de marche'] };
  const RARITY = [['Commun', '#c3c4e0'], ['Rare', '#4ddcff'], ['Épique', '#c58bff'], ['Légendaire', '#ffcf45']];
  const CHESTS = [{ id: 'bois', name: 'En bois', price: 60, odds: [70, 25, 5, 0] }, { id: 'dore', name: 'Doré', price: 220, odds: [0, 60, 32, 8] }];
  const TRAIN = [['degats', 'Force', '+6 % dégâts', 'degats'], ['coeur', 'Santé', '+10 PV', 'coeur'], ['basket', 'Jambes', '+3 % vitesse', 'basket'], ['aimant', 'Récolte', '+8 % pièces', 'aimant'],
    ['armure', 'Armure', '+3 % protection', 'calme', 5], ['savoir', 'Savoir', '+5 % expérience', 'grimoire', 5], ['soin', 'Premiers soins', '+0,3 PV par seconde', 'regen', 5], ['chance', 'Chance', '+1 relance', 'ricochet', 3]];
  // Chaque survivant monte jusqu’au niveau 5 : +5 PV et +3 % de dégâts par niveau.
  const HERO_MAX = 5, heroLevel = id => data.levels?.[id] || 1, heroPrice = id => 100 * heroLevel(id);
  // [id, nom, texte, objectif, pièces, XP, dessin]
  const QUESTS = {
    jour: [['kills', 'Nettoyage', 'Élimine 100 zombies', 100, 60, 40, 'marcheur'], ['time', 'Tenir bon', 'Survis 5 min en une partie', 300, 100, 60, 'chien'], ['colosse', 'Choc frontal', 'Bats le Colosse avant 3 min', 1, 120, 80, 'colosse']],
    semaine: [['wkills', 'Grand ménage', 'Élimine 1500 zombies', 1500, 300, 200, 'enrage'], ['wboss', 'Chasseur de boss', 'Bats 3 boss', 3, 250, 180, 'fossoyeur'], ['wruns', 'Habitué', 'Joue 10 parties', 10, 200, 150, 'coureur']]
  };
  const $ = id => document.getElementById(id);
  let game, data, tab = 'combat', view = '', period = 'jour', chosen = null, preview = null, message = '', mode = 'menu', run = null, last = null, settings = false, odds = false;

  /* ---------- Sauvegarde ---------- */
  const save = () => { game.write('pieces', data.coins); game.write('boutique', JSON.stringify(data.train)); const { coins, train, ...rest } = data; game.write('profil', JSON.stringify(rest)); };
  const today = () => new Date().toLocaleDateString('fr-CA');
  const week = () => { const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toLocaleDateString('fr-CA'); };
  function refresh() {   // nouvelles quêtes chaque jour et chaque lundi
    if (data.jour?.date !== today()) data.jour = { date: today(), got: {}, claimed: [] };
    if (data.semaine?.date !== week()) data.semaine = { date: week(), got: {}, claimed: [] };
  }
  function load(arcade) {
    game = arcade;
    data = { coins: +game.read('pieces', 0) || 0, train: {}, arme: 'blaster', armes: ['blaster', 'pompe'], owned: ['leo'], hero: 'leo', items: [], gear: {}, free: true, xp: 0 };
    try { data.train = JSON.parse(game.read('boutique', '{}')) || {}; Object.assign(data, JSON.parse(game.read('profil', '{}')) || {}); } catch {}
    // Ancienne sauvegarde : un seul objet par emplacement.
    for (const slot in data.gear) if (typeof data.gear[slot] === 'object') { const g = data.gear[slot]; data.items.push({ slot, rarity: g.rarity, level: g.level }); data.gear[slot] = g.rarity; }
    refresh();
    ART.onload(() => { navIcons(); render(); });
    navIcons(); render();
  }

  /* ---------- Valeurs ---------- */
  const hero = (id = data.hero) => HEROES.find(h => h.id === id) || HEROES[0];
  const item = (slot, rarity) => data.items.find(i => i.slot === slot && i.rarity === rarity);
  const value = i => i ? Math.round(SLOTS[i.slot][2] * (i.rarity + 1 + i.level * .25)) : 0;
  const bonus = slot => value(item(slot, data.gear[slot]));
  const account = () => 1 + Math.floor(Math.sqrt(data.xp / 60));
  const stats = () => {
    const h = hero(), t = data.train, up = heroLevel(h.id) - 1;
    return {
      hp: 100 + (h.hp || 0) + bonus('casque') + 10 * (t.coeur || 0) + 5 * up, armor: Math.min(.55, bonus('veste') / 100 + (h.armor || 0) + .03 * (t.armure || 0)),
      dodge: h.dodge || 0, xp: 1 + (h.xp || 0) + .05 * (t.savoir || 0), regen: .3 * (t.soin || 0) + (h.regen || 0), rerolls: 3 + (h.rerolls || 0) + (t.chance || 0), haste: h.haste || 0, area: h.area || 0,
      damage: bonus('gants') / 100 + .06 * (t.degats || 0) + .03 * up + (h.dmg || 0), speed: 1 + (h.speed || 0) + bonus('bottes') / 100 + .03 * (t.basket || 0),
      magnet: 1 + (h.magnet || 0), coins: 1 + .08 * (t.aimant || 0) + (h.coins || 0), weapons: h.weapons.map(k => k === 'blaster' ? data.arme : k), arme: data.arme, look: h.look
    };
  };

  /* ---------- Gains ---------- */
  function finish(r) {
    refresh();
    last = r;
    data.coins += r.earned; data.xp += Math.round(r.kills / 10 + r.seconds / 5);
    const add = (p, key, n) => p.got[key] = (p.got[key] || 0) + n;
    add(data.jour, 'kills', r.kills);
    data.jour.got.time = Math.max(data.jour.got.time || 0, Math.floor(r.seconds));
    if (r.colosseAt !== null && r.colosseAt < 180) data.jour.got.colosse = 1;
    add(data.semaine, 'wkills', r.kills); add(data.semaine, 'wboss', r.bosses); add(data.semaine, 'wruns', 1);
    save();
  }
  function claim(kind, q) {
    const p = data[kind];
    if (p.claimed.includes(q[0]) || (p.got[q[0]] || 0) < q[3]) return;
    p.claimed.push(q[0]); data.coins += q[4]; data.xp += q[5];
    game.tone(500, 1200, .25, .2, 'triangle'); save(); render();
  }
  function open(chest, free) {
    if (!free && data.coins < chest.price) return;
    if (free) data.free = false; else data.coins -= chest.price;
    let roll = Math.random() * 100, rarity = 0;
    while (rarity < 3 && (roll -= chest.odds[rarity]) >= 0) rarity++;
    const slots = Object.keys(SLOTS), slot = slots[Math.floor(Math.random() * slots.length)], old = item(slot, rarity);
    if (old) old.level++; else data.items.push({ slot, rarity, level: 0 });
    if (data.gear[slot] === undefined) data.gear[slot] = rarity;
    message = old ? `Doublon : ${SLOTS[slot][3]} monte au niveau ${old.level}` : `${SLOTS[slot][3]} · ${RARITY[rarity][0]} !`;
    preview = { slot, rarity };
    game.tone(400, 1400, .35, .25, 'triangle'); save(); render();
  }

  /* ---------- Petits outils d'affichage ---------- */
  const el = (tag, cls = '', ...children) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...children.filter(c => c !== null && c !== false)); return n; };
  const txt = (tag, text, cls = '') => el(tag, cls, String(text));
  const btn = (cls, onclick, ...children) => { const b = el('button', cls, ...children); b.type = 'button'; b.onclick = onclick; return b; };
  function art(w, h, draw, cls = '') {
    const cv = el('canvas', cls); cv.width = w * 2; cv.height = h * 2; cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const c = cv.getContext('2d'); c.scale(2, 2); draw(c);
    return cv;
  }
  const icon = (name, size) => art(size, size, c => ART.icon(c, name, size / 2, size / 2, size * .86), 'ico');
  const portrait = (h, size) => art(size, size, c => ART.survivor(c, size / 2 - size * .03, size / 2 + size * .05, h.look, 0, size / 44));
  const SPRITE = {
    marcheur: { r: 14, look: 'image', skin: '#a3bf7c', shirt: '#467db0' }, chien: { r: 13, look: 'chien', skin: '#8d7b78' }, enrage: { r: 14, look: 'simple', skin: '#c4635a', shirt: '#3a1f2b', horde: true },
    coureur: { r: 12, look: 'maigre', skin: '#b5c27a', shirt: '#8f2d2d' }, colosse: { r: 34, look: 'colosse', skin: '#93a35a', shirt: '#6e1730' }, fossoyeur: { r: 30, look: 'fossoyeur', skin: '#a8a3bd', shirt: '#1f2937' }
  };
  const monster = (c, kind, x, y, size, flip) => {
    const f = ART.frames(SPRITE[kind]).walk[1];
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); c.drawImage(f, -size / 2, -size / 2, size, size); c.restore();
  };
  const hold = (c, x, y, k, h) => { c.save(); c.translate(x, y); c.scale(k, k); ARMES.draw(c, data.arme, { time: 1, hand: h.look.skin }); c.restore(); };
  // Le boulevard au coucher du soleil, avec sa ville.
  const scene = (h, boss) => art(320, 180, c => {
    const sky = c.createLinearGradient(0, 0, 0, 150);
    if (boss) { sky.addColorStop(0, '#2f2a66'); sky.addColorStop(1, '#6f5a8a'); } else { sky.addColorStop(0, '#c9506a'); sky.addColorStop(1, '#f3a35f'); }
    c.fillStyle = sky; c.fillRect(0, 0, 320, 180);
    c.fillStyle = boss ? '#b9f7ee' : '#ffe9a0'; c.beginPath(); c.arc(235, 48, 30, 0, 7); c.fill();
    for (const [color, base, step] of [['#5a3f66', 150, 29], ['#3b2f55', 160, 37]])
      for (let i = 0, x = -8; x < 320; i++) {
        const w = step - 8 + (i * 13) % 17, tall = 45 + (i * 37 + step) % 68;
        c.fillStyle = color; c.fillRect(x, base - tall, w, tall);
        c.fillStyle = '#ffd27a88'; for (let wy = base - tall + 8; wy < base - 12; wy += 13) for (let wx = x + 5; wx < x + w - 6; wx += 10) if ((wx * 7 + wy) % 5 < 2) c.fillRect(wx, wy, 4, 6);
        x += w + 3;
      }
    c.fillStyle = '#54465c'; c.fillRect(0, 148, 320, 32); c.fillStyle = '#e9c46a'; for (let x = 12; x < 320; x += 56) c.fillRect(x, 164, 30, 4);
    ART.survivor(c, 72, 122, h.look, 0, 2.7);
    hold(c, 96, 138, 1.7, h);
    monster(c, 'marcheur', 196, 126, 82, true);
    if (boss) monster(c, 'colosse', 262, 108, 132, true); else { monster(c, 'coureur', 250, 112, 78, true); monster(c, 'fossoyeur', 290, 112, 104, true); }
  }, 'scene');
  const go = (t, v = '') => { tab = t; view = v; message = ''; settings = false; odds = false; chosen = null; render(); };

  /* ---------- Écrans du camp : [titre, contenu, bouton principal] ---------- */
  const VIEWS = {
    combat: () => ['Survie Zombie', [
      el('div', 'frame', scene(hero()), txt('span', 'MODE • INFINI', 'badge'), btn('swap', () => go('combat', 'heros'), 'Changer de héros')),
      el('div', 'box center', txt('h2', 'Boulevard 13'), txt('p', 'Survis aussi longtemps que possible.'), txt('p', `Record   ${game.best} zombies`, 'gold')),
      btn('box line', () => go('combat', 'armurerie'), icon(data.arme, 44), el('div', 'grow', txt('h3', 'Armurerie'), txt('p', `Arme : ${ARMES.LIST[data.arme].name}`, 'gold')), txt('b', '›')),
      btn('ghost', () => go('combat', 'grimoire'), 'Grimoire des fusions  ›'),
      btn('ghost', () => go('combat', 'parties'), 'Mes parties et records  ›')
    ], 'JOUER ▶'],
    armurerie: () => ['Armurerie', [
      txt('p', 'Ton arme principale occupe la première place active.', 'center soft'),
      ...Object.entries(ARMES.LIST).map(([key, w]) => {
        const mine = data.armes.includes(key), on = data.arme === key;
        return el('div', 'box line arm' + (on ? ' on' : ''), art(76, 56, c => { c.translate(24, 30); c.scale(1.25, 1.25); ARMES.draw(c, key, { time: 1 }); }),
          el('div', 'grow', txt('h3', w.name), txt('p', w.text, 'soft'), txt('p', `Évolution : ${w.evo[0]} (${SURVIE.POWERS[w.with].name})`, 'gold')),
          btn('small ' + (on ? 'off' : mine ? 'main' : data.coins < w.price ? 'price off' : 'price'), () => {
            if (!mine) { if (data.coins < w.price) return; data.coins -= w.price; data.armes.push(key); }
            data.arme = key; game.tone(500, 900, .12, .2); save(); render();
          }, on ? 'Choisie' : mine ? 'Choisir' : `${w.price} ★`));
      }),
      btn('ghost', () => go('combat'), '‹ Retour')
    ]],
    heros: () => {
      const h = hero(chosen || data.hero), mine = data.owned.includes(h.id);
      return ['Survivants', [
        el('div', 'frame', art(320, 200, c => { c.fillStyle = '#4a4e62'; c.fillRect(0, 0, 320, 200); c.fillStyle = '#e9c46a'; for (let x = 12; x < 320; x += 56) c.fillRect(x, 172, 30, 4); ART.survivor(c, 160, 110, h.look, 0, 4.2); }, 'scene'), txt('b', h.name.toUpperCase(), 'caption')),
        txt('p', h.role, 'center'),
        el('div', 'box center', txt('p', h.perk, 'gold'),
          mine ? txt('p', `NIVEAU ${heroLevel(h.id)} / ${HERO_MAX}  ·  +${5 * (heroLevel(h.id) - 1)} PV  ·  +${3 * (heroLevel(h.id) - 1)} % dégâts`, 'soft') : null,
          mine && heroLevel(h.id) < HERO_MAX ? btn('price' + (data.coins < heroPrice(h.id) ? ' off' : ''), () => {
            const price = heroPrice(h.id); if (data.coins < price) return;
            data.coins -= price; (data.levels ||= {})[h.id] = heroLevel(h.id) + 1; game.tone(500, 1000, .15, .2); save(); render();
          }, `AMÉLIORER · ${heroPrice(h.id)} pièces`) : null),
        el('div', 'row four', ...HEROES.map(o => btn('tile' + (o.id === h.id ? ' on' : ''), () => { chosen = o.id; render(); }, portrait(o, 48), txt('span', data.owned.includes(o.id) ? o.name : o.price + ' ★')))),
        btn('main' + (!mine && data.coins < h.price ? ' off' : ''), () => {
          if (!mine) { if (data.coins < h.price) return; data.coins -= h.price; data.owned.push(h.id); }
          data.hero = h.id; game.tone(500, 900, .12, .2); save(); go('combat');
        }, mine ? `CHOISIR ${h.name.toUpperCase()}` : `DÉBLOQUER · ${h.price} PIÈCES`),
        btn('ghost', () => go('combat'), '‹ Retour')
      ]];
    },
    parties: () => {
      const { runs, boss } = SURVIE.history(), time = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
      const max = key => Math.max(0, ...runs.map(r => r[key]));
      const chips = run => el('div', 'slots', ...Object.entries({ ...run.a, ...run.p }).map(([k, n]) => el('span', 'cell', icon(k, 28), txt('small', String(n)))));
      return ['Mes parties', [
        el('div', 'box center', txt('h3', 'RECORDS', 'gold'), txt('p', `Temps ${time(max('t'))}  ·  ${Math.max(game.best, max('k'))} zombies  ·  niveau ${max('n')}`),
          ...Object.entries(boss).map(([k, s]) => txt('p', `${SURVIE.bossName(k)} : tué en ${time(s)}`, 'soft'))),
        runs.length ? null : txt('p', 'Termine une partie pour la voir ici.', 'center soft'),
        ...runs.map(r => el('div', 'box', txt('h3', `${time(r.t)}  ·  ${r.k} zombies  ·  niv. ${r.n}`), txt('p', r.d.split('-').reverse().join('/'), 'soft'), chips(r),
          r.f.length ? txt('p', `Fusions : ${r.f.map(f => MAGIE.FUSIONS[f]?.name || f).join(', ')}`, 'gold') : null,
          ...r.b.map(([k, at, s]) => txt('p', `${SURVIE.bossName(k)} à ${time(at)}${s ? `, tué en ${time(s)}` : ''}`, 'soft')))),
        btn('ghost', () => go('combat'), '‹ Retour')
      ]];
    },
    grimoire: () => ['Grimoire', [
      txt('p', 'Monte les deux ingrédients au maximum : la fusion apparaît à la montée de niveau suivante.', 'center soft'),
      txt('p', `${Object.keys(MAGIE.FUSIONS).length} fusions. Une fusion est définitive.`, 'center gold'),
      ...Object.entries(MAGIE.FUSIONS).map(([key, f]) => el('div', 'box line', icon(key, 58), el('div', '', txt('h3', f.name),
        txt('p', f.need.map(recipePart).join('  +  '), 'gold'), txt('p', f.text, 'soft')))),
      txt('h2', `Les ${Object.keys(MAGIE.SKILLS).length} pouvoirs magiques`, 'center'),
      ...Object.entries(MAGIE.SKILLS).map(([key, s]) => el('details', 'box', el('summary', '', icon(key, 34), txt('span', s.name)), ...s.levels.map((l, i) => txt('p', `${i + 1}. ${l}`, 'soft')), ...Object.values(MAGIE.FUSIONS).filter(f => f.need.some(n => n[1] === key)).map(f => txt('p', `Fusion ${f.name} : ${f.need.map(recipePart).join(' + ')}`, 'gold')))),
      btn('ghost', () => go('combat'), '‹ Retour')
    ]],
    equip: () => ['Équipement', [
      el('div', 'box doll',
        ...Object.entries(SLOTS).map(([slot, [name]]) => { const i = item(slot, data.gear[slot]); const b = btn('gear ' + slot, () => { chosen = i ? { slot, rarity: i.rarity } : null; tab = 'equip'; view = 'sac'; render(); }, icon(slot, 42), txt('span', name)); b.style.setProperty('--c', i ? RARITY[i.rarity][1] : '#4a4a68'); return b; }),
        el('div', 'me', portrait(hero(), 130), txt('b', hero().name.toUpperCase(), 'gold'))),
      txt('h3', 'BONUS ACTIFS', 'gold'),
      el('div', 'box two', ...[['coeur', `${stats().hp} PV`], ['calme', `${Math.round(stats().armor * 100)} % protection`], ['degats', `+${Math.round(stats().damage * 100)} % dégâts`], ['basket', `${Math.round((stats().speed - 1) * 100)} % vitesse`]].map(([i, t]) => el('div', 'line', icon(i, 26), txt('span', t)))),
      btn('main', () => go('equip', 'sac'), 'VOIR LE SAC ›')
    ]],
    sac: () => {
      const list = [...data.items].sort((a, b) => b.rarity - a.rarity);
      const sel = (chosen && item(chosen.slot, chosen.rarity)) || list[0];
      const worn = sel && data.gear[sel.slot] === sel.rarity;
      return ['Inventaire', [
        txt('h3', `SAC / ${list.length} OBJET${list.length > 1 ? 'S' : ''}`, 'gold'),
        list.length ? el('div', 'row four', ...list.map(i => { const b = btn('slot' + (i === sel ? ' on' : '') + (data.gear[i.slot] === i.rarity ? ' worn' : ''), () => { chosen = { slot: i.slot, rarity: i.rarity }; render(); }, icon(i.slot, 46)); b.style.setProperty('--c', RARITY[i.rarity][1]); return b; }))
          : txt('p', 'Ton sac est vide : ouvre un coffre à la Boutique.', 'center soft'),
        sel && el('div', 'box', el('div', 'line', icon(sel.slot, 64), el('div', '', txt('h2', SLOTS[sel.slot][3]), txt('p', RARITY[sel.rarity][0].toUpperCase() + (sel.level ? ` · NIV. ${sel.level}` : ''), 'gold'))),
          txt('p', worn ? `Porté : +${value(sel)} ${SLOTS[sel.slot][1]}` : `+${bonus(sel.slot)}  →  +${value(sel)} ${SLOTS[sel.slot][1]}`, 'good'),
          !worn && data.gear[sel.slot] !== undefined && txt('p', 'L’ancien objet retourne au sac.', 'soft')),
        sel && btn('main' + (worn ? ' off' : ''), () => { data.gear[sel.slot] = sel.rarity; game.tone(600, 1100, .15, .2); save(); render(); }, worn ? 'ÉQUIPÉ ✓' : 'ÉQUIPER'),
        btn('ghost', () => go('equip'), '‹ Retour')
      ]];
    },
    boutique: () => ['Boutique', [
      data.free && el('div', 'box line offer', icon('coffre', 70), el('div', '', txt('h2', 'Premier coffre'), btn('main small', () => open(CHESTS[0], true), 'OFFERT'))),
      message && el('div', 'box line won', preview && icon(preview.slot, 44), txt('b', message)),
      txt('h3', 'COFFRES', 'gold'),
      el('div', 'row two', ...CHESTS.map(chest => el('div', 'box center ' + chest.id, icon('coffre', 80), txt('h2', chest.name), btn('price' + (data.coins < chest.price ? ' off' : ''), () => open(chest, false), `${chest.price} pièces`)))),
      btn('box center', () => { odds = !odds; render(); }, txt('b', 'Chances de butin ›', 'blue'), txt('p', 'Un doublon améliore ton équipement.', 'soft'),
        ...(odds ? CHESTS.map(ch => txt('p', `${ch.name} : ${ch.odds.map((o, r) => o ? `${RARITY[r][0]} ${o} %` : '').filter(Boolean).join(' · ')}`)) : []))
    ]],
    quetes: () => ['Quêtes', [
      el('div', 'row two', ...[['jour', 'Du jour'], ['semaine', 'Semaine']].map(([k, label]) => btn('toggle' + (period === k ? ' on' : ''), () => { period = k; render(); }, label))),
      ...QUESTS[period].map(q => {
        const [id, name, text, goal, coins, xp, who] = q, p = data[period], got = Math.min(goal, p.got[id] || 0), done = got >= goal, claimed = p.claimed.includes(id);
        const shown = id === 'time' ? `${Math.floor(got / 60)} / ${goal / 60} min` : `${got} / ${goal}`;
        const bar = el('div', 'bar', el('i')); bar.firstChild.style.width = got / goal * 100 + '%';
        return el('div', 'box line quest', el('div', 'face', art(60, 60, c => monster(c, who, 30, 30, who === 'colosse' || who === 'fossoyeur' ? 68 : 58)), txt('p', shown, 'gold')),
          el('div', '', txt('h3', name), txt('p', text, 'soft'), txt('p', `+${coins} pièces · +${xp} XP`, 'gold'), bar,
            btn('small ' + (claimed ? 'off' : done ? 'main' : 'blue'), () => done ? claim(period, q) : id === 'colosse' ? go('quetes', 'mission') : $('play').click(), claimed ? 'Récupéré ✓' : done ? 'Récupérer' : id === 'colosse' ? 'Voir la quête' : 'Jouer')));
      })
    ]],
    mission: () => ['Mission 03', [
      el('div', 'frame', scene(hero(), true), txt('span', 'QUÊTE • BOSS', 'badge')),
      el('div', 'box center', txt('h2', 'Choc frontal'), txt('p', 'Bats le Colosse avant 3 minutes.'), txt('p', 'Butin  +120 pièces • +80 XP', 'gold')),
      btn('ghost', () => go('quetes'), '‹ Retour')
    ], 'LANCER LA QUÊTE'],
    talents: () => ['Entraînement', [
      txt('p', 'Bonus permanents pour tous tes héros', 'center'),
      ...TRAIN.map(([key, name, text, pic, max]) => {
        const level = data.train[key] || 0, price = 40 + level * 35, full = max && level >= max;
        return el('div', 'box line train', icon(pic, 44), el('div', 'grow', txt('h3', name), txt('p', text), txt('p', max ? `NIVEAU ${level} / ${max}` : `NIVEAU ${level}`, 'blue')),
          btn('price' + (full || data.coins < price ? ' off' : ''), () => { if (full || data.coins < price) return; data.coins -= price; data.train[key] = level + 1; game.tone(500, 1000, .15, .2); save(); render(); }, full ? 'MAX' : `${price} pièces`));
      })
    ]]
  };

  // Pause : les 8 places actives, les 8 passives, les évolutions et leurs ingrédients.
  let picked = null;
  function weaponsInPlay() {
    if (!run) return [];
    const row = (title, keys, size = 8) => el('div', 'box', txt('h3', size < 8 ? title : `${title}  ${keys.length}/8`, 'gold'), el('div', 'slots',
      ...Array.from({ length: size }, (_, i) => {
        if (!keys[i]) return el('span', 'cell empty');
        const d = SURVIE.describe(keys[i], run);
        return btn('cell' + (d.special ? ' special' : '') + (picked === d.key ? ' on' : ''), () => { picked = picked === d.key ? null : d.key; render(); }, icon(d.key, 32), txt('small', '★'.repeat(d.level)));
      })));
    const d = picked && SURVIE.describe(picked, run);
    const goals = Object.entries(run.weapons).filter(([, w]) => !w.evo).map(([k, w]) => { const info = SURVIE.WEAPONS[k]; return txt('p', `${info.evo[0]} : ${info.name} ${w.lv}/5 ${run.powers[info.with] ? '+ ' + SURVIE.POWERS[info.with].name + ' (acquis)' : '+ ' + SURVIE.POWERS[info.with].name}`, 'soft'); });
    const base = SURVIE.baseKeys(run.weapons, run.fused);
    return [base.length ? row('DE BASE (hors des 8 places)', base, base.length) : null, row('ACTIVES', SURVIE.actives(run.weapons, run.magic, run.fused)), row('PASSIVES', SURVIE.passives(run.powers, run.magic, run.fused)),
      d ? el('div', 'box', el('div', 'line', icon(d.key, 54), el('div', '', txt('h3', d.name), txt('p', '★'.repeat(d.level) + '☆'.repeat(d.max - d.level), 'gold'))), ...d.lines.map(l => txt('p', l, 'soft'))) : txt('p', 'Touche une icône pour les détails.', 'center soft'),
      goals.length ? el('div', 'box', txt('h3', 'ÉVOLUTIONS À OBTENIR', 'gold'), ...goals) : null,
      ...Object.keys(run.fused).map(k => el('div', 'box line special', icon(k, 44), el('div', '', txt('h3', MAGIE.FUSIONS[k].name), txt('p', MAGIE.FUSIONS[k].text, 'soft'))))];
  }

  const recipePart = ([type, k]) => type === 's' ? `${MAGIE.SKILLS[k].name} 5` : type === 'w' ? `${SURVIE.WEAPONS[k].name} 5` : `${SURVIE.POWERS[k].name} max`;

  function render() {
    if (!data) return;
    const card = $('card'), me = hero();
    card.dataset.mode = mode;
    $('top').replaceChildren(
      el('div', 'who', portrait(me, 34), el('div', '', txt('b', me.name.toUpperCase()), txt('small', `NIV. ${account()}`))),
      txt('div', `★ ${data.coins}`, 'wallet'),
      btn('gearbtn', () => { settings = !settings; render(); }, '⚙'));
    let title, content, main;
    if (mode === 'pause') { title = 'Pause'; content = weaponsInPlay(); main = 'REPRENDRE'; }
    else if (mode === 'over' && last) {
      title = 'Fin de partie';
      content = [art(150, 110, c => monster(c, 'colosse', 75, 55, 140), 'face-end'),
        el('div', 'box table', ...[['Temps de survie', last.time], ['Zombies éliminés', last.kills], ['Niveau atteint', last.level], ['Pièces gagnées', '+' + last.earned]].map(([a, b]) => el('div', '', txt('span', a), txt('b', b))))];
      main = 'REJOUER';
    } else {
      [title, content, main] = VIEWS[view || tab]();
      if (settings) content = [el('div', 'box center', txt('h3', 'Réglages'), txt('p', 'Le son se règle avec le bouton ci-dessous.', 'soft'))];
    }
    $('title').textContent = title;
    $('panel').replaceChildren(...content.filter(Boolean));
    $('play').hidden = !main || settings; if (main) $('play').textContent = main;
    // Partie interrompue : on propose de la reprendre.
    let kept = null; try { kept = JSON.parse(localStorage.getItem('zombie-partie')); } catch {}
    const again = kept && mode === 'menu' && tab === 'combat' && !view && !settings;
    $('resume').hidden = !again;
    if (again) { const s = Math.floor(kept.clock); $('resume').textContent = `REPRENDRE (${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}, niveau ${kept.level})`; $('play').textContent = 'NOUVELLE PARTIE'; }
    $('quit').hidden = mode === 'menu';
    $('quit').textContent = mode === 'pause' ? 'Quitter la partie' : 'Retour au camp';
    $('sound').hidden = !(mode === 'pause' || settings);
    $('nav').hidden = mode !== 'menu';
    for (const b of $('nav').children) b.setAttribute('aria-pressed', b.dataset.tab === tab);
  }

  function screen(next, current) {
    if (next !== mode) { if (next === 'menu') { tab = 'combat'; view = ''; } settings = false; }
    mode = next; run = current || null; render();
    $('menu').scrollTop = 0;
  }

  const navIcons = () => { for (const b of $('nav').children) { b.querySelector('canvas')?.remove(); b.prepend(art(30, 30, c => ART.icon(c, b.dataset.icon, 15, 15, 26), 'ico')); } };
  for (const b of $('nav').children) b.onclick = () => go(b.dataset.tab);
  return { load, render, screen, stats, finish, open, CHESTS, get coins() { return data.coins; } };
})();
