// Monture, ascension et ligues. Les règles d'abord, puis leurs écrans. Tout se range dans la sauvegarde de la forge.
window.MONDE = (() => {
  'use strict';
  const S = () => G.S;
  const record = s => Math.max(s.best, s.record || 0);

  /* ---------- Montures ---------- */
  // clé : nom, prix, bonus par niveau, couleur, cornes
  const MOUNTS = {
    sanglier: ['Sanglier de forge', { mats: 200 }, { atkPct: 1.5 }, '#b06a4a'],
    belier: ['Bélier d’airain', { mats: 600, essence: 100 }, { hpPct: 2, defPct: 1.5 }, '#d9a441'],
    lezard: ['Lézard des dunes', { essence: 400 }, { speed: .6, dodge: .4 }, '#7ccf5a'],
    cerf: ['Cerf astral', { gems: 250 }, { crit: .5, critDmg: 2 }, '#8a8cff'],
    drake: ['Drake de braise', { gems: 600 }, { atkPct: 2, hpPct: 2 }, '#ef5b44']
  };
  const MOUNT_MAX = 20, MOUNT_STAGE = 15;
  const mounts = s => s.mounts || (s.mounts = {});
  const levelCost = lv => 40 + 25 * lv;
  function bonus(s) {
    const out = {}, lv = mounts(s)[s.mount];
    if (lv) for (const [k, v] of Object.entries(MOUNTS[s.mount][2])) out[k] = v * lv;
    const a = s.ascension || 0;
    if (a) for (const k of ['atkPct', 'hpPct', 'gold']) out[k] = (out[k] || 0) + 25 * a;
    return out;
  }
  const payable = (s, price) => Object.entries(price).every(([k, v]) => s[k] >= v);
  function buyMount(key) {
    const s = S(), price = MOUNTS[key][1];
    if (record(s) < MOUNT_STAGE || mounts(s)[key] || !payable(s, price)) return false;
    for (const [k, v] of Object.entries(price)) s[k] -= v;
    s.mounts[key] = 1; s.mount = s.mount || key; return true;
  }
  function trainMount(key) {
    const s = S(), lv = mounts(s)[key];
    if (!lv || lv >= MOUNT_MAX || s.essence < levelCost(lv)) return false;
    s.essence -= levelCost(lv); s.mounts[key] = lv + 1; return true;
  }
  const ride = key => { const s = S(); if (mounts(s)[key]) s.mount = s.mount === key ? '' : key; };
  // Dessin de la monture, posée sur le sol en (0, 0), tournée vers la droite.
  function paint(c, key, t = 0) {
    const color = MOUNTS[key][3], bob = Math.sin(t * 3) * 1.5;
    c.save(); c.lineWidth = 2.5; c.strokeStyle = '#14101f'; c.fillStyle = color; c.lineJoin = 'round';
    const blob = (x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); c.stroke(); };
    for (const x of [-14, -6, 8, 16]) { c.beginPath(); c.rect(x - 3, -13, 6, 13); c.fill(); c.stroke(); }
    blob(0, -20 + bob, 23, 13);
    blob(22, -30 + bob, 11, 10);
    c.beginPath(); c.moveTo(-21, -23 + bob); c.quadraticCurveTo(-34, -28, -32, -14 + bob); c.stroke();
    c.beginPath();
    if (key === 'belier') c.arc(20, -36 + bob, 6, 2, 7);
    else if (key === 'cerf') { c.moveTo(20, -39 + bob); c.lineTo(15, -54); c.moveTo(18, -47); c.lineTo(9, -50); c.moveTo(25, -39 + bob); c.lineTo(30, -53); c.moveTo(28, -46); c.lineTo(36, -48); }
    else if (key === 'drake') { c.moveTo(-6, -30 + bob); c.lineTo(-18, -52 + bob * 3); c.lineTo(8, -32 + bob); c.closePath(); }
    else if (key === 'lezard') { for (let x = -12; x <= 8; x += 10) { c.moveTo(x - 4, -31 + bob); c.lineTo(x, -39 + bob); c.lineTo(x + 4, -31 + bob); } }
    else { c.moveTo(31, -27 + bob); c.quadraticCurveTo(38, -27, 36, -36 + bob); }
    c.stroke(); if (key === 'drake') { c.fill(); c.stroke(); }
    c.fillStyle = '#14101f'; c.beginPath(); c.arc(26, -32 + bob, 2, 0, 7); c.fill();
    c.restore();
  }

  /* ---------- Ascension ---------- */
  const ASC_MAX = 5, ASC_STAGE = 100, ASC_LEVEL = 20;
  const canAscend = s => (s.ascension || 0) < ASC_MAX && s.best >= ASC_STAGE && s.level >= ASC_LEVEL && !s.up;
  // Les 3 meilleurs objets verrouillés (portés ou dans le sac) sont emportés.
  const carried = s => [...Object.values(s.gear), ...s.bag].filter(i => i.lock).sort((a, b) => b.era - a.era || b.lvl - a.lvl).slice(0, 3);
  function ascend() {
    const s = S();
    if (!canAscend(s)) return false;
    const keep = carried(s);
    s.record = record(s); s.ascension = (s.ascension || 0) + 1;
    Object.assign(s, { n: 0, best: 0, gold: 0, level: 1, seg: 0, up: null, gear: {}, bag: keep, auto: false });
    s.gems += 200; s.essence += 300;
    G.campaign(); G.save(); return true;
  }

  /* ---------- Ligues : des saisons de 6 jours, contre les robots de l'arène ---------- */
  const LEAGUES = [['Bronze', 0, 20, '#d08a55'], ['Argent', 100, 50, '#c9d2e6'], ['Or', 250, 100, '#ffd23f'], ['Platine', 500, 180, '#8ff7ff'], ['Diamant', 900, 300, '#c58bff']];
  const DAY = 86400000, season = (now = Date.now()) => Math.floor(now / DAY / 6);
  const seasonEnd = (now = Date.now()) => (season(now) + 1) * 6 * DAY;
  const rankOf = pts => LEAGUES.reduce((r, l, i) => pts >= l[1] ? i : r, 0);
  // Ferme la saison passée : récompense selon la ligue, puis il reste 40 % des points.
  function league(now = Date.now()) {
    const s = S(), n = season(now);
    if (!s.league) s.league = { season: n, pts: 0, played: false };
    let reward = null;
    if (s.league.season < n) {
      if (s.league.played) { const i = rankOf(s.league.pts); reward = { name: LEAGUES[i][0], gems: LEAGUES[i][2] }; s.gems += reward.gems; }
      s.league = { season: n, pts: Math.floor(s.league.pts * .4), played: false };
    }
    return reward;
  }
  function fought(won, rank) {
    league();
    const l = S().league;
    l.played = true; l.pts = Math.max(0, l.pts + (won ? [10, 25, 45][rank] : -8));
  }

  /* ---------- Écrans ---------- */
  const NAMES = { mats: 'matériaux', essence: 'essence', gems: 'gemmes' };
  const price = p => Object.entries(p).map(([k, v]) => `${v} ${NAMES[k]}`).join(' · ');
  const stage = n => `${Math.floor(n / 10) + 1}-${n % 10 + 1}`;
  function mountPage(U) {
    const s = S();
    if (record(s) < MOUNT_STAGE) return [U.txt('p', `L’écurie ouvre au niveau ${stage(MOUNT_STAGE)}.`, 'center soft')];
    return [U.txt('p', `Une seule monture à la fois · ${U.fmt(s.essence)} essence`, 'center soft'), Object.entries(MOUNTS).map(([key, [name, cost, per]]) => {
      const lv = mounts(s)[key] || 0, on = s.mount === key;
      const cv = document.createElement('canvas'); cv.width = 176; cv.height = 140; cv.style.cssText = 'width:88px;height:70px;flex:none';
      const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 78, 128); paint(c, key);
      const shown = Object.fromEntries(Object.entries(per).map(([k, v]) => [k, v * (lv || 1)]));
      return U.el('div', 'box line' + (on ? ' lit' : ''), cv, U.el('div', 'grow', U.txt('h3', lv ? `${name} · ${lv}/${MOUNT_MAX}` : name), U.txt('p', P.describe(shown), 'soft')),
        U.el('div', 'stack', lv ? U.button('small' + (on ? ' on' : ''), on ? 'Montée' : 'Monter', () => { ride(key); U.done(); }) : U.button('small' + (payable(s, cost) ? ' go' : ' off'), price(cost), () => { if (buyMount(key)) { U.tone(500, 1100, .25, .15); U.done(); } }),
          lv && lv < MOUNT_MAX ? U.button('small' + (s.essence >= levelCost(lv) ? ' go' : ' off'), `Dresser ${levelCost(lv)}`, () => { if (trainMount(key)) { U.tone(600, 1200, .15, .12); U.done(); } }) : null));
    })];
  }
  function ascPage(U) {
    const s = S(), a = s.ascension || 0;
    const need = (label, ok) => U.el('div', 'odds', U.txt('span', label), U.txt('b', ok ? 'Fait' : 'Pas encore', ok ? 'up' : ''));
    const confirm = () => U.open(U.txt('h2', 'Faire l’ascension ?'),
      U.txt('p', 'Tu recommences au niveau 1-1 : forge niveau 1, or à zéro, équipement porté et sac effacés.', 'center'),
      U.txt('p', `Tu emportes seulement tes 3 meilleurs objets verrouillés (${carried(s).length} pour l’instant).`, 'center down'),
      U.txt('p', 'Tu gardes : gemmes, matériaux, recherches, familiers, montures, talents et pouvoirs.', 'center soft'),
      U.button('wide danger', 'Oui, recommencer', () => { if (ascend()) { U.close(); U.tone(300, 1400, .6, .16); U.done(); } }), U.button('wide go', 'Non, attendre', U.close));
    return [U.el('div', 'box', U.txt('h2', `Ascension ${a} / ${ASC_MAX}`), U.txt('p', `Bonus actuel : +${25 * a} % attaque, vie et or`, 'gold'), U.txt('p', 'Chaque ascension : +25 % en plus, 200 gemmes et 300 essence.', 'soft')),
      a >= ASC_MAX ? U.txt('p', 'Tu as atteint la dernière ascension.', 'center') : U.el('div', 'box', need(`Atteindre le niveau ${stage(ASC_STAGE)}`, s.best >= ASC_STAGE), need(`Forge niveau ${ASC_LEVEL}`, s.level >= ASC_LEVEL), need('Aucun chantier en cours', !s.up),
        U.button('wide' + (canAscend(s) ? ' go' : ' off'), 'Faire l’ascension', () => { if (canAscend(s)) confirm(); }))];
  }
  function leagueBox(U) {
    league();
    const l = S().league, i = rankOf(l.pts), [name, , gems, color] = LEAGUES[i], next = LEAGUES[i + 1];
    const left = seasonEnd() - Date.now(), d = Math.floor(left / DAY), h = Math.floor(left % DAY / 3600000);
    const head = U.txt('h3', `Ligue ${name} · ${l.pts} points`); head.style.color = color;
    return U.el('div', 'box lit', head, next ? U.bar2((l.pts - LEAGUES[i][1]) / (next[1] - LEAGUES[i][1])) : null,
      U.txt('p', next ? `${next[0]} à ${next[1]} points` : 'Ligue la plus haute', 'soft'),
      U.txt('p', `Fin de saison dans ${d} j ${h} h · récompense : ${gems} gemmes (au moins un combat d’arène)`, 'soft'));
  }

  return { MOUNTS, MOUNT_STAGE, ASC_STAGE, ASC_LEVEL, LEAGUES, record, bonus, buyMount, trainMount, ride, paint, canAscend, ascend, carried, league, fought, season, rankOf, mountPage, ascPage, leagueBox };
})();
