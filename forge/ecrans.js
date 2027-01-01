// L'affichage : la scène de combat, la forge et tous les menus.
(() => {
  const { ERAS, SLOTS, itemName, itemKey, STATS, FX, SKILLS, TALENTS, RES, WORLDS, DAILY, STORY, ACHIEVEMENTS } = window.D;
  const $ = id => document.getElementById(id);
  const fmt = v => { const units = ['', 'k', 'M', 'Md', 'Bn', 'Bd', 'Tn', 'Td']; let i = 0; while (v >= 1000 && i < units.length - 1) { v /= 1000; i++; } return (i && v < 100 ? v.toFixed(1).replace('.', ',') : Math.round(v)) + units[i]; };
  const num = v => Math.round(v * 10) / 10 === Math.round(v) ? fmt(v) : String(Math.round(v * 10) / 10).replace('.', ',');
  const stageName = n => `${Math.floor(n / 10) + 1}-${n % 10 + 1}`;
  const S = () => G.S;

  /* ---------- Sons ---------- */
  let audio;
  function tone(from, to, time, vol = .12, type = 'triangle', delay = 0) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (S().muted || !C || !navigator.userActivation?.hasBeenActive) return;
    audio ??= new C(); if (audio.state !== 'running') audio.resume();
    const at = audio.currentTime + delay, o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + time);
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(.001, at + time);
    o.connect(g).connect(audio.destination); o.start(at); o.stop(at + time);
  }

  /* ---------- Dessins ---------- */
  const P = window.P, A = window.ART, cache = {};
  function picture(slot, era, v = 0) {
    const key = itemKey(slot, era, v);
    if (!cache[key]) { const cv = document.createElement('canvas'); cv.width = cv.height = 120; A.item(cv.getContext('2d'), slot, era, 60, 60, .92, v); cache[key] = cv.toDataURL(); }
    return cache[key];
  }
  const icon = name => { const i = document.createElement('i'); i.className = 'ic'; i.innerHTML = A.ICONS[name]; return i; };
  SCENE.init($('scene'), $('arena'));

  /* ---------- La forge animée ---------- */
  const anvil = $('anvil'), ac = anvil.getContext('2d');
  let AW = 0, AH = 0, since = 9, clock = 0, sparks = [], rumble = 0;
  new ResizeObserver(() => {
    const r = Math.min(devicePixelRatio || 1, 2); AW = anvil.clientWidth; AH = anvil.clientHeight;
    if (!AW || !AH) return;
    anvil.width = AW * r; anvil.height = AH * r; ac.setTransform(r, 0, 0, r, 0, 0);
  }).observe($('forge'));
  let forgeEra = 0, rareHit = 0;
  const bestEra = () => Object.keys(S().found).reduce((m, id) => Math.max(m, +id.match(/\d+$/)[0]), 0);
  function hit(era = 0) {
    since = 0; rareHit = era;
    $('forge').classList.remove('hit'); void $('forge').offsetWidth; $('forge').classList.add('hit');
  }
  function drawForge(dt) {
    if (!AW || $('home').hidden) return;
    clock += dt; const before = since; since += dt;
    ac.save(); if (rumble > 0 && !S().calm) ac.translate((Math.random() - .5) * rumble * 16, (Math.random() - .5) * rumble * 12);
    rumble = Math.max(0, rumble - dt);
    const at = A.forge(ac, AW, AH, forgeEra, since, clock, S().auto);
    if (before < .12 && since >= .12) {
      rumble = .2 + rareHit * .025;
      for (let i = 0; i < 16 + rareHit * 4; i++) { const a = -Math.random() * Math.PI, v = 60 + Math.random() * (170 + rareHit * 20); sparks.push({ x: at.x, y: at.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: .3 + Math.random() * .45, color: Math.random() < .4 ? '#fff' : at.color }); }
    }
    sparks = sparks.filter(p => (p.age += dt) < p.life).slice(-120);
    ac.lineCap = 'round'; ac.lineWidth = 2.5;
    for (const p of sparks) { p.vy += 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; ac.globalAlpha = 1 - p.age / p.life; ac.strokeStyle = p.color; ac.beginPath(); ac.moveTo(p.x, p.y); ac.lineTo(p.x - p.vx * .025, p.y - p.vy * .025); ac.stroke(); }
    ac.globalAlpha = 1; ac.restore();
  }
  // L'objet jaillit de l'enclume : plus il est rare, plus c'est spectaculaire.
  function reveal(item, then) {
    const [name, color] = ERAS[item.era], rank = Math.max(0, item.era - Math.max(0, bestEra() - 3));
    const box = el('div', 'reveal' + (rank >= 3 ? ' epic' : ''), el('div', 'rays'), img(item.slot, item.era, item.v), txt('b', itemName(item.slot, item.era, item.v)), txt('span', name));
    box.style.setProperty('--c', color);
    const divine = item.era === 9;
    if (divine) { box.classList.add('divine'); box.append(el('div', 'flash'), el('div', 'ring'), el('div', 'ring r2'), el('div', 'ring r3'), txt('h1', 'DÉCOUVERTE DIVINE')); for (let i = 0; i < 26; i++) { const p = el('em'); p.style.cssText = `left:${Math.random() * 100}%;--t:${Math.random() * 1.4}s;--s:${5 + Math.random() * 9}px`; box.append(p); } [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, .5, .1, 'triangle', .25 + i * .14)); }
    for (let i = 0; i < 8 + rank * 8; i++) { const p = el('i'); p.style.cssText = `--a:${Math.random() * 360}deg;--d:${80 + Math.random() * 120}px;--t:${Math.random() * .25}s`; box.append(p); }
    let done = false; const end = () => { if (done) return; done = true; box.remove(); then(); };
    box.onclick = end; setTimeout(end, divine ? 3200 : 650 + rank * 250); document.body.append(box);
    for (let i = 0; i <= rank; i++) tone(400 + item.era * 60 + i * 160, 700 + item.era * 90 + i * 220, .18, .11, 'triangle', i * .09);
  }

  /* ---------- Petits outils ---------- */
  const el = (tag, cls = '', ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.flat().filter(k => k !== null && k !== false && k !== undefined)); return n; };
  const txt = (tag, text, cls = '') => el(tag, cls, String(text));
  const button = (cls, content, onclick) => { const b = el('button', cls, content); b.type = 'button'; b.onclick = onclick; return b; };
  const img = (slot, era, v = 0) => { const i = new Image(); i.src = picture(slot, era, v); i.alt = ''; return i; };
  const colored = (node, era) => (node.style.setProperty('--c', ERAS[era][1]), node.dataset.era = era, node);
  const loot = got => Object.entries(got).map(([k, v]) => `${RES[k][0]} ${fmt(v)}`).join('  ');
  const statLine = (key, v) => `+${num(v)}${STATS[key][1] ? ' %' : ''} ${STATS[key][0].toLowerCase()}`;
  let toastTime;
  function toast(text) { $('toast').textContent = text; $('toast').classList.add('on'); clearTimeout(toastTime); toastTime = setTimeout(() => $('toast').classList.remove('on'), 2000); }
  function open(...kids) { $('sheet').replaceChildren(...kids.flat().filter(Boolean)); $('modal').hidden = false; $('sheet').scrollTop = 0; }
  function close() { $('modal').hidden = true; queue = []; }
  const done = () => { G.save(); render(); };
  const gotToast = got => { if (got) { toast('Reçu : ' + loot(got)); tone(500, 1100, .2, .15); done(); } };

  function card(item, title = '') {
    return colored(el('div', 'card', img(item.slot, item.era, item.v), el('div', '',
      txt('small', `${title}${ERAS[item.era][0]} · niv. ${item.lvl}${item.up ? ' · +' + item.up : ''}${item.lock ? ' · 🔒' : ''}`), txt('h3', itemName(item.slot, item.era, item.v)),
      txt('p', statLine(item.main[0], G.mainValue(item))), item.sub.map(([k, v]) => txt('p', statLine(k, v))), item.fx ? txt('p', `✦ ${FX[item.fx][0]} : ${FX[item.fx][1]}`, 'fx') : null, setLine(item), rareLine(item))), item.era);
  }
  const setLine = item => { if (!item.set) return null; const p = txt('p', `Ensemble ${P.SETS[item.set][0]}`, 'set'); p.style.color = P.SETS[item.set][1]; return p; };
  const rareLine = item => item.rare ? txt('p', `Rare : ${P.RARE[item.rare][0]} (${P.describe(P.RARE[item.rare][1])})`, 'rare') : null;
  function compare(item) {
    const a = G.stats(), b = G.stats({ ...S().gear, [item.slot]: item });
    const rows = Object.keys(STATS).filter(k => Math.abs(b[k] - a[k]) > .05).map(k => el('div', 'cmp', txt('span', STATS[k][0]), txt('span', `${num(a[k])}${STATS[k][1]} → ${num(b[k])}${STATS[k][1]}`, 'soft'), txt('b', `${b[k] > a[k] ? '▲ +' : '▼ -'}${num(Math.abs(b[k] - a[k]))}`, b[k] > a[k] ? 'up' : 'down')));
    const d = b.power - a.power, before = P.setCounts(S().gear), after = P.setCounts({ ...S().gear, [item.slot]: item });
    for (const [key, [name, , steps]] of Object.entries(P.SETS)) [2, 4, 6].forEach((need, i) => {
      const had = (before[key] || 0) >= need, has = (after[key] || 0) >= need;
      if (had !== has) rows.push(txt('p', `${has ? 'Active' : 'Perd'} ${name} ${need} pièces : ${P.describe(steps[i])}`, 'soft ' + (has ? 'up' : 'down')));
    });
    return [txt('p', d > 0 ? `▲ Puissance +${fmt(d)}` : d < 0 ? `▼ Puissance -${fmt(-d)}` : 'Même puissance', 'verdict ' + (d > 0 ? 'up' : 'down')), el('div', 'diff', rows)];
  }

  /* ---------- Forge ---------- */
  let queue = [];
  function show() {
    const r = queue[0];
    if (!r) return close(), done();
    const { item, first } = r, old = S().gear[item.slot], better = G.gain(item) > 0;
    const next = () => { queue.shift(); G.save(); render(); show(); };
    // Un double appui ne doit pas décider aussi pour l'objet suivant.
    const shown = performance.now(), act = fn => {
      if (performance.now() - shown < 250 || queue[0]?.item !== item) return;
      if (fn()) next(); else toast('Sac plein d’objets protégés : déverrouille-en un ou recycle cet objet.');
    };
    const column = (title, what, cls) => el('div', 'col ' + cls, txt('small', title), what ? card(what) : el('div', 'card empty', txt('p', 'Rien')));
    open(txt('h2', (first ? 'Nouvel objet !' : 'Sorti de la forge') + (queue.length > 1 ? ` (${queue.length})` : '')),
      el('div', 'versus', column('Porté', old, ''), column('Nouveau', item, better ? 'better' : '')), compare(item),
      el('div', 'row three', button('', `♻ 🪙${fmt(G.sellPrice(item))}`, () => act(() => G.recycle(item))), button('', 'Garder', () => act(() => G.stash(item))), button(better ? 'go' : '', 'Équiper', () => act(() => G.equip(item)))));
  }
  let busy = false;
  $('forge').onclick = () => {
    if (busy) return;
    if (S().auto) { S().auto = false; return done(); }
    const results = [];
    for (let i = 0; i < S().batch; i++) { const r = G.strike(); if (!r) break; results.push(r); }
    if (!results.length) return toast('Plus de marteaux : combats ou attends un peu.');
    const top = results.reduce((m, r) => r.item.era > m.era ? r.item : m, results[0].item);
    hit(top.era); tone(900, 180, .09, .2, 'square', .1);
    queue = results.sort((a, b) => G.gain(b.item) - G.gain(a.item)); G.save(); busy = true;
    setTimeout(() => reveal(top, () => { busy = false; render(); show(); }), 330);
  };
  $('auto').onclick = () => { S().auto = !S().auto; done(); };
  $('batch').onclick = () => { const steps = P.research(S()).batch20 ? [1, 5, 10, 20] : [1, 5, 10]; S().batch = steps[(steps.indexOf(S().batch) + 1) % steps.length]; done(); };
  function filterSheet() {
    if (!P.unlocked(S(), 'filters')) return toast(`Les filtres s’ouvrent au niveau ${stageName(P.FEATURES.filters[0])}.`);
    const f = S().filter, again = () => { done(); filterSheet(); };
    const toggle = (label, on, fn) => button('wide' + (on ? ' go' : ''), label, () => { fn(); again(); });
    open(txt('h2', 'Filtres de la forge auto'), txt('p', 'La forge auto équipe toujours ce qui est plus fort. Ces objets-là, elle les met dans le sac au lieu de les recycler.', 'soft center'),
      button('wide', `Civilisation gardée : ${f.keepEra > 9 ? 'aucune' : ERAS[f.keepEra][0] + ' et plus'}`, () => { f.keepEra = f.keepEra > 9 ? 1 : f.keepEra + 1; again(); }),
      toggle('Garder les effets rares', f.keepRare, () => f.keepRare = !f.keepRare),
      button('wide', `Statistique recherchée : ${f.keepStat ? STATS[f.keepStat][0] : 'aucune'}`, () => { const keys = ['', ...Object.keys(STATS).slice(3)]; f.keepStat = keys[(keys.indexOf(f.keepStat) + 1) % keys.length]; again(); }),
      toggle('Garder les modèles jamais trouvés', f.keepNew, () => f.keepNew = !f.keepNew),
      toggle('Garder les modèles les plus rares', f.keepModel, () => f.keepModel = !f.keepModel),
      button('wide', `Sous-statistiques minimum : ${f.minSubs || 'aucune'}`, () => { f.minSubs = (f.minSubs + 1) % 5; again(); }),
      txt('p', 'Ensembles à garder', 'center soft'),
      el('div', 'tabs wrap', Object.entries(P.SETS).map(([key, [name]]) => button(f.keepSets.includes(key) ? 'on' : '', name, () => { f.keepSets = f.keepSets.includes(key) ? f.keepSets.filter(k => k !== key) : [...f.keepSets, key]; again(); }))),
      toggle('S’arrêter quand un de ces objets sort', f.stop, () => f.stop = !f.stop),
      P.research(S()).autoUpgrade ? toggle('Améliorer la forge toute seule', S().autoForgeUp, () => S().autoForgeUp = !S().autoForgeUp) : null,
      button('wide', 'Fermer', close));
  }
  $('filters').onclick = filterSheet;
  $('upgrade').onclick = () => CATALOG.forge();
  $('info').onclick = () => CATALOG.open();
  function itemSheet(item, worn) {
    const cost = G.upCost(item);
    open(txt('h2', SLOTS[item.slot][0]), card(item, worn ? 'Porté · ' : ''), worn ? null : compare(item),
      worn ? null : button('wide go', 'Équiper', () => { if (G.equip(item)) { close(); done(); } }),
      item.up < 10 ? button('wide' + (S().mats < cost ? ' off' : ''), `Renforcer (+10 %) · ${fmt(cost)} 🔩`, () => { if (G.improve(item)) { tone(500, 900, .2, .15); done(); itemSheet(item, worn); } }) : txt('p', 'Renforcé au maximum', 'center soft'),
      button('wide', item.lock ? '🔓 Déverrouiller' : '🔒 Verrouiller', () => { item.lock = !item.lock; done(); itemSheet(item, worn); }),
      worn || item.lock ? null : button('wide', `♻ Recycler · ${fmt(G.sellPrice(item))} 🪙 ${G.sellMats(item)} 🔩`, () => { G.recycle(item); close(); done(); }),
      button('wide', 'Fermer', close));
  }

  /* ---------- Menus ---------- */
  let view = 'forge', sub = 'quetes', filter = -1;
  const tabs = (list, current, set, cls = '') => el('div', 'tabs ' + cls, list.map(([k, label]) => button(k === current ? 'on' : '', label, () => { set(k); $('panel').scrollTop = 0; render(); })));
  const entry = (icon, title, text, action, cls = '') => el('div', 'box line ' + cls, txt('span', icon, 'icon'), el('div', 'grow', txt('h3', title), txt('p', text, 'soft')), action);
  const act = (label, ok, onclick) => button('small' + (ok ? ' go' : ' off'), label, onclick);
  const bar2 = ratio => { const b = el('div', 'bar', el('i')); b.firstChild.style.width = Math.min(100, ratio * 100) + '%'; return b; };
  const goFight = started => { if (started) { view = 'forge'; render(); } else toast('Plus d’essais aujourd’hui.'); };

  const VIEWS = {
    progres: () => MENUS.page(),
    heros() {
      const t = G.stats();
      return [txt('h2', `Héros niveau ${S().hero}`), bar2(S().xp / G.xpNeed()), txt('p', `Puissance ${fmt(t.power)}`, 'verdict gold'),
        el('div', 'box', Object.entries(STATS).map(([k, [name, unit, , , , help]]) => el('div', 'odds', el('span', '', name, txt('small', help)), txt('b', `${num(t[k])}${unit ? ' %' : ''}`)))),
        t.fx ? txt('p', `✦ ${FX[t.fx][0]} : ${FX[t.fx][1]}`, 'center fx') : null,
        txt('h2', `Talents · ${G.points()} point${G.points() > 1 ? 's' : ''}`),
        TALENTS.map(([branch, nodes]) => el('div', 'box', txt('h3', branch, 'gold'), el('div', 'row four', nodes.map(([key, name, stat, step]) => {
          const lv = S().talents[key] || 0;
          return button('talent' + (G.points() > 0 && lv < 10 ? '' : ' off'), el('span', '', name, txt('small', `+${num(step * Math.max(1, lv))} ${({ atkPct: '% atq', hpPct: '% vie', defPct: '% déf', crit: '% crit', critDmg: '% dég. crit', combo: '% combo', regen: '% régén', dodge: '% esquive', gold: '% or', saveHammer: '% marteau gardé', xp: '% XP', elem: '% magie' })[stat]}`), txt('small', `${lv}/10`)), () => { if (G.learn(key)) done(); });
        })))),
        button('wide', 'Redistribuer les points (gratuit)', () => { S().talents = {}; done(); })];
    },
    sac() {
      const list = S().bag.filter(i => filter < 0 || i.era === filter).sort((a, b) => b.era - a.era || b.lvl - a.lvl);
      const eras = [...new Set(S().bag.map(i => i.era))].sort();
      return [txt('h2', `Sac ${S().bag.length}/${G.BAG}`),
        el('div', 'tabs wrap', button(filter < 0 ? 'on' : '', 'Tout', () => { filter = -1; render(); }), eras.map(e => colored(button('era' + (filter === e ? ' on' : ''), ERAS[e][0], () => { filter = e; render(); }), e))),
        list.length ? el('div', 'shelf big', list.map(i => colored(button('slot', el('span', '', img(i.slot, i.era, i.v), txt('small', (i.lock ? '🔒' : G.gain(i) > 0 ? '▲' : '') + i.lvl)), () => itemSheet(i, false)), i.era)))
          : txt('p', 'Rien ici. Choisis « Garder » à la sortie de la forge.', 'center soft'),
        list.some(i => !G.guarded(i)) ? button('wide', '♻ Recycler tout ce qui est affiché (sauf 🔒 et filtres)', () => open(txt('h2', 'Recycler ?'), txt('p', `${list.filter(i => !G.guarded(i)).length} objets seront détruits.`, 'center'), button('wide go', 'Oui, recycler', () => { list.filter(i => !G.guarded(i)).forEach(G.recycle); close(); done(); }), button('wide', 'Annuler', close))) : null,
        entry('🔮', 'Forger un artefact', `${S().frags}/50 fragments · une ère au-dessus de la forge`, act('Forger', S().frags >= 50, () => { const item = G.craftArtifact(); if (item) { done(); itemSheet(item, false); } else if (!G.room()) toast('Sac plein d’objets protégés : fais une place d’abord.'); }))];
    },
    pouvoirs() {
      return [txt('h2', 'Pouvoirs'), txt('p', `${S().loadout.length}/${G.skillSlots()} équipés · 2e place au monde 1-9, 3e au 4-1 · ✨ ${fmt(S().essence)}`, 'center soft'),
        SKILLS.map(([key, name, icon, need, cd, text]) => {
          const lv = S().skills[key] || 0, locked = MONDE.record(S()) < need, cost = G.skillCost(key), on = S().loadout.includes(key);
          return entry(locked ? '🔒' : icon, lv ? `${name} · ${lv}` : name, locked ? `Atteins le niveau ${stageName(need)}` : `${text} · ${cd} s`,
            locked ? null : el('div', 'stack', lv ? button('small' + (on ? ' on' : ''), on ? 'Équipé ✓' : 'Équiper', () => { G.toggleSkill(key); done(); }) : null,
              lv < 20 ? act(`${lv ? '⬆' : 'Apprendre'} ${fmt(cost)} ✨`, S().essence >= cost, () => { if (G.buySkill(key)) { tone(600, 1200, .2, .15); done(); } }) : null), on ? 'lit' : '');
        })];
    },
    modes() {
      const T = G.S.day.tries, ev = G.dailyEvent(), trip = S().trip;
      const trial = (key, icon, text) => { const t = G.TRIALS[key], left = G.triesLeft(key); return entry(icon, t.name, `${text}\nDifficulté ${stageName(t.level())} · ${loot(t.reward())}${t.free ? '' : ` · ${left} essai${left > 1 ? 's' : ''}`}`, act('Combattre', left > 0, () => goFight(G.trial(key)))); };
      const left = trip ? Math.max(0, Math.ceil((trip.end - Date.now()) / 1000)) : 0;
      return [txt('h2', 'Modes'),
        entry('🎪', `Événement : ${ev[1]}`, `${ev[2]} · 💎 15 🔮 15 🏆 20`, act(S().day.event ? 'Fait ✓' : 'Jouer', !S().day.event, () => { if (!S().day.event) goFight(G.event()); }), 'lit'),
        trial('tower', '🗼', `Étage ${S().tower + 1}`), trial('boss', '👹', 'Un boss coriace'), trial('mine', '⛏️', 'Donjon des matériaux'), trial('sanctuaire', '🔯', 'Donjon de l’essence'), trial('tresor', '💰', 'Donjon de l’or'),
        entry('🌊', 'Survie', `Vagues sans repos · record ${S().survival}`, act('Jouer', true, () => { G.survival(); goFight(true); })),
        MONDE.leagueBox({ el, txt, bar2 }),
        el('div', 'box', txt('h3', `⚔️ Arène · cote ${S().arena}`), txt('p', `Contre des robots à ta taille · ${T.arena} combats`, 'soft'), el('div', 'row three', G.RIVALS.map(([name, , , tokens], i) => button('small' + (T.arena ? '' : ' off'), `${name.split(' ')[1]} 🏆${tokens}`, () => goFight(G.arena(i)))))),
        el('div', 'box', txt('h3', '🧭 Expéditions'), trip
          ? [txt('p', left ? `${G.TRIPS[trip.i][0]} : retour dans ${left > 3600 ? Math.floor(left / 3600) + ' h ' : ''}${Math.floor(left % 3600 / 60)} min ${left % 60} s` : `${G.TRIPS[trip.i][0]} est revenue !`, 'soft'), button('wide ' + (left ? 'off' : 'go'), 'Récupérer', () => gotToast(G.collectTrip()))]
          : G.TRIPS.map(([name, min, got], i) => entry('⏳', name, `${min >= 60 ? min / 60 + ' h' : min + ' min'} · ${loot(got)}`, act('Partir', true, () => { G.sendTrip(i); done(); })))),
        button('wide' + (S().gems < 30 ? ' off' : ''), 'Plus d’essais · 30 💎', () => { if (G.refill()) done(); })];
    },
    plus() {
      const head = tabs([['quetes', 'Quêtes'], ['succes', 'Succès'], ['boutique', 'Boutique'], ['reglages', 'Réglages']], sub, k => sub = k);
      if (sub === 'quetes') {
        const q = STORY[S().story];
        return [head, txt('h2', 'Quête principale'), q ? entry('📜', q[0], `${fmt(Math.max(0, Math.min(G.measure(q[1]), q[2])))} / ${fmt(q[2])} · ${loot(q[3])}`, act('Prendre', G.measure(q[1]) >= q[2], () => gotToast(G.claimStory())), 'lit') : txt('p', 'Toutes les quêtes sont finies. Bravo !', 'center'),
          txt('h2', 'Quêtes du jour'), DAILY.map(d => { const got = S().day.got[d[2]] || 0, taken = S().day.claimed.includes(d[0]); return entry(taken ? '✅' : '🎯', d[1], `${Math.min(got, d[3])} / ${d[3]} · ${loot(d[4])}`, act(taken ? 'Fait' : 'Prendre', !taken && got >= d[3], () => gotToast(G.claimDaily(d)))); })];
      }
      if (sub === 'succes') return [head, ACHIEVEMENTS.map(([name], i) => { const m = G.medal(i), over = m.goal === undefined; const e = entry('🏅', `${name} ${'★'.repeat(m.rank)}`, over ? 'Terminé' : `${fmt(Math.min(m.have, m.goal))} / ${fmt(m.goal)} · 💎 ${m.gems}`, over ? null : act('Prendre', m.have >= m.goal, () => gotToast(G.claimMedal(i)))); if (!over) e.querySelector('.grow').append(bar2(m.have / m.goal)); return e; })];
      if (sub === 'boutique') return [head, txt('p', 'Tout se paie avec ce que tu gagnes en jouant.', 'center soft'), G.SHOP.map(([k, n, pay, cost], i) => entry(RES[k][0], `${n} ${RES[k][1].toLowerCase()}`, `Tu en as ${fmt(S()[k])}`, act(`${cost} ${RES[pay][0]}`, S()[pay] >= cost, () => { if (G.buy(i)) { tone(500, 1000, .15, .15); done(); } })))];
      const toggle = (label, value, fn) => button('wide', `${label} : ${value}`, () => { fn(); done(); });
      return [head, txt('h2', 'Réglages'), toggle('Son', S().muted ? 'coupé' : 'activé', () => S().muted = !S().muted), toggle('Effets lumineux', S().calm ? 'doux' : 'normaux', () => S().calm = !S().calm),
        toggle('Forge auto : s’arrêter à partir de', S().stopEra > 9 ? 'jamais' : ERAS[S().stopEra][0], () => S().stopEra = S().stopEra > 9 ? 1 : S().stopEra + 1),
        txt('p', 'La forge auto équipe ce qui est plus fort, recycle le reste et ne détruit jamais un objet verrouillé.', 'soft center'),
        button('wide danger', 'Effacer ma partie', () => open(txt('h2', 'Tout effacer ?'), txt('p', 'Niveaux, objets et ressources seront perdus pour toujours.', 'center'), button('wide danger', 'Oui, effacer', () => { G.reset(); close(); render(); }), button('wide go', 'Non, garder', close)))];
    }
  };

  function render() {
    document.body.classList.toggle('calm', !!S().calm);
    const s = S(), t = G.stats(), B = G.B;
    const coin = key => el('span', '', icon(key), fmt(s[key]));
    $('wallet').replaceChildren(coin('gold'), coin('gems'), ...(view === 'forge' ? [] : ['mats', 'essence', 'frags', 'tokens'].map(coin)));
    const campaign = !B || B.mode === 'campaign';
    $('stage').textContent = campaign ? stageName(s.n) : B.mode === 'survival' ? `Vague ${B.wave}` : B.title;
    $('quit').hidden = campaign;
    $('dots').replaceChildren(...(campaign ? Array.from({ length: 10 }, (_, i) => el('i', [i < s.n % 10 ? 'done' : '', i === s.n % 10 ? 'now' : '', i === 9 ? 'boss' : ''].join(' '))) : []));
    $('home').hidden = view !== 'forge'; $('panel').hidden = view === 'forge';
    for (const b of $('nav').children) b.setAttribute('aria-pressed', b.dataset.view === view);
    const alerts = { heros: G.points() > 0, plus: DAILY.some(d => !s.day.claimed.includes(d[0]) && (s.day.got[d[2]] || 0) >= d[3]) || (STORY[s.story] && G.measure(STORY[s.story][1]) >= STORY[s.story][2]) || ACHIEVEMENTS.some((_, i) => { const m = G.medal(i); return m.goal !== undefined && m.have >= m.goal; }), modes: !!s.trip && Date.now() >= s.trip.end, progres: MENUS.alert() };
    for (const b of $('nav').children) b.classList.toggle('alert', !!alerts[b.dataset.view]);
    if (view !== 'forge') { const at = $('panel').scrollTop; $('panel').replaceChildren(...VIEWS[view]().flat(3).filter(Boolean)); $('panel').scrollTop = at; return; }
    $('stats').replaceChildren(txt('b', `Puissance ${fmt(t.power)}`), ...[`⚔ ${fmt(t.atk)}`, `🛡 ${fmt(t.def)}`, `❤ ${fmt(t.hp)}`].map(x => txt('span', x)));
    $('gear').replaceChildren(...Object.entries(SLOTS).map(([slot, [name]]) => {
      const item = s.gear[slot], b = button('slot', txt('span', item ? `${item.lvl}${item.up ? ' +' + item.up : ''}` : name), () => item && itemSheet(item, true));
      if (item) { b.prepend(img(slot, item.era, item.v)); colored(b, item.era); } else { const ghost = img(slot, 0); ghost.style.opacity = .2; b.prepend(ghost); }
      return b;
    }));
    forgeEra = bestEra();
    CATALOG.label($('upgrade'));
    $('auto').replaceChildren('Auto', txt('small', s.auto ? 'activée' : 'arrêtée')); $('auto').classList.toggle('on', s.auto);
    $('batch').textContent = `×${s.batch}`;
    $('hammers').replaceChildren('FORGER', icon('hammers'), fmt(s.hammers)); $('forge').classList.toggle('off', s.hammers < 1);
  }

  for (const b of $('nav').children) b.onclick = () => { view = b.dataset.view; $('panel').scrollTop = 0; render(); };
  $('quit').onclick = () => { G.leave(); render(); };
  $('modal').onclick = e => { if (e.target === $('modal') && !queue.length) close(); };

  /* ---------- Boucle ---------- */
  let dirty = true, tick = 0;
  const eras = [];
  let grown = null;   // travaux terminés, à annoncer
  function handle() {
    for (const e of G.events.splice(0)) {
      SCENE.event(e, fmt);
      if (e.type === 'cast') tone(200, 800, .25, .07, 'sawtooth');
      else if (e.type === 'struck') {
        hit(e.item.era); tone(900, 180, .06, .08, 'square', .1);
        if (e.item.era === 9 && e.first && !busy) { busy = true; reveal(e.item, () => { busy = false; render(); }); }
      }
      else if (e.type === 'toast') toast(e.text);
      else if (e.type === 'era') eras.push(...e.eras);
      else if (e.type === 'upgraded') { grown = { from: grown ? grown.from : e.from, to: e.to }; dirty = true; }
      else if (e.type === 'researched') { toast(`Recherche terminée : ${e.name}`); tone(500, 1200, .35, .12); dirty = true; }
      else if (e.type === 'back') open(txt('h2', 'Te revoilà'), txt('p', `Absent ${e.minutes >= 60 ? Math.floor(e.minutes / 60) + ' h ' : ''}${e.minutes % 60} min.`, 'center soft'), e.gold ? txt('p', `Tes automates ont rapporté ${fmt(e.gold)} or.`, 'verdict gold') : null, e.done.length ? txt('p', 'Recherches terminées : ' + e.done.join(', '), 'center up') : null, button('wide go', 'Continuer', close));
      else if (e.type === 'phase') tone(200, 90, .5, .15, 'sawtooth');
      else if (e.type === 'charge') tone(120, 320, .7, .12, 'sawtooth');
      else if (e.type === 'sound') { if (e.name === 'boss') { tone(400, 900, .3, .15); tone(600, 1300, .4, .12, 'triangle', .15); } else tone(300, 60, .5, .18, 'sawtooth'); }
      else if (e.type === 'result') { if (!queue.length) open(txt('h2', e.title), txt('p', e.text, 'center'), Object.keys(e.got).length ? txt('p', loot(e.got), 'verdict gold') : null, button('wide go', 'Continuer', close)); }
      if (['start', 'loot', 'struck', 'result', 'dirty'].includes(e.type)) dirty = true;
    }
  }
  let last = null;
  function frame(now) {
    const dt = Math.min(.1, (now - (last ?? now)) / 1000); last = now;
    G.step(dt, $('modal').hidden && !busy); handle(); SCENE.draw(dt, fmt); drawForge(dt); MENUS.tick(dt);
    // le changement d'ère attend qu'aucune fenêtre ne soit ouverte
    if (eras.length && $('modal').hidden && !busy) MENUS.eraShow(eras.splice(0));
    else if (grown && $('modal').hidden && !busy && !CATALOG.shown() && !document.querySelector('.eraup')) { CATALOG.done(grown); grown = null; }
    CATALOG.tick(dt);
    if ((tick -= dt) <= 0) { tick = view === 'forge' ? .25 : 1; if ((view === 'modes' && S().trip) || (view === 'progres' && MENUS.live())) dirty = true; if (dirty && !(view !== 'forge' && $('panel').matches(':active'))) { dirty = false; render(); } }
    requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange', () => { last = null; G.save(); });
  for (const b of $('nav').children) b.querySelector('i').innerHTML = A.ICONS[b.dataset.view];
  MENUS.init({ el, txt, button, open, close, toast, tone, done, fmt, img, tabs, bar2 });
  CATALOG.init({ el, txt, button, open, close, toast, tone, done, fmt, img, bar2, icon });
  G.campaign(); render(); requestAnimationFrame(frame);
  window.FORGE = { render };
})();
