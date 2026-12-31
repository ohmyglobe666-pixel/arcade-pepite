// Matières, niveaux et récompenses.
(() => {
  // Une matière est une texture de la taille du canvas, générée une seule fois.
  function texture(paint) {
    const canvas = Object.assign(document.createElement('canvas'), { width: 800, height: 1000 });
    let seed = 7;   // hasard reproductible : la matière est la même après rechargement
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    paint(canvas.getContext('2d'), random);
    return canvas;
  }
  function gradient(c, stops, x1 = 800, y1 = 1000) {
    const g = c.createLinearGradient(0, 0, x1, y1);
    stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
    c.fillStyle = g;
    c.fillRect(0, 0, 800, 1000);
  }
  function veins(c, random, color, count, width) {
    c.strokeStyle = color;
    for (let i = 0; i < count; i++) {
      let x = random() * 800, y = random() * 1000;
      c.lineWidth = random() * width + .5;
      c.beginPath(); c.moveTo(x, y);
      for (let n = 0; n < 14; n++) c.lineTo(x += random() * 70 - 25, y += random() * 70 - 20);
      c.stroke();
    }
  }
  function sparkles(c, random, colors, count, size) {
    for (let i = 0; i < count; i++) {
      c.fillStyle = colors[i % colors.length];
      const x = random() * 800, y = random() * 1000, s = random() * size + 1;
      c.fillRect(x, y, s, s);
    }
  }

  window.MATERIALS = {
    glitter: { name: 'Paillettes', glow: '#ff7ac6', make: () => texture((c, r) => {
      gradient(c, ['#ff4fb0', '#b34dff']);
      sparkles(c, r, ['#fff', '#ffd1f0', '#ffe27a', '#7a1f8f'], 16000, 5);
    }) },
    gold: { name: 'Or', glow: '#ffd766', make: () => texture((c, r) => {
      gradient(c, ['#8a6414', '#ffe9a0', '#b8860b', '#fff4c2', '#a87b12', '#ffe08a', '#8a6414']);
      sparkles(c, r, ['#fff8d066', '#6b4a0a44'], 5000, 3);
    }) },
    marble: { name: 'Marbre', glow: '#e8e8f0', make: () => texture((c, r) => {
      gradient(c, ['#f7f7f5', '#dcdce2', '#f4f2ee']);
      veins(c, r, '#6d6d7a66', 70, 4); veins(c, r, '#3b3b4788', 25, 2);
    }) },
    holo: { name: 'Holographique', glow: '#8ff5ff', make: () => texture((c, r) => {
      gradient(c, ['#ff9ee5', '#9ee7ff', '#c4ffb0', '#fff3a0', '#c9a0ff', '#8ff5ff', '#ffb0c8', '#a0c4ff'], 500, 1000);
      sparkles(c, r, ['#ffffffcc'], 2500, 4);
    }) },
    wood: { name: 'Bois', glow: '#c8894a', make: () => texture((c, r) => {
      gradient(c, ['#a8692f', '#8b5122', '#b4763a'], 800, 0);
      for (let x = 0; x < 800; x += 9) {
        c.strokeStyle = r() < .5 ? '#4a250b66' : '#e3ab6c44'; c.lineWidth = r() * 5 + 1;
        c.beginPath(); c.moveTo(x, 0);
        c.bezierCurveTo(x + r() * 40 - 20, 330, x + r() * 40 - 20, 660, x + r() * 24 - 12, 1000);
        c.stroke();
      }
    }) },
    lava: { name: 'Lave', glow: '#ff6a00', make: () => texture((c, r) => {
      gradient(c, ['#2a0b06', '#140404', '#300d05']);
      c.shadowColor = '#ff3c00'; c.shadowBlur = 14;
      veins(c, r, '#ff5a00', 90, 7); veins(c, r, '#ffd23f', 35, 3);
    }) },
    candy: { name: 'Bonbon', glow: '#ff5c8a', make: () => texture(c => {
      c.fillStyle = '#fff5f8'; c.fillRect(0, 0, 800, 1000);
      const colors = ['#ff4d79', '#3fd0c9', '#ffc53d'];
      c.lineWidth = 16;
      for (let x = -1000, i = 0; x < 800; x += 32, i++) {
        c.strokeStyle = colors[i % 3]; c.beginPath(); c.moveTo(x, 1000); c.lineTo(x + 1000, 0); c.stroke();
      }
    }) },
    leopard: { name: 'Léopard', glow: '#e8a33d', make: () => texture((c, r) => {
      gradient(c, ['#e9ae52', '#d8933a', '#efbd66']);
      for (let y = 0; y < 1000; y += 46) for (let x = 0; x < 800; x += 46) {
        const cx = x + r() * 24, cy = y + r() * 24, size = 9 + r() * 8;
        c.fillStyle = '#a35d1c'; c.beginPath(); c.arc(cx, cy, size * .7, 0, 7); c.fill();
        c.strokeStyle = '#2b1606'; c.lineWidth = 6; c.lineCap = 'round';
        for (let k = 0, a = r() * 6; k < 3; k++, a += 2.1) { c.beginPath(); c.arc(cx, cy, size, a, a + 1.3); c.stroke(); }
      }
    }) },
    space: { name: 'Cosmos', glow: '#8a5cff', make: () => texture((c, r) => {
      gradient(c, ['#0b0826', '#3a1470', '#0e3a78', '#0b0826', '#5a1660']);
      sparkles(c, r, ['#fff', '#ffffff99', '#9ee7ff', '#ffb3ec'], 3500, 3);
      c.shadowColor = '#fff'; c.shadowBlur = 12; sparkles(c, r, ['#fff'], 130, 6);
    }) },
    chrome: { name: 'Chrome', glow: '#cfe3ff', make: () => texture(c => {
      gradient(c, ['#eef4fb', '#6f7c8e', '#fdfdff', '#8e9aab', '#e6eefa', '#4f5a6b', '#f7faff', '#7d899b',
        '#eef4fb', '#66728a', '#ffffff'], 260, 1000);
    }) },
    diamond: { name: 'Diamant', glow: '#bdf3ff', make: () => texture((c, r) => {
      const shades = ['#e8fbff', '#a9e6ff', '#cfd8ff', '#ffffff', '#7fd4f0', '#f3e4ff'];
      for (let y = 0; y < 1000; y += 34) for (let x = 0; x < 800; x += 34) {
        for (const points of [[x, y, x + 34, y, x, y + 34], [x + 34, y, x + 34, y + 34, x, y + 34]]) {
          c.fillStyle = shades[Math.floor(r() * shades.length)]; c.beginPath();
          c.moveTo(points[0], points[1]); c.lineTo(points[2], points[3]); c.lineTo(points[4], points[5]); c.fill();
        }
      }
      sparkles(c, r, ['#fff'], 900, 5);
    }) },
    nugget: { name: 'Nugget', glow: '#f2a93b', make: () => texture((c, r) => {
      gradient(c, ['#d98a2b', '#c97a1f', '#e0983a']);
      sparkles(c, r, ['#f7c35c', '#a85f12', '#ffdc85', '#8a4a0c'], 9000, 9);
    }) },
    slime: { name: 'Slime', glow: '#8cff4f', make: () => texture((c, r) => {
      gradient(c, ['#8ef23c', '#3fc41f', '#a6ff5c']);
      for (let i = 0; i < 700; i++) {
        const x = r() * 800, y = r() * 1000, s = r() * 14 + 3;
        c.fillStyle = '#1f8a1055'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill();
        c.fillStyle = '#eaffd0cc'; c.beginPath(); c.arc(x - s * .3, y - s * .35, s * .28, 0, 7); c.fill();
      }
    }) },
    party: { name: 'Fête', glow: '#ff4fd8', make: () => texture((c, r) => {
      gradient(c, ['#ff3b6b', '#ffb02e', '#ffe93b', '#3ddc6b', '#2fc4ff', '#6c5cff', '#ff4fd8']);
      sparkles(c, r, ['#fff', '#fff8b0', '#ffffff99'], 9000, 6);
    }) }
  };

  // Tout ce qui n'apparaît pas ici est disponible dès le début.
  // Chaque niveau : XP nécessaire et ce qu'il débloque (clés « genre:nom »).
  window.LEVELS = [
    { xp: 0, unlocks: [] },
    { xp: 30, unlocks: ['tool:stars', 'stickers:4'] },
    { xp: 80, unlocks: ['material:candy', 'pattern:flowers'] },
    { xp: 150, unlocks: ['product:skate', 'tool:bubbles'] },
    { xp: 240, unlocks: ['material:leopard', 'pattern:nuggets'] },
    { xp: 360, unlocks: ['product:tablet', 'material:space'] },
    { xp: 500, unlocks: ['tool:beads', 'stickers:5', 'pattern:flames'] },
    { xp: 700, unlocks: ['product:bottle', 'material:chrome'] },
    { xp: 1000, unlocks: ['material:diamond', 'material:nugget'] },
    { xp: 1300, unlocks: ['product:pencilcase', 'material:slime'] },
    { xp: 1700, unlocks: ['material:party', 'stickers:6'] }
  ];
  window.UNLOCK_NAMES = {
    'tool:stars': '🌟 Pinceau étoiles', 'tool:bubbles': '🫧 Pinceau bulles', 'tool:beads': '📿 Pinceau perles',
    'pattern:flowers': '🌼 Motif fleurs', 'pattern:nuggets': '🍗 Motif nuggets', 'pattern:flames': '🔥 Motif flammes',
    'product:skate': '🛹 Skateboard', 'product:tablet': '📲 Coque de tablette', 'product:bottle': '🧴 Gourde',
    'product:pencilcase': '✏️ Trousse', 'stickers:6': '🎉 8 stickers fête',
    'stickers:4': '🍗 8 stickers miam', 'stickers:5': '🦖 8 stickers légendaires',
    ...Object.fromEntries(Object.entries(MATERIALS).map(([k, m]) => ['material:' + k, 'Matière ' + m.name.toLowerCase()]))
  };
  window.STICKER_PACKS = [
    ['⭐', '❤️', '🌸', '🌈', '🔥', '⚡', '🦋', '🐱'],
    ['🦄', '🍓', '👑', '💎', '🎵', '🐶', '🌙', '☁️'],
    ['🐉', '👽', '🚀', '🏆', '💀', '🦊', '🪐', '🍀'],
    ['🍗', '🍕', '🍔', '🍟', '🍩', '🍦', '🍭', '🧋'],
    ['🦖', '🦈', '🐼', '🦁', '👻', '🤖', '🎃', '🧸'],
    ['🎉', '🎈', '🎂', '🎁', '🥳', '🪩', '🍾', '🎊']
  ];
})();
