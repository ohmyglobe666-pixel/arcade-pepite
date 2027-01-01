// Tout ce qui se règle sans toucher au code : ères, objets, statistiques, pouvoirs, modes, récompenses.
window.D = (() => {
  const ERAS = [
    ['Primitif', '#e8e6de', 'Bois, pierre et os'], ['Médiéval', '#3b82f6', 'Épées, armures et acier'], ['Début moderne', '#22b556', 'Premières mécaniques'],
    ['Moderne', '#f5c518', 'Technologies industrielles'], ['Espace', '#ef4444', 'Équipements futuristes'], ['Interstellaire', '#a855f7', 'Technologies extraterrestres'],
    ['Multivers', '#4de3e3', 'Objets dimensionnels'], ['Quantique', '#7c8cff', 'Énergie et réalité'], ['Enfer', '#8a4b2a', 'Équipements démoniaques'], ['Divin', '#ff8c1a', 'Équipements célestes']
  ];
  // clé : [nom, statistique principale, valeur de base, attributs favoris]
  const SLOTS = {
    arme: ['Arme', 'atk', 8, ['crit', 'critDmg', 'pen', 'elem']], casque: ['Casque', 'def', 3, ['resist', 'precision', 'block', 'regen']],
    plastron: ['Plastron', 'hp', 34, ['block', 'regen', 'resist', 'counter']], jambieres: ['Jambières', 'def', 2.5, ['dodge', 'resist', 'regen', 'block']],
    bottes: ['Bottes', 'hp', 16, ['dodge', 'speed', 'combo']], gants: ['Gants', 'atk', 3, ['speed', 'combo', 'crit', 'stun']],
    anneau: ['Anneau', 'atk', 2.5, ['critDmg', 'leech', 'crit', 'pen']], collier: ['Collier', 'hp', 18, ['leech', 'elem', 'precision', 'gold']],
    cape: ['Cape', 'def', 2, ['dodge', 'counter', 'elem', 'gold']], artefact: ['Artefact', 'atk', 3.5, ['elem', 'stun', 'gold', 'combo']]
  };
  const NAMES = {
    arme: ['Gourdin noueux', 'Épée de chevalier', 'Mousquet', 'Fusil d’assaut', 'Pistolet laser', 'Lame à plasma', 'Faux des mondes', 'Canon à probabilités', 'Trident infernal', 'Glaive céleste'],
    casque: ['Crâne de bête', 'Heaume de fer', 'Tricorne', 'Casque tactique', 'Casque spatial', 'Visière stellaire', 'Masque aux mille visages', 'Couronne superposée', 'Cornes de braise', 'Auréole royale'],
    plastron: ['Peau de mammouth', 'Cotte de mailles', 'Cuirasse de corsaire', 'Gilet pare-balles', 'Combinaison orbitale', 'Armure à nébuleuse', 'Harnais des reflets', 'Carapace intriquée', 'Plastron de lave', 'Égide divine'],
    jambieres: ['Pagne de fourrure', 'Cuissards d’acier', 'Braies renforcées', 'Pantalon de combat', 'Jambières orbitales', 'Grèves d’astéroïde', 'Jambes d’ailleurs', 'Jambières en phase', 'Cuissards maudits', 'Grèves sacrées'],
    bottes: ['Sandales de liane', 'Solerets', 'Bottes de marin', 'Rangers', 'Bottes magnétiques', 'Réacteurs de poche', 'Pas entre deux mondes', 'Semelles fantômes', 'Sabots ardents', 'Sandales ailées'],
    gants: ['Bandes de cuir', 'Gantelets', 'Gants de duel', 'Mitaines de combat', 'Gants pressurisés', 'Poings à gravité', 'Mains d’ailleurs', 'Gants à particules', 'Griffes de démon', 'Mains de titan'],
    anneau: ['Anneau d’os', 'Chevalière', 'Bague d’émeraude', 'Alliance en titane', 'Anneau orbital', 'Anneau de quasar', 'Boucle des univers', 'Anneau indécis', 'Sceau maudit', 'Anneau de l’aube'],
    collier: ['Collier de crocs', 'Amulette bénie', 'Médaillon à boussole', 'Plaque militaire', 'Balise de survie', 'Cœur de comète', 'Prisme des possibles', 'Perle intriquée', 'Chaîne des damnés', 'Larme d’ange'],
    cape: ['Cape de feuilles', 'Cape de croisé', 'Manteau de capitaine', 'Poncho camouflage', 'Voile solaire', 'Traîne d’étoiles', 'Cape aux portails', 'Manteau d’ondes', 'Ailes de cendres', 'Ailes de lumière'],
    artefact: ['Pierre peinte', 'Calice ancien', 'Longue-vue', 'Montre à gousset', 'Sonde perdue', 'Carte des étoiles', 'Miroir sans fond', 'Boîte à chat', 'Grimoire brûlant', 'Étincelle originelle']
  };
  /* ---------- Modèles : trois par emplacement et par ère (30 par ère) ---------- */
  const VARIANTS = {
    arme: ['Hache de silex|Hache de guerre|Carabine à long canon|Fusil de précision|Fusil à photons|Hache gravitique|Hache des possibles|Canon sur rails quantique|Hache du bourreau|Hache de l’aurore'.split('|'), 'Épieu durci|Lance de tournoi|Tromblon|Lance-roquettes|Canon à ions|Lance d’étoile|Lance entre-mondes|Mortier à bosons|Fourche des abysses|Lance du jugement'.split('|')],
    casque: ['Capuche de peau|Coiffe de cuir|Bandana de flibuste|Casquette d’officier|Casque d’ingénieur lunaire|Capuche astrale|Capuche du voyageur|Bandeau neural|Capuche des damnés|Voile séraphique'.split('|'), 'Masque d’écorce|Grand heaume à plumet|Chapeau d’amiral|Casque d’assaut lourd|Dôme de commandant|Diadème xénien|Couronne des réalités|Masque superposé|Masque du seigneur|Couronne solaire'.split('|')],
    plastron: ['Gilet d’écorce|Tabard de chevalier|Gilet de matelot|Veste tactique|Harnais antigravité|Tunique des comètes|Tunique des reflets|Gilet intriqué|Tunique de soufre|Toge sacrée'.split('|'), 'Cuirasse d’os|Armure de plates|Corset à vapeur|Exo-armure|Armure de colon|Cuirasse de pulsar|Rempart dimensionnel|Blindage de Planck|Armure du tyran|Armure de l’archange'.split('|')],
    jambieres: ['Jupe de feuilles|Chausses rayées|Culotte de pirate|Treillis|Combinaison légère|Pantalon stellaire|Chausses du passeur|Pantalon d’ondes|Braies carbonisées|Jupon céleste'.split('|'), 'Cuissards d’écailles|Tassettes de plates|Guêtres blindées|Exo-jambes|Jambes assistées|Cuissards de météore|Grèves de réalité|Jambières supraconductrices|Grèves du gouffre|Cuissards du paradis'.split('|')],
    bottes: ['Mocassins|Bottines de cuir|Souliers à boucle|Baskets de course|Chaussons lunaires|Bottes comètes|Bottes du seuil|Patins à protons|Bottes de braise|Chaussures de nuage'.split('|'), 'Sabots de bois|Sabatons lourds|Bottes cavalières|Bottes de démineur|Bottes de gravité|Semelles de pulsar|Enjambeurs|Bottes à effet tunnel|Fers infernaux|Sabatons divins'.split('|')],
    gants: ['Griffes d’ours|Gants de fauconnier|Gants à crochet|Gants de pilote|Griffes laser|Griffes xéniennes|Griffes de fracture|Griffes à quarks|Serres de diablotin|Serres d’aigle sacré'.split('|'), 'Poings de pierre|Poings d’armes|Gantelets à ressorts|Gants renforcés|Exo-gantelets|Poings de supernova|Poings jumeaux|Gantelets à fusion|Poings du colosse|Poings du créateur'.split('|')],
    anneau: ['Anneau de pierre|Bague sertie|Boucle de corsaire|Bague connectée|Bague holographique|Anneau de nébuleuse|Anneau des miroirs|Boucle temporelle|Anneau de cendre|Anneau de grâce'.split('|'), 'Bague de silex|Sceau royal|Chevalière d’amiral|Bague de promotion|Sceau de la flotte|Sceau des anciens|Sceau multiple|Sceau du chat|Pacte scellé|Sceau originel'.split('|')],
    collier: ['Galet percé|Médaille bénie|Sifflet de bord|Badge d’accès|Module vital|Œil de nébuleuse|Boussole des mondes|Capsule d’antimatière|Amulette de soufre|Médaille du salut'.split('|'), 'Collier de griffes|Torque d’or|Chaîne du trésor|Chaîne en or massif|Noyau d’étoile|Étoile captive|Clé des univers|Cristal de temps|Cœur de démon|Étoile du berger'.split('|')],
    cape: ['Peau de loup|Capeline trouée|Pavillon noir|Toile de camouflage|Couverture de survie|Voile de comète|Lambeaux du néant|Cape instable|Cape de suie|Plumes tombées'.split('|'), 'Manteau de chef|Cape royale|Manteau d’amiral|Manteau de général|Cape de commandant|Manteau impérial|Manteau des mille mondes|Cape à champ de force|Manteau du prince noir|Manteau de gloire'.split('|')],
    artefact: ['Tablette gravée|Grimoire scellé|Journal de bord|Radio de campagne|Cube de données|Codex inconnu|Livre des variantes|Tesseract|Livre des damnés|Livre de vie'.split('|'), 'Œil d’ambre|Orbe de cristal|Boule de voyante|Œil de surveillance|Sphère pensante|Cristal chantant|Graine de monde|Singularité en bocal|Œil du démon|Larme du soleil'.split('|')]
  };
  // Poids de tirage : modèle de base, second modèle, modèle rare ; puis l'emplacement.
  const MODEL_WEIGHT = [10, 6, 3], MODEL_BONUS = [1, 1.1, 1.22];
  const SLOT_WEIGHT = { arme: 1, casque: 1.05, plastron: 1, jambieres: 1.1, bottes: 1.1, gants: 1.05, anneau: .9, collier: .9, cape: .95, artefact: .7 };
  const MODELS = Object.keys(SLOTS).flatMap(slot => [0, 1, 2].map(v => ({ slot, v, weight: MODEL_WEIGHT[v] * SLOT_WEIGHT[slot] })));
  const WEIGHTS = MODELS.reduce((s, m) => s + m.weight, 0);
  const SUB_COUNT = [0, 0, 0, 1, 1, 2, 2, 3, 3, 4];
  /* ---------- Travaux de la forge : durée (secondes) selon le niveau atteint ---------- */
  // [dernier niveau du palier, durée au premier niveau, durée au dernier]
  const BUILD = [[5, 30, 180], [10, 300, 900], [15, 1800, 5400], [20, 14400, 43200], [25, 50400, 129600], [30, 129600, 172800]];
  function buildTime(level) {
    let first = 2;
    for (const [last, a, b] of BUILD) { if (level <= last) return Math.round(a + (b - a) * Math.max(0, level - first) / (last - first)); first = last + 1; }
    return Math.min(216000, 172800 + (level - 30) * 8640);   // 2 jours et demi au plus
  }
  // accélérateur : [nom, minutes, comment l'obtenir]
  const BOOSTS = { m1: ['Sablier 1 min', 1, 'boss vaincus, cueillette'], m5: ['Sablier 5 min', 5, 'quêtes du jour, modes, exploration'], m15: ['Sablier 15 min', 15, 'changement de monde, grande expédition'] };
  const itemName = (slot, era, v = 0) => v ? VARIANTS[slot][v - 1][era] : NAMES[slot][era];
  // Clé de la collection. Le modèle de base garde l'ancienne clé ; le numéro d'ère reste à la fin.
  const itemKey = (slot, era, v = 0) => v ? `${slot}.${v}.${era}` : slot + era;
  // clé : [nom, unité, min, max, plafond, explication]
  const STATS = {
    atk: ['Attaque', '', 0, 0, 0, 'Dégâts infligés'], def: ['Défense', '', 0, 0, 0, 'Réduit les dégâts reçus'], hp: ['Points de vie', '', 0, 0, 0, 'Résistance'],
    speed: ['Vitesse d’attaque', '%', 3, 7, 100, 'Attaques plus fréquentes'], crit: ['Chance critique', '%', 2, 6, 75, 'Probabilité de coup critique'], critDmg: ['Dégâts critiques', '%', 8, 20, 300, 'Force des coups critiques'],
    dodge: ['Esquive', '%', 2, 5, 40, 'Évite une attaque'], precision: ['Précision', '%', 3, 8, 30, 'Touche les ennemis agiles'], block: ['Blocage', '%', 3, 7, 50, 'Divise le coup par deux'],
    regen: ['Régénération', '%', .2, .7, 6, 'Vie rendue par seconde'], leech: ['Vol de vie', '%', 1, 4, 20, 'Soigne en frappant'], pen: ['Pénétration', '%', 4, 10, 70, 'Ignore la défense ennemie'],
    combo: ['Combo', '%', 2, 6, 50, 'Frappe une fois de plus'], counter: ['Contre-attaque', '%', 3, 8, 50, 'Riposte après un coup reçu'], stun: ['Étourdissement', '%', 1, 4, 25, 'Immobilise l’ennemi'],
    resist: ['Résistance', '%', 4, 10, 70, 'Réduit brûlures et assommages des boss'], elem: ['Dégâts élémentaires', '%', 4, 12, 300, 'Magie et pouvoirs plus forts'], gold: ['Or trouvé', '%', 3, 10, 200, 'Plus d’or']
  };
  const FX = { phenix: ['Phénix', 'Revient une fois par combat avec 35 % de vie'], sablier: ['Sablier', 'Pouvoirs rechargés 25 % plus vite'], miroir: ['Miroir', 'Renvoie 20 % des dégâts reçus'],
    fureur: ['Fureur', '+35 % de dégâts sous la moitié de vie'], fortune: ['Fortune', '+40 % d’or'], aube: ['Aube', 'Commence chaque combat avec un bouclier'] };
  // [clé, nom, icône, stade requis, recharge en secondes, texte]
  const SKILLS = [
    ['tempete', 'Tempête infernale', '🔥', 0, 8, 'Dégâts de feu sur tous les ennemis'], ['prison', 'Prison glaciale', '❄️', 3, 10, 'Gèle et ralentit tous les ennemis'],
    ['foudre', 'Foudre en chaîne', '⚡', 8, 7, 'Saute sur trois adversaires'], ['trounoir', 'Trou noir', '🌑', 15, 12, 'Attire, blesse et immobilise'],
    ['jugement', 'Jugement divin', '☀️', 22, 18, 'Énorme frappe céleste de zone'], ['temps', 'Distorsion temporelle', '🌀', 30, 16, 'Ralentit fortement le temps ennemi'],
    ['barriere', 'Barrière quantique', '🛡️', 40, 12, 'Bouclier qui absorbe les dégâts'], ['renaissance', 'Renaissance naturelle', '💚', 55, 14, 'Rend une partie de la vie'],
    ['armee', 'Armée spectrale', '👻', 70, 20, 'Des alliés frappent avec toi'], ['fracture', 'Fracture dimensionnelle', '🌌', 90, 11, 'Magie pure qui ignore la défense']
  ];
  // branche, clé, nom, statistique, gain par rang
  const TALENTS = [
    ['Guerre', [['force', 'Force', 'atkPct', 4], ['oeil', 'Œil du faucon', 'crit', 2], ['rage', 'Rage', 'critDmg', 8], ['rafale', 'Rafale', 'combo', 2]]],
    ['Survie', [['vigueur', 'Vigueur', 'hpPct', 5], ['cuir', 'Peau dure', 'defPct', 6], ['souffle', 'Second souffle', 'regen', .3], ['reflexe', 'Réflexes', 'dodge', 1.5]]],
    ['Fortune', [['bourse', 'Grosse bourse', 'gold', 8], ['forgeron', 'Bon forgeron', 'saveHammer', 4], ['savoir', 'Savoir', 'xp', 8], ['arcane', 'Arcanes', 'elem', 8]]]
  ];
  const RES = { gold: ['🪙', 'Or'], gems: ['💎', 'Gemmes'], mats: ['🔩', 'Matériaux'], essence: ['✨', 'Essence'], frags: ['🔮', 'Fragments'], tokens: ['🏆', 'Jetons'], hammers: ['🔨', 'Marteaux'] };
  // Un décor par monde : [nom, ciel, sol, couleur des ennemis]
  const WORLDS = [['Vallée des os', '#7fb6d9', '#8a6f4d', '#7cae4a'], ['Fort en ruine', '#8ba0c8', '#5d6b52', '#8d96a8'], ['Port des corsaires', '#f0a070', '#8a6a45', '#c4604a'],
    ['Métropole', '#6c7699', '#4a4d5c', '#d0a53c'], ['Base lunaire', '#14142e', '#8f8fa0', '#d9534f'], ['Nébuleuse', '#2b1650', '#4d3a78', '#9a6cf0'],
    ['Carrefour des mondes', '#0f4750', '#1f7a7a', '#45d0c8'], ['Grille quantique', '#10173a', '#27346b', '#7c8cff'], ['Fournaise', '#4a1210', '#2b1714', '#d4521e'], ['Cieux divins', '#ffd98a', '#e9e2f5', '#f0a928']];
  const EVENTS = [['rapide', 'Frénésie', 'Les ennemis frappent bien plus vite'], ['blinde', 'Carapaces', 'Ennemis très blindés : la pénétration aide'], ['sec', 'Sécheresse', 'Aucun soin'], ['horde', 'Marée', 'Six ennemis à la fois'], ['geant', 'Le Géant', 'Un seul ennemi, énorme']];
  // [clé, texte, compteur, objectif, récompense]
  const DAILY = [['kill', 'Éliminer 150 ennemis', 'kills', 150, { gems: 5, hammers: 15 }], ['forge', 'Forger 40 objets', 'forged', 40, { gems: 5, mats: 20 }],
    ['boss', 'Vaincre 3 boss', 'bosses', 3, { gems: 8, essence: 15 }], ['modes', 'Gagner 3 défis (Modes)', 'trials', 3, { gems: 10, frags: 8 }], ['exp', 'Récupérer une expédition', 'trips', 1, { gems: 3, mats: 15 }]];
  const STORY = [['Atteindre le niveau 1-10', 'best', 9, { gems: 10 }], ['Forge niveau 4', 'level', 4, { hammers: 30 }], ['Porter les 10 équipements', 'worn', 10, { gems: 20 }],
    ['Atteindre le monde 3', 'best', 20, { essence: 40 }], ['Gagner un défi dans Modes', 'allTrials', 1, { frags: 25 }], ['Obtenir un objet Moderne', 'topEra', 3, { gems: 30 }],
    ['Étage 10 de la tour', 'tower', 10, { frags: 30 }], ['Forge niveau 15', 'level', 15, { gems: 50 }], ['Atteindre le monde 8', 'best', 70, { frags: 50 }], ['Obtenir un objet Divin', 'topEra', 9, { gems: 200 }]];
  // [nom, compteur, paliers] : des gemmes à chaque palier
  const ACHIEVEMENTS = [['Chasseur', 'allKills', [100, 1000, 5000, 20000, 100000]], ['Forgeron', 'allForged', [100, 500, 2000, 10000, 50000]], ['Explorateur', 'best', [10, 30, 60, 100, 150]],
    ['Collectionneur', 'found', [10, 30, 50, 75, 100]], ['Tueur de boss', 'allBosses', [5, 25, 100, 300, 1000]], ['Grimpeur', 'tower', [5, 15, 30, 50, 100]]];
  return { buildTime, BOOSTS, ERAS, SLOTS, NAMES, MODELS, WEIGHTS, MODEL_BONUS, SUB_COUNT, itemName, itemKey, STATS, FX, SKILLS, TALENTS, RES, WORLDS, EVENTS, DAILY, STORY, ACHIEVEMENTS };
})();
