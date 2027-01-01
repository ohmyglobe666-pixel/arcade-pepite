// Pseudo, sauvegarde à emporter et classement entre amis, sans serveur : chacun copie sa « carte de score » et colle celles des autres.
(() => {
  const GAMES = [['forge-record', 'Forge des Mondes', v => `niveau ${Math.floor(v / 10) + 1}-${v % 10 + 1}`], ['zombie-record', 'Survie Zombie', v => `${v} zombies`],
    ['bille-record', 'Bille Folle', v => `${v} m`], ['nugget-record', 'Course Folle', v => `${v} m`], ['serpent-record', 'Serpent Glouton', v => String(v)],
    ['cubes-record', 'Cubes Fusion', v => String(v)], ['verger-record', 'Verger Fusion', v => String(v)], ['coupe-record', 'Coupe-Sauce', v => `niveau ${v}`],
    ['tour-record', 'Tour Rebond', v => String(v)], ['pile-record', 'Tour Infinie', v => `${v} étages`], ['yams-record', 'Yams', v => `${v} points`], ['grappin-record', 'Grappin', v => `${v} m`], ['rempart-record', 'Dernier Rempart', v => `vague ${v}`], ['peche-record', 'Grande Pêche', v => `${v} pièces`], ['resto-record', 'Resto Express', v => `${v} pièces`], ['taupe-record', 'Tape-Monstres', v => `${v} points`], ['territoire-record', 'Territoire', v => `${v} %`]];
  const get = (key, fallback) => { try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; } };
  const set = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const parse = (text, fallback) => { try { return JSON.parse(text) ?? fallback; } catch { return fallback; } };
  const clean = name => String(name || '').replace(/\s+/g, ' ').trim().slice(0, 14);
  const score = v => Number.isFinite(+v) && +v > 0 && +v < 1e9 ? Math.floor(+v) : 0;

  let myId = get('arcade-id', '');
  if (!/^[a-z0-9]{6,12}$/.test(myId)) { myId = Math.random().toString(36).slice(2, 10).padEnd(8, '0'); set('arcade-id', myId); }
  const me = () => ({ i: myId, n: clean(get('arcade-pseudo', '')) || 'Moi', s: Object.fromEntries(GAMES.map(([k]) => [k, score(get(k, 0))]).filter(([, v]) => v)) });
  const friends = () => parse(get('arcade-amis', '{}'), {});
  // Carte courte : identifiant, pseudo, puis les scores dans l'ordre de GAMES (toujours ajouter les jeux à la fin).
  const card = () => { const p = me(); return `PEPITE2:${p.i}:${encodeURIComponent(p.n)}:${GAMES.map(([k]) => p.s[k] ? p.s[k].toString(36) : '').join('.').replace(/\.+$/, '')}!`; };
  // Les deux formats sont lus : les anciennes cartes restent valables.
  function decode(text) {
    const out = [];
    for (const [, code] of String(text).matchAll(/PEPITE1:([A-Za-z0-9+/=]{8,4000})/g)) { try { out.push(JSON.parse(decodeURIComponent(atob(code)))); } catch {} }
    for (const [, i, n, s] of String(text).matchAll(/PEPITE2:([a-z0-9]{6,12}):([^:\s]{1,140}):([0-9a-z.]{0,200})!/g)) {
      const values = s.split('.');
      try { out.push({ i, n: decodeURIComponent(n), s: Object.fromEntries(GAMES.map(([k], at) => [k, parseInt(values[at], 36)])) }); } catch {}
    }
    return out;
  }
  // Un message peut contenir plusieurs cartes, et du texte autour. Tout ce qui vient d'ailleurs est vérifié.
  function add(text) {
    const all = friends(), names = [];
    for (const c of decode(text)) {
      if (!c || !/^[a-z0-9]{6,12}$/.test(c.i) || c.i === myId || !clean(c.n)) continue;
      all[c.i] = { n: clean(c.n), s: Object.fromEntries(GAMES.map(([k]) => [k, score(c.s?.[k])]).filter(([, v]) => v)) };
      names.push(all[c.i].n);
    }
    set('arcade-amis', JSON.stringify(all));
    return names;
  }
  // Dans chaque jeu : 3 points au premier, 2 au deuxième, 1 au troisième.
  function rank() {
    const mine = { ...me(), mine: true }, seen = new Set([mine.n.toLowerCase()]);
    // En ligne d'abord : un ami déjà ajouté à la main n'apparaît qu'une fois.
    const web = online.players.map(p => ({ online: true, n: clean(p.n), s: Object.fromEntries(GAMES.map(([k]) => [k, score(p.s?.[k])]).filter(([, v]) => v)) }))
      .filter(p => p.n && !seen.has(p.n.toLowerCase()) && seen.add(p.n.toLowerCase()));
    const players = [mine, ...web, ...Object.entries(friends()).map(([i, f]) => ({ i, ...f })).filter(f => !web.some(p => p.n.toLowerCase() === f.n.toLowerCase()))];
    const points = new Map(players.map(p => [p, 0]));
    const games = GAMES.map(([key, name, show]) => {
      const rows = players.filter(p => p.s[key]).sort((a, b) => b.s[key] - a.s[key]);
      rows.forEach(p => points.set(p, points.get(p) + Math.max(0, 3 - rows.filter(o => o.s[key] > p.s[key]).length)));
      return { name, rows: rows.map(p => ({ player: p, text: show(p.s[key]) })) };
    }).filter(g => g.rows.length);
    return { general: players.map(p => ({ player: p, text: `${points.get(p)} pt${points.get(p) > 1 ? 's' : ''}`, points: points.get(p) })).sort((a, b) => b.points - a.points), games };
  }

  // Sauvegarde à emporter : tout ce que les jeux ont enregistré, rouvert seulement avec le petit code.
  const MINE = /^(arcade|atelier|lavadash|forge|yams|coupe|bille|nugget|serpent|cubes|verger|tour|pile|zombie|hockey|grappin|rempart|peche|resto|taupe|duel|territoire)[-_]/;
  const keys = () => { try { return Object.keys(localStorage).filter(k => MINE.test(k)); } catch { return []; } };
  const through = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
  const toText = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };
  const goodCode = c => /^\d{4}$/.test(c);
  async function backup(without) {
    const data = Object.fromEntries(keys().filter(k => k !== without).map(k => [k, get(k, '')]));
    let bytes = new TextEncoder().encode(JSON.stringify(data)), kind = 'J';
    if (window.CompressionStream) { bytes = await through(bytes, new CompressionStream('gzip')); kind = 'G'; }
    return `PEPITESAVE:${kind}:${toText(bytes)}`;
  }
  // fromCloud : le code vient d'être vérifié en ligne, il n'est pas rangé dans le texte.
  async function restore(text, code, fromCloud) {
    const found = String(text).replace(/\s+/g, '').match(/PEPITESAVE:([JG]):([A-Za-z0-9+/=]+)/);
    if (!found) return 'Aucune sauvegarde trouvée dans ce texte.';
    let data;
    try {
      let bytes = Uint8Array.from(atob(found[2]), c => c.charCodeAt(0));
      if (found[1] === 'G') bytes = await through(bytes, new DecompressionStream('gzip'));
      data = JSON.parse(new TextDecoder().decode(bytes));
    } catch { return 'Ce texte est abîmé ou incomplet. Copie-le en entier.'; }
    if (fromCloud && data) data['arcade-code'] = code;
    if (data?.['arcade-code'] !== code) return 'Ce n’est pas le bon code pour cette sauvegarde.';
    try {
      keys().forEach(k => localStorage.removeItem(k));
      for (const [k, v] of Object.entries(data)) if (MINE.test(k) && typeof v === 'string') localStorage.setItem(k, v);
    } catch { return 'Ce téléphone refuse d’enregistrer (navigation privée ?).'; }
    return '';
  }

  const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter(Boolean)); return n; };
  const button = (cls, text, onclick) => { const b = el('button', cls, text); b.type = 'button'; b.onclick = onclick; return b; };
  let dialog, message = '';
  const online = { players: [], status: '', load: null, sync: null };   // rempli par nuage.js
  const table = (title, rows) => el('section', '', el('h3', '', title), ...rows.map((r, i) => el('div', r.player.mine ? 'ligne moi' : 'ligne',
    el('span', 'place', ['🥇', '🥈', '🥉'][i] || `${i + 1}.`), el('span', 'qui', r.player.n + (r.player.mine ? ' (toi)' : '')), el('b', '', r.text),
    r.player.mine || r.player.online ? null : button('retirer', '✕', () => { const all = friends(); delete all[r.player.i]; set('arcade-amis', JSON.stringify(all)); message = `${r.player.n} retiré.`; render(); }))));
  const field = (placeholder, value = '') => { const i = el('input', ''); i.placeholder = placeholder; i.value = value; return i; };
  const codeField = value => { const i = field('Code à 4 chiffres', value); i.inputMode = 'numeric'; i.maxLength = 4; i.className = 'code'; return i; };
  async function copy(e, text, box) {
    box.value = text;
    try { await navigator.clipboard.writeText(text); e.target.textContent = 'Copié ✓'; }
    catch { box.hidden = false; box.select(); e.target.textContent = 'Copie le texte ci-dessous'; }
  }
  // Bloc « retrouver ma partie » : le texte collé puis le code.
  function restoreBlock() {
    const paste = el('textarea', 'colle-save'); paste.rows = 2; paste.placeholder = 'Colle ici ton texte de sauvegarde';
    const code = codeField(''), note = el('p', 'retour');
    return [paste, code, button('bleu', 'Retrouver ma partie', async () => {
      const error = await restore(paste.value, code.value.trim());
      if (error) note.textContent = error; else location.reload();
    }), note];
  }
  function welcome() {
    const name = field('Ton pseudo', clean(get('arcade-pseudo', ''))), code = codeField(''), note = el('p', 'retour');
    name.maxLength = 14;
    const screen = el('div', 'classement accueil');
    const old = el('details', '', el('summary', '', 'J’ai déjà une sauvegarde'), ...restoreBlock());
    screen.append(el('div', 'panneau', el('h2', '', 'Bienvenue 👋'), el('p', '', 'Choisis un pseudo et un petit code. Le code protège ta sauvegarde : retiens-le.'),
      name, code, note, button('bleu entrer', 'Jouer', () => {
        if (!clean(name.value)) return note.textContent = 'Il manque ton pseudo.';
        if (!goodCode(code.value.trim())) return note.textContent = 'Le code, c’est 4 chiffres.';
        set('arcade-pseudo', clean(name.value)); set('arcade-code', code.value.trim()); screen.remove();
      }), old));
    document.body.append(screen);
  }
  function saveBlock() {
    const code = get('arcade-code', ''), box = el('textarea', 'ma-save'); box.readOnly = true; box.hidden = true; box.rows = 3;
    return el('details', 'sauvegarde', el('summary', '', '💾 Ma sauvegarde'),
      el('p', 'note', `Ton code : ${code}. Ta partie reste sur ce téléphone. Pour changer de téléphone ou ne rien perdre, copie ce texte et garde-le (envoie-le-toi en message).`),
      button('bleu copier-save', 'Copier ma sauvegarde', async e => copy(e, await backup(), box)), box,
      el('p', 'note', 'Mauvais code ou mauvais pseudo ? Déconnecte-toi et choisis-les à nouveau. Tes parties restent sur ce téléphone.'),
      button('deco', 'Me déconnecter', () => { try { localStorage.removeItem('arcade-code'); localStorage.removeItem('arcade-pseudo'); } catch {} dialog.remove(); welcome(); }),
      el('p', 'note', 'Retrouver une partie remplace celle de ce téléphone.'), ...restoreBlock());
  }
  function render() {
    const name = el('input', ''); name.maxLength = 14; name.placeholder = 'Ton pseudo'; name.value = clean(get('arcade-pseudo', ''));
    name.oninput = () => set('arcade-pseudo', clean(name.value));   // sans redessiner : sinon l’appui suivant est perdu
    const mine = el('textarea', ''); mine.readOnly = true; mine.hidden = true; mine.rows = 3;
    const paste = el('textarea', ''); paste.rows = 2; paste.placeholder = 'Colle ici les cartes de tes amis';
    const { general, games } = rank();
    dialog.replaceChildren(el('div', 'panneau',
      button('fermer', 'Fermer', () => dialog.remove()), el('h2', '', '🏆 Classement'),
      el('p', '', online.load ? 'Tous les joueurs apparaissent ici tout seuls.' : '1. Écris ton pseudo. 2. Envoie ta carte à tes amis. 3. Colle les leurs ici.'), online.load && el('p', 'retour nuage', online.status), name, saveBlock(),
      button('bleu', 'Copier ma carte de score', async e => {
        set('arcade-pseudo', clean(name.value));
        const text = card(); mine.value = text;
        try { await navigator.clipboard.writeText(text); e.target.textContent = 'Copiée ✓ envoie-la à tes amis'; }
        catch { mine.hidden = false; mine.select(); e.target.textContent = 'Copie le texte ci-dessous'; }
      }), mine, paste,
      button('bleu', 'Ajouter au classement', () => { const names = add(paste.value); message = names.length ? `Ajouté : ${names.join(', ')}` : 'Aucune carte d’ami trouvée dans ce texte.'; render(); }),
      message && el('p', 'retour', message),
      table('Général', general), ...games.map(g => table(g.name, g.rows)),
      el('p', 'note', 'Les points : 3 au premier de chaque jeu, 2 au deuxième, 1 au troisième. Quand un ami bat son record, il renvoie sa carte.')));
  }
  function open() {
    message = ''; dialog = el('div', 'classement'); document.body.append(dialog); render();
    online.sync?.();
    online.load?.().then(list => { online.players = list; if (dialog.isConnected) render(); }).catch(() => {});
  }
  const trigger = button('trophee', '🏆 Classement', open);
  document.querySelector('#home header h1').after(trigger);
  addEventListener('hashchange', () => dialog?.remove());
  if (!goodCode(get('arcade-code', '')) && location.hash.length < 2) welcome();
  window.CLASSEMENT = { card, add, rank, backup, restore, me, online, pack: () => backup('arcade-code'), apply: (text, code) => restore(text, code, true) };
})();
