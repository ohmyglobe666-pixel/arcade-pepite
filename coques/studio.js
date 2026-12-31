// « Mes créations » (sauvegardes) et aperçu 3D.
(() => {
  const A = window.ATELIER, $ = id => document.getElementById(id);

  // ---------- Mes créations ----------
  const request = req => new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  async function store(mode) {
    const db = await A.db;
    if (!db) throw new Error('stockage indisponible');
    return db.transaction('gallery', mode).objectStore('gallery');
  }

  async function refresh() {
    let entries = [];
    try { entries = await request((await store('readonly')).getAll()); }
    catch { $('galleryEmpty').textContent = 'La sauvegarde ne fonctionne pas sur ce navigateur.'; }
    $('galleryEmpty').hidden = entries.length > 0;
    $('galleryList').replaceChildren(...entries.sort((a, b) => b.id - a.id).map(card));
  }

  function card(entry) {
    const li = document.createElement('li');
    const image = Object.assign(document.createElement('img'), { src: entry.thumb, alt: entry.name });
    const name = Object.assign(document.createElement('small'), { textContent: entry.name });
    const load = Object.assign(document.createElement('button'), { textContent: 'Reprendre', className: 'primary' });
    load.onclick = async () => {
      await A.apply(entry);
      $('gallery').close();
      A.toast('Création reprise (↶ pour revenir)');
    };
    const remove = Object.assign(document.createElement('button'), { textContent: '🗑️' });
    remove.setAttribute('aria-label', 'Supprimer');
    remove.onclick = async () => {
      // Deux touches pour supprimer : confirm() n'est pas disponible partout.
      if (remove.textContent === '🗑️') {
        remove.textContent = 'Sûr ?';
        setTimeout(() => remove.textContent = '🗑️', 2500);
        return;
      }
      await request((await store('readwrite')).delete(entry.id));
      refresh();
    };
    li.append(image, name, load, remove);
    return li;
  }

  $('mine').onclick = () => { $('gallery').showModal(); refresh(); };
  $('keep').onclick = async () => {
    try {
      const entry = await A.capture();   // avant d'ouvrir la transaction, sinon elle se referme
      await request((await store('readwrite')).put(entry));
      SFX.play('save');
      A.toast('Création gardée 💾');
      refresh();
    } catch { A.toast('Sauvegarde impossible (mémoire pleine ?)'); }
  };

  // ---------- Aperçu 3D (couches empilées en CSS) ----------
  // Épaisseur de chaque objet, en unités du dessin.
  const DEPTHS = { 'phone-pro': 34, 'earbuds-case': 130, earbuds: 60, headphones: 90, watch: 60,
    gamepad: 110, skate: 18, tablet: 26, bottle: 150, pencilcase: 150 };
  const LAYERS = 22;
  let angleX = -8, angleY = -30, spinning = false, last = null;

  const turn = () => $('solid').style.transform = `rotateX(${angleX}deg) rotateY(${angleY}deg)`;
  function spin() {
    if (!spinning || !$('view3d').open) return;
    angleY += .5;
    turn();
    requestAnimationFrame(spin);
  }

  function build() {
    const { front, silhouette, productId } = A.scene();
    const solid = $('solid');
    const scale = solid.clientWidth / 800, depth = DEPTHS[productId] ?? 50;
    const layers = [];
    for (let i = 0; i < LAYERS; i++) {
      const back = i === 0;
      const z = (i / (LAYERS - 1) - .5) * depth * scale;
      // Les couches du milieu forment la tranche ; la première est le dos.
      const layer = silhouette(back ? '#5b566b' : `hsl(250 10% ${26 + i * 1.6}%)`);
      layer.style.transform = `translateZ(${z}px)` + (back ? ' rotateY(180deg)' : '');
      layers.push(layer);
    }
    front.style.transform = `translateZ(${(depth / 2 + 1) * scale}px)`;
    front.style.backfaceVisibility = 'hidden';
    solid.replaceChildren(...layers, front);
  }

  $('preview').onclick = () => {
    $('view3d').showModal();
    angleX = -8; angleY = -30; spinning = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    build(); turn(); spin();
    SFX.play('pop');
  };
  const scene = $('scene3d');
  scene.onpointerdown = e => { spinning = false; last = e; scene.setPointerCapture(e.pointerId); };
  scene.onpointermove = e => {
    if (!last) return;
    angleY += (e.clientX - last.clientX) * .6;
    angleX = Math.max(-60, Math.min(60, angleX - (e.clientY - last.clientY) * .4));
    last = e;
    turn();
  };
  scene.onpointerup = scene.onpointercancel = () => last = null;
  $('view3d').onclose = () => spinning = false;
})();
