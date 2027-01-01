// Fenêtre de la forge (travaux), catalogue des 300 objets et animation de fin d'amélioration.
window.CATALOG = (() => {
  'use strict';
  const { ERAS, SLOTS, MODELS, WEIGHTS, STATS, FX, BOOSTS, SUB_COUNT, itemName, itemKey, buildTime } = window.D;
  const G = window.G, P = window.P;
  const $ = id => document.getElementById(id), S = () => G.S;
  let U;
  const init = ui => { U = ui; };

  const clock = s => { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h} h ${String(m).padStart(2, '0')}` : m ? `${m}:${String(s % 60).padStart(2, '0')}` : `${s} s`; };
  const left = () => Math.max(0, (S().up.end - Date.now()) / 1000);
  const ratio = () => { const u = S().up; return 1 - (u.end - Date.now()) / Math.max(1, u.total || u.end - u.start); };   // un chantier ancien garde sa durée
  const four = v => v.toFixed(4).replace('.', ',') + ' %';
  const trend = (a, b) => b > a ? 'up' : b < a ? 'down' : '';
  const firstLevel = era => { for (let l = 1; l <= G.TOP; l++) if (G.odds(l)[era] > 0) return l; return null; };
  const tint = (node, era) => { node.style.setProperty('--era', ERAS[era][1]); node.dataset.era = era; return node; };
  const segments = () => U.el('div', 'segs', Array.from({ length: 10 }, (_, i) => U.el('i', i < S().seg ? 'on' : '')));

  /* ---------- Bouton du bas ---------- */
  function label(b) {
    const s = S(), cost = G.segCost();
    if (s.up) b.replaceChildren(`Travaux niv. ${s.up.to}`, U.el('small', 'clock', clock(left())));
    else b.replaceChildren(`Forge niv. ${s.level}`, U.el('small', '', U.icon('gold'), U.fmt(cost)), segments());
    b.classList.toggle('ready', !s.up && s.gold >= cost);
    b.classList.toggle('busy', !!s.up);
  }

  /* ---------- Fenêtre de la forge ---------- */
  function oddsRows(from, to) {
    const now = G.odds(from), next = G.odds(to);
    return ERAS.map(([name], i) => {
      const way = next[i] > now[i] ? 'up' : next[i] < now[i] ? 'down' : '';
      return tint(U.el('div', 'odds era', U.txt('span', name), U.el('span', '', four(now[i]), ' → ', U.txt('b', four(next[i]), way))), i);
    });
  }
  function forge() {
    const s = S(), cost = G.segCost();
    const parts = [U.txt('h2', s.up ? `Travaux : niveau ${s.up.to}` : `Forge niveau ${s.level}`)];
    if (s.up) {
      const bar = U.bar2(ratio()); bar.classList.add('build');
      const gems = G.buildSkip();
      parts.push(U.el('div', 'build-box', U.txt('b', clock(left()), 'timer'), bar, U.txt('p', 'Tu peux continuer à forger et à fermer le jeu.', 'soft center')),
        U.el('div', 'boosts', Object.entries(BOOSTS).map(([k, [name, , help]]) => {
          const n = s.boost[k] || 0;
          return U.button('boost' + (n ? ' go' : ' off'), U.el('span', '', name, U.txt('small', n ? `tu en as ${n}` : help)), () => { if (G.boost(k)) { U.tone(400, 1000, .2, .14); U.done(); S().up ? forge() : U.close(); } });
        })),
        U.button('wide' + (s.gems < gems ? ' off' : ''), `Terminer tout de suite · ${gems} gemme${gems > 1 ? 's' : ''}`, () => { if (G.finishUpgrade()) { U.done(); U.close(); } }));
    } else {
      parts.push(segments(), U.txt('p', `${s.seg} / 10 segments · prix total ${U.fmt(G.upgradeCost())} or`, 'center'),
        U.txt('p', `Au 10e segment, les travaux commencent (${clock(buildTime(s.level + 1))})`, 'center soft'),
        U.button('wide go' + (s.gold < cost ? ' off' : ''), s.seg === 9 ? `Lancer les travaux (${clock(buildTime(s.level + 1))}) · ${U.fmt(cost)} or` : `Remplir un segment · ${U.fmt(cost)} or`, () => { if (G.upgradeForge()) { U.tone(200 + S().seg * 60, 500 + S().seg * 90, .15, .14, 'square'); U.done(); forge(); } }));
    }
    const to = s.up ? s.up.to : s.level + 1;
    parts.push(U.txt('p', `Chances au niveau ${s.level} → niveau ${to}`, 'center soft'), oddsRows(s.level, to),
      s.level >= G.TOP ? U.txt('p', 'Chaque niveau : objets +4 niveaux', 'verdict up') : null,
      U.button('wide', 'Voir le catalogue des objets', () => { U.close(); open(); }),
      U.button('wide', 'Fermer', U.close));
    U.open(...parts.flat());
    $('sheet').dataset.forge = s.up ? 'up' : '';
  }

  /* ---------- Catalogue ---------- */
  let root = null, picked = 0;
  const shown = () => !!root;
  function shut() { root?.remove(); root = null; }
  function open(era) {
    shut();
    const odds = G.odds();
    picked = era ?? odds.indexOf(Math.max(...odds));
    root = U.el('div', 'catalog'); document.body.append(root); draw();
  }
  function draw() {
    const s = S(), level = s.level, odds = G.odds(level), next = G.odds(level + 1), [name] = ERAS[picked], start = firstLevel(picked);
    const close = U.button('x', 'Fermer', shut);
    const chips = U.el('div', 'era-chips', ERAS.map(([n], i) => tint(U.button(i === picked ? 'on' : '', U.el('span', '', n, U.txt('small', four(odds[i]))), () => { picked = i; draw(); }), i)));
    const have = P.eraCount(s, picked);
    const grid = U.el('div', 'items', MODELS.map(m => {
      const has = s.found[itemKey(m.slot, picked, m.v)];
      const cell = U.button('item' + (has ? '' : ' new'), U.el('span', '', U.img(m.slot, picked, m.v), U.txt('b', itemName(m.slot, picked, m.v)), U.txt('small', four(G.modelOdds(picked, m, level)))), () => detail(m));
      return tint(cell, picked);
    }));
    const at = root.querySelector('.scroll')?.scrollTop, side = root.querySelector('.era-chips')?.scrollLeft;
    root.replaceChildren(
      U.el('header', '', U.el('div', '', U.txt('h2', 'Catalogue'), U.txt('small', `Forge niveau ${level}`)), close), chips,
      U.el('div', 'scroll',
        tint(U.el('div', 'era-sum',
          U.txt('h3', `Ère ${picked + 1} · ${name}`),
          U.el('div', 'odds', U.txt('span', 'Maintenant'), U.txt('b', four(odds[picked]))),
          U.el('div', 'odds', U.txt('span', `Niveau ${level + 1}`), U.txt('b', four(next[picked]), trend(odds[picked], next[picked]))),
          U.el('div', 'odds', U.txt('span', 'Sous-statistiques'), U.txt('b', String(SUB_COUNT[picked]))),
          U.el('div', 'odds', U.txt('span', 'Découverts'), U.txt('b', `${have} / ${MODELS.length}`)),
          !odds[picked] && start ? U.txt('p', `Disponible à partir de la forge niveau ${start}`, 'center soft') : null), picked),
        U.el('details', '', U.txt('summary', 'Voir toutes les ères aux niveaux suivants'), table(level)),
        grid));
    if (at) root.querySelector('.scroll').scrollTop = at;
    const row = root.querySelector('.era-chips');
    if (side != null) row.scrollLeft = side; else row.scrollLeft = row.children[picked].offsetLeft - 90;
  }
  // Probabilités par ère : niveau actuel puis niveaux à venir.
  function table(level) {
    const levels = [level, level + 1, level + 3, level + 6, level + 10];
    const t = document.createElement('table');
    const line = cells => { const tr = document.createElement('tr'); for (const c of cells) { const td = document.createElement('td'); td.textContent = c; tr.append(td); } t.append(tr); return tr; };
    line(['Niveau', ...levels]);
    ERAS.forEach(([name, col], i) => { line([name, ...levels.map(l => { const v = G.odds(l)[i]; return v ? (v < .1 ? '<0,1' : v.toFixed(v < 10 ? 1 : 0).replace('.', ',')) : '0'; })]).style.color = col; });
    return U.el('div', 'table', t, U.txt('p', 'En pourcentage.', 'soft center'));
  }
  function detail(m) {
    const s = S(), { slot, v } = m, era = picked, [slotName, main, , favourites] = SLOTS[slot], [mainName, unit] = STATS[main];
    const [lo, hi] = G.mainRange(slot, era, v), subs = SUB_COUNT[era], has = s.found[itemKey(slot, era, v)];
    const box = U.el('div', 'detail'), back = () => box.remove();
    const pool = Object.keys(STATS).slice(3);
    box.append(tint(U.el('div', 'detail-card',
      U.img(slot, era, v), U.txt('h2', itemName(slot, era, v)),
      U.txt('p', `${slotName} · ${ERAS[era][0]} · ${v === 2 ? 'modèle rare' : v === 1 ? 'modèle peu commun' : 'modèle courant'}${has ? '' : ' · jamais trouvé'}`, 'center soft'),
      U.el('div', 'odds', U.txt('span', 'Probabilité par frappe'), U.txt('b', four(G.modelOdds(era, m)))),
      U.el('div', 'odds', U.txt('span', `Au niveau ${s.level + 1}`), U.txt('b', four(G.modelOdds(era, m, s.level + 1)), trend(G.modelOdds(era, m), G.modelOdds(era, m, s.level + 1)))),
      U.el('div', 'odds', U.txt('span', mainName), U.txt('b', `${U.fmt(lo)} à ${U.fmt(hi)}${unit ? ' %' : ''}`)),
      U.el('div', 'odds', U.txt('span', 'Sous-statistiques'), U.txt('b', subs ? `${subs}, sans doublon` : 'aucune')),
      subs ? U.txt('p', 'Valeurs possibles (une étoile : plus fréquente sur cet emplacement)', 'center soft') : null,
      subs ? U.el('div', 'sub-list', pool.map(k => { const [a, b] = G.subRange(k, era), [n, u] = STATS[k]; return U.el('div', 'odds', U.txt('span', (favourites.includes(k) ? '★ ' : '') + n), U.txt('span', `${String(a).replace('.', ',')} à ${String(b).replace('.', ',')}${u ? ' %' : ''}`)); })) : null,
      era >= 1 ? U.txt('p', `Peut faire partie d’un ensemble (${Object.values(P.SETS).map(x => x[0]).join(', ')}).`, 'soft center') : null,
      era >= 2 ? U.txt('p', 'Peut avoir un effet rare.', 'soft center') : null,
      slot === 'artefact' && era > 0 ? U.txt('p', 'Effet spécial possible : ' + Object.values(FX).map(f => f[0]).join(', '), 'soft center') : null,
      U.button('wide go', 'Retour', back)), era));
    box.onclick = e => { if (e.target === box) back(); };
    root.append(box);
  }

  /* ---------- Travaux terminés ---------- */
  function done({ from, to }) {
    const cv = document.createElement('canvas'); cv.width = 300; cv.height = 190;
    const box = U.el('div', 'grown', U.el('div', 'grown-card', cv, U.txt('h1', `Forge niveau ${to}`), oddsRows(from, to),
      U.button('wide go', 'Continuer', () => box.remove())));
    document.body.append(box);
    U.tone(200, 700, .35, .16, 'square'); setTimeout(() => U.tone(500, 1400, .5, .14, 'triangle'), 260);
    const c = cv.getContext('2d'), sparks = Array.from({ length: 36 }, () => ({ a: Math.random() * Math.PI * 2, v: 40 + Math.random() * 130, col: Math.random() < .5 ? '#ffcf45' : '#fff' }));
    let start = null;
    const frame = now => {
      if (!box.isConnected) return;
      start ??= now; const t = (now - start) / 1000, hit = t % .8;
      c.clearRect(0, 0, 300, 190); c.save(); c.translate(44, 6); window.ART.forge(c, 212, 180, Math.min(9, Math.floor(to / 4)), hit, t, false); c.restore();
      if (t < 1.4) for (const p of sparks) { c.globalAlpha = 1 - t / 1.4; c.fillStyle = p.col; c.fillRect(150 + Math.cos(p.a) * p.v * t, 95 + Math.sin(p.a) * p.v * t + 90 * t * t, 4, 4); }
      c.globalAlpha = 1;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ---------- Minuteur ---------- */
  let wait = 0;
  function tick(dt) {
    if ((wait -= dt) > 0) return;
    wait = .25;
    const s = S(), sheet = $('sheet');
    if (s.up) { const b = $('upgrade').querySelector('.clock'); if (b) b.textContent = clock(left()); }
    if ($('modal').hidden || !sheet.dataset.forge || !sheet.querySelector('.timer')) return;
    if (!s.up) return forge();   // terminé pendant que la fenêtre était ouverte
    sheet.querySelector('.timer').textContent = clock(left());
    sheet.querySelector('.build i').style.width = Math.min(100, ratio() * 100) + '%';
  }
  return { init, label, forge, open, done, tick, shown, clock };
})();
