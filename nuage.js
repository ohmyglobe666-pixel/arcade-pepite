// Sauvegarde en ligne et classement entre tous les joueurs (Supabase). Actif seulement sur le site GitHub Pages :
// le lien claude.ai n'a pas le droit d'appeler l'extérieur. La clé « publishable » est faite pour être publique.
(() => {
  const URL_BASE = 'https://dwypazaicbulqofvxvss.supabase.co/rest/v1/rpc/';
  const KEY = 'sb_publishable_wfam2-Or1vBUjlzIHUM-Kg_FUe9TNIV';
  if (!/(\.github\.io|^localhost|^127\.0\.0\.1)$/.test(location.hostname)) return;
  const C = window.CLASSEMENT;
  const get = key => { try { return localStorage.getItem(key) || ''; } catch { return ''; } };
  const rpc = async (name, body = {}) => {
    const res = await fetch(URL_BASE + name, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error('nuage ' + res.status);
    return res.json();
  };
  // Lien entre ce téléphone et la sauvegarde en ligne : pseudo, code et numéro de la dernière version vue.
  const link = () => { try { return JSON.parse(get('nuage-lie')) || {}; } catch { return {}; } };
  const remember = (who, v) => { try { localStorage.setItem('nuage-lie', JSON.stringify({ who, v })); } catch {} };
  let busy = false, checked = '', refused = '', sent = '', asking = false;
  const say = text => { C.online.status = text; const line = document.querySelector('.classement .nuage'); if (line) line.textContent = text; };

  // Les dernières parties de Survie Zombie voyagent avec les scores, en texte court (2000 caractères au plus).
  function scores() {
    const out = { ...C.me().s };
    let h; try { h = JSON.parse(get('zombie-historique')); } catch {}
    if (!h?.runs) return out;
    const list = o => Object.entries(o).map(([k, n]) => k + n).join(' ');
    out.parties = h.runs.map(r => [r.d, r.t, r.k, r.n, list(r.a), list(r.p), r.f.join(' '), r.b.map(b => b.join('@')).join(' ')].join('|'));
    out.boss = Object.entries(h.boss || {}).map(([k, t]) => k + ':' + t).join(' ');
    while (out.parties.length && JSON.stringify(out).length > 1600) out.parties.pop();
    return out;
  }

  async function push(pseudo, code, who, blob) {
    const v = Math.random().toString(36).slice(2, 10);
    const answer = await rpc('enregistrer', { p_pseudo: pseudo, p_code: code, p_sauvegarde: v + '|' + blob, p_scores: scores() });
    if (answer === 'ok') { remember(who, v); sent = blob; checked = who; say(`Sauvegardé en ligne à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}.`); }
    else if (answer === 'mauvais_code') { refused = who; say('Ce pseudo est déjà pris par quelqu’un d’autre. Choisis-en un autre pour sauvegarder en ligne.'); }
    else say(answer === 'bloque' ? 'Trop de codes faux : réessaie dans une heure.' : 'La sauvegarde en ligne a été refusée.');
  }

  // Deux parties différentes (nouveau téléphone, par exemple) : c'est au joueur de choisir.
  function choose(pseudo, code, who, stamp, text) {
    if (asking || location.hash.length > 1) return;
    asking = true;
    const box = document.createElement('div'), panel = document.createElement('div');
    box.className = 'classement accueil'; panel.className = 'panneau'; box.append(panel);
    const add = (tag, content, cls) => { const n = document.createElement(tag); n.textContent = content; if (cls) n.className = cls; panel.append(n); return n; };
    add('h2', 'Sauvegarde trouvée');
    add('p', `Il y a déjà une partie en ligne pour « ${pseudo} ». Laquelle veux-tu garder ? L’autre sera remplacée.`);
    add('button', 'Prendre la partie en ligne', 'bleu').onclick = async () => {
      if (await C.apply(text, code)) return add('p', 'Impossible de la lire.', 'retour');
      remember(who, stamp); location.reload();
    };
    add('button', 'Garder celle de ce téléphone').onclick = () => { remember(who, stamp); box.remove(); asking = false; checked = ''; sync(); };
    document.body.append(box);
  }

  async function sync() {
    const pseudo = get('arcade-pseudo').trim(), code = get('arcade-code');
    const who = pseudo.toLowerCase() + '|' + code;
    if (busy || asking || !pseudo || !/^\d{4}$/.test(code) || refused === who) return;
    busy = true;
    try {
      const blob = await C.pack();
      if (checked === who && blob === sent) return;
      const found = await rpc('recuperer', { p_pseudo: pseudo, p_code: code });
      if (found.etat === 'mauvais_code') { refused = who; say('Ce pseudo est déjà pris par quelqu’un d’autre. Choisis-en un autre pour sauvegarder en ligne.'); return; }
      if (found.etat === 'bloque') return say('Trop de codes faux : réessaie dans une heure.');
      if (found.etat === 'ok' && found.sauvegarde) {
        const cut = found.sauvegarde.indexOf('|'), stamp = found.sauvegarde.slice(0, cut), known = link();
        if (known.who !== who || known.v !== stamp) return choose(pseudo, code, who, stamp, found.sauvegarde.slice(cut + 1));
      }
      await push(pseudo, code, who, blob);
    } catch { say('Pas de connexion : la sauvegarde en ligne attendra.'); }
    finally { busy = false; }
  }

  C.online.status = 'Connexion…';
  C.online.load = async () => (await rpc('classement')).map(p => ({ n: p.pseudo, s: p.scores }));
  C.online.sync = sync;
  setTimeout(sync, 1500);
  setInterval(sync, 30000);
  addEventListener('hashchange', () => setTimeout(sync, 300));   // retour au menu après un jeu
  document.addEventListener('visibilitychange', () => sync());
})();
