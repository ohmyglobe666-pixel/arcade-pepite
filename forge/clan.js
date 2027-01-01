// Les clans : un groupe de joueurs qui additionne ses points chaque semaine. Il faut le serveur (site GitHub Pages).
window.CLAN = (() => {
  'use strict';
  const URL_BASE = 'https://dwypazaicbulqofvxvss.supabase.co/rest/v1/rpc/';
  const KEY = 'sb_publishable_wfam2-Or1vBUjlzIHUM-Kg_FUe9TNIV';   // clé publique, faite pour ça
  const online = /(\.github\.io|^localhost|^127\.0\.0\.1)$/.test(location.hostname);
  const get = k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
  // Un thème par jour (heure de Paris ou d'ailleurs, on suit le téléphone) : dimanche d'abord.
  const DAYS = [['kills', 'Dimanche : chasse', '1 point par tranche de 5 ennemis', .2], ['forged', 'Lundi : forge', '1 point par objet forgé', 1], ['bosses', 'Mardi : boss', '20 points par boss', 20],
    ['trials', 'Mercredi : défis', '30 points par défi gagné', 30], ['trips', 'Jeudi : expéditions', '50 points par expédition', 50], ['trials', 'Vendredi : arène et défis', '30 points par victoire', 30], ['researched', 'Samedi : recherches', '150 points par recherche finie', 150]];
  const GOALS = [[1000, 20], [5000, 50], [15000, 120]];   // total du clan : gemmes pour chaque membre
  const S = () => G.S;
  const week = (now = Date.now()) => Math.floor((now / 86400000 + 3) / 7);
  // Appelé par le jeu à chaque action qui compte.
  // Les points d'une semaine passée ne comptent plus.
  const fresh = s => { if (s.clanW !== week()) { s.clanW = week(); s.clanPts = 0; } };
  function add(s, key, n = 1) {
    fresh(s);
    const [want, , , value] = DAYS[new Date().getDay()];
    if (key === want) s.clanPts = Math.min(20000, (s.clanPts || 0) + n * value);
  }
  let info = null, status = '', busy = false, U = null;
  async function rpc(action, name = '', points = 0) {
    const res = await fetch(URL_BASE + 'clan', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_pseudo: get('arcade-pseudo'), p_code: get('arcade-code'), p_action: action, p_nom: name, p_points: points }) });
    if (res.status === 404) throw new Error('absent');
    if (!res.ok) throw new Error('reseau');
    return res.json();
  }
  const ERRORS = { inconnu: 'Ouvre d’abord le Classement dans le menu principal pour sauvegarder ta partie en ligne.', mauvais_code: 'Ton code ne correspond pas à ce pseudo.', bloque: 'Trop de codes faux : réessaie dans une heure.',
    pris: 'Ce nom de clan est déjà pris.', introuvable: 'Aucun clan ne porte ce nom.', plein: 'Ce clan est complet (20 joueurs).', nom: 'Le nom doit faire 3 à 16 caractères.', deja: 'Tu es déjà dans un clan.' };
  // Envoie les points en attente et relit le clan.
  async function sync(action = 'voir', name = '') {
    if (busy || !online) return;
    busy = true; fresh(S());
    try {
      const points = action === 'voir' ? Math.floor(S().clanPts || 0) : 0;
      const sent = Math.min(2000, points);
      const answer = await rpc(action, name, sent);
      if (answer.etat === 'ok') { info = answer; status = ''; if (answer.compte) { S().clanPts -= sent; G.save(); } }
      else status = ERRORS[answer.etat] || 'Le serveur a refusé.';
    } catch (e) { status = e.message === 'absent' ? 'Les clans ne sont pas encore activés sur le serveur.' : 'Pas de connexion au serveur.'; }
    busy = false; window.FORGE?.render();
  }
  function claim(i) {
    const s = S(), w = week(), [goal, gems] = GOALS[i];
    if (s.clanWeek?.w !== w) s.clanWeek = { w, got: [] };
    if (!info?.clan || info.total < goal || s.clanWeek.got.includes(i)) return false;
    s.clanWeek.got.push(i); s.gems += gems; return true;
  }
  let asked = 0;
  function page(ui) {
    U = ui;
    if (!online) return [U.txt('p', 'Les clans marchent seulement sur le site GitHub Pages (pas sur le lien claude.ai).', 'center soft')];
    if (!get('arcade-pseudo') || !get('arcade-code')) return [U.txt('p', 'Choisis un pseudo et un code dans le menu principal pour rejoindre un clan.', 'center soft')];
    if (Date.now() - asked > 30000) { asked = Date.now(); setTimeout(sync, 0); }
    const [, day, rule] = DAYS[new Date().getDay()];
    const theme = U.el('div', 'box lit', U.txt('h3', day), U.txt('p', rule, 'soft'), U.txt('p', `Points à envoyer : ${Math.floor(S().clanPts || 0)}`, 'gold'));
    const note = status ? U.txt('p', status, 'center down') : null;
    if (!info) return [theme, note || U.txt('p', 'Connexion…', 'center soft')];
    if (!info.clan) {
      const name = document.createElement('input'); name.placeholder = 'Nom du clan'; name.maxLength = 16; name.className = 'champ'; name.value = draft; name.oninput = () => draft = name.value;
      return [theme, note, U.el('div', 'box', U.txt('h3', 'Rejoindre ou créer un clan'), name, U.el('div', 'row', U.button('go', 'Créer', () => sync('creer', name.value)), U.button('', 'Rejoindre', () => sync('rejoindre', name.value)))),
        info.liste?.length ? U.el('div', 'box', U.txt('h3', 'Clans'), info.liste.map(c => U.el('div', 'odds', U.txt('span', `${c.nom} · ${c.membres}/20`), U.button('small go', 'Rejoindre', () => sync('rejoindre', c.nom))))) : null];
    }
    const claimed = S().clanWeek?.w === week() ? S().clanWeek.got : [];
    return [theme, note, U.el('div', 'box', U.txt('h2', info.clan), U.txt('p', `${info.total} points cette semaine`, 'gold'),
        GOALS.map(([goal, gems], i) => U.el('div', 'odds', U.txt('span', `${goal} points : ${gems} gemmes`), U.button('small' + (info.total >= goal && !claimed.includes(i) ? ' go' : ' off'), claimed.includes(i) ? 'Pris' : 'Prendre', () => { if (claim(i)) U.done(); })))),
      U.el('div', 'box', U.txt('h3', 'Membres'), info.membres.map(m => U.el('div', 'odds', U.txt('span', m.pseudo), U.txt('b', `${m.points} pts`)))),
      U.el('div', 'row', U.button('', 'Actualiser', () => sync()), U.button('', 'Quitter le clan', () => U.open(U.txt('h2', 'Quitter le clan ?'), U.txt('p', 'Tes points de la semaine seront retirés.', 'center'), U.button('wide danger', 'Oui, quitter', () => { U.close(); sync('quitter'); }), U.button('wide go', 'Rester', U.close))))];
  }
  let draft = '';
  return { DAYS, GOALS, add, page, sync, claim, week };
})();
