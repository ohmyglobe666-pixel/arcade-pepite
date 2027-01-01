// La progression : recherches, familiers, collections, ères, ensembles, effets rares et filtres.
// Rien ici ne touche à l'écran : chaque fonction travaille sur la sauvegarde S.
window.P = (() => {
  const { ERAS, SLOTS, STATS } = window.D;
  const M = 60, H = 3600;

  /* ---------- Bonus : « atkPct » multiplie, le reste s'ajoute ---------- */
  const LABELS = { atkPct: ['attaque', '%'], hpPct: ['vie', '%'], defPct: ['défense', '%'], sell: ['prix de recyclage', '%'], xp: ['expérience', '%'], saveHammer: ['chance de garder le marteau', '%'],
    lvl: ['niveau des objets', ''], luck: ['chance de civilisation rare', '%'], cap: ['marteaux en réserve', ''], hammerSpeed: ['vitesse des marteaux', '%'], upDiscount: ['coût des renforts en moins', '%'], rareLuck: ['chance d’effet rare', '%'],
    bossGems: ['gemme par boss', ''], food: ['croquettes trouvées', '%'], essenceGain: ['essence des modes', '%'], tripSpeed: ['expéditions plus rapides', '%'], researchSpeed: ['recherches plus rapides', '%'],
    autoSpeed: ['forge auto plus rapide', '%'], offGold: ['or gagné hors ligne', '%'], offHours: ['heures hors ligne', ''], queue: ['file de recherche', ''], autoTrip: ['expéditions relancées seules', ''], autoClaim: ['quêtes du jour récupérées seules', ''], batch20: ['frappe ×20', ''], autoUpgrade: ['forge améliorée seule', ''] };
  const FLAGS = ['queue', 'autoTrip', 'autoClaim', 'batch20', 'autoUpgrade'];
  const describe = bonus => Object.entries(bonus).map(([k, v]) => {
    if (FLAGS.includes(k)) return LABELS[k][0].replace(/^./, c => c.toUpperCase());
    const [name, unit] = LABELS[k] || [STATS[k][0].toLowerCase(), STATS[k][1] ? '%' : ''];
    return `+${String(Math.round(v * 10) / 10).replace('.', ',')}${unit ? ' %' : ''} ${name}`;
  }).join(', ');

  /* ---------- Recherches : 5 branches de 10 ---------- */
  const BRANCHES = [
    ['combat', 'Combat', '#ff6f61', [['Affûtage', { atkPct: 5 }], ['Visée', { crit: 3 }], ['Élan', { speed: 4 }], ['Coups lourds', { critDmg: 15 }], ['Enchaînement', { combo: 4 }], ['Alliages de guerre', { atkPct: 10 }], ['Perce-armure', { pen: 8 }], ['Arcanes', { elem: 15 }], ['Doctrine', { atkPct: 15, crit: 3 }], ['Arme ultime', { atkPct: 25, critDmg: 30 }]]],
    ['defense', 'Défense', '#5aa9ff', [['Rembourrage', { hpPct: 6 }], ['Blindage', { defPct: 10 }], ['Parade', { block: 4 }], ['Endurance', { hpPct: 10 }], ['Pas de côté', { dodge: 4 }], ['Régénération', { regen: .5 }], ['Contre-attaque', { counter: 8 }], ['Sang-froid', { resist: 15 }], ['Forteresse', { hpPct: 15, defPct: 15 }], ['Immortalité', { hpPct: 25, leech: 4 }]]],
    ['forge', 'Forge', '#ffb347', [['Soufflet', { hammerSpeed: 15 }], ['Réserve', { cap: 20 }], ['Trempe', { lvl: 2 }], ['Geste sûr', { saveHammer: 6 }], ['Polissage', { upDiscount: 20 }], ['Alliages rares', { luck: 6 }], ['Runes', { rareLuck: 2 }], ['Grande réserve', { cap: 40, hammerSpeed: 15 }], ['Maître forgeron', { lvl: 4, saveHammer: 6 }], ['Forge légendaire', { luck: 9, rareLuck: 3 }]]],
    ['economie', 'Économie', '#ffd23f', [['Bourse', { gold: 10 }], ['Récupération', { sell: 25 }], ['Croquettes', { food: 25 }], ['Négoce', { gold: 20 }], ['Études', { xp: 20 }], ['Prospection', { essenceGain: 25 }], ['Éclaireurs', { tripSpeed: 20 }], ['Trophées', { bossGems: 1 }], ['Banque', { gold: 30, sell: 25 }], ['Âge d’or', { gold: 50, food: 25 }]]],
    ['auto', 'Automatisation', '#b0f247', [['Engrenages', { autoSpeed: 20 }], ['Veilleur', { offGold: 25, offHours: 4 }], ['Laboratoire', { researchSpeed: 10 }], ['Coursier', { autoTrip: 1 }], ['File d’attente', { queue: 1 }], ['Intendant', { autoClaim: 1 }], ['Frappe ×20', { batch20: 1, autoSpeed: 20 }], ['Régisseur', { autoUpgrade: 1 }], ['Usine', { offGold: 35, offHours: 4, researchSpeed: 10 }], ['Automate', { autoSpeed: 40, offGold: 40, offHours: 4 }]]]
  ];
  // Forme commune à chaque branche : [colonne, ligne, prérequis]
  const SHAPE = [[0, 0, []], [-.6, 1, [0]], [.6, 1, [0]], [-.6, 2, [1]], [.6, 2, [2]], [0, 3, [3, 4]], [-.6, 4, [5]], [.6, 4, [5]], [0, 5, [6, 7]], [0, 6, [8]]];
  const TIER = [0, 1, 1, 2, 2, 3, 4, 4, 5, 6];
  const COST = [[300, 10], [1500, 20], [8000, 40], [50000, 80], [250000, 150], [1500000, 300], [8000000, 600]];
  // Durée de base selon la position de la recherche dans sa branche (la 1re, la 2e… la 10e).
  const TIME = [M, 5 * M, 15 * M, 30 * M, H, 2 * H, 4 * H, 6 * H, 9 * H, 12 * H];
  // Anciennes durées par palier : servent seulement à une file lancée avant la mise à jour.
  const OLD_TIME = [M, 3 * M, 10 * M, 30 * M, H, 2 * H, 4 * H];
  const RESEARCH = BRANCHES.flatMap(([branch, , color, nodes], b) => nodes.map(([name, bonus], i) => {
    const [x, row, req] = SHAPE[i], tier = TIER[i];
    return { id: branch + i, branch, color, name, bonus, x: b * 2.4 + x, y: row, req: req.map(r => branch + r), gold: COST[tier][0], mats: COST[tier][1], time: TIME[i], old: OLD_TIME[tier] };
  }));
  const byId = Object.fromEntries(RESEARCH.map(r => [r.id, r]));

  /* ---------- Familiers ---------- */
  const RARITY = [['Commun', '#c9d2e6', 1], ['Rare', '#5aa9ff', 1.6], ['Épique', '#c58bff', 2.5], ['Légendaire', '#ffb347', 4]];
  const ACT = { frappe: ['Morsure', 'Frappe un ennemi', 8], nova: ['Souffle', 'Touche tous les ennemis', 11], soin: ['Câlin', 'Rend de la vie', 12], bouclier: ['Carapace', 'Protège par un bouclier', 13], gel: ['Frimas', 'Ralentit les ennemis', 12], choc: ['Coup de boule', 'Étourdit un ennemi', 10], butin: ['Flair', 'Rapporte de l’or', 15] };
  // [clé, nom, rareté, corps, couleur, stat passive, valeur, pouvoir]
  const PETS = [
    ['braisou', 'Braisou', 0, 'renard', '#ff8a3d', 'atkPct', 3, 'frappe'], ['caillou', 'Caillou', 0, 'golem', '#a7a0b8', 'defPct', 5, 'bouclier'], ['bulle', 'Bulle', 0, 'blob', '#5ad1ff', 'hpPct', 4, 'soin'], ['piaf', 'Piaf', 0, 'oiseau', '#ffd23f', 'speed', 2, 'frappe'],
    ['moussu', 'Moussu', 0, 'blob', '#7ccf5a', 'regen', .15, 'soin'], ['clic', 'Clic-Clac', 0, 'insecte', '#d98a4a', 'crit', 1.5, 'choc'], ['grelot', 'Grelot', 0, 'fantome', '#e8e6de', 'gold', 8, 'butin'], ['nageot', 'Nageot', 0, 'poisson', '#4de3c8', 'dodge', 1.2, 'gel'],
    ['givrelin', 'Givrelin', 1, 'renard', '#9be8ff', 'hpPct', 4, 'gel'], ['voltaire', 'Voltaïre', 1, 'insecte', '#ffe14d', 'speed', 2.5, 'choc'], ['ombrine', 'Ombrine', 1, 'fantome', '#8a6cff', 'critDmg', 8, 'frappe'], ['ferraille', 'Ferraille', 1, 'golem', '#8d96b0', 'block', 2, 'bouclier'],
    ['corailon', 'Corailon', 1, 'poisson', '#ff6f91', 'leech', 1, 'nova'], ['plumard', 'Plumard', 1, 'oiseau', '#57b8ff', 'elem', 8, 'nova'],
    ['pyrodon', 'Pyrodon', 2, 'dragon', '#ef4444', 'atkPct', 5, 'nova'], ['cristalin', 'Cristalin', 2, 'golem', '#4de3e3', 'defPct', 8, 'bouclier'], ['lunaire', 'Lunaïa', 2, 'renard', '#b9a6ff', 'crit', 2.5, 'choc'], ['meduse', 'Nébuline', 2, 'fantome', '#ff7ad9', 'elem', 10, 'gel'],
    ['solarion', 'Solarion', 3, 'dragon', '#ffb02e', 'atkPct', 6, 'nova'], ['aurore', 'Aurore', 3, 'oiseau', '#fff1b8', 'hpPct', 8, 'soin']
  ].map(([key, name, rarity, body, color, stat, value, act]) => ({ key, name, rarity, body, color, stat, value, act }));
  const petDef = Object.fromEntries(PETS.map(p => [p.key, p]));
  const STAR_MAX = 5, levelCap = p => 20 + p.stars * 8;
  const stageOf = lvl => lvl >= 25 ? 2 : lvl >= 10 ? 1 : 0;   // apparence : jeune, adulte, ancien
  const petStrength = p => RARITY[petDef[p.key].rarity][2] * (1 + (p.lvl - 1) * .08) * (1 + p.stars * .2) * (stageOf(p.lvl) * .15 + 1);
  const passive = p => ({ [petDef[p.key].stat]: petDef[p.key].value * petStrength(p) * (petDef[p.key].rarity > 1 ? .7 : 1) });
  const foodCost = p => Math.round(4 + p.lvl ** 1.4);
  const petSlots = S => !unlocked(S, 'pets') ? 0 : unlocked(S, 'pet3') ? 3 : unlocked(S, 'pet2') ? 2 : 1;
  // Œufs : prix et chances par rareté.
  const EGGS = { bois: ['Œuf de bois', [68, 26, 5, 1], { gems: 40 }], argent: ['Œuf d’argent', [0, 72, 23, 5], { gems: 120 }], or: ['Œuf d’or', [0, 0, 75, 25], { gems: 300 }] };
  function hatch(S, egg, roll = Math.random) {
    if (!S.eggs[egg]) return null;
    S.eggs[egg]--;
    let r = roll() * 100, rarity = 0; const odds = EGGS[egg][1];
    while (rarity < 3 && (r -= odds[rarity]) >= 0) rarity++;
    const list = PETS.filter(p => p.rarity === rarity), def = list[Math.floor(roll() * list.length)];
    const have = S.pets[def.key];
    if (have) { have.copies++; return { def, fresh: false }; }
    S.pets[def.key] = { key: def.key, lvl: 1, stars: 0, copies: 0 };
    if (S.team.length < petSlots(S)) S.team.push(def.key);
    return { def, fresh: true };
  }
  function buyEgg(S, egg, pay) {
    const price = pay === 'tokens' ? (egg === 'bois' ? 80 : 0) : EGGS[egg][2].gems;
    if (!price || S[pay] < price) return false;
    S[pay] -= price; S.eggs[egg]++; return true;
  }
  function feed(S, key) { const p = S.pets[key]; if (!p || p.lvl >= levelCap(p) || S.food < foodCost(p)) return false; S.food -= foodCost(p); p.lvl++; return true; }
  function star(S, key) { const p = S.pets[key]; if (!p || p.copies < 1 || p.stars >= STAR_MAX) return false; p.copies--; p.stars++; return true; }
  // Fusion : 3 doubles d'une même rareté donnent un œuf de la rareté supérieure.
  const spare = (S, rarity) => Object.values(S.pets).filter(p => petDef[p.key].rarity === rarity).reduce((n, p) => n + p.copies, 0);
  function fuse(S, rarity) {
    if (rarity > 1 || spare(S, rarity) < 3) return false;
    let need = 3;
    for (const p of Object.values(S.pets)) if (petDef[p.key].rarity === rarity) { const n = Math.min(need, p.copies); p.copies -= n; need -= n; }
    S.eggs[rarity ? 'or' : 'argent']++; return true;
  }
  function toggleTeam(S, key) {
    if (S.team.includes(key)) S.team = S.team.filter(k => k !== key);
    else if (S.pets[key] && petSlots(S)) { S.team.push(key); while (S.team.length > petSlots(S)) S.team.shift(); }
  }
  const team = S => S.team.slice(0, petSlots(S)).map(k => S.pets[k]).filter(Boolean);
  const actPower = p => petStrength(p);

  /* ---------- Ensembles (2, 4, 6 pièces) et effets rares ---------- */
  const SETS = {
    braise: ['Braise', '#ff7a3d', [{ atkPct: 8 }, { crit: 6, critDmg: 20 }, { atkPct: 20, elem: 25 }]],
    givre: ['Givre', '#8fdcff', [{ defPct: 15 }, { dodge: 6, block: 6 }, { hpPct: 20, stun: 8 }]],
    tonnerre: ['Tonnerre', '#ffe14d', [{ speed: 8 }, { combo: 10 }, { speed: 12, atkPct: 15 }]],
    seve: ['Sève', '#7ccf5a', [{ hpPct: 10 }, { regen: .8 }, { leech: 6, hpPct: 15 }]],
    pillard: ['Pillard', '#ffd23f', [{ gold: 20 }, { gold: 30, xp: 20 }, { gold: 50, atkPct: 15 }]],
    vide: ['Vide', '#b07cf5', [{ pen: 10 }, { elem: 25 }, { atkPct: 18, pen: 20 }]]
  };
  const RARE = { colosse: ['Colossal', { hpPct: 12 }], tranchant: ['Tranchant', { atkPct: 12 }], aimant: ['Aimanté', { gold: 30 }], vif: ['Véloce', { speed: 8 }], chanceux: ['Chanceux', { crit: 7 }], vampire: ['Vorace', { leech: 4 }], rempart: ['Rempart', { block: 8 }], mystique: ['Mystique', { elem: 20 }] };
  function decorate(S, item, roll = Math.random) {
    if (item.era >= 1 && roll() < .4) item.set = Object.keys(SETS)[Math.floor(roll() * 6)];
    if (item.era >= 2 && roll() * 100 < 3 + (total(S).rareLuck || 0)) item.rare = Object.keys(RARE)[Math.floor(roll() * 8)];
    return item;
  }
  const setCounts = gear => Object.values(gear).reduce((n, i) => (i.set ? n[i.set] = (n[i.set] || 0) + 1 : 0, n), {});

  /* ---------- Collections ---------- */
  const merge = (into, bonus, times = 1) => { for (const k in bonus) into[k] = (into[k] || 0) + bonus[k] * times; return into; };
  const eraCount = (S, era) => window.D.MODELS.filter(m => S.found[window.D.itemKey(m.slot, era, m.v)]).length;
  // Paliers d'une civilisation (30 modèles). Les trois premiers n'ont pas changé.
  const ERA_STEPS = [[3, { atkPct: 1 }], [6, { hpPct: 2 }], [10, { atkPct: 3, hpPct: 3 }], [20, { atkPct: 2, hpPct: 2 }], [30, { atkPct: 4, hpPct: 4 }]];
  const ITEM_GOALS = [[10, { gems: 20 }], [25, { eggs: 'bois' }], [40, { gems: 60 }], [60, { eggs: 'argent' }], [80, { gems: 150 }], [100, { eggs: 'or' }], [130, { gems: 200 }], [170, { eggs: 'or' }], [220, { gems: 300 }], [300, { eggs: 'or' }]];
  const PET_GOALS = [[3, { atkPct: 3 }], [6, { hpPct: 6 }], [10, { gold: 20 }], [14, { atkPct: 8 }], [20, { atkPct: 12, hpPct: 12 }]];
  const collection = S => {
    const out = {};
    const found = Object.keys(S.found).length;
    // +0,25 % par modèle de base, +0,1 % par autre modèle.
    const extra = Object.keys(S.found).filter(k => k.includes('.')).length;
    if (found) { merge(out, { atkPct: .25, hpPct: .25 }, found - extra); merge(out, { atkPct: .1, hpPct: .1 }, extra); }
    for (let era = 0; era < 10; era++) { const n = eraCount(S, era); for (const [need, bonus] of ERA_STEPS) if (n >= need) merge(out, bonus); }
    const pets = Object.keys(S.pets).length; for (const [need, bonus] of PET_GOALS) if (pets >= need) merge(out, bonus);
    return out;
  };
  function claimGoal(S) {
    const goal = ITEM_GOALS[S.goal];
    if (!goal || Object.keys(S.found).length < goal[0]) return null;
    S.goal++; return give(S, goal[1]);
  }
  function give(S, r) { for (const k in r) if (k === 'eggs') S.eggs[r[k]]++; else S[k] += r[k]; return r; }

  /* ---------- Total des bonus ---------- */
  const research = S => Object.keys(S.research).reduce((out, id) => byId[id] ? merge(out, byId[id].bonus) : out, {});
  function total(S, gear = S.gear) {
    const out = merge(research(S), collection(S));
    if (window.MONDE) merge(out, window.MONDE.bonus(S));
    for (const p of team(S)) merge(out, passive(p));
    for (const [key, n] of Object.entries(setCounts(gear))) SETS[key]?.[2].forEach((bonus, i) => { if (n >= [2, 4, 6][i]) merge(out, bonus); });
    for (const item of Object.values(gear)) if (RARE[item.rare]) merge(out, RARE[item.rare][1]);
    return out;
  }

  /* ---------- Ères : une tous les dix niveaux ---------- */
  const eraOf = S => Math.min(9, Math.floor(Math.max(S.best, S.record || 0) / 10));
  const FEATURES = { research: [5, 'Arbre de recherches'], pets: [10, 'Familiers'], filters: [20, 'Filtres de la forge automatique'], pet2: [30, 'Deuxième familier'], lab2: [40, 'Deuxième laboratoire'], pet3: [50, 'Troisième familier'] };
  const unlocked = (S, key) => Math.max(S.best, S.record || 0) >= FEATURES[key][0];
  const eraReward = era => ({ gems: 20 + era * 10, hammers: 20, food: 30 + era * 20, eggs: era >= 6 ? 'or' : era >= 3 ? 'argent' : 'bois' });
  // Rend la liste des ères pas encore fêtées (les anciennes sauvegardes touchent tout d'un coup).
  function passEras(S) {
    const passed = [];
    while (S.eraSeen < eraOf(S)) { S.eraSeen++; const r = eraReward(S.eraSeen); give(S, r); passed.push({ era: S.eraSeen, reward: r }); }
    return passed;
  }

  /* ---------- Recherches en cours ---------- */
  const labs = S => (unlocked(S, 'lab2') ? 2 : 1);
  const duration = (S, r) => Math.round(r.time / (1 + (research(S).researchSpeed || 0) / 100));
  // La recherche en attente garde la durée annoncée quand elle a été mise en file.
  const queued = S => ({ time: S.queueBase || byId[S.queue].old });
  function state(S, id) {
    if (S.research[id]) return 'done';
    if (S.lab.some(l => l.id === id)) return 'running';
    if (S.queue === id) return 'queued';
    return byId[id].req.every(r => S.research[r]) ? 'open' : 'locked';
  }
  const canPay = (S, r) => S.gold >= r.gold && S.mats >= r.mats;
  function begin(S, id, now = Date.now()) {
    const r = byId[id];
    if (!unlocked(S, 'research') || state(S, id) !== 'open' || !canPay(S, r)) return false;
    const free = S.lab.length < labs(S);
    if (!free && (!research(S).queue || S.queue)) return false;
    S.gold -= r.gold; S.mats -= r.mats;
    if (free) S.lab.push({ id, start: now, end: now + duration(S, r) * 1000 }); else { S.queue = id; S.queueBase = r.time; }
    return true;
  }
  // Termine ce qui doit l'être, même longtemps après : la file démarre à l'heure où le labo s'est libéré.
  function tickLab(S, now = Date.now()) {
    const done = [];
    for (;;) {
      const l = S.lab.filter(x => x.end <= now).sort((a, b) => a.end - b.end)[0];
      if (!l) return done;
      S.lab.splice(S.lab.indexOf(l), 1); S.research[l.id] = 1; done.push(byId[l.id]);
      if (S.queue) { S.lab.push({ id: S.queue, start: l.end, end: l.end + duration(S, queued(S)) * 1000 }); S.queue = null; delete S.queueBase; }
    }
  }
  const skipCost = l => Math.max(1, Math.ceil((l.end - Date.now()) / 60000 / 3));
  function skip(S, id) { const l = S.lab.find(x => x.id === id); if (!l || S.gems < skipCost(l)) return false; S.gems -= skipCost(l); l.end = Date.now(); return true; }

  /* ---------- Filtres de la forge automatique ---------- */
  const noFilter = () => ({ keepEra: 10, keepRare: false, keepSets: [], keepStat: '', keepNew: false, keepModel: false, minSubs: 0, stop: false });
  // Vrai si la forge auto doit mettre cet objet de côté au lieu de le recycler.
  function wanted(S, item, first = false) {
    if (!unlocked(S, 'filters')) return false;
    const f = S.filter;
    if (f.keepNew && first) return true;
    if (f.keepModel && item.v === 2) return true;
    if (f.minSubs && item.sub.length >= f.minSubs) return true;
    if (f.keepRare && item.rare) return true;
    if (f.keepSets.includes(item.set)) return true;
    if (f.keepStat && item.sub.some(s => s[0] === f.keepStat)) return true;
    return item.era >= f.keepEra;
  }

  const defaults = () => ({ research: {}, lab: [], queue: null, pets: {}, team: [], eggs: { bois: 0, argent: 0, or: 0 }, food: 0, goal: 0, eraSeen: 0, filter: noFilter(), seen: 0, autoForgeUp: false });

  return { BRANCHES, RESEARCH, byId, RARITY, ACT, PETS, petDef, EGGS, SETS, RARE, FEATURES, ERA_STEPS, ITEM_GOALS, PET_GOALS, STAR_MAX,
    defaults, describe, total, research, collection, eraCount, claimGoal, give,
    levelCap, stageOf, passive, foodCost, petSlots, hatch, buyEgg, feed, star, spare, fuse, toggleTeam, team, actPower,
    decorate, setCounts, eraOf, eraReward, passEras, unlocked, labs, duration, queued, state, canPay, begin, tickLab, skip, skipCost, wanted };
})();
