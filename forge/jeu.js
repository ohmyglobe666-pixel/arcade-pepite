// Les règles : sauvegarde, forge, statistiques, combat et récompenses. L'affichage est dans ecrans.js.
window.G = (() => {
  const { ERAS, SLOTS, STATS, FX, SKILLS, TALENTS, EVENTS, DAILY, STORY, ACHIEVEMENTS } = window.D;
  const P = window.P;
  const KEY = 'forge-save', CAP = 60, REGEN = 3, TOP = 32, BAG = 40;
  const between = (a, b) => a + Math.random() * (b - a);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const events = [];   // ce que l'écran doit montrer
  const emit = (type, data) => { events.push({ type, ...data }); if (events.length > 80) events.shift(); };

  /* ---------- Sauvegarde ---------- */
  const fresh = () => ({
    v: 2, n: 0, best: 0, gold: 0, gems: 0, mats: 0, essence: 0, frags: 0, tokens: 0, hammers: 30, stamp: Date.now(), level: 1,
    gear: {}, bag: [], found: {}, hero: 1, xp: 0, talents: {}, skills: { tempete: 1 }, loadout: ['tempete'],
    auto: false, batch: 1, stopEra: 10, up: null, seg: 0, boost: { m1: 3, m5: 1, m15: 0 }, muted: false, calm: false, uid: 1,
    tower: 0, bossKills: 0, dungeon: { mine: 0, sanctuaire: 0, tresor: 0 }, survival: 0, arena: 1000, trip: null, story: 0, medals: {},
    count: { allKills: 0, allForged: 0, allBosses: 0, allTrials: 0 }, day: null, ...P.defaults()
  });
  let S = fresh();
  function load() {
    try {
      const old = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (old) {
        Object.assign(S, old);
        if (old.v !== 2) migrate(old);
        S.count = { ...fresh().count, ...S.count };
        S.eggs = { ...fresh().eggs, ...S.eggs }; S.boost = { ...fresh().boost, ...S.boost }; S.filter = { ...fresh().filter, ...S.filter };
      }
    } catch {}
    newDay(); wakeUp();
  }
  // La première version avait 8 emplacements et un seul bonus par objet.
  function migrate(old) {
    const rename = { armure: 'plastron', relique: 'artefact' }, found = {}, gear = {};
    for (const id in old.found || {}) { const m = id.match(/^([a-z]+)(\d+)$/); if (m) found[(rename[m[1]] || m[1]) + m[2]] = 1; }
    for (const key in old.gear || {}) {
      const g = old.gear[key], slot = rename[key] || key, [, stat, base] = SLOTS[slot];
      gear[slot] = { id: S.uid++, slot, era: g.era, lvl: g.lvl, main: [stat, Math.round(base * scale(g.era, g.lvl))], sub: g.bonus ? [[g.bonus[0], g.bonus[1]]] : [], up: 0 };
    }
    Object.assign(S, { v: 2, gear, found, muted: !!old.muted });
  }
  // Retour après une absence : or des automates et recherches terminées.
  let back = null;
  const stageGold = () => 7 * 1.065 ** S.n;
  function wakeUp() {
    const now = Date.now(), r = P.research(S), away = S.seen ? (now - S.seen) / 60000 : 0;
    const minutes = Math.min(away, ((r.offHours || 0) + 0) * 60), gold = Math.round(stageGold() * minutes * 4 * (r.offGold || 0) / 100);
    const done = P.tickLab(S, now);
    checkUpgrade();
    S.gold += gold; S.seen = now;
    if (away > 2 && (gold || done.length)) back = { minutes: Math.round(away), gold, done: done.map(d => d.name) };
  }
  const save = () => { S.seen = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); localStorage.setItem('forge-record', Math.max(S.best, S.record || 0)); } catch {} };
  function reset() { try { localStorage.removeItem(KEY); localStorage.removeItem('forge-record'); } catch {} S = fresh(); newDay(); campaign(); }
  function newDay() {
    const today = new Date().toLocaleDateString('fr-CA');
    if (S.day?.date !== today) S.day = { date: today, got: {}, claimed: [], tries: { boss: 5, mine: 3, sanctuaire: 3, tresor: 3, arena: 8 }, event: false };
  }
  const bump = (key, n = 1) => {
    S.day.got[key] = (S.day.got[key] || 0) + n;
    const all = { kills: 'allKills', forged: 'allForged', bosses: 'allBosses', trials: 'allTrials' }[key];
    if (all) S.count[all] += n;
    window.CLAN?.add(S, key, n);
  };
  const reward = r => {
    const essence = P.research(S).essenceGain || 0;
    if (r.essence && essence) r = { ...r, essence: Math.round(r.essence * (1 + essence / 100)) };
    for (const k in r) S[k] += r[k]; return r;
  };

  /* ---------- Forge ---------- */
  const scale = (era, lvl) => 2.6 ** era * 1.12 ** (lvl - 1);
  function odds(level = S.level) {
    const center = (Math.min(level, TOP) - 1) * .3 + (P.research(S).luck || 0) / 30;
    // les trois dernières ères sont volontairement plus rares
    const w = ERAS.map((_, i) => i > center + 1.6 ? 0 : Math.exp(-((i - center) ** 2) / 1.1) * ([1, 1, 1, 1, 1, 1, 1, .7, .45, .25][i]));
    const total = w.reduce((a, b) => a + b, 0);
    return w.map(x => x / total * 100);
  }
  const upgradeCost = () => Math.round(150 * 1.85 ** Math.min(S.level - 1, TOP - 1) * 1.25 ** Math.max(0, S.level - TOP) * 1.55 ** Math.max(0, Math.min(S.level, TOP) - 19));
  const { buildTime, BOOSTS } = window.D;
  // Le prix d'un niveau est réparti sur dix segments (la somme reste exactement le prix).
  const segCost = (i = S.seg) => { const cost = upgradeCost(); return Math.floor(cost * (i + 1) / 10) - Math.floor(cost * i / 10); };
  // Les travaux durent un moment ; on peut continuer à forger pendant ce temps.
  function upgradeForge() {
    const cost = segCost();
    if (S.up || S.gold < cost) return false;
    S.gold -= cost; S.seg++;
    if (S.seg >= 10) { const now = Date.now(); S.seg = 0; const total = buildTime(S.level + 1) * 1000; S.up = { to: S.level + 1, start: now, end: now + total, total }; }
    return true;
  }
  function checkUpgrade() {
    if (!S.up || Date.now() < S.up.end) return null;
    const from = S.level, to = S.up.to; S.level = to; S.up = null; emit('upgraded', { from, to }); return to;
  }
  function boost(kind) {
    if (!S.up || !(S.boost[kind] > 0)) return false;
    S.boost[kind]--; S.up.end -= BOOSTS[kind][1] * 60000; checkUpgrade(); save(); return true;
  }
  const buildSkip = () => S.up ? Math.max(1, Math.ceil((S.up.end - Date.now()) / 60000 / 12)) : 0;
  function finishUpgrade() {
    if (!S.up) return false;
    const cost = buildSkip(); if (S.gems < cost) return false;
    S.gems -= cost; S.up.end = Date.now(); checkUpgrade(); save(); return true;
  }
  const give = (kind, n = 1) => { S.boost[kind] = (S.boost[kind] || 0) + n; };
  const { MODELS, WEIGHTS, MODEL_BONUS, SUB_COUNT, itemName, itemKey } = window.D;
  const drawModel = slot => {
    const list = slot ? MODELS.filter(m => m.slot === slot) : MODELS;
    let roll = Math.random() * (slot ? list.reduce((s, m) => s + m.weight, 0) : WEIGHTS), i = 0;
    while (i < list.length - 1 && (roll -= list[i].weight) >= 0) i++;
    return list[i];
  };
  const modelOdds = (era, m, level = S.level) => odds(level)[era] * m.weight / WEIGHTS;
  const subRange = (key, era) => { const [, , lo, hi] = STATS[key], k = 1 + era * .1, r = v => key === 'regen' ? Math.round(v * 10) / 10 : Math.round(v); return [r(lo * k), r(hi * k)]; };
  const levelRange = () => { const low = 1 + (P.research(S).lvl || 0) + Math.floor(S.best * .9) + Math.max(0, S.level - TOP) * 4; return [low, low + 4]; };
  const mainRange = (slot, era, v = 0) => { const base = SLOTS[slot][2] * MODEL_BONUS[v], [lo, hi] = levelRange(); return [Math.round(base * scale(era, lo) * .9), Math.round(base * scale(era, hi) * 1.1)]; };
  function craft(era, slot) {
    if (era === undefined) { let roll = Math.random() * 100; const o = odds(); era = 0; while (era < 9 && (roll -= o[era]) >= 0) era++; }
    const model = drawModel(slot); slot = model.slot; const v = model.v;
    const [, stat, base, loved] = SLOTS[slot], lvl = 1 + (P.research(S).lvl || 0) + Math.floor(S.best * .9) + Math.floor(Math.random() * 5) + Math.max(0, S.level - TOP) * 4;
    const item = { id: S.uid++, slot, era, v, lvl, main: [stat, Math.round(base * MODEL_BONUS[v] * scale(era, lvl) * between(.9, 1.1))], sub: [], up: 0 };
    const pool = Object.keys(STATS).slice(3);
    while (item.sub.length < SUB_COUNT[era]) {
      const key = pick(Math.random() < .65 ? loved : pool);
      if (item.sub.some(s => s[0] === key)) continue;
      const value = between(...subRange(key, era));
      item.sub.push([key, key === 'regen' ? Math.round(value * 10) / 10 : Math.round(value)]);
    }
    if (slot === 'artefact' && era > 0) item.fx = pick(Object.keys(FX));
    return P.decorate(S, item);
  }
  const mainValue = item => Math.round(item.main[1] * (1 + item.up * .1));
  const sellPrice = item => Math.round((3 + item.lvl * .6) * 1.7 ** item.era * (1 + (P.research(S).sell || 0) / 100) * (item.rare ? 2 : 1));
  const sellMats = item => 1 + item.era;
  const found = () => Object.keys(S.found).length;
  function strike() {
    if (S.hammers < 1) return null;
    if (S.hammers >= cap()) S.stamp = Date.now();
    if (Math.random() * 100 >= talent('saveHammer') + (P.research(S).saveHammer || 0)) S.hammers--;
    const item = craft(), id = itemKey(item.slot, item.era, item.v), first = !S.found[id];
    S.found[id] = 1; bump('forged');
    if (first) item.first = true;
    return { item, first };
  }
  /* ---------- Sac : un objet n'est jamais recyclé deux fois, et le sac ne dépasse jamais 40 ---------- */
  const worn = item => S.gear[item.slot]?.id === item.id;
  // Protégé : verrouillé, ou recherché par les filtres de la forge auto.
  const guarded = item => item.lock || P.wanted(S, item, item.first);
  const room = () => S.bag.length < BAG || (S.bag.length === BAG && S.bag.some(i => !guarded(i)));
  function recycle(item) {
    if (!item || item.gone || item.lock || worn(item)) return false;
    item.gone = true;
    S.gold += sellPrice(item); S.mats += sellMats(item); S.bag = S.bag.filter(i => i.id !== item.id);
    return true;
  }
  // Sac plein : le moins bon objet non protégé du sac part au recyclage. Aucun ? L'objet n'entre pas.
  function stash(item) {
    if (item.gone || worn(item)) return false;
    if (S.bag.some(i => i.id === item.id)) return true;
    if (!room()) return false;
    if (S.bag.length >= BAG) recycle(S.bag.filter(i => !guarded(i)).sort((a, b) => a.era - b.era || a.lvl - b.lvl)[0]);
    S.bag.push(item);
    return true;
  }
  // keepOld à false : l'ancien équipement est recyclé directement, sans passer par le sac.
  function equip(item, keepOld = true) {
    if (item.gone || worn(item)) return false;
    const old = S.gear[item.slot], inBag = S.bag.some(i => i.id === item.id), drop = old && !keepOld && !guarded(old);
    if (old && !drop && !inBag && !room()) return false;
    S.bag = S.bag.filter(i => i.id !== item.id);
    S.gear[item.slot] = item;
    // Depuis le sac, c'est un échange : le nombre d'objets ne change pas.
    if (old) { if (drop) recycle(old); else if (inBag) S.bag.push(old); else stash(old); }
    if (B) { const max = stats().hp; B.hero.hp = Math.min(max, B.hero.hp + Math.max(0, max - B.hero.max)); B.hero.max = max; }
    return true;
  }
  const upCost = item => Math.round(8 * (item.up + 1) * (1 + item.era) * (1 - (P.research(S).upDiscount || 0) / 100));
  function improve(item) { const c = upCost(item); if (item.up >= 10 || S.mats < c) return false; S.mats -= c; item.up++; return true; }
  function craftArtifact() {
    if (S.frags < 50 || !room()) return null;
    S.frags -= 50;
    const best = odds().reduce((b, v, i, a) => v > a[b] ? i : b, 0), item = craft(Math.min(9, Math.max(1, best + 1)), 'artefact');
    S.found[itemKey(item.slot, item.era, item.v)] = 1; stash(item);
    return item;
  }

  /* ---------- Statistiques ---------- */
  const talent = stat => TALENTS.reduce((sum, [, nodes]) => sum + nodes.reduce((s, [key, , st, step]) => s + (st === stat ? (S.talents[key] || 0) * step : 0), 0), 0);
  function stats(gear = S.gear) {
    const t = { atk: 8, def: 0, hp: 90, speed: 0, crit: 5, critDmg: 50, dodge: 0, precision: 0, block: 0, regen: 0, leech: 0, pen: 0, combo: 0, counter: 0, stun: 0, resist: 0, elem: 0, gold: 0 };
    let fx = null;
    for (const item of Object.values(gear)) { t[item.main[0]] += mainValue(item); for (const [k, v] of item.sub) t[k] += v; if (item.fx) fx = item.fx; }
    for (const k of ['crit', 'critDmg', 'combo', 'regen', 'dodge', 'gold', 'elem']) t[k] += talent(k);
    const extra = P.total(S, gear);
    for (const k in STATS) if (!['atk', 'def', 'hp'].includes(k) && extra[k]) t[k] += extra[k];
    const grow = 1 + (S.hero - 1) * .02;
    t.atk = Math.round(t.atk * grow * (1 + (talent('atkPct') + (extra.atkPct || 0)) / 100)); t.hp = Math.round(t.hp * grow * (1 + (talent('hpPct') + (extra.hpPct || 0)) / 100)); t.def = Math.round(t.def * (1 + (talent('defPct') + (extra.defPct || 0)) / 100));
    for (const k in STATS) if (STATS[k][4]) t[k] = Math.round(Math.min(STATS[k][4], t[k]) * 10) / 10;
    if (fx === 'fortune') t.gold += 40;
    t.fx = fx;
    const offence = t.atk * (1 + t.speed / 100) * (1 + Math.min(100, t.crit) / 100 * t.critDmg / 100) * (1 + t.combo / 100) * (1 + (t.elem + t.pen * .4 + t.precision * .3 + t.stun) / 250);
    const defence = (t.hp + t.def * 4) * (1 + (t.dodge * 2 + t.block + t.leech * 2 + t.regen * 6 + t.counter * .3 + t.resist * .2) / 150);
    t.power = Math.round(offence * 4 + defence);
    return t;
  }
  const gain = item => stats({ ...S.gear, [item.slot]: item }).power - stats().power;

  /* ---------- Combat ---------- */
  let B = null;
  const hpOf = n => 34 * 1.18 ** n, atkOf = n => 4.5 * 1.16 ** n;
  function foe(n, { boss = false, share = 1, hp = 1, atk = 1, rival = null } = {}) {
    const f = rival || { hp: hpOf(n) * share * hp * (boss ? 4.5 : 1), atk: atkOf(n) * atk * (boss ? 1.6 : 1 / (share < 1 ? 1.5 : 1)), def: atkOf(n) * .25, dodge: n > 20 ? 6 : 0 };
    const max = Math.round(f.hp);
    return { ...f, hp: max, max, boss, wait: between(.8, 1.5), stun: 0, slow: 0, kind: Math.floor(Math.random() * 3), rival: !!rival, pos: 0 };
  }
  function start(mode, foes, extra = {}) {
    const t = stats(), keep = extra.keep && B ? B.hero.hp : t.hp;
    B = { mode, foes, hero: { hp: keep, max: t.hp, shield: t.fx === 'aube' ? t.hp * .25 : 0, wait: .4, revived: false, burn: 0 }, cds: {}, petCds: {}, clock: 0, limit: 45, pause: 0, allies: 0, allyWait: 0, mods: {}, ...extra };
    S.loadout.forEach((k, i) => B.cds[k] = 1.5 + i);
    emit('start', {});
  }
  function campaign() {
    const boss = S.n % 10 === 9, count = boss || S.n < 6 ? 1 : 1 + Math.floor(Math.random() * (S.n < 20 ? 2 : 3));
    start('campaign', Array.from({ length: count }, () => foe(S.n, { boss, share: 1 / count })), { n: S.n });
  }
  const TRIALS = {
    boss: { name: 'Chasse au boss', level: () => 9 + S.bossKills * 8, foes: n => [foe(n, { boss: true, hp: 1.6 })], reward: () => ({ frags: 12, mats: 20 + S.bossKills * 3, gems: 3 }), won: () => S.bossKills++ },
    mine: { name: 'Mine', level: () => 4 + S.dungeon.mine * 5, foes: n => [0, 1, 2].map(() => foe(n, { share: .5 })), reward: () => ({ mats: 30 + S.dungeon.mine * 12 }), won: () => S.dungeon.mine++ },
    sanctuaire: { name: 'Sanctuaire', level: () => 4 + S.dungeon.sanctuaire * 5, foes: n => [0, 1].map(() => foe(n, { share: .7 })), reward: () => ({ essence: 20 + S.dungeon.sanctuaire * 6 }), won: () => S.dungeon.sanctuaire++ },
    tresor: { name: 'Salle au trésor', level: () => 4 + S.dungeon.tresor * 5, foes: n => [foe(n, { hp: 2.2 })], reward: () => ({ gold: Math.round(300 * 1.3 ** (S.dungeon.tresor * 2)), hammers: 10 }), won: () => S.dungeon.tresor++ },
    tower: { name: 'Tour infinie', level: () => 2 + S.tower * 3, foes: n => [foe(n, { boss: (S.tower + 1) % 5 === 0 })], free: true,
      reward: () => (S.tower + 1) % 5 === 0 ? { gems: 10, frags: 10 } : { mats: 5 + S.tower, essence: 2 + Math.floor(S.tower / 2) }, won: () => S.tower++ }
  };
  const triesLeft = key => TRIALS[key]?.free ? Infinity : S.day.tries[key] ?? 0;
  function trial(key) {
    newDay();
    const t = TRIALS[key];
    if (triesLeft(key) < 1) return false;
    if (!t.free) S.day.tries[key]--;
    start(key, t.foes(t.level()), { n: t.level(), title: t.name });
    return true;
  }
  const RIVALS = [['Robot débutant', .7, 10, 8], ['Robot confirmé', 1.15, 25, 20], ['Robot champion', 1.8, 45, 40]];
  function arena(i) {
    newDay();
    if (S.day.tries.arena < 1) return false;
    S.day.tries.arena--;
    const t = stats(), k = RIVALS[i][1];
    start('arena', [foe(0, { rival: { hp: t.hp * k * 1.5, atk: t.atk * k * .35 + t.def * .2, def: t.def * k * .6, dodge: t.dodge * .5 } })], { title: RIVALS[i][0], rank: i });
    return true;
  }
  function survival(wave = 1) {
    const n = Math.max(0, S.best - 12) + wave, count = wave % 5 === 0 ? 1 : 1 + wave % 3;
    start('survival', Array.from({ length: count }, () => foe(n, { boss: wave % 5 === 0, share: 1 / count })), { n, wave, keep: wave > 1, title: 'Survie' });
  }
  const dailyEvent = () => EVENTS[Math.floor(Date.now() / 86400000) % EVENTS.length];
  function event() {
    newDay();
    if (S.day.event) return false;
    const [key, name] = dailyEvent(), n = Math.max(0, S.best - 3);
    const foes = key === 'horde' ? Array.from({ length: 6 }, () => foe(n, { share: 1 / 4 })) : key === 'geant' ? [foe(n, { boss: true, hp: 2 })] : [0, 1].map(() => foe(n, { share: .6 }));
    if (key === 'blinde') foes.forEach(f => f.def *= 4);
    start('event', foes, { n, title: name, mods: { key }, limit: 60 });
    return true;
  }

  function finish(won) {
    const b = B;
    if (b.mode === 'campaign') {
      if (won) {
        const boss = b.foes[0].boss, gold = Math.round(7 * 1.065 ** S.n * (boss ? 6 : 1) * (1 + stats().gold / 100)), hammers = boss ? 6 : 1;
        S.gold += gold; S.hammers += hammers; emit('loot', { text: `+${gold} or`, value: gold });
        if (P.unlocked(S, 'pets')) S.food += Math.round((boss ? 8 : 1) * (1 + (P.total(S).food || 0) / 100));
        if (boss) { bump('bosses'); give('m1'); S.gems += 2 + (P.research(S).bossGems || 0); emit('toast', { text: `Boss vaincu ! +${hammers} marteaux, +2 gemmes` }); emit('sound', { name: 'boss' }); }
        S.n++; S.best = Math.max(S.best, S.n);
      } else {
        const from = S.n; S.n = Math.max(0, S.n - 1);
        emit('toast', { text: from === S.n ? 'K.O. ! Forge un meilleur équipement.' : 'K.O. ! Retour au niveau d’avant.' }); emit('sound', { name: 'ko' });
      }
    } else if (b.mode === 'survival') {
      if (won) { emit('toast', { text: `Vague ${b.wave} passée` }); B.next = () => survival(b.wave + 1); B.pause = .6; return; }
      const waves = b.wave - 1, got = reward({ mats: waves * 4, essence: waves * 2, tokens: Math.floor(waves / 3) });
      S.survival = Math.max(S.survival, waves); if (waves >= 5) bump('trials');
      emit('result', { won: waves >= 5, title: 'Survie terminée', text: `${waves} vagues · record ${S.survival}`, got });
    } else if (b.mode === 'arena') {
      const [, , points, tokens] = RIVALS[b.rank], got = won ? reward({ tokens }) : {};
      S.arena = Math.max(0, S.arena + (won ? points : -15)); window.MONDE?.fought(won, b.rank); if (won) bump('trials');
      emit('result', { won, title: won ? 'Victoire' : 'Défaite', text: `Cote d’arène : ${S.arena}`, got });
    } else if (b.mode === 'event') {
      const got = won ? reward({ gems: 15, frags: 15, tokens: 20 }) : {};
      if (won) { S.day.event = true; bump('trials'); }
      emit('result', { won, title: won ? 'Événement réussi' : 'Échec', text: won ? 'Reviens demain.' : 'Tu peux réessayer.', got });
    } else {
      const t = TRIALS[b.mode];
      let got = {};
      if (won) { got = reward(t.reward()); t.won(); bump('trials'); give('m5'); if (b.foes[0].boss) bump('bosses'); }
      else if (!t.free) S.day.tries[b.mode]++;   // une défaite ne coûte pas l'essai
      emit('result', { won, title: won ? 'Victoire' : 'Défaite', text: t.name, got });
    }
    save();
    b.next = campaign; b.pause = won ? 1.05 : 1.4;
  }

  const alive = () => B.foes.filter(f => f.hp > 0);
  function hurtFoe(f, amount, color = '#fff', label = '') {
    const v = Math.max(1, Math.round(amount));
    f.hp -= v; emit('float', { foe: f, value: v, color, label });
    if (f.hp <= 0) { bump('kills'); gainXp(Math.max(1, Math.round((f.boss ? 8 : 1) * (1 + (B.n || 0) * .15)))); }
    return v;
  }
  const armour = (f, t) => { const d = f.def * (1 - t.pen / 100); return atkOf(B.n || 0) / (atkOf(B.n || 0) + d) || 1; };
  function swing(f, t, factor = 1) {
    if (Math.random() * 100 < Math.max(0, f.dodge - t.precision)) return emit('float', { foe: f, text: 'raté', color: '#aaa' });
    const crit = Math.random() * 100 < t.crit, fury = t.fx === 'fureur' && B.hero.hp < B.hero.max / 2 ? 1.35 : 1;
    let dmg = t.atk * between(.9, 1.1) * factor * fury * (crit ? 1 + t.critDmg / 100 : 1) * (B.mode === 'arena' ? f.max / (f.max + f.def * 8) : armour(f, t));
    dmg += t.atk * t.elem / 400 * factor;
    const done = hurtFoe(f, dmg, crit ? '#ffcf45' : '#fff', crit ? ' !' : '');
    if (B.mods.key !== 'sec') B.hero.hp = Math.min(B.hero.max, B.hero.hp + done * t.leech / 100);
    if (Math.random() * 100 < t.stun) f.stun = 1;
  }
  function cast(key, t) {
    const list = alive(), lv = S.skills[key] || 1, power = t.atk * (1 + (lv - 1) * .2) * (1 + t.elem / 100), h = B.hero;
    if (!list.length) return;
    const all = (k, color) => list.forEach(f => hurtFoe(f, power * k, color));
    if (key === 'tempete') all(2.5, '#ff8a3d');
    if (key === 'prison') { all(.8, '#9be8ff'); list.forEach(f => f.slow = 4 * (1 + lv * .05)); }
    if (key === 'foudre') [2.6, 1.9, 1.4].forEach((k, i) => { const f = alive()[i % Math.max(1, alive().length)]; if (f) hurtFoe(f, power * k, '#ffe14d'); });
    if (key === 'trounoir') { all(1.4, '#c58bff'); list.forEach(f => f.stun = 1.8); }
    if (key === 'jugement') all(6, '#fff2a8');
    if (key === 'temps') { list.forEach(f => f.slow = 5 + lv * .2); B.slowStrong = 5; }
    if (key === 'barriere') h.shield = h.max * (.3 + lv * .03);
    if (key === 'renaissance' && B.mods.key !== 'sec') { h.hp = Math.min(h.max, h.hp + h.max * (.25 + lv * .02)); emit('heal', {}); }
    if (key === 'armee') B.allies = 6 + lv * .4;
    if (key === 'fracture') hurtFoe(list[0], power * 7, '#c58bff');
    emit('cast', { key });
  }
  function enemyHit(f, t, power = 1) {
    const h = B.hero;
    if (Math.random() * 100 < t.dodge) return emit('float', { hero: true, text: 'esquive', color: '#9be8ff' });
    let dmg = f.atk * power * between(.9, 1.1);
    dmg *= dmg / (dmg + t.def * .5) || 1;
    if (Math.random() * 100 < t.block) { dmg /= 2; emit('float', { hero: true, text: 'bloqué', color: '#c3c4e0' }); }
    dmg = Math.max(1, Math.round(dmg));
    const soaked = Math.min(h.shield, dmg); h.shield -= soaked; h.hp -= dmg - soaked;
    emit('float', { hero: true, value: dmg, color: '#ff7b72', minus: true });
    if (f.boss && Math.random() < .2) h.burn = 3 * (1 - t.resist / 100);
    if (f.boss && Math.random() < .08) h.wait += 1.2 * (1 - t.resist / 100);
    if (t.fx === 'miroir') hurtFoe(f, dmg * .2, '#c3c4e0');
    if (f.hp > 0 && Math.random() * 100 < t.counter) swing(f, t, .7);
  }
  function petAct(p, t) {
    const def = P.petDef[p.key], power = P.actPower(p), list = alive(), h = B.hero;
    if (!list.length) return;
    B.petCds[p.key] = P.ACT[def.act][2];
    const k = Math.min(4, power ** .6);
    if (def.act === 'frappe') hurtFoe(list[0], t.atk * .9 * k, def.color);
    if (def.act === 'nova') list.forEach(f => hurtFoe(f, t.atk * .55 * k, def.color));
    if (def.act === 'soin' && B.mods.key !== 'sec') { h.hp = Math.min(h.max, h.hp + h.max * .05 * k); emit('heal', {}); }
    if (def.act === 'bouclier') h.shield = Math.max(h.shield, h.max * .08 * k);
    if (def.act === 'gel') list.forEach(f => f.slow = Math.max(f.slow, 1.5 + k * .5));
    if (def.act === 'choc') { hurtFoe(list[0], t.atk * .4 * k, def.color); list[0].stun = Math.max(list[0].stun, list[0].boss ? .5 : .5 + k * .3); }
    if (def.act === 'butin') { const gold = Math.max(1, Math.round(stageGold() * .25 * k)); S.gold += gold; emit('float', { hero: true, text: `+${gold} or`, color: '#ffcf45' }); }
    emit('pet', { key: p.key, act: def.act });
  }
  // Les boss : deux coups, puis un gros coup annoncé. Deux paliers de rage à 66 % et 33 % de vie.
  function bossTurn(f, t) {
    const phase = f.hp > f.max * .66 ? 1 : f.hp > f.max * .33 ? 2 : 3;
    if (phase > (f.phase || 1)) emit('phase', { foe: f, phase });
    f.phase = phase;
    if (f.wait > 0) return;
    const pace = phase === 3 ? .95 : 1, turn = (f.turn = (f.turn || 0) + 1) % 3;
    if (f.charge) { f.charge = 0; f.wait += 1.3 * pace; emit('foehit', { foe: f, heavy: true }); return enemyHit(f, t, 1.4); }
    if (turn === 2) { f.charge = 1; f.wait += 1 * pace; return emit('charge', { foe: f }); }
    f.wait += 1.3 * pace;
    emit('foehit', { foe: f, kind: phase > 1 && turn === 1 ? 'tir' : 'coup' });
    enemyHit(f, t);
  }
  function fight(dt) {
    if (!B) return;
    if (B.pause > 0) { B.pause -= dt; if (B.pause <= 0) (B.next || campaign)(); return; }
    const t = stats(), h = B.hero;
    B.clock += dt; h.max = t.hp;
    if (B.mods.key !== 'sec') h.hp = Math.min(h.max, h.hp + h.max * t.regen / 100 * dt);
    if (h.burn > 0) { h.burn -= dt; h.hp -= h.max * .02 * dt; }
    const cool = t.fx === 'sablier' ? 1.25 : 1;
    for (const p of P.team(S)) if ((B.petCds[p.key] = (B.petCds[p.key] ?? 3) - dt) <= 0) petAct(p, t);
    if (!alive().length) return finish(true);
    for (const key of S.loadout) if ((B.cds[key] -= dt * cool) <= 0) { B.cds[key] = SKILLS.find(s => s[0] === key)[4]; cast(key, t); }
    if (B.allies > 0) { B.allies -= dt; if ((B.allyWait -= dt) <= 0) { B.allyWait = .5; const f = alive()[0]; if (f) hurtFoe(f, t.atk * .4 * (1 + t.elem / 100), '#c58bff'); } }
    if ((h.wait -= dt) <= 0 && alive().length) {
      h.wait += .85 / (1 + t.speed / 100);
      swing(alive()[0], t); emit('lunge', {});
      if (Math.random() * 100 < t.combo && alive().length) swing(alive()[0], t, .8);
    }
    if (!alive().length) return finish(true);
    B.slowStrong = Math.max(0, (B.slowStrong || 0) - dt);
    for (const f of alive()) {
      f.stun -= dt; f.slow -= dt;
      if (f.stun > 0) continue;
      f.wait -= dt * (f.slow > 0 ? (B.slowStrong > 0 ? .3 : .55) : 1) * (B.mods.key === 'rapide' ? 1.7 : 1);
      if (f.boss) bossTurn(f, t);
      else if (f.wait <= 0) { f.wait += 1.3; emit('foehit', { foe: f }); enemyHit(f, t); }
      if (h.hp <= 0) {
        if (t.fx === 'phenix' && !h.revived) { h.revived = true; h.hp = h.max * .35; emit('toast', { text: 'Le Phénix te relève !' }); }
        else { h.hp = 0; return finish(false); }
      }
    }
    if (!alive().length) return finish(true);
    if (B.clock > B.limit) finish(false);
  }
  const leave = () => { if (B && B.mode !== 'campaign') { if (B.mode === 'survival') { B.hero.hp = 0; finish(false); } else campaign(); } };

  /* ---------- Progression ---------- */
  const xpNeed = () => Math.round(20 * S.hero ** 1.6);
  function gainXp(v) {
    S.xp += v * (1 + (talent('xp') + (P.total(S).xp || 0)) / 100);
    while (S.xp >= xpNeed()) { S.xp -= xpNeed(); S.hero++; emit('toast', { text: `Héros niveau ${S.hero} : un point de talent` }); }
  }
  const points = () => S.hero - 1 - Object.values(S.talents).reduce((a, b) => a + b, 0);
  function learn(key) { if (points() < 1 || (S.talents[key] || 0) >= 10) return false; S.talents[key] = (S.talents[key] || 0) + 1; return true; }
  const skillSlots = () => { const top = Math.max(S.best, S.record || 0); return top >= 30 ? 3 : top >= 8 ? 2 : 1; };
  const skillCost = key => Math.round(15 * (S.skills[key] || 0) ** 1.7) || 30;
  function buySkill(key) {
    const def = SKILLS.find(s => s[0] === key), cost = skillCost(key);
    if (Math.max(S.best, S.record || 0) < def[3] || S.essence < cost || (S.skills[key] || 0) >= 20) return false;
    S.essence -= cost; S.skills[key] = (S.skills[key] || 0) + 1; return true;
  }
  function toggleSkill(key) {
    if (S.loadout.includes(key)) S.loadout = S.loadout.filter(k => k !== key);
    else if (S.skills[key]) { S.loadout.push(key); while (S.loadout.length > skillSlots()) S.loadout.shift(); if (B) B.cds[key] = 2; }
  }
  const TRIPS = [['Cueillette', 15, { mats: 25, essence: 8 }], ['Exploration', 60, { mats: 90, essence: 35, frags: 6 }], ['Grande expédition', 240, { mats: 300, essence: 120, frags: 25, gems: 8 }]];
  function sendTrip(i) { if (!S.trip) S.trip = { i, end: Date.now() + TRIPS[i][1] * 60000 / (1 + (P.research(S).tripSpeed || 0) / 100) }; }
  function collectTrip() {
    if (!S.trip || Date.now() < S.trip.end) return null;
    const i = S.trip.i, got = reward(TRIPS[i][2]); S.trip = null; bump('trips'); give(['m1', 'm5', 'm15'][i] || 'm1');
    if (P.unlocked(S, 'pets')) S.food += [10, 40, 160][i] || 10;
    return got;
  }
  const measure = key => key === 'worn' ? Object.keys(S.gear).length : key === 'topEra' ? Math.max(-1, ...Object.keys(S.found).map(id => +id.match(/\d+$/)[0]))
    : key === 'found' ? found() : key in S.count ? S.count[key] : key === 'best' ? Math.max(S.best, S.record || 0) : S[key];
  function claimDaily(q) { const [id, , key, goal, r] = q; if (S.day.claimed.includes(id) || (S.day.got[key] || 0) < goal) return null; S.day.claimed.push(id); give('m5'); return reward(r); }
  function claimStory() { const q = STORY[S.story]; if (!q || measure(q[1]) < q[2]) return null; S.story++; return reward(q[3]); }
  const medal = i => { const [, key, steps] = ACHIEVEMENTS[i], rank = S.medals[i] || 0; return { rank, goal: steps[rank], have: measure(key), gems: (rank + 1) * 10 }; };
  function claimMedal(i) { const m = medal(i); if (m.goal === undefined || m.have < m.goal) return null; S.medals[i] = m.rank + 1; return reward({ gems: m.gems }); }
  const SHOP = [['hammers', 30, 'gems', 10], ['mats', 100, 'gems', 15], ['essence', 50, 'gems', 15], ['frags', 10, 'gems', 25], ['frags', 10, 'tokens', 60], ['mats', 60, 'tokens', 25]];
  function buy(i) { const [k, n, pay, cost] = SHOP[i]; if (S[pay] < cost) return false; S[pay] -= cost; S[k] += n; return true; }
  function refill() { if (S.gems < 30) return false; S.gems -= 30; const t = S.day.tries; t.boss += 3; t.mine += 2; t.sanctuaire += 2; t.tresor += 2; t.arena += 4; return true; }

  /* ---------- Temps ---------- */
  function regen() {   // un marteau toutes les trois secondes, même quand le jeu est fermé
    const now = Date.now(), r = P.research(S), every = REGEN * 1000 / (1 + (r.hammerSpeed || 0) / 100), max = cap();
    if (S.hammers >= max) { S.stamp = now; return false; }
    const got = Math.floor((now - S.stamp) / every);
    if (got < 1) return false;
    S.hammers = Math.min(max, S.hammers + got); S.stamp += got * every;
    return true;
  }
  let autoWait = 0, autosave = 0;
  function autoForge(dt) {
    if (!S.auto || (autoWait -= dt) > 0) return;
    autoWait = .6 / (1 + (P.research(S).autoSpeed || 0) / 100);
    for (let i = 0; i < S.batch; i++) {
      if (!room()) { S.auto = false; emit('toast', { text: 'Forge auto arrêtée : sac plein d’objets protégés' }); emit('dirty', {}); return; }
      const r = strike();
      if (!r) return;
      emit('struck', { item: r.item, first: r.first });
      if (r.item.era >= S.stopEra && gain(r.item) <= 0) { stash(r.item); S.auto = false; emit('toast', { text: `Forge auto arrêtée : objet ${ERAS[r.item.era][0]} dans le sac` }); return; }
      if (gain(r.item) > 0) { equip(r.item, false); emit('toast', { text: `Équipé : ${itemName(r.item.slot, r.item.era, r.item.v)} (${ERAS[r.item.era][0]})` }); }
      else if (P.wanted(S, r.item, r.first)) { stash(r.item); if (S.filter.stop) { S.auto = false; emit('toast', { text: 'Forge auto arrêtée : objet recherché mis dans le sac' }); return; } }
      else recycle(r.item);
    }
  }
  let chore = 0;
  function chores(dt) {
    if ((chore -= dt) > 0) return;
    chore = 1;
    const r = P.research(S);
    for (const done of P.tickLab(S)) { window.CLAN?.add(S, 'researched'); emit('researched', { name: done.name }); }
    const season = window.MONDE?.league();
    if (season) emit('toast', { text: `Fin de saison en ligue ${season.name} : ${season.gems} gemmes` });
    checkUpgrade();
    const eras = P.passEras(S);
    if (eras.length) { give('m15', 2 * eras.length); emit('era', { eras }); save(); }
    if (r.autoTrip && S.trip && Date.now() >= S.trip.end) { const i = S.trip.i; if (collectTrip()) { sendTrip(i); emit('toast', { text: 'Expédition récupérée et relancée' }); } }
    if (r.autoClaim) for (const q of DAILY) if (claimDaily(q)) emit('toast', { text: `Quête récupérée : ${q[1]}` });
    if (r.autoUpgrade && S.autoForgeUp) { while (upgradeForge()) if (S.up) { emit('toast', { text: `Travaux de la forge lancés (niveau ${S.up.to})` }); break; } }
    if (back) { emit('back', back); back = null; }
    emit('dirty', {});
  }
  function step(dt, forging = true) {
    chores(dt);
    fight(dt);
    if (forging) autoForge(dt);
    if (regen()) emit('dirty', {});
    if ((autosave -= dt) <= 0) { autosave = 5; newDay(); save(); }
  }

  const cap = () => CAP + (P.research(S).cap || 0);
  load();
  return {
    get CAP() { return cap(); }, BAG, TOP, TRIALS, TRIPS, RIVALS, SHOP, events, get S() { return S; }, get B() { return B; },
    save, reset, step, campaign, trial, arena, survival, event, dailyEvent, leave, triesLeft,
    odds, modelOdds, subRange, mainRange, levelRange, upgradeCost, segCost, upgradeForge, boost, buildSkip, finishUpgrade, checkUpgrade, craft, strike, equip, recycle, stash, guarded, room, improve, upCost, craftArtifact, mainValue, sellPrice, sellMats,
    stats, gain, talent, xpNeed, points, learn, skillSlots, skillCost, buySkill, toggleSkill, sendTrip, collectTrip, measure, claimDaily, claimStory, medal, claimMedal, buy, refill
  };
})();
