// Chaque objet : des zones peignables (parts) et des détails dessinés par-dessus (details).
// Coordonnées dans un canvas de 800 × 1000.
(() => {
  const rr = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
  const circle = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, Math.PI * 2); return p; };
  const svg = d => new Path2D(d);

  function shape(ctx, path, fill, stroke, width = 3) {
    if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(path); }
  }
  function lens(ctx, x, y, r) {
    shape(ctx, circle(x, y, r), '#2b2b33', '#9a9aa6', 6);
    shape(ctx, circle(x, y, r * .62), '#0b0d18');
    shape(ctx, circle(x - r * .2, y - r * .22, r * .16), '#8fb4ff99');
  }

  window.PRODUCTS = [
    { id: 'phone-pro', name: '📱 Coque' },   // forme donnée par models.js
    {
      id: 'earbuds-case', name: '🎧 Boîtier écouteurs',
      parts: [
        svg('M150 440 L150 390 C150 270 240 230 400 230 C560 230 650 270 650 390 L650 440 Z'),
        svg('M150 452 L650 452 L650 600 C650 730 560 780 400 780 C240 780 150 730 150 600 Z')
      ],
      details(ctx) {
        shape(ctx, rr(360, 438, 80, 24, 12), '#c9c9d2', '#77778a');
        shape(ctx, circle(400, 540, 8), '#7ee787', '#00000066');
      }
    },
    {
      id: 'earbuds', name: '🎵 Écouteurs',
      parts: [
        svg('M250 250 C160 250 110 320 125 400 C135 455 180 490 225 490 L225 720 C225 765 305 765 305 720 L305 470 C360 440 385 390 370 340 C355 285 315 250 250 250 Z'),
        svg('M550 250 C640 250 690 320 675 400 C665 455 620 490 575 490 L575 720 C575 765 495 765 495 720 L495 470 C440 440 415 390 430 340 C445 285 485 250 550 250 Z')
      ],
      details(ctx) {
        for (const x of [320, 480]) {
          const p = new Path2D(); p.ellipse(x, 350, 27, 48, x < 400 ? -.4 : .4, 0, Math.PI * 2);
          shape(ctx, p, '#30303a', '#9a9aa6', 5);
        }
        for (const x of [243, 513]) shape(ctx, rr(x, 710, 44, 16, 8), '#9a9aa6');
      }
    },
    {
      id: 'headphones', name: '🎧 Casque audio',
      parts: [
        svg('M140 560 C110 250 240 130 400 130 C560 130 690 250 660 560 L585 560 C605 300 520 210 400 210 C280 210 195 300 215 560 Z'),
        rr(90, 510, 190, 310, 90),
        rr(520, 510, 190, 310, 90)
      ],
      details(ctx) {
        shape(ctx, rr(262, 545, 48, 240, 24), '#34313f', '#1c1a24');
        shape(ctx, rr(490, 545, 48, 240, 24), '#34313f', '#1c1a24');
      }
    },
    {
      id: 'watch', name: '⌚ Montre',
      parts: [
        svg('M300 60 L500 60 L520 310 L280 310 Z'),
        rr(230, 300, 340, 400, 95),
        svg('M280 690 L520 690 L500 940 L300 940 Z')
      ],
      details(ctx) {
        shape(ctx, rr(268, 340, 264, 320, 62), '#0e0e14', '#55556a', 6);
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '600 76px system-ui, sans-serif'; ctx.fillText('10:09', 400, 500);
        shape(ctx, rr(570, 420, 24, 90, 10), '#9a9aa6');
        for (const y of [760, 805, 850]) shape(ctx, circle(400, y, 10), '#00000066');
      }
    },
    {
      id: 'gamepad', name: '🎮 Manette',
      parts: [svg('M250 320 C300 300 340 340 400 340 C460 340 500 300 550 320 C660 335 705 430 735 570 C765 710 750 790 690 790 C630 790 590 670 530 650 L270 650 C210 670 170 790 110 790 C50 790 35 710 65 570 C95 430 140 335 250 320 Z')],
      details(ctx) {
        shape(ctx, svg('M225 420h40v40h40v40h-40v40h-40v-40h-40v-40h40z'), '#24222c');
        for (const [x, y, c] of [[575, 430, '#f4c542'], [535, 470, '#4d8dff'], [615, 470, '#ff5d5d'], [575, 510, '#4cc26b']])
          shape(ctx, circle(x, y, 21), c, '#00000066');
        for (const x of [320, 480]) {
          shape(ctx, circle(x, 565, 48), '#24222c');
          shape(ctx, circle(x, 565, 31), '#4a4758');
        }
      }
    },
    {
      id: 'skate', name: '🛹 Skateboard', locked: true,
      parts: [rr(270, 40, 260, 920, 130)],
      details(ctx) {
        for (const y of [190, 760]) for (const x of [368, 432]) for (const dy of [0, 50])
          shape(ctx, circle(x, y + dy, 9), '#9a9aa6', '#33333d', 3);
      }
    },
    {
      id: 'tablet', name: '📲 Tablette', locked: true,
      parts: [rr(90, 80, 620, 840, 55)],
      details(ctx) {
        shape(ctx, rr(122, 112, 130, 130, 34), '#00000033', '#00000055');
        lens(ctx, 187, 177, 38);
      }
    },
    {
      id: 'bottle', name: '🧴 Gourde', locked: true,
      parts: [svg('M335 170 L465 170 C465 230 560 240 560 330 L560 880 C560 930 530 950 480 950 L320 950 C270 950 240 930 240 880 L240 330 C240 240 335 230 335 170 Z')],
      details(ctx) {
        shape(ctx, rr(325, 85, 150, 90, 18), '#34313f', '#9a9aa6', 4);
        shape(ctx, rr(370, 50, 60, 45, 16), '#34313f', '#9a9aa6', 4);
      }
    }
  ];
  PRODUCTS.push({
    id: 'pencilcase', name: '✏️ Trousse', locked: true,
    parts: [rr(75, 320, 650, 360, 130)],
    details(ctx) {
      ctx.save(); ctx.setLineDash([10, 8]); ctx.strokeStyle = '#3a3a44'; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(130, 390); ctx.lineTo(670, 390); ctx.stroke(); ctx.restore();
      shape(ctx, rr(625, 376, 36, 28, 8), '#c9c9d2', '#55556a');
      shape(ctx, rr(645, 398, 20, 70, 10), '#c9c9d2', '#55556a');
    }
  });

  setPhoneModel(PRODUCTS[0], 'generic3');
})();
