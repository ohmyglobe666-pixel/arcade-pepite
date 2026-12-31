// Petits dessins et effets partagés par les jeux récents.
window.Kit = (() => {
  const INK = '#12061f', TAU = Math.PI * 2;
  const paint = (c, fill, line) => { c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } };
  const disc = (c, x, y, r, fill, line = 3) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); paint(c, fill, line); };
  const oval = (c, x, y, rx, ry, fill, line = 3) => { c.beginPath(); c.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), 0, 0, TAU); paint(c, fill, line); };
  const box = (c, x, y, w, h, fill, r = 8, line = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); paint(c, fill, line); };
  const poly = (c, points, fill, line = 3) => { c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); paint(c, fill, line); };
  const line = (c, a, b, color, width) => { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineCap = 'round'; c.lineWidth = width; c.strokeStyle = color; c.stroke(); };
  function eyes(c, x, y, gap, r, look = 0) { for (const s of [-1, 1]) { disc(c, x + s * gap, y, r, '#fff', 2); disc(c, x + s * gap + look * r * .35, y + r * .1, r * .5, INK, 0); } }
  // Éclats et petits textes qui montent.
  function fx() {
    let bits = [], words = [];
    return {
      clear() { bits = []; words = []; },
      burst(x, y, color, n = 10, speed = 160) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = speed * (.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, t: .5 + Math.random() * .3, color }); } },
      say(x, y, text, color = '#fff', size = 22) { words.push({ x, y, text, color, size, t: .9 }); },
      step(dt) {
        for (const b of bits) { b.t -= dt; b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
        for (const w of words) { w.t -= dt; w.y -= 40 * dt; }
        bits = bits.filter(b => b.t > 0); words = words.filter(w => w.t > 0);
      },
      draw(c, game) {
        for (const b of bits) { c.globalAlpha = Math.min(1, b.t * 2); c.fillStyle = b.color; c.fillRect(b.x - 3, b.y - 3, 6, 6); }
        c.globalAlpha = 1;
        for (const w of words) game.text(w.text, w.x, w.y, w.size, w.color);
      }
    };
  }
  return { INK, TAU, disc, oval, box, poly, line, eyes, fx };
})();
