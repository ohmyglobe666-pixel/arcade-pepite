(() => {
  const W = 800, H = 1000, HISTORY_MAX = 10;
  const $ = id => document.getElementById(id);
  const canvas = $('canvas'), ctx = canvas.getContext('2d');
  const COLORS = ['#ff4d6d', '#ff8c42', '#ffd23f', '#8ac926', '#2ec4b6', '#1fa2ff', '#4361ee', '#8b5cf6',
    '#ff7ac6', '#8d5524', '#ffc9a9', '#ffffff', '#c0c0c8', '#6c6c78', '#111111', '#d4af37'];
  const makeCanvas = () => Object.assign(document.createElement('canvas'), { width: W, height: H });
  const state = { tool: 'brush', color: COLORS[0], sticker: STICKER_PACKS[0][0], material: null,
    product: PRODUCTS[0], selected: null, xp: 0 };
  const designs = new Map();      // id -> { paint, base, pattern, undo, redo }
  const strokeLayer = makeCanvas(), sctx = strokeLayer.getContext('2d');
  // Cœur blanc du néon sur son propre calque, pour que le halo du segment suivant ne le recouvre pas.
  const coreLayer = makeCanvas(), kctx = coreLayer.getContext('2d');
  const composed = makeCanvas(), cctx = composed.getContext('2d');
  let stroke = null;

  function design(product = state.product) {
    if (!designs.has(product.id))
      designs.set(product.id, { paint: makeCanvas(), base: '#f4f1ea', pattern: 'none', items: [], undo: [], redo: [] });
    return designs.get(product.id);
  }

  const union = product => {
    const p = new Path2D();
    product.parts.forEach(part => p.addPath(part));
    return p;
  };

  // ---------- Matières ----------
  const textures = new Map(), patterns = new Map();
  function texture(name) {
    if (!textures.has(name)) textures.set(name, MATERIALS[name].make());
    return textures.get(name);
  }
  function material(c, name) {
    if (!patterns.has(c)) patterns.set(c, {});
    return patterns.get(c)[name] ??= c.createPattern(texture(name), 'no-repeat');
  }

  // ---------- Stickers, textes et photos (déplaçables) ----------
  const HANDLE = 30;
  const textFont = size => `800 ${size}px system-ui, sans-serif`;
  function dimensions(item) {
    if (item.type === 'photo') return [item.size, item.size * item.ratio];
    if (item.type === 'sticker') return [item.size * 1.15, item.size * 1.15];
    cctx.font = textFont(item.size);
    return [cctx.measureText(item.content).width + 12, item.size * 1.2];
  }
  function drawItem(c, item) {
    c.save();
    c.translate(item.x, item.y); c.rotate(item.rot); c.globalAlpha = item.alpha;
    if (item.type === 'photo') {
      const [w, h] = dimensions(item);
      if (item.image) c.drawImage(item.image, -w / 2, -h / 2, w, h);
    } else {
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = item.type === 'text' ? textFont(item.size) : `${item.size}px sans-serif`;
      c.fillStyle = item.material ? material(c, item.material) : item.color;
      c.fillText(item.content, 0, 0);
    }
    c.restore();
  }
  // Coordonnées d'un point dans le repère de l'objet (sans sa rotation).
  function local(item, p) {
    const dx = p.x - item.x, dy = p.y - item.y, cos = Math.cos(item.rot), sin = Math.sin(item.rot);
    return { x: dx * cos + dy * sin, y: dy * cos - dx * sin };
  }
  function contains(item, p) {
    const q = local(item, p), [w, h] = dimensions(item);
    return Math.abs(q.x) <= w / 2 && Math.abs(q.y) <= h / 2;
  }
  // Poignées : ✕ en haut à gauche, ⤡ en bas à droite, gardées dans le canvas.
  function handles(item) {
    const [w, h] = dimensions(item), cos = Math.cos(item.rot), sin = Math.sin(item.rot);
    const clamp = (v, max) => Math.min(max - HANDLE, Math.max(HANDLE, v));
    const corner = (x, y) => ({ x: clamp(item.x + x * cos - y * sin, W), y: clamp(item.y + x * sin + y * cos, H) });
    return { remove: corner(-w / 2, -h / 2), resize: corner(w / 2, h / 2) };
  }
  function drawSelection(item) {
    const [w, h] = dimensions(item);
    ctx.save();
    ctx.translate(item.x, item.y); ctx.rotate(item.rot);
    ctx.setLineDash([14, 10]); ctx.lineWidth = 4; ctx.strokeStyle = '#8b5cf6';
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.restore();
    const { remove, resize } = handles(item);
    for (const [p, label, color] of [[remove, '✕', '#ff4d6d'], [resize, '⤡', '#8b5cf6']]) {
      ctx.save();
      ctx.beginPath(); ctx.arc(p.x, p.y, HANDLE, 0, 7); ctx.fillStyle = color; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '700 34px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(label, p.x, p.y + 2);
      ctx.restore();
    }
  }

  // ---------- Rendu ----------
  function drawPattern(c, kind) {
    c.fillStyle = c.strokeStyle = 'rgba(40,30,70,.28)';
    if (kind === 'dots')
      for (let y = 0, row = 0; y < H; y += 60, row++)
        for (let x = row % 2 * 30; x < W; x += 60) { c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); }
    if (kind === 'stripes') {
      c.lineWidth = 28;
      for (let x = -H; x < W; x += 80) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + H, 0); c.stroke(); }
    }
    if (kind === 'checker')
      for (let y = 0; y < H; y += 60) for (let x = y % 120; x < W; x += 120) c.fillRect(x, y, 60, 60);
    if (kind === 'hearts') {
      c.font = '34px serif'; c.textAlign = 'center';
      for (let y = 30, row = 0; y < H; y += 70, row++)
        for (let x = row % 2 * 40; x < W; x += 80) c.fillText('♥', x, y);
    }
    const emoji = { flowers: '🌼', nuggets: '🍗', flames: '🔥' }[kind];
    if (emoji) {
      c.font = '48px sans-serif'; c.textAlign = 'center'; c.fillStyle = '#000';
      for (let y = 40, row = 0; y < H; y += 90, row++)
        for (let x = row % 2 * 50; x < W; x += 100) c.fillText(emoji, x, y);
    }
    if (kind === 'gradient') {
      const g = c.createLinearGradient(100, 0, 700, H);
      g.addColorStop(0, '#ff7ac6aa'); g.addColorStop(.5, '#8b5cf6aa'); g.addColorStop(1, '#1fa2ffaa');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    }
    if (kind === 'galaxy') {
      c.fillStyle = '#140f33e6'; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 700; i++) {   // positions fixes : le motif ne scintille pas
        c.fillStyle = i % 9 ? '#ffffffcc' : '#ffb3ecdd';
        c.beginPath(); c.arc(i * 373 % W, (i * 631 + i * i * 7) % H, i % 13 ? 1.6 : 4, 0, 7); c.fill();
      }
    }
  }

  function render(withSelection = true) {
    const d = design(), product = state.product, clip = union(product);
    cctx.clearRect(0, 0, W, H);
    cctx.save();
    cctx.clip(clip);
    cctx.fillStyle = d.base;
    cctx.fillRect(0, 0, W, H);
    drawPattern(cctx, d.pattern);
    if (stroke && stroke.tool === 'eraser') {
      // La gomme enlève la peinture, jamais le fond.
      const tmp = stroke.preview.getContext('2d');
      tmp.clearRect(0, 0, W, H);
      tmp.drawImage(d.paint, 0, 0);
      tmp.globalCompositeOperation = 'destination-out';
      tmp.drawImage(strokeLayer, 0, 0);
      tmp.globalCompositeOperation = 'source-over';
      cctx.drawImage(stroke.preview, 0, 0);
    } else {
      cctx.drawImage(d.paint, 0, 0);
      if (stroke) {
        cctx.globalAlpha = stroke.alpha;
        cctx.drawImage(strokeLayer, 0, 0);
        cctx.drawImage(coreLayer, 0, 0);
        cctx.globalAlpha = 1;
      }
    }
    design().items.forEach(item => drawItem(cctx, item));
    // Léger reflet pour donner du volume
    const shine = cctx.createLinearGradient(100, 100, 700, 900);
    shine.addColorStop(0, '#ffffff40'); shine.addColorStop(.4, '#ffffff00'); shine.addColorStop(1, '#00000038');
    cctx.fillStyle = shine;
    cctx.fillRect(0, 0, W, H);
    cctx.restore();

    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.shadowColor = '#000a'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    ctx.drawImage(composed, 0, 0);
    ctx.restore();
    ctx.strokeStyle = '#00000055'; ctx.lineWidth = 3;
    product.parts.forEach(p => ctx.stroke(p));
    ctx.save(); product.details(ctx); ctx.restore();
    if (withSelection && state.selected) drawSelection(state.selected);
  }

  // ---------- Historique ----------
  const snapshot = d => ({ image: d.paint.getContext('2d').getImageData(0, 0, W, H), base: d.base, pattern: d.pattern,
    items: d.items.map(item => ({ ...item })) });
  function pushHistory() {
    const d = design();
    d.undo.push(snapshot(d));
    if (d.undo.length > HISTORY_MAX) d.undo.shift();
    d.redo.length = 0;
    d.lastFill = null;
    d.fresh = true;
    updateButtons();
  }
  function travel(from, to) {
    finishGesture();
    const d = design(), snap = d[from].pop();
    if (!snap) return;
    d[to].push(snapshot(d));
    SFX.play(from);
    d.paint.getContext('2d').putImageData(snap.image, 0, 0);
    d.base = snap.base; d.pattern = snap.pattern; d.items = snap.items;
    state.selected = null;
    d.lastFill = null;
    syncControls(); changed();
  }
  function updateButtons() {
    $('undo').disabled = !design().undo.length;
    $('redo').disabled = !design().redo.length;
  }
  function changed() { const d = design(); d.version = (d.version || 0) + 1; render(); updateButtons(); persist(); }

  // ---------- Dessin ----------
  const size = () => +$('size').value;
  const alpha = () => +$('opacity').value / 100;
  const currentColor = () => state.material ? MATERIALS[state.material].glow : $('rainbow').checked ? `hsl(${stroke ? stroke.hue : Math.random() * 360} 90% 58%)` : state.color;
  const mirrored = p => $('mirror').checked ? [p, { x: W - p.x, y: p.y }] : [p];

  function point(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
  }

  const SHAPES = {
    stars: { gap: 1.1, draw(c, x, y, s) {
      const r = s * (.35 + Math.random() * .35), turn = Math.random() * 6;
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const d = i % 2 ? r * .45 : r, a = turn + i * Math.PI / 5;
        c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      c.fill();
    } },
    bubbles: { gap: .7, draw(c, x, y, s) {
      const r = s * (.2 + Math.random() * .45);
      x += (Math.random() - .5) * s; y += (Math.random() - .5) * s;
      c.lineWidth = Math.max(2, r * .16);
      c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
      c.beginPath(); c.arc(x - r * .35, y - r * .35, r * .18, 0, 7); c.fill();
    } },
    beads: { gap: 1, draw(c, x, y, s) {
      c.beginPath(); c.arc(x, y, s * .45, 0, 7); c.fill();
      c.save(); c.fillStyle = '#ffffffbb';
      c.beginPath(); c.arc(x - s * .15, y - s * .15, s * .12, 0, 7); c.fill();
      c.restore();
    } }
  };

  function segment(a, b) {
    const tool = stroke.tool, s = size() * (stroke.pen ? .4 + b.pressure * 1.2 : 1);
    stroke.hue = (stroke.hue + Math.hypot(b.x - a.x, b.y - a.y) * .7) % 360;
    const color = tool === 'eraser' ? '#000' : currentColor();
    const paint = state.material && tool !== 'eraser' ? material(sctx, state.material) : color;
    const starts = mirrored(a), ends = mirrored(b);
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    starts.forEach((from, i) => {
      const to = ends[i];
      sctx.save();
      sctx.lineCap = sctx.lineJoin = 'round';
      sctx.strokeStyle = sctx.fillStyle = paint;
      if (tool === 'spray') {
        for (let n = 0; n < s * .9; n++) {
          const angle = Math.random() * Math.PI * 2, dist = Math.random() * s;
          sctx.fillRect(to.x + Math.cos(angle) * dist, to.y + Math.sin(angle) * dist, 2.4, 2.4);
        }
      } else if (SHAPES[tool]) {
        // Une forme tous les quelques pixels le long du trait.
        const step = Math.max(14, s * SHAPES[tool].gap);
        for (let t = stroke.next; t <= length; t += step) {
          const k = length ? t / length : 0;
          SHAPES[tool].draw(sctx, from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k, s);
        }
      } else {
        sctx.lineWidth = s;
        if (tool === 'marker') { sctx.lineCap = 'square'; sctx.lineWidth = s * .8; }
        if (tool === 'neon') { sctx.shadowColor = color; sctx.shadowBlur = s; sctx.lineWidth = s * .55; }
        sctx.beginPath(); sctx.moveTo(from.x, from.y); sctx.lineTo(to.x + .01, to.y); sctx.stroke();
        if (tool === 'neon') {
          kctx.lineCap = 'round'; kctx.strokeStyle = '#fff'; kctx.lineWidth = s * .18;
          kctx.beginPath(); kctx.moveTo(from.x, from.y); kctx.lineTo(to.x + .01, to.y); kctx.stroke();
        }
      }
      sctx.restore();
    });
    if (SHAPES[tool]) {
      const step = Math.max(14, s * SHAPES[tool].gap);
      while (stroke.next <= length) stroke.next += step;
      stroke.next -= length;
    }
  }

  function commit(draw) {
    pushHistory();
    const p = design().paint.getContext('2d');
    p.save(); draw(p); p.restore();
    changed();
  }

  const PLACING = ['sticker', 'text', 'move'];
  const inside = p => state.product.parts.some(part => cctx.isPointInPath(part, p.x, p.y));
  // Stickers, textes et remplissages rapportent au plus 45 XP par objet (les traits ne sont pas limités).
  function bonus(points) {
    const d = design();
    if ((d.bonus || 0) >= 45) return;
    d.bonus = (d.bonus || 0) + points;
    gain(points);
    persist();
  }
  const near = p => {   // le trait touche-t-il l'objet, épaisseur comprise ?
    const r = size();
    return [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([dx, dy]) => inside({ x: p.x + dx, y: p.y + dy }));
  };
  let drag = null;

  function place(pos) {
    const type = state.tool;
    const content = type === 'text' ? $('text').value.trim() : state.sticker;
    if (!content) return toast('Écris d\'abord ton texte');
    const base = { type, content, alpha: alpha(), rot: 0, color: currentColor(), material: state.material,
      size: type === 'text' ? Math.max(28, size() * 1.8) : Math.max(50, size() * 3) };
    pushHistory();
    const added = mirrored(pos).map(p => ({ ...base, x: p.x, y: p.y }));
    design().items.push(...added);
    state.selected = added[0];
    SFX.play('pop');
    changed();
    bonus(3);
  }

  function removeItem(item) {
    SFX.play('remove');
    pushHistory();
    design().items = design().items.filter(i => i !== item);
    state.selected = null;
    changed();
  }

  function startDrag(e, pos) {
    const selected = state.selected, near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) <= HANDLE * 1.4;
    let mode = 'move', item = null;
    if (selected) {
      const h = handles(selected);
      if (near(pos, h.remove)) return removeItem(selected);
      if (near(pos, h.resize)) { mode = 'resize'; item = selected; }
    }
    item ??= [...design().items].reverse().find(i => contains(i, pos));
    if (!item) {
      if (state.tool === 'move' || !inside(pos)) { state.selected = null; return render(); }
      return place(pos);
    }
    canvas.setPointerCapture(e.pointerId);
    state.selected = item;
    drag = { id: e.pointerId, mode, item, start: pos, from: { ...item }, moved: false };
    render();
  }

  function moveDrag(pos) {
    const { item, from, start, mode } = drag;
    if (!drag.moved) {
      if (Math.hypot(pos.x - start.x, pos.y - start.y) < 4) return;
      pushHistory();
      drag.moved = true;
    }
    if (mode === 'move') {
      // Le centre reste sur l'objet : impossible de perdre un sticker dans le vide.
      const next = { x: from.x + pos.x - start.x, y: from.y + pos.y - start.y };
      if (inside(next)) { item.x = next.x; item.y = next.y; }
    }
    else {
      const vector = p => [Math.hypot(p.x - from.x, p.y - from.y), Math.atan2(p.y - from.y, p.x - from.x)];
      const [d0, a0] = vector(start), [d1, a1] = vector(pos);
      item.size = Math.min(2000, Math.max(30, from.size * d1 / Math.max(d0, 1)));
      item.rot = from.rot + a1 - a0;
    }
    render();
  }

  canvas.addEventListener('pointerdown', e => {
    if (stroke || drag || e.button > 0) return;
    const pos = point(e), tool = state.tool;
    const hit = state.product.parts.find(part => cctx.isPointInPath(part, pos.x, pos.y));
    if (tool === 'eraser') {   // la gomme enlève aussi le sticker ou le texte touché
      const item = [...design().items].reverse().find(i => contains(i, pos));
      if (item) return removeItem(item);
    }
    if (tool === 'fill') {
      const signature = [state.product.parts.indexOf(hit), state.color, state.material, $('rainbow').checked, alpha(), $('mirror').checked].join();
      if (hit && design().lastFill === signature) return SFX.play('fill');   // déjà rempli pareil
      if (hit) commit(p => {
        p.globalAlpha = alpha();
        if (!state.product.model) {   // la coque : tout remplir, pour suivre un changement de modèle
          const area = new Path2D(hit);
          mirrored(pos).forEach(m => state.product.parts.filter(part => cctx.isPointInPath(part, m.x, m.y))
            .forEach(part => part !== hit && area.addPath(part)));
          p.clip(area);
        }
        if (state.material) p.fillStyle = material(p, state.material);
        else if ($('rainbow').checked) {
          const g = p.createLinearGradient(100, 100, 700, 900);
          for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, `hsl(${i * 55} 90% 58%)`);
          p.fillStyle = g;
        } else p.fillStyle = state.color;
        p.fillRect(0, 0, W, H);
      });
      if (hit) { design().lastFill = signature; SFX.play('fill'); bonus(3); }
      return;
    }
    if (PLACING.includes(tool)) return startDrag(e, pos);
    canvas.setPointerCapture(e.pointerId);
    sctx.clearRect(0, 0, W, H);
    kctx.clearRect(0, 0, W, H);
    const first = { ...pos, pressure: e.pressure };
    stroke = { id: e.pointerId, tool, painted: 0, next: 0, touched: near(pos), last: first, pen: e.pointerType === 'pen', hue: Math.random() * 360,
      alpha: tool === 'eraser' ? 1 : tool === 'marker' ? alpha() * .6 : alpha(),
      preview: tool === 'eraser' ? makeCanvas() : null };
    segment(first, first);
    SFX.strokeStart(tool, tool !== 'eraser' && state.material);
    render();
  });

  canvas.addEventListener('pointermove', e => {
    if (drag && e.pointerId === drag.id) return moveDrag(point(e));
    if (!stroke || e.pointerId !== stroke.id) return;
    const next = { ...point(e), pressure: e.pressure };
    segment(stroke.last, next);
    stroke.touched ||= near(next);
    SFX.strokeMove(Math.hypot(next.x - stroke.last.x, next.y - stroke.last.y));
    // Seuls les traits sur l'objet rapportent de l'XP.
    if (state.product.parts.some(part => cctx.isPointInPath(part, next.x, next.y)))
      stroke.painted += Math.hypot(next.x - stroke.last.x, next.y - stroke.last.y);
    stroke.last = next;
    render();
  });

  function endStroke(e) {
    if (drag && e.pointerId === drag.id) {
      const { moved } = drag;
      drag = null;
      if (moved) { SFX.play('drop'); changed(); }
      return;
    }
    if (!stroke || e.pointerId !== stroke.id) return;
    const done = stroke;
    SFX.strokeEnd();
    stroke = null;
    if (!done.touched) return render();   // rien sur l'objet : pas d'étape à annuler
    commit(p => {
      p.globalAlpha = done.alpha;
      if (done.tool === 'eraser') p.globalCompositeOperation = 'destination-out';
      p.drawImage(strokeLayer, 0, 0);
      p.drawImage(coreLayer, 0, 0);
    });
    if (done.tool !== 'eraser' && done.painted > 20) gain(Math.min(10, Math.ceil(done.painted / 80)));
  }
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);

  // ---------- Sauvegarde automatique (IndexedDB) ----------
  const db = new Promise(resolve => {
    try {
      const req = indexedDB.open('atelier-coques', 2);
      req.onupgradeneeded = () => {
        const names = req.result.objectStoreNames;
        if (!names.contains('designs')) req.result.createObjectStore('designs');
        if (!names.contains('gallery')) req.result.createObjectStore('gallery', { keyPath: 'id' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch { resolve(null); }
  });
  const timers = new Map();
  function persist() {
    const product = state.product, d = design(product);
    clearTimeout(timers.get(product.id));
    timers.set(product.id, setTimeout(async () => {
      const store = await db;
      if (!store) return;
      d.paint.toBlob(blob => {
        const write = store.transaction('designs', 'readwrite');
        write.onabort = () => toast('Mémoire pleine : dessin non sauvegardé');
        write.objectStore('designs').put({ blob, base: d.base, pattern: d.pattern,
          bonus: d.bonus, items: d.items.map(({ image, ...item }) => item) }, product.id);   // la photo est gardée en Blob
      });
    }, 0));   // sans attendre : le dernier trait doit survivre à une fermeture rapide
  }
  async function restore() {
    const store = await db;
    if (!store) return;
    await Promise.all(PRODUCTS.map(product => new Promise(resolve => {
      const req = store.transaction('designs').objectStore('designs').get(product.id);
      req.onerror = resolve;
      req.onsuccess = async () => {
        const saved = req.result;
        try {
          if (saved) {
            const d = design(product);
            d.base = saved.base; d.pattern = saved.pattern;
            d.items = saved.items || [];
            d.bonus = saved.bonus || 0;
            for (const item of d.items) if (item.blob) item.image = await createImageBitmap(item.blob).catch(() => null);
            if (saved.blob) d.paint.getContext('2d').drawImage(await createImageBitmap(saved.blob), 0, 0);
          }
        } catch {}   // une image abîmée ne doit pas empêcher de charger le reste
        resolve();
      };
    })));
  }

  // L'ancienne « coque 2 objectifs » est rangée dans Mes créations, pour ne rien perdre.
  async function migrate() {
    const store = await db;
    if (!store) return;
    const read = store.transaction('designs').objectStore('designs').get('phone-duo');
    const old = await new Promise(resolve => { read.onsuccess = () => resolve(read.result); read.onerror = () => resolve(); });
    if (!old?.blob) return;
    const thumb = makeCanvas(), c = thumb.getContext('2d');
    c.fillStyle = old.base; c.fillRect(200, 70, 400, 860);
    c.drawImage(await createImageBitmap(old.blob), 0, 0);
    const move = store.transaction(['designs', 'gallery'], 'readwrite');
    move.objectStore('gallery').put({ ...old, id: Date.now(), productId: 'phone-pro', model: 'generic2',
      name: 'Coque 2 objectifs', thumb: shrink(thumb) });
    move.objectStore('designs').delete('phone-duo');
  }

  // ---------- Galerie et 3D (utilisés par studio.js) ----------
  function shrink(source) {
    const small = Object.assign(document.createElement('canvas'), { width: 160, height: 200 });
    small.getContext('2d').drawImage(source, 0, 0, 160, 200);
    return small.toDataURL('image/png');
  }
  const copy = source => { const c = makeCanvas(); c.getContext('2d').drawImage(source, 0, 0); return c; };

  async function capture() {
    const product = state.product, d = design();
    const blob = await new Promise(resolve => d.paint.toBlob(resolve));
    render(false);
    const thumb = shrink(canvas);
    render();
    const model = product.model && PHONES.find(p => p.id === product.model);
    return { id: Date.now(), productId: product.id, model: product.model, thumb, blob, base: d.base, pattern: d.pattern,
      name: (model ? model.name : product.name) + ' · ' + new Date().toLocaleDateString('fr-FR'),
      items: d.items.map(({ image, ...item }) => item) };
  }

  async function apply(entry) {
    const index = PRODUCTS.findIndex(p => p.id === entry.productId);
    if (index < 0) return;
    const paint = await createImageBitmap(entry.blob);
    const items = await Promise.all((entry.items || []).map(async item =>
      item.blob ? { ...item, image: await createImageBitmap(item.blob) } : { ...item }));
    if (entry.model) chooseModel(entry.model);
    showProduct(PRODUCTS[index]);
    activate($('products'), $('products').children[index]);
    pushHistory();
    const d = design(), p = d.paint.getContext('2d');
    p.clearRect(0, 0, W, H); p.drawImage(paint, 0, 0);
    d.base = entry.base; d.pattern = entry.pattern; d.items = items;
    syncControls(); changed();
  }

  function scene() {
    render(false);
    const product = state.product;
    const front = makeCanvas(), f = front.getContext('2d');
    f.drawImage(composed, 0, 0);
    f.strokeStyle = '#00000055'; f.lineWidth = 3;
    product.parts.forEach(p => f.stroke(p));
    product.details(f);
    render();
    const silhouette = color => {
      const c = makeCanvas(), x = c.getContext('2d');
      x.fillStyle = color;
      product.parts.forEach(p => x.fill(p));
      return c;
    };
    return { front: copy(front), silhouette, productId: product.id };
  }

  // ---------- Modèle de téléphone ----------
  function chooseModel(id) {
    setPhoneModel(PRODUCTS[0], id);
    $('model').value = PRODUCTS[0].model;
    try { localStorage.setItem('atelier-modele', PRODUCTS[0].model); } catch {}
  }
  // Termine le geste en cours (deuxième doigt sur un bouton) avant de changer quoi que ce soit.
  function finishGesture() {
    if (drag) endStroke({ pointerId: drag.id });
    if (stroke) endStroke({ pointerId: stroke.id });
  }
  function disarmClear() {
    clearTimeout(clearTimer);
    $('clear').textContent = '🗑️';
  }
  function showProduct(product) {
    finishGesture();
    disarmClear();
    if (product !== state.product) {   // l'historique prend beaucoup de mémoire sur un téléphone
      const old = design();
      old.undo.length = old.redo.length = 0;
    }
    state.product = product; state.selected = null;
    $('modelPicker').hidden = !product.model;
    syncControls(); render(); updateButtons();
  }

  // ---------- Interface ----------
  let toastTimer, clearTimer;
  function toast(message, duration = 2000) {
    // Une fenêtre ouverte passe au-dessus de tout : le message doit être dedans.
    (document.querySelector('dialog[open]') || document.body).append($('toast'));
    $('toast').textContent = message;
    $('toast').classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $('toast').classList.remove('show'), duration);
  }
  const activate = (container, button) =>
    [...container.children].forEach(b => b.classList.toggle('active', b === button));

  function selectTool(tool) {
    state.tool = tool;
    if (!PLACING.includes(tool)) state.selected = null;
    $('movePanel').hidden = !PLACING.includes(tool);
    activate($('tools'), $('tools').querySelector(`[data-tool="${tool}"]`));
    $('stickerPanel').hidden = tool !== 'sticker';
    $('textPanel').hidden = tool !== 'text';
    const panel = tool === 'sticker' ? $('stickerPanel') : tool === 'text' ? $('textPanel') : null;
    panel?.scrollIntoView({ block: 'nearest' });
    render();
  }
  function syncControls() { $('base').value = design().base; $('pattern').value = design().pattern; }

  function addButtons(container, items, setup, onClick) {
    items.forEach((item, i) => {
      const b = document.createElement('button');
      setup(b, item);
      if (i === 0) b.classList.add('active');
      b.onclick = () => {
        if (isLocked(b.dataset.lock)) return lockedToast(b.dataset.lock);
        activate(container, b); onClick(item);
      };
      container.append(b);
    });
  }
  addButtons($('products'), PRODUCTS, (b, p) => {
    b.textContent = p.name;
    if (p.locked) b.dataset.lock = 'product:' + p.id;
  }, showProduct);
  $('model').append(...PHONES.map(p => new Option(p.name, p.id)));
  let savedModel;
  try { savedModel = localStorage.getItem('atelier-modele'); } catch {}
  chooseModel(savedModel || 'generic3');
  $('model').onchange = e => { chooseModel(e.target.value); state.selected = null; render(); SFX.play('pop'); };
  function setColor(color) {
    state.color = color; $('color').value = color; $('rainbow').checked = false;
    state.material = null; activate($('materials'), null);
    if (state.tool === 'eraser') selectTool('brush');
  }
  addButtons($('palette'), COLORS, (b, c) => { b.style.background = c; b.setAttribute('aria-label', 'Couleur ' + c); }, setColor);
  addButtons($('stickers'), STICKER_PACKS.flatMap((pack, i) => pack.map(emoji => ({ emoji, pack: i + 1 }))),
    (b, s) => { b.textContent = s.emoji; if (s.pack > 3) b.dataset.lock = 'stickers:' + s.pack; },
    s => state.sticker = s.emoji);
  addButtons($('materials'), Object.keys(MATERIALS), (b, key) => {
    b.dataset.lock = 'material:' + key;
    b.title = MATERIALS[key].name; b.setAttribute('aria-label', MATERIALS[key].name);
    b.innerHTML = `<canvas width="80" height="80"></canvas><small>${MATERIALS[key].name}</small>`;
    b.firstChild.getContext('2d').drawImage(texture(key), 200, 300, 240, 240, 0, 0, 80, 80);
  }, key => {
    state.material = key; $('rainbow').checked = false; activate($('palette'), null);
    if (!['brush', 'marker', 'spray', 'neon', 'stars', 'bubbles', 'beads', 'fill', 'text'].includes(state.tool)) selectTool('brush');
  });
  activate($('materials'), null);

  $('tools').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (isLocked(b.dataset.lock)) return lockedToast(b.dataset.lock);
    selectTool(b.dataset.tool);
  };
  $('rainbow').onclick = e => {
    if (isLocked('feature:rainbow')) { e.preventDefault(); return lockedToast('feature:rainbow'); }
    state.material = null; activate($('materials'), null);
  };
  $('delete').onclick = () => state.selected ? removeItem(state.selected) : toast('Touche d\'abord un objet');
  $('color').oninput = e => { setColor(e.target.value); activate($('palette'), null); };
  $('size').oninput = e => $('sizeOut').value = e.target.value;
  $('opacity').oninput = e => $('opacityOut').value = e.target.value;

  let pickingBase = false;   // un seul point d'historique par choix dans le sélecteur
  $('base').oninput = e => {
    if (!pickingBase) pushHistory();
    pickingBase = true;
    design().base = e.target.value; changed();
  };
  $('base').onchange = () => pickingBase = false;
  $('pattern').onchange = e => {
    const key = 'pattern:' + e.target.value;
    if (isLocked(key)) { syncControls(); return lockedToast(key); }
    pushHistory(); design().pattern = e.target.value; changed(); };

  $('photo').onchange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    let blob, image;
    try {
      const original = await createImageBitmap(file);
      // Réduite pour ne pas remplir la mémoire du téléphone.
      const scale = Math.min(1, 1200 / Math.max(original.width, original.height));
      const small = Object.assign(document.createElement('canvas'),
        { width: Math.round(original.width * scale), height: Math.round(original.height * scale) });
      small.getContext('2d').drawImage(original, 0, 0, small.width, small.height);
      blob = await new Promise(resolve => small.toBlob(resolve));
      image = await createImageBitmap(blob);
    } catch { return toast('Image illisible'); }
    const ratio = image.height / image.width;
    pushHistory();
    const item = { type: 'photo', blob, image, ratio, x: W / 2, y: H / 2, rot: 0, alpha: alpha(),
      size: Math.min(440, 600 / ratio) };
    design().items.push(item);
    selectTool('move');
    state.selected = item;
    SFX.play('pop');
    changed();
    bonus(3);
    toast('Glisse la photo, ⤡ pour l\'agrandir et la tourner');
  };

  $('undo').onclick = () => travel('undo', 'redo');
  $('redo').onclick = () => travel('redo', 'undo');
  $('clear').onclick = () => {
    const button = $('clear');
    if (button.textContent !== 'Sûr ?') {
      button.textContent = 'Sûr ?';
      clearTimer = setTimeout(() => button.textContent = '🗑️', 2500);
      return SFX.play('tick');
    }
    finishGesture();
    disarmClear();
    state.selected = null;
    SFX.play('clear');
    commit(p => { p.clearRect(0, 0, W, H); design().items = []; });
    toast('Dessin effacé (↶ pour le récupérer)');
  };
  // L'XP d'enregistrement ne compte qu'une fois par version du dessin.
  // Sur une page claude.ai, le téléchargement passe par la capacité « downloads ».
  // Ouvert depuis le menu des jeux, c'est le menu qui enregistre le fichier pour nous.
  const inHub = window.name === 'arcade-jeu';
  const hosted = !inHub && window.claude?.use?.('downloads');
  const saveViaHub = data => new Promise((resolve, reject) => {
    const answer = e => {
      if (e.source !== parent || e.data?.type !== 'arcade-saved') return;
      removeEventListener('message', answer);
      e.data.ok ? resolve() : reject(new Error('refusé'));
    };
    addEventListener('message', answer);
    parent.postMessage({ type: 'arcade-save', ...data }, '*');
  });
  $('save').onclick = () => { render(false); canvas.toBlob(async blob => {
    const filename = `ma-creation-${state.product.id}.png`;
    try {
      if (inHub) await saveViaHub({ filename, blob });
      else if (hosted) {
        const downloads = await hosted;
        if (!downloads) return toast('Enregistrement indisponible ici');
        await downloads.save({ filename, data: blob });
      } else {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = filename;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      }
      toast('Image enregistrée 🎉');
      SFX.play('save');
      if (design().fresh) { design().fresh = false; gain(20); }
    } catch { toast('Image non enregistrée'); }
  }); render(); };

  addEventListener('keydown', e => {
    if (e.target.type === 'text' || document.querySelector('dialog[open]')) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && state.selected) return removeItem(state.selected);
    if (!(e.ctrlKey || e.metaKey)) return;
    const key = e.key.toLowerCase();
    if (key === 'z') { e.preventDefault(); e.shiftKey ? $('redo').click() : $('undo').click(); }
    if (key === 'y') { e.preventDefault(); $('redo').click(); }
  });

  // ---------- Niveaux ----------
  const level = () => LEVELS.filter(l => state.xp >= l.xp).length;     // 1, 2, 3…
  const requiredLevel = key => LEVELS.findIndex(l => l.unlocks.includes(key)) + 1;
  const isLocked = key => !!key && requiredLevel(key) > level();
  const lockedToast = key => { SFX.play('locked'); toast(`🔒 Débloqué au niveau ${requiredLevel(key)} : continue à peindre !`); };

  function updateProgress() {
    const n = level(), current = LEVELS[n - 1].xp, next = LEVELS[n]?.xp;
    $('levelName').textContent = `Niv. ${n}`;
    $('xpBar').style.width = next ? `${(state.xp - current) / (next - current) * 100}%` : '100%';
    const gift = next && UNLOCK_NAMES[LEVELS[n].unlocks[0]];
    $('xpText').textContent = next ? `encore ${next - state.xp} XP → ${gift.startsWith('Matière') ? '🎁' : gift.split(' ')[0]}` : 'Tout débloqué 🏆';
    document.querySelectorAll('[data-lock]').forEach(el => el.classList.toggle('locked', isLocked(el.dataset.lock)));
    $('rainbow').parentElement.classList.toggle('locked', isLocked('feature:rainbow'));
    for (const option of $('pattern').options) {
      option.dataset.name ??= option.textContent;
      option.textContent = (isLocked('pattern:' + option.value) ? '🔒 ' : '') + option.dataset.name;
    }
    $('rewardList').replaceChildren(...LEVELS.slice(1).map((l, i) => {
      const li = document.createElement('li');
      li.className = i + 2 <= n ? 'done' : '';
      li.textContent = `${i + 2 <= n ? '✅' : '🔒'} Niveau ${i + 2} (${l.xp} XP) : ${l.unlocks.map(k => UNLOCK_NAMES[k]).join(', ')}`;
      return li;
    }));
  }
  function gain(points) {
    const before = level();
    state.xp += points;
    try { localStorage.setItem('atelier-xp', state.xp); } catch {}
    updateProgress();
    if (level() > before) celebrate(level());
    else SFX.play('xp');
  }
  function celebrate(n) {
    SFX.play('level');
    setTimeout(() => showGift(n), 700);
    for (let i = 0; i < 40; i++) {
      const bit = document.createElement('i');
      bit.className = 'confetti';
      bit.style.cssText = `left:${Math.random() * 100}vw;background:hsl(${Math.random() * 360} 90% 60%);animation-delay:${Math.random() * .5}s`;
      document.body.append(bit);
      setTimeout(() => bit.remove(), 2600);
    }
  }
  function showGift(n) {
    if (stroke || drag || $('ad').open) return setTimeout(() => showGift(n), 1000);
    const { unlocks } = LEVELS[n - 1];
    $('giftTitle').textContent = `Niveau ${n} !`;
    $('giftList').textContent = unlocks.map(k => UNLOCK_NAMES[k]).join(' + ');
    $('giftTry').onclick = () => {
      $('gift').close();
      const [kind, name] = unlocks[0].split(':');
      if (kind === 'pattern') {
        $('pattern').value = name;
        $('pattern').dispatchEvent(new Event('change'));
      } else {
        if (kind === 'stickers') selectTool('sticker');
        document.querySelector(`[data-lock="${unlocks[0]}"]`)?.click();
      }
    };
    if (!$('gift').open) $('gift').showModal();
  }
  $('level').onclick = () => $('rewards').showModal();
  try { state.xp = +localStorage.getItem('atelier-xp') || 0; } catch {}
  updateProgress();

  // Petit « clic » sur les boutons qui n'ont pas leur propre son.
  document.addEventListener('click', e => {
    const control = e.target.closest('button, input[type=checkbox], .file');
    if (control && !control.matches('.locked, #undo, #redo, #save, #clear, #delete, #sound')) SFX.play('tick');
  });
  const showSound = () => {
    $('sound').textContent = SFX.muted ? '🔇' : '🔊';
    $('sound').setAttribute('aria-pressed', String(!SFX.muted));
  };
  $('sound').onclick = () => { SFX.toggle(); showSound(); };
  showSound();

  // ---------- La pub de la petite sœur ----------
  const AD_DELAY = 15000;
  function showAd() {
    // Jamais en plein trait, pendant qu'on écrit, ni par-dessus une autre fenêtre.
    const busy = stroke || drag || document.hidden || document.querySelector('dialog[open]')
      || document.activeElement?.matches('input[type=text], select');
    if (busy) return setTimeout(showAd, 2000);
    $('ad').showModal();
    SFX.play('level');
  }
  setTimeout(showAd, AD_DELAY);
  $('ad').oncancel = e => e.preventDefault();   // Échap ne suffit pas : il faut le nugget !
  $('stopAd').onclick = () => {
    const box = $('stopAd').getBoundingClientRect();
    $('ad').close();
    const nugget = Object.assign(document.createElement('span'), { className: 'nugget', textContent: '🍗' });
    nugget.style.cssText = `left:${box.left + box.width / 2 - 28}px;top:${box.top - 20}px`;
    document.body.append(nugget);
    setTimeout(() => nugget.remove(), 1100);
    SFX.play('miam');
    toast('Miam ! Merci pour le nugget 😋');
  };

  window.ATELIER = { db, capture, apply, scene, toast };

  migrate().catch(() => {});
  restore().catch(() => {}).finally(() => { syncControls(); render(); updateButtons(); });
})();
