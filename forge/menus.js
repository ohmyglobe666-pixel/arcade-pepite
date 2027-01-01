// Les écrans de progression : ères, recherches, familiers et collections.
window.MENUS = (() => {
  const { ERAS, SLOTS, MODELS, itemName, itemKey, STATS, RES, WORLDS } = window.D;
  const P = window.P, A = window.ART, TAU = Math.PI * 2;
  let U, tab = 'ere', coll = 'objets', clock = 0;
  const S = () => G.S;
  const init = ui => { U = ui; };

  const wait = s => s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min` : s >= 60 ? `${Math.floor(s / 60)} min ${Math.floor(s % 60)} s` : `${Math.ceil(s)} s`;
  const stage = n => `${Math.floor(n / 10) + 1}-${n % 10 + 1}`;
  const REWARD = { gems: 'gemmes', hammers: 'marteaux', food: 'croquettes' };
  const rewardText = r => Object.entries(r).map(([k, v]) => k === 'eggs' ? P.EGGS[v][0].toLowerCase() : `${v} ${REWARD[k] || RES[k]?.[1].toLowerCase()}`).join(' · ');
  const title = (text, color) => { const h = U.txt('h3', text); if (color) h.style.color = color; return h; };

  function petCanvas(def, level, size = 64, hidden = false) {
    const cv = document.createElement('canvas'); cv.width = cv.height = size * 2; cv.style.width = cv.style.height = size + 'px';
    cv.pet = { def, stage: P.stageOf(level), hidden }; cv.className = 'pet'; paintPet(cv);
    return cv;
  }
  function paintPet(cv) {
    const c = cv.getContext('2d'), k = cv.width / 82, { def, stage, hidden } = cv.pet;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(k, 0, 0, k, cv.width / 2 - 2 * k, cv.height - 10 * k);
    A.pet(c, def, stage, hidden ? 0 : clock, def.name.length);
    if (hidden) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#4a4470'; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = 'source-over'; }
  }
  function eggCanvas(kind, size = 46) {
    const cv = document.createElement('canvas'); cv.width = cv.height = size * 2; cv.style.width = cv.style.height = size + 'px'; cv.egg = kind; cv.className = 'egg';
    paintEgg(cv); return cv;
  }
  function paintEgg(cv) { const c = cv.getContext('2d'), k = cv.width / 56; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(k, 0, 0, k, cv.width / 2, cv.height - 5 * k); A.egg(c, cv.egg, clock); }

  /* ---------- Ère ---------- */
  function ere() {
    const s = S(), era = P.eraOf(s), next = era + 1, have = Math.max(s.best, s.record || 0) - era * 10;
    const hero = U.el('div', 'box era-card', U.txt('small', `Monde ${era + 1} sur 10`), U.txt('h2', WORLDS[era][0]));
    hero.style.background = `linear-gradient(${WORLDS[era][1]}, ${WORLDS[era][2]})`;
    const goal = next < 10
      ? U.el('div', 'box', title(`Prochain monde : ${WORLDS[next][0]}`), U.txt('p', `Bats le boss du niveau ${next}-10 pour y entrer (record : ${stage(Math.max(s.best, s.record || 0))}).`, 'soft'), U.bar2(have / 10), U.txt('p', `${Math.max(0, have)} / 10 niveaux`, 'soft'), U.txt('p', 'Récompense : ' + rewardText(P.eraReward(next)), 'gold soft'))
      : U.el('div', 'box', title('Dernier monde atteint'), U.txt('p', 'Les niveaux continuent : va le plus loin possible.', 'soft'));
    const unlocks = U.el('div', 'box', title('Ce que les mondes débloquent'), Object.entries(P.FEATURES).map(([key, [need, name]]) => {
      const open = P.unlocked(s, key);
      return U.el('div', 'odds', U.el('span', open ? '' : 'soft', name), U.txt('b', open ? 'Débloqué' : `Niveau ${stage(need)}`, open ? 'up' : ''));
    }));
    return [hero, goal, unlocks];
  }

  /* ---------- Recherches (résumé ; l'arbre s'ouvre en plein écran) ---------- */
  function recherches() {
    const s = S();
    if (!P.unlocked(s, 'research')) return [U.txt('p', `L’arbre de recherches s’ouvre au niveau ${stage(P.FEATURES.research[0])}.`, 'center soft')];
    const running = s.lab.map(l => {
      const r = P.byId[l.id], left = Math.max(0, (l.end - Date.now()) / 1000), cost = P.skipCost(l);
      return U.el('div', 'box lit', title(r.name, r.color), U.txt('p', `Encore ${wait(left)}`, 'soft'), U.bar2(1 - left * 1000 / (l.end - l.start || 1)),
        U.button('wide' + (s.gems < cost ? ' off' : ''), `Terminer · ${cost} gemme${cost > 1 ? 's' : ''}`, () => { if (P.skip(s, l.id)) U.done(); }));
    });
    return [U.button('wide go', 'Ouvrir l’arbre de recherches', openTree),
      U.txt('p', `${Object.keys(s.research).length} / ${P.RESEARCH.length} recherches · ${s.lab.length}/${P.labs(s)} laboratoire${P.labs(s) > 1 ? 's' : ''} au travail`, 'center soft'),
      running, s.queue ? U.txt('p', `En attente : ${P.byId[s.queue].name} (${wait(P.duration(s, P.queued(s)))})`, 'center soft') : null,
      U.el('div', 'box', title('Bonus acquis'), U.txt('p', Object.keys(s.research).length ? P.describe(P.research(s)) : 'Aucun pour l’instant.', 'soft'))];
  }

  /* ---------- L'arbre ---------- */
  let tree = null;
  const at = r => [r.x * 80, r.y * 96];
  function openTree() {
    const root = U.el('div', 'tree'), cv = document.createElement('canvas'), info = U.el('div', 'tree-info');
    const jumps = U.el('div', 'tabs wrap tree-top', U.button('', 'Fermer', closeTree), P.BRANCHES.map(([key, name, color], i) => { const b = U.button('', name, () => { tree.s = 1; tree.x = tree.w / 2 - i * 2.4 * 80; tree.y = 70; }); b.style.color = color; return b; }));
    root.append(jumps, cv, info); document.body.append(root);
    const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(devicePixelRatio || 1, 2);
    cv.width = w * r; cv.height = h * r;
    tree = { root, cv, info, c: cv.getContext('2d'), r, w, h, s: 1, x: w / 2, y: 70, pick: null, told: '' };
    const points = new Map(); let moved = 0;
    const local = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    const zoom = (factor, cx, cy) => { const s = Math.max(.35, Math.min(1.8, tree.s * factor)), k = s / tree.s; tree.x = cx - (cx - tree.x) * k; tree.y = cy - (cy - tree.y) * k; tree.s = s; };
    cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); points.set(e.pointerId, local(e)); if (points.size === 1) moved = 0; };
    cv.onpointermove = e => {
      const old = points.get(e.pointerId); if (!old) return;
      const now = local(e), other = [...points].find(([id]) => id !== e.pointerId)?.[1];
      if (other) {
        const before = Math.hypot(old[0] - other[0], old[1] - other[1]), after = Math.hypot(now[0] - other[0], now[1] - other[1]);
        if (before > 0) zoom(after / before, (now[0] + other[0]) / 2, (now[1] + other[1]) / 2);
        tree.x += (now[0] - old[0]) / 2; tree.y += (now[1] - old[1]) / 2; moved += 20;
      } else { tree.x += now[0] - old[0]; tree.y += now[1] - old[1]; moved += Math.abs(now[0] - old[0]) + Math.abs(now[1] - old[1]); }
      points.set(e.pointerId, now);
    };
    cv.onpointerup = e => {
      const [px, py] = local(e); points.delete(e.pointerId);
      if (points.size || moved > 10) return;
      const x = (px - tree.x) / tree.s, y = (py - tree.y) / tree.s;
      const hit = P.RESEARCH.find(n => Math.hypot(at(n)[0] - x, at(n)[1] - y) < 36);
      tree.pick = hit?.id || null; tree.told = ''; drawTree();
    };
    cv.onpointercancel = e => points.delete(e.pointerId);
    cv.onwheel = e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.1 : .9, ...local(e)); };
    drawTree();
  }
  function closeTree() { tree?.root.remove(); tree = null; U.done(); }

  function emblem(c, branch, color) {
    if (branch === 'combat') { A.limb(c, color, [[-8, 8], [8, -8]], 4); A.limb(c, color, [[-9, 1], [-1, 9]], 3); }
    else if (branch === 'defense') A.shape(c, color, [[-10, -9], [10, -9], [9, 3], [0, 11], [-9, 3]], 2.5);
    else if (branch === 'forge') A.shape(c, color, [[-12, -7], [8, -7], [13, -3], [4, 0], [4, 5], [9, 9], [-8, 9], [-4, 5], [-4, 0]], 2.5);
    else if (branch === 'economie') { A.oval(c, color, 0, 0, 10, 10, 2.5); A.box(c, A.INK, -1.5, -5, 3, 10, 1, 0); }
    else { for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * TAU / 8); A.box(c, color, -2.5, -12, 5, 6, 1, 2); c.restore(); } A.oval(c, color, 0, 0, 8, 8, 2.5); A.oval(c, A.INK, 0, 0, 3, 3, 0); }
  }
  function drawTree() {
    const { c, r, w, h } = tree, s = S(), now = Date.now();
    c.setTransform(r, 0, 0, r, 0, 0); c.fillStyle = '#100d20'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffffff0d'; const step = 40 * tree.s; for (let x = tree.x % step; x < w; x += step) for (let y = tree.y % step; y < h; y += step) c.fillRect(x, y, 2, 2);
    c.translate(tree.x, tree.y); c.scale(tree.s, tree.s);
    for (const n of P.RESEARCH) for (const id of n.req) {
      const [x1, y1] = at(P.byId[id]), [x2, y2] = at(n);
      c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = s.research[id] ? n.color : '#3a3558'; c.beginPath(); c.moveTo(x1, y1); c.bezierCurveTo(x1, (y1 + y2) / 2, x2, (y1 + y2) / 2, x2, y2); c.stroke();
    }
    P.BRANCHES.forEach(([, name, color], i) => { c.font = "19px 'Lilita One', sans-serif"; c.textAlign = 'center'; c.fillStyle = color; c.fillText(name, i * 2.4 * 80, -44); });
    for (const n of P.RESEARCH) {
      const [x, y] = at(n), state = P.state(s, n.id);
      c.save(); c.translate(x, y);
      if (state === 'open') A.glow(c, n.color, 0, 0, 46 + Math.sin(clock * 4) * 5, '66');
      if (tree.pick === n.id) A.oval(c, '#ffffff', 0, 0, 34, 34, 0);
      A.oval(c, state === 'done' ? n.color : state === 'locked' ? '#27233d' : '#37325a', 0, 0, 27, 27, 4);
      emblem(c, n.branch, state === 'done' ? '#fff3d6' : state === 'locked' ? '#55506e' : n.color);
      if (state === 'running') { const l = s.lab.find(q => q.id === n.id), p = Math.min(1, (now - l.start) / (l.end - l.start || 1)); c.lineWidth = 6; c.strokeStyle = '#b0f247'; c.beginPath(); c.arc(0, 0, 31, -1.57, -1.57 + p * TAU); c.stroke(); }
      c.font = "11px 'Lilita One', sans-serif"; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = A.INK; c.fillStyle = state === 'locked' ? '#8f8bb0' : '#fff'; c.strokeText(n.name, 0, 43); c.fillText(n.name, 0, 43);
      c.restore();
    }
    treeInfo();
  }
  function treeInfo() {
    const s = S(), n = P.byId[tree.pick];
    if (!n) { if (tree.told !== 'none') { tree.told = 'none'; tree.info.replaceChildren(U.txt('p', 'Glisse pour te déplacer, pince pour zoomer, touche une recherche.', 'soft center')); } return; }
    const state = P.state(s, n.id), l = s.lab.find(q => q.id === n.id), left = l ? Math.max(0, Math.ceil((l.end - Date.now()) / 1000)) : 0;
    const key = [n.id, state, left, P.canPay(s, n), s.lab.length, s.queue].join();
    if (tree.told === key) return;
    tree.told = key;
    const missing = n.req.filter(id => !s.research[id]).map(id => P.byId[id].name);
    const busy = s.lab.length >= P.labs(s), queueable = busy && P.research(s).queue && !s.queue;
    let action = null;
    if (state === 'open') action = U.button('wide go' + (P.canPay(s, n) && (!busy || queueable) ? '' : ' off'), busy && !queueable ? 'Laboratoire occupé' : queueable ? 'Mettre en attente' : 'Lancer', () => { if (P.begin(s, n.id)) { U.tone(400, 900, .25, .12); tree.told = ''; G.save(); drawTree(); } });
    if (state === 'running') action = U.button('wide' + (s.gems < P.skipCost(l) ? ' off' : ''), `Terminer · ${P.skipCost(l)} gemme${P.skipCost(l) > 1 ? 's' : ''}`, () => { if (P.skip(s, n.id)) { tree.told = ''; G.save(); drawTree(); } });
    tree.info.replaceChildren(...[title(n.name, n.color), U.txt('p', P.describe(n.bonus)),
      state === 'done' ? U.txt('p', 'Recherche terminée', 'up') : U.txt('p', `${U.fmt(n.gold)} or · ${n.mats} matériaux · ${wait(P.duration(s, state === 'queued' ? P.queued(s) : n))}`, 'soft'),
      missing.length ? U.txt('p', 'Demande d’abord : ' + missing.join(' et '), 'down soft') : null,
      state === 'running' ? U.txt('p', `Encore ${wait(left)}`, 'soft') : state === 'queued' ? U.txt('p', 'En attente d’un laboratoire', 'soft') : null, action].filter(Boolean));
  }

  /* ---------- Familiers ---------- */
  function familiers() {
    const s = S();
    if (!P.unlocked(s, 'pets')) return [U.txt('p', `Les familiers arrivent au niveau ${stage(P.FEATURES.pets[0])}. Un premier œuf t’attend.`, 'center soft')];
    const slots = P.petSlots(s), team = P.team(s);
    const places = U.el('div', 'row three', [0, 1, 2].map(i => {
      const p = team[i];
      if (p) return U.button('petslot', [petCanvas(P.petDef[p.key], p.lvl, 62), U.txt('small', `${P.petDef[p.key].name} · ${p.lvl}`)], () => petSheet(p.key));
      const need = [P.FEATURES.pets, P.FEATURES.pet2, P.FEATURES.pet3][i][0];
      return U.el('div', 'petslot empty', U.txt('small', i < slots ? 'Place libre' : `Niveau ${stage(need)}`));
    }));
    const eggs = U.el('div', 'box', title('Œufs'), Object.entries(P.EGGS).map(([kind, [name, odds, price]]) => U.el('div', 'line', eggCanvas(kind),
      U.el('div', 'grow', U.txt('h3', `${name} × ${s.eggs[kind]}`), U.txt('p', P.RARITY.map(([n], i) => odds[i] ? `${n} ${odds[i]} %` : null).filter(Boolean).join(' · '), 'soft')),
      U.el('div', 'stack', s.eggs[kind] ? U.button('small go', 'Éclore', () => hatch(kind))
        : U.button('small' + (s.gems >= price.gems ? '' : ' off'), `${price.gems} gemmes`, () => { if (P.buyEgg(s, kind, 'gems')) U.done(); }),
        kind === 'bois' && !s.eggs.bois ? U.button('small' + (s.tokens >= 80 ? '' : ' off'), '80 jetons', () => { if (P.buyEgg(s, kind, 'tokens')) U.done(); }) : null))));
    const grid = U.el('div', 'petgrid', P.PETS.map(def => {
      const p = s.pets[def.key], cell = U.button('petcell' + (s.team.includes(def.key) ? ' on' : ''), [petCanvas(def, p?.lvl || 1, 56, !p), U.txt('small', p ? `${p.lvl}${p.stars ? ' ★' + p.stars : ''}${p.copies ? ' +' + p.copies : ''}` : '?')], () => p ? petSheet(def.key) : U.toast(`${P.RARITY[def.rarity][0]} pas encore trouvé`));
      cell.style.borderColor = P.RARITY[def.rarity][1];
      return cell;
    }));
    const fusion = U.el('div', 'box', title('Fusion'), U.txt('p', 'Trois doubles d’une même rareté donnent un meilleur œuf.', 'soft'), U.el('div', 'row', [0, 1].map(r => U.button('small' + (P.spare(s, r) >= 3 ? ' go' : ' off'), `${P.RARITY[r][0]} ${P.spare(s, r)}/3`, () => { if (P.fuse(s, r)) { U.tone(300, 1100, .35, .14); U.toast(`Tu reçois un ${P.EGGS[r ? 'or' : 'argent'][0].toLowerCase()}`); U.done(); } }))));
    return [U.txt('p', `Croquettes : ${U.fmt(s.food)} · gagnées en combat et en expédition`, 'center soft'), places, eggs, U.txt('h2', `Familiers ${Object.keys(s.pets).length} / 20`), grid, fusion];
  }
  function hatch(kind) {
    const got = P.hatch(S(), kind);
    if (!got) return;
    G.save();
    const { def, fresh } = got, [rarity, color] = P.RARITY[def.rarity];
    const egg = eggCanvas(kind, 150); egg.classList.add('shaking');
    const box = U.el('div', 'reveal' + (def.rarity > 1 ? ' epic' : ''), U.el('div', 'rays'), egg);
    box.style.setProperty('--c', color); document.body.append(box); U.tone(200, 500, .5, .12);
    let open = false;
    const show = () => {
      if (open) { box.remove(); U.done(); return; }
      open = true; const pet = petCanvas(def, 1, 170);
      egg.replaceWith(pet); box.append(U.txt('b', def.name), U.txt('span', rarity), U.txt('b', fresh ? 'Nouveau familier !' : 'Un double : fais-le monter en étoiles', 'small-b'), U.txt('p', 'Touche pour continuer', 'soft'));
      for (let i = 0; i <= def.rarity; i++) U.tone(500 + i * 180, 900 + i * 250, .2, .12, 'triangle', i * .1);
    };
    const timer = setTimeout(show, 1100);
    box.onclick = () => { clearTimeout(timer); show(); };
  }
  function petSheet(key) {
    const s = S(), p = s.pets[key], def = P.petDef[key], [rarity, color] = P.RARITY[def.rarity], [act, text, cd] = P.ACT[def.act];
    const max = p.lvl >= P.levelCap(p), cost = P.foodCost(p), inTeam = s.team.includes(key), stageName = ['Jeune', 'Adulte (niveau 10)', 'Ancien (niveau 25)'][P.stageOf(p.lvl)];
    const feed = times => { let n = 0; while (n < times && P.feed(s, key)) n++; if (n) { U.tone(500, 900, .12, .1); U.done(); petSheet(key); } };
    const rare = U.txt('p', `${rarity} · ${stageName}`, 'center'); rare.style.color = color;
    U.open(U.txt('h2', `${def.name} ${'★'.repeat(p.stars)}`), U.el('div', 'petbig', petCanvas(def, p.lvl, 140)), rare,
      U.el('div', 'box', U.txt('p', `Niveau ${p.lvl} / ${P.levelCap(p)}`), U.bar2(p.lvl / P.levelCap(p)), U.txt('p', `Passif : ${P.describe(P.passive(p))}`, 'gold'), U.txt('p', `${act} : ${text} toutes les ${cd} s`, 'soft')),
      U.el('div', 'row', U.button('' + (!max && s.food >= cost ? 'go' : 'off'), max ? 'Niveau max (étoile pour monter)' : `Nourrir · ${cost}`, () => feed(1)), U.button(!max && s.food >= cost ? '' : 'off', 'Nourrir ×10', () => feed(10))),
      p.stars < P.STAR_MAX ? U.button('wide' + (p.copies ? ' go' : ' off'), `Étoile (1 double, tu en as ${p.copies})`, () => { if (P.star(s, key)) { U.tone(600, 1400, .3, .14); U.done(); petSheet(key); } }) : null,
      U.button('wide', inTeam ? 'Retirer de l’équipe' : 'Équiper', () => { P.toggleTeam(s, key); U.done(); petSheet(key); }),
      U.button('wide', 'Fermer', U.close));
  }

  /* ---------- Collections ---------- */
  function collections() {
    const s = S(), found = Object.keys(s.found).length;
    const head = U.tabs([['objets', 'Équipements'], ['ensembles', 'Ensembles'], ['familiers', 'Familiers']], coll, k => coll = k);
    const bonus = U.el('div', 'box', title('Bonus permanents actifs'), U.txt('p', P.describe(P.collection(s)) || 'Forge ton premier objet.', 'soft'));
    if (coll === 'ensembles') {
      const worn = P.setCounts(s.gear);
      return [head, U.txt('p', 'Les objets médiévaux et au-dessus peuvent appartenir à un ensemble. Porte 2, 4 ou 6 pièces du même.', 'soft center'), Object.entries(P.SETS).map(([key, [name, color, steps]]) => {
        const n = worn[key] || 0, box = U.el('div', 'box' + (n >= 2 ? ' lit' : ''), title(`${name} · ${n}/6 portées`, color), steps.map((b, i) => U.txt('p', `${[2, 4, 6][i]} pièces : ${P.describe(b)}`, n >= [2, 4, 6][i] ? 'up' : 'soft')));
        return box;
      }), U.el('div', 'box', title('Effets rares'), U.txt('p', 'Très rares, à partir du début moderne. Leur bonus compte dès que l’objet est porté.', 'soft'), Object.values(P.RARE).map(([name, b]) => U.el('div', 'odds', U.txt('span', name), U.txt('b', P.describe(b)))))];
    }
    if (coll === 'familiers') {
      const n = Object.keys(s.pets).length;
      return [head, bonus, U.txt('h2', `Familiers découverts ${n} / 20`), U.el('div', 'box', P.PET_GOALS.map(([need, b]) => U.el('div', 'odds', U.txt('span', `${need} familiers`), U.txt('b', P.describe(b), n >= need ? 'up' : '')))),
        U.el('div', 'petgrid', P.PETS.map(def => { const cell = U.button('petcell', [petCanvas(def, s.pets[def.key]?.lvl || 1, 56, !s.pets[def.key]), U.txt('small', s.pets[def.key] ? def.name : '?')], () => U.toast(s.pets[def.key] ? def.name : `${P.RARITY[def.rarity][0]} : à sortir d’un œuf`)); cell.style.borderColor = P.RARITY[def.rarity][1]; return cell; }))];
    }
    const goal = P.ITEM_GOALS[s.goal];
    return [head, bonus, U.txt('p', 'Modèle de base : +0,25 % attaque et vie. Autre modèle : +0,1 %. Par ère : paliers à 3, 6, 10, 20 et 30.', 'soft center'),
      goal ? U.el('div', 'box lit', title(`Palier : ${goal[0]} objets (${Math.min(found, goal[0])}/${goal[0]})`), U.txt('p', rewardText(goal[1]), 'gold soft'), U.bar2(found / goal[0]), U.button('wide' + (found >= goal[0] ? ' go' : ' off'), 'Récupérer', () => { if (P.claimGoal(s)) { U.tone(500, 1100, .2, .15); U.done(); } })) : U.txt('p', 'Tous les paliers sont récupérés.', 'center'),
      U.txt('h2', `Collection ${found} / 300`),
      ERAS.map(([name, col], era) => {
        const n = P.eraCount(s, era), shelf = U.el('div', 'shelf', MODELS.map(({ slot, v }) => {
          const has = s.found[itemKey(slot, era, v)], cell = U.el('div', has ? '' : 'missing', U.img(slot, era, v));
          cell.dataset.era = era; cell.onclick = () => U.toast(has ? itemName(slot, era, v) : `À trouver : ${itemName(slot, era, v)}`);
          return cell;
        }));
        shelf.style.setProperty('--c', col);
        return U.el('div', '', title(`${era + 1}. ${name} · ${n}/30`, col), shelf);
      })];
  }

  const TABS = [['ere', 'Monde'], ['recherches', 'Recherche'], ['familiers', 'Familiers'], ['collections', 'Collection'], ['monture', 'Monture'], ['ascension', 'Ascension'], ['clan', 'Clan']];
  const PAGES = { ere, recherches, familiers, collections, monture: () => MONDE.mountPage(U), ascension: () => MONDE.ascPage(U), clan: () => CLAN.page(U) };
  const page = () => [U.tabs(TABS, tab, k => tab = k, 'wrap'), ...PAGES[tab]().flat(3).filter(Boolean)];

  /* ---------- Changement d'ère ---------- */
  function eraShow(eras) {
    const last = eras[eras.length - 1].era, sum = {}, eggs = [];
    for (const { reward } of eras) for (const k in reward) k === 'eggs' ? eggs.push(reward[k]) : sum[k] = (sum[k] || 0) + reward[k];
    const nests = Object.entries(P.EGGS).map(([kind, [name]]) => { const n = eggs.filter(e => e === kind).length; return n ? `${n} × ${name.toLowerCase()}` : null; }).filter(Boolean);
    const cv = document.createElement('canvas');
    const unlocked = Object.values(P.FEATURES).filter(([need]) => eras.some(e => need > (e.era - 1) * 10 && need <= e.era * 10)).map(f => f[1]);
    const box = U.el('div', 'eraup', cv, U.el('div', 'eraup-text', U.txt('small', 'Nouveau monde'), U.txt('h1', WORLDS[last][0]),
      U.txt('p', 'Récompenses : ' + [rewardText(sum), ...nests].join(' · '), 'gold'),
      unlocked.length ? U.txt('p', 'Débloqué : ' + unlocked.join(', '), 'up') : null,
      U.button('wide go', 'Continuer', () => { box.remove(); U.done(); })));
    document.body.append(box);
    const r = Math.min(devicePixelRatio || 1, 2), w = box.clientWidth, h = box.clientHeight; cv.width = w * r; cv.height = h * r;
    const c = cv.getContext('2d'), start = performance.now();
    const frame = now => {
      if (!box.isConnected) return;
      const t = (now - start) / 1000, ground = h * .46, p = Math.min(1, t / 1.1);
      c.setTransform(r, 0, 0, r, 0, 0);
      A.background(c, last, w, h, ground, t * 60, t);
      c.save(); c.translate(w / 2, ground + 4); c.scale(1.7, 1.7); A.hero(c, S().gear, p < 1 ? { walk: t * 13 } : { mood: 'win', moodTime: t - 1.1 }, t); c.restore();
      if (p < 1) { c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, ground - 60, Math.hypot(w, h), 0, TAU); c.arc(w / 2, ground - 60, p * p * Math.hypot(w, h), 0, TAU, true); c.fill(); }
      for (let i = 0; i < 36; i++) { const x = (i * 97 % w) + Math.sin(t * 2 + i) * 14, y = (t * (50 + i % 5 * 22) + i * 61) % (h * .7); c.fillStyle = ['#ffd23f', '#b0f247', '#ff6f91', '#8ff7ff'][i % 4]; c.save(); c.translate(x, y); c.rotate(t * 3 + i); c.fillRect(-3, -5, 6, 10); c.restore(); }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    [0, 1, 2, 3].forEach(i => U.tone(300 + i * 200, 600 + i * 300, .35, .12, 'triangle', i * .14));
  }

  /* ---------- Animation des petites images ---------- */
  let since = 0;
  function tick(dt) {
    clock += dt; since += dt;
    if (since < .08) return;
    since = 0;
    for (const cv of document.querySelectorAll('canvas.pet')) if (!cv.pet.hidden && cv.offsetParent) paintPet(cv);
    for (const cv of document.querySelectorAll('canvas.egg')) if (cv.offsetParent) paintEgg(cv);
    if (tree) drawTree();
  }
  // Une pastille sur « Progrès » quand il y a quelque chose à faire.
  const alert = () => {
    const s = S(), goal = P.ITEM_GOALS[s.goal];
    return (goal && Object.keys(s.found).length >= goal[0]) || (P.unlocked(s, 'pets') && Object.values(s.eggs).some(n => n > 0))
      || (P.unlocked(s, 'research') && s.lab.length < P.labs(s) && P.RESEARCH.some(r => P.state(s, r.id) === 'open' && P.canPay(s, r)));
  };
  const show = name => { tab = name; };
  const live = () => tab === 'recherches' && S().lab.length > 0;
  return { init, page, tick, eraShow, alert, show, live, openTree };
})();
