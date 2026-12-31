// Modèles de téléphone. Les formes et les objectifs sont approximatifs :
// ils servent à décorer à l'écran, pas à fabriquer une coque au millimètre.
(() => {
  const rr = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
  const circle = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); return p; };
  function shape(ctx, path, fill, stroke, width = 3) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(path); }
  }
  function lens(ctx, x, y, r) {
    shape(ctx, circle(x, y, r), '#2b2b33', '#9a9aa6', 6);
    shape(ctx, circle(x, y, r * .62), '#0b0d18');
    shape(ctx, circle(x - r * .2, y - r * .22, r * .16), '#8fb4ff99');
  }
  const flash = (ctx, x, y) => shape(ctx, circle(x, y, 13), '#fff3c4', '#777');
  const bump = (ctx, x, y, w, h, r) => shape(ctx, rr(x, y, w, h, r), '#00000033', '#00000055');

  // Blocs photo : (ctx, bord gauche, bord haut, largeur de la coque)
  const CAMERAS = {
    triple(c, x, y) {                    // iPhone Pro
      bump(c, x + 28, y + 28, 205, 215, 50);
      lens(c, x + 88, y + 88, 44); lens(c, x + 88, y + 184, 44); lens(c, x + 178, y + 136, 44);
      flash(c, x + 181, y + 64);
    },
    diagonal(c, x, y) {                  // iPhone 13, 14, 15
      bump(c, x + 30, y + 30, 180, 185, 50);
      lens(c, x + 83, y + 84, 42); lens(c, x + 157, y + 161, 42);
      flash(c, x + 162, y + 74);
    },
    square2(c, x, y) {                   // iPhone 11
      bump(c, x + 30, y + 30, 175, 185, 50);
      lens(c, x + 84, y + 80, 39); lens(c, x + 84, y + 166, 39);
      flash(c, x + 160, y + 82);
    },
    pill(c, x, y) {                      // iPhone 16
      bump(c, x + 32, y + 32, 100, 200, 50);
      lens(c, x + 82, y + 84, 37); lens(c, x + 82, y + 180, 37);
      flash(c, x + 170, y + 132);
    },
    line(c, x, y) {                      // Samsung Galaxy
      for (const dy of [78, 170, 262]) lens(c, x + 75, y + dy, 36);
      flash(c, x + 150, y + 78);
    },
    ultra(c, x, y) {                     // Samsung Ultra
      for (const dy of [78, 180, 282]) lens(c, x + 72, y + dy, 42);
      lens(c, x + 166, y + 180, 26); lens(c, x + 166, y + 262, 26);
      flash(c, x + 166, y + 92);
    },
    bar(c, x, y, w) {                    // Google Pixel
      shape(c, rr(x, y + 100, w, 130, 8), '#3a3a44', '#9a9aa6', 4);
      shape(c, rr(x + 45, y + 122, 215, 86, 43), '#14141c');
      lens(c, x + 102, y + 165, 31); lens(c, x + 196, y + 165, 31);
      flash(c, x + w - 80, y + 165);
    },
    block(c, x, y) {                     // Xiaomi Redmi Note
      bump(c, x + 26, y + 26, 205, 225, 30);
      lens(c, x + 90, y + 90, 46); lens(c, x + 90, y + 190, 46); lens(c, x + 182, y + 140, 26);
      flash(c, x + 182, y + 62);
    }
  };

  const model = (id, name, camera, width, radius) => ({ id, name, camera, width, radius });
  window.PHONES = [
    model('generic3', 'Autre (3 objectifs)', 'triple', 410, 70),
    model('generic2', 'Autre (2 objectifs)', 'pill', 400, 58),
    model('ip11', 'iPhone 11', 'square2', 441, 66),
    model('ip13', 'iPhone 13', 'diagonal', 429, 70),
    model('ip14', 'iPhone 14', 'diagonal', 429, 70),
    model('ip14pro', 'iPhone 14 Pro', 'triple', 426, 72),
    model('ip15', 'iPhone 15', 'diagonal', 427, 74),
    model('ip15promax', 'iPhone 15 Pro Max', 'triple', 423, 72),
    model('ip16', 'iPhone 16', 'pill', 429, 74),
    model('ip16pro', 'iPhone 16 Pro', 'triple', 420, 74),
    model('s23', 'Samsung Galaxy S23', 'line', 426, 56),
    model('s24', 'Samsung Galaxy S24', 'line', 423, 58),
    model('s24ultra', 'Samsung Galaxy S24 Ultra', 'ultra', 429, 24),
    model('a15', 'Samsung Galaxy A15', 'line', 421, 46),
    model('redmi13', 'Xiaomi Redmi Note 13', 'block', 410, 50),
    model('pixel8', 'Google Pixel 8', 'bar', 413, 62)
  ];

  // Donne à la coque la forme du modèle choisi (le dessin, lui, est conservé).
  window.setPhoneModel = (product, id) => {
    const m = PHONES.find(p => p.id === id) || PHONES[0];
    const x = 400 - m.width / 2, y = 60;
    product.model = m.id;
    product.parts = [rr(x, y, m.width, 880, m.radius)];
    product.details = ctx => CAMERAS[m.camera](ctx, x, y, m.width);
  };
})();
