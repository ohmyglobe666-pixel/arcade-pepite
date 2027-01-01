# Arcade Pépite

Un menu qui réunit quatorze jeux pour téléphone :

| Dossier | Jeu |
| --- | --- |
| `lava/` | Lava Dash : plateforme en rythme, avec éditeur de niveaux |
| `hockey/` | Air Hockey : à deux sur le même écran, ou contre l’ordi |
| `yams/` | Yams : jeu de dés, de 1 à 4 joueurs |
| `coques/` | Atelier Coques : colorier des coques, écouteurs, etc. |
| `nugget-runner/` | Course Folle : courir et sauter |
| `fruits/` | Verger Fusion : des fruits qui fusionnent |
| `cubes/` | Cubes Fusion : des chiffres qui fusionnent |
| `tour/` | Tour Rebond : faire tourner la tour |
| `roule/` | Bille Folle : la bille sur un parcours |
| `survie/` | Survie Zombie : survie infinie, armes qui évoluent, boss et boutique |
| `territoire/` | Territoire : capturer la carte en traçant des boucles |
| `serpent/` | Serpent Glouton : grossir et piéger les autres |
| `coupe/` | Coupe-Sauce : couper les cordes au bon moment |
| `pile/` | Tour Infinie : empiler les blocs |

`commun.js` et `arcade.css` sont partagés par les jeux.

## Atelier Coques

Application pour colorier et peindre des coques de téléphone, des écouteurs et leur boîtier,
un casque audio, une montre et une manette.

- Outils : pinceau, feutre, bombe, néon, remplissage, gomme, stickers, texte, photo
- Stickers, textes et photos déplaçables, redimensionnables et orientables
- Matières : paillettes, or, marbre, holographique, bois, lave
- Sons de peinture et d’effets générés en direct, avec bouton pour couper
- Modèles iPhone, Samsung, Xiaomi et Pixel (formes approximatives)
- Cadeau animé à chaque niveau, et vibrations sur Android
- « Mes créations » pour garder plusieurs dessins, et aperçu 3D
- Niveaux : du contenu bonus (pinceaux, matières, motifs, stickers, objets) se débloque en créant
- Une « pub » familiale, qu’on ferme avec un nugget
- Arc-en-ciel, symétrie, motifs de fond, annuler / rétablir
- Sauvegarde automatique sur l'appareil, export en PNG
- Installable sur téléphone et utilisable hors ligne une fois mise en ligne

## Lancer

Ouvrir `index.html` dans un navigateur, ou :

```sh
python3 -m http.server 8000
```

puis aller sur http://localhost:8000.

Aucune dépendance, aucune compilation.

## Pseudo, sauvegarde et classement

`classement.js` : pseudo et code à 4 chiffres au premier lancement, sauvegarde à copier-coller, classement entre amis par échange de cartes de score (sans serveur).
