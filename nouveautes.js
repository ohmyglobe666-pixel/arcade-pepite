// Notes de mise à jour. À CHAQUE changement du jeu : ajouter une entrée EN HAUT de la liste (numéro + 1).
(() => {
  const NOTES = [
    [7, 'Nouveau jeu : Territoire', [
      'Trace des boucles pour capturer la carte, et coupe la ligne des rivaux avant qu’ils coupent la tienne.',
      '3 bonus à ramasser : Vitesse, Bouclier et Gel. Les rivaux sont de plus en plus nombreux et rapides.'
    ]],
    [6, 'Mise à jour : les boss patientent', [
      'Un boss s’énerve maintenant après 60 secondes de combat au lieu de 30 : les zombies reviennent plus tard.'
    ]],
    [5, 'Mise à jour : le grand grimoire', [
      '8 nouvelles compétences : Cloche fantôme, Brodeuse astrale, Marée inversée, Lanterne vorace, Ancre temporelle, Prisme brisé, Mue spectrale et Boussole maudite.',
      '28 nouvelles fusions (44 en tout) : chaque arme, magie et pouvoir a au moins une recette.',
      'Avant de fusionner, un écran montre le résultat, les places libérées et les fusions que tu perds.',
      'Touche une icône en jeu : tes recettes, le partenaire qui manque et son niveau.',
      'Une arme fusionnée peut encore évoluer.'
    ]],
    [4, 'Mise à jour : survivants et entraînement', [
      'Chaque survivant a maintenant son talent : Léo les relances, Nina l’esquive, Bruno la protection, Sam les pièces.',
      '4 nouveaux survivants : Maya, Karim, Tina et Max.',
      'Chaque survivant peut monter jusqu’au niveau 5 (PV et dégâts).',
      'Entraînement : 4 nouveautés, Armure, Savoir, Premiers soins et Chance.'
    ]],
    [3, 'Mise à jour : la mitrailleuse se calme', [
      'Portails : ne copient plus qu’un de tes tirs sur deux, moins fort, et plus les tirs des clones.',
      'Gatling : environ 13 % de dégâts en moins.',
      'Gatling : elle surchauffe après quelques secondes de tir et doit refroidir (jauge au-dessus du survivant).',
      'Instabilité : les tirs se divisent moins souvent.'
    ]],
    [2, 'Mise à jour : mes parties', [
      'Survie Zombie : « Mes parties et records » garde tes 10 dernières parties, tes compétences et le temps mis pour tuer chaque boss.',
      'Sur le site, les dernières parties sont envoyées avec les scores (visibles par les joueurs) pour équilibrer le jeu.'
    ]],
    [1, 'Mise à jour du 1er janvier', [
      'Sauvegarde en ligne : ta partie te suit d’un téléphone à l’autre avec ton pseudo et ton code.',
      'Classement commun à tous les joueurs.',
      'Survie Zombie : une fusion remplace ses deux pouvoirs et libère une place.',
      'Survie Zombie : les armes du départ ne prennent plus de place dans les 8.',
      'Cette page des nouveautés.'
    ]]
  ];
  const latest = NOTES[0][0];
  const seen = () => { try { return +localStorage.getItem('nouveautes-vues') || 0; } catch { return 0; } };
  const header = document.querySelector('#home header');
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'nouveautes' + (seen() < latest ? ' neuf' : ''); button.textContent = 'Nouveautés';
  button.onclick = () => {
    const box = document.createElement('div'), panel = document.createElement('div');
    box.className = 'classement'; panel.className = 'panneau'; box.append(panel);
    const add = (parent, tag, text) => { const n = document.createElement(tag); if (text) n.textContent = text; parent.append(n); return n; };
    const close = add(panel, 'button', 'Fermer'); close.className = 'fermer'; close.onclick = () => box.remove();
    add(panel, 'h2', 'Nouveautés');
    for (const [, title, lines] of NOTES) {
      add(panel, 'h3', title);
      const list = add(panel, 'ul'); for (const line of lines) add(list, 'li', line);
    }
    document.body.append(box);
    button.classList.remove('neuf');
    try { localStorage.setItem('nouveautes-vues', latest); } catch {}
  };
  header.querySelector('h1').after(button);
  addEventListener('hashchange', () => { if (location.hash.length > 1) document.querySelectorAll('.classement:not(.accueil)').forEach(n => n.remove()); });
})();
