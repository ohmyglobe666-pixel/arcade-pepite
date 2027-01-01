// Fonctionne hors ligne : réseau d'abord, cache en secours.
const CACHE = 'atelier-v53';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg', 'arcade.css',
  'coques/index.html', 'coques/style.css', 'coques/skin.css', 'coques/products.js', 'coques/models.js', 'coques/rewards.js',
  'coques/sounds.js', 'coques/app.js', 'coques/studio.js',
  'nugget-runner/index.html', 'fruits/index.html', 'cubes/index.html', 'tour/index.html', 'roule/index.html',
  'commun.js', 'classement.js', 'nuage.js', 'nouveautes.js', 'coupe/index.html', 'pile/index.html', 'serpent/index.html', 'survie/index.html', 'survie/jeu.js', 'survie/armes.js', 'survie/monstres.js', 'survie/sorts.js', 'survie/art.js', 'survie/menu.js', 'survie/magie.js', 'survie/grimoire.js', 'forge/monde.js', 'forge/clan.js', 'survie/style.css', 'survie/img/icones.png', 'survie/img/zombie.png',
  'lava/index.html', 'lava/icon.png',
  'forge/index.html', 'forge/style.css', 'forge/donnees.js', 'forge/jeu.js', 'forge/ecrans.js', 'forge/art.js', 'forge/scene.js', 'forge/progres.js', 'forge/familiers.js', 'forge/menus.js', 'forge/catalogue.js',
  'hockey/index.html', 'yams/index.html',
  'kit.js', 'taupes/index.html', 'rempart/index.html', 'peche/index.html', 'resto/index.html', 'grappin/index.html', 'duel/index.html', 'territoire/index.html'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
// Les anciennes versions ne restent pas sur le téléphone.
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(keys => Promise.all(keys.filter(k => k.startsWith('atelier-') && k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
