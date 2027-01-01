// Tous les dessins du jeu : icônes, zombies, chiens, boss et survivants. Rien que du code.
window.ART = (() => {
  const TAU = Math.PI * 2, INK = '#12061f';
  const canvas = (w, h = w) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
  const mix = (hex, to, k) => {   // éclaircit (to = 255) ou assombrit (to = 0) une couleur #rrggbb
    const n = parseInt(hex.slice(1), 16);
    return '#' + [16, 8, 0].map(s => Math.round(((n >> s) & 255) * (1 - k) + to * k).toString(16).padStart(2, '0')).join('');
  };
  const light = (hex, k = .35) => mix(hex, 255, k), dark = (hex, k = .35) => mix(hex, 0, k);

  /* ---------- Icônes (cadre 100 × 100) ---------- */
  const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const star = (x, y, n, a, b) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const r = i % 2 ? b : a, t = i * Math.PI / n - Math.PI / 2; return `${(x + Math.cos(t) * r).toFixed(1)} ${(y + Math.sin(t) * r).toFixed(1)}`; }).join('L') + 'Z';
  const ICONS = {
    blaster: [['M20 54h24l-8 36H14Z', '#7a4a2a'], ['M6 30h66q8 0 8 8v18H10q-4 0-4-6Z', '#64748b'], ['M12 34h56v8H12Z', '#cbd5e1'], ['M78 34h16v18H78Z', '#334155'], [ring(60, 49, 6), '#22d3ee'], ['M42 56h14q0 16-14 16Z', '#475569'], ['M26 22h22v8H26Z', '#ef4444']],
    scies: [[star(50, 50, 10, 47, 34), '#cbd5e1'], [ring(50, 50, 26), '#94a3b8'], [ring(50, 50, 14), '#ef4444'], [ring(50, 50, 5), '#1f2937']],
    boomerang: [['M12 20q5-13 19-9q52 13 59 63q2 15-13 15q-11 0-14-14q-7-27-39-35q-17-6-12-20Z', '#c2803a'], ['M20 19l13 5-5 12-14-5ZM72 68l15-3 2 13-15 3Z', '#ef4444'], ['M38 24q30 12 36 40l-8 1q-7-22-32-33Z', '#e8b36b']],
    foudre: [['M60 4L18 57h25l-10 40 48-60H55Z', '#facc15'], ['M57 14L31 50h13Z', '#fef9c3']],
    molotov: [['M40 38h20v10q16 8 16 26v14q0 8-9 8H33q-9 0-9-8V74q0-18 16-26Z', '#22a35a'], ['M30 68h40v16H30Z', '#fef3c7'], ['M43 26h14v14H43Z', '#86efac'], ['M38 24h24v7H38Z', '#e5e7eb'], ['M52 1q22 16 9 28q-6 6-14 1q-10-8 2-16q-2 8 4 8q5-6-1-21Z', '#fb923c'], ['M52 16q8 6 3 12q-7 3-8-3q1-5 5-9Z', '#fde047']],
    drone: [[ring(19, 28, 15), '#94a3b8'], [ring(81, 28, 15), '#94a3b8'], ['M16 30l26 18-7 9-26-18ZM84 30L58 48l7 9 26-18Z', '#475569'], ['M28 46q22-18 44 0l6 20-18 18H40L22 66Z', '#3b82f6'], [ring(50, 62, 12), '#0f172a'], [ring(50, 62, 6), '#22d3ee'], ['M16 26h6v4h-6ZM78 26h6v4h-6Z', '#1f2937']],
    aura: [[ring(50, 50, 44), '#6d28d9'], [ring(50, 50, 33), '#8b5cf6'], [star(50, 50, 8, 30, 14), '#ddd6fe'], [ring(50, 50, 9), '#fff']],
    missile: [['M50 3q24 24 19 60H31Q26 27 50 3Z', '#e2e8f0'], ['M31 48L10 80l23-4ZM69 48l21 32-23-4Z', '#dc2626'], ['M34 62h32v10H34Z', '#475569'], ['M40 72h20q4 14-10 27q-14-13-10-27Z', '#fb923c'], ['M45 72h10q2 8-5 16q-7-8-5-16Z', '#fde047'], [ring(50, 33, 10), '#38bdf8'], ['M50 3q10 10 14 20H36q4-10 14-20Z', '#dc2626']],
    multi: [['M44 94V40H32l18-32 18 32H56v54Z', '#facc15'], ['M22 90L14 46l-10 3 9-28 21 18-9 2 7 47Z', '#fb923c'], ['M78 90l8-44 10 3-9-28-21 18 9 2-7 47Z', '#fb923c']],
    arriere: [['M40 6h20v50h18L50 94 22 56h18Z', '#fb923c'], ['M46 10h6v50h-6Z', '#fed7aa']],
    cotes: [['M5 50l30-27v15h30V23l30 27-30 27V62H35v15Z', '#fb923c'], ['M22 45h56v5H22Z', '#fed7aa']],
    perce: [[ring(56, 54, 40), '#f1f5f9'], [ring(56, 54, 27), '#ef4444'], [ring(56, 54, 14), '#f1f5f9'], ['M4 8l18 1 40 36 9-8 1 30-30-1 9-9L11 25Z', '#facc15']],
    ricochet: [['M6 30l14-12 28 32 16-22-10-7 40-12-4 42-11-9-30 44Z', '#4ade80'], [ring(16, 76, 9), '#facc15']],
    givre: [['M44 4h12v26l23-13 6 10-23 14 23 13-6 11-23-13v40H44V52L21 65l-6-11 23-13-23-14 6-10 23 13Z', '#a5f3fc'], [ring(50, 41, 9), '#fff']],
    brasier: [['M52 3q36 29 31 58q-5 36-33 36T18 61q0-19 17-33q0 17 10 19Q37 27 52 3Z', '#f97316'], ['M52 40q22 18 19 36q-4 18-21 18t-21-16q0-15 13-24q0 10 7 11q-3-12 3-25Z', '#facc15'], ['M50 68q10 9 8 17q-3 8-8 8t-8-8q0-9 8-17Z', '#fef9c3']],
    critique: [[star(50, 50, 9, 48, 28), '#ef4444'], [star(50, 50, 9, 30, 18), '#facc15'], ['M45 30h10l-2 26h-6ZM45 62h10v10H45Z', '#7f1d1d']],
    cadence: [['M40 3h20v12H40ZM76 18l9 9-8 8-9-9Z', '#94a3b8'], [ring(50, 56, 40), '#ef4444'], [ring(50, 56, 30), '#f8fafc'], ['M46 32h9v24l18 11-5 8-22-14Z', '#1f2937']],
    degats: [['M64 4h32v32L52 80 20 48Z', '#cbd5e1'], ['M88 12v12L48 64l-6-6Z', '#f8fafc'], ['M12 46l12-6 36 36-6 12Z', '#facc15'], ['M22 66l12 12-16 18-14-14Z', '#7a4a2a']],
    basket: [['M10 70V28q16 12 30 4l18 22q34 0 36 20v8H10Z', '#2563eb'], ['M8 74h86v10q0 10-12 10H18q-10 0-10-10Z', '#f8fafc'], ['M42 42l-9 11 6 4 9-10ZM53 54l-9 11 6 4 9-10Z', '#f8fafc'], ['M10 60h22v10H10Z', '#ef4444']],
    aimant: [['M12 12h28v40a10 10 0 0 0 20 0V12h28v40a38 38 0 0 1-76 0Z', '#dc2626'], ['M12 12h28v20H12ZM60 12h28v20H60Z', '#e2e8f0']],
    coeur: [['M50 92C16 68 5 50 7 33C11 8 40 6 50 28C60 6 89 8 93 33C95 50 84 68 50 92Z', '#f43f5e'], ['M20 32q3-13 17-12q-12 4-13 17Z', '#fecdd3']],
    regen: [['M34 6h32v28h28v32H66v28H34V66H6V34h28Z', '#22c55e'], ['M40 14h8v26H14v-6h26Z', '#bbf7d0']],
    vampire: [['M50 4q36 42 34 62q-4 31-34 31T16 66Q14 46 50 4Z', '#b91c1c'], ['M28 58l16 4-8 24ZM72 58l-16 4 8 24Z', '#f8fafc']],
    calme: [['M50 4l40 14v30q-4 34-40 48-36-14-40-48V18Z', '#2563eb'], ['M50 14l30 11v24q-3 25-30 36Z', '#60a5fa'], ['M28 48l15 15 29-31 10 10-39 41-25-25Z', '#f8fafc']],
    soin: [['M34 12h32v18H34Z', '#64748b'], ['M10 28h80q6 0 6 8v50q0 8-8 8H12q-8 0-8-8V36q0-8 6-8Z', '#f8fafc'], ['M41 40h18v13h13v17H59v13H41V70H28V53h13Z', '#dc2626']],
    // Magie et fusions (même style que la planche d'icônes)
    pluie: [['M8 6l30 26-12 12ZM40 2l20 36-16 6Z', '#ff8a34'], [ring(62, 66, 26), '#ff8a34'], [ring(68, 72, 15), '#ffcc33'], [ring(56, 60, 6), '#fff3c4']],
    dragon: [['M8 60q2-22 24-20L22 14l26 18 20-24-2 30q28 4 28 26L74 60q-2 18-22 18l-8 16-4-16q-24 0-32-18Z', '#a58bff'], [ring(70, 48, 7), '#fff8dc'], [ring(72, 48, 3), '#1a162c'], ['M94 64l-2 18-12-12Z', '#ff8a34']],
    trounoir: [[ring(50, 50, 44), '#a58bff'], [ring(50, 50, 31), '#5b3db0'], [ring(50, 50, 17), '#1a162c'], ['M50 6q34 4 42 34l-18-6q-6-14-24-18ZM50 94Q16 90 8 60l18 6q6 14 24 18Z', '#4ddcff']],
    epees: [['M16 8l22 8 34 40-12 10-36-40Z', '#4ddcff'], ['M84 8L62 16 28 56l12 10 36-40Z', '#dff9ff'], ['M54 70l26-22 6 8-26 22ZM46 70L20 48l-6 8 26 22Z', '#ffcc33'], ['M68 66l18 20-10 9-16-22ZM32 66L14 86l10 9 16-22Z', '#ff4d57']],
    prison: [['M50 3l24 26-6 62H32l-6-62Z', '#4ddcff'], ['M22 44l-18 20 10 30h18ZM78 44l18 20-10 30H68Z', '#8fe9ff'], ['M50 12l10 20-8 48-12-46Z', '#dff9ff']],
    necro: [['M50 6q38 0 38 36 0 18-14 26v20H26V68Q12 60 12 42 12 6 50 6Z', '#fff3d6'], [ring(34, 44, 11), '#1a162c'], [ring(66, 44, 11), '#1a162c'], ['M50 56l7 12H43Z', '#1a162c'], [ring(34, 44, 4), '#8be04a'], [ring(66, 44, 4), '#8be04a']],
    teleport: [['M46 2L14 52h22L24 98l44-56H46l20-40Z', '#ffcc33'], ['M70 46q26 4 24 30-20-2-24-14ZM30 70Q6 70 6 46q20 0 24 12Z', '#4ddcff']],
    clone: [['M62 16a18 18 0 1 1-1 36h-1q28 6 30 42H36q0-36 26-42a18 18 0 0 1 0-36Z', '#5b4a8a'], ['M34 24a18 18 0 1 1 0 36q28 6 28 36H8q0-30 26-36a18 18 0 0 1 0-36Z', '#a58bff'], [ring(28, 42, 4), '#1a162c'], [ring(42, 42, 4), '#1a162c']],
    temps: [['M20 6h60v12q0 20-20 32 20 12 20 32v12H20V82q0-20 20-32-20-12-20-32Z', '#dff9ff'], ['M32 20h36q-3 14-18 24-15-10-18-24Z', '#ffcc33'], ['M30 84q4-18 20-24 16 6 20 24Z', '#ffcc33'], ['M14 2h72v12H14ZM14 86h72v12H14Z', '#a58bff']],
    fissure: [['M4 70l26-22 14 12 14-30 16 20 22-10-10 52H12Z', '#6b3b33'], ['M30 92l14-24-6-12 18 8 2-26 12 34-12 4 8 16Z', '#ff8a34'], ['M42 28q-12-10 2-26 0 12 10 14 6 10-4 16Z', '#ffcc33']],
    tornade: [['M6 10h88l-8 16H14Z', '#dff9ff'], ['M18 32h68l-12 16H28Z', '#8fe9ff'], ['M30 54h48L66 70H40Z', '#4ddcff'], ['M42 76h26L52 96Z', '#2bb4e6']],
    malediction: [[ring(50, 48, 42), '#7a3fbf'], ['M50 20q24 0 24 24 0 12-9 17v13H35V61q-9-5-9-17 0-24 24-24Z', '#e9d5ff'], [ring(40, 46, 7), '#1a162c'], [ring(60, 46, 7), '#1a162c'], ['M42 74h5v10h-5ZM53 74h5v10h-5Z', '#e9d5ff']],
    effondrement: [[ring(50, 50, 45), '#5b3db0'], [ring(50, 50, 28), '#1a162c'], ['M6 6l34 24-10 12Z', '#ffcc33'], [ring(54, 54, 17), '#ff8a34'], [ring(58, 58, 8), '#fff3c4']],
    tempete: [['M8 60q2-22 24-20L22 14l26 18 20-24-2 30q28 4 28 26L74 60q-2 18-22 18l-8 16-4-16q-24 0-32-18Z', '#4ddcff'], [ring(70, 48, 7), '#1a162c'], ['M44 34L28 66h16l-8 28 32-40H52l10-20Z', '#ffcc33']],
    armee: [['M50 4q30 0 30 34v54L68 82 59 94 50 82 41 94 32 82 20 92V38Q20 4 50 4Z', '#a58bff'], ['M6 46q16-6 18 14v30l-9-8-9 8ZM94 46q-16-6-18 14v30l9-8 9 8Z', '#5b4a8a'], [ring(40, 40, 6), '#1a162c'], [ring(60, 40, 6), '#1a162c'], ['M30 10h40l-6 14H36Z', '#ffcc33']],
    ouragan: [['M6 10h88l-8 16H14Z', '#ffcc33'], ['M18 32h68l-12 16H28Z', '#ff8a34'], ['M30 54h48L66 70H40Z', '#ff4d57'], ['M42 76h26L52 96Z', '#c22f4a']],
    jugement: [['M40 4h20l4 56-14 16-14-16Z', '#dff9ff'], ['M20 62h60v12H20Z', '#4ddcff'], ['M43 76h14v20H43Z', '#2b6fc9'], ['M8 14l12 12 12-8-6 16 12 8-16 2-2 16-6-14-14 4 10-12ZM92 14L80 26l-12-8 6 16-12 8 16 2 2 16 6-14 14 4-10-12Z', '#8fe9ff']],
    mirage: [[ring(62, 40, 20), '#4ddcff'], ['M36 96q2-38 26-38t26 38Z', '#4ddcff'], [ring(36, 46, 20), '#ff6f9c'], ['M8 96q2-34 28-34t28 34Z', '#ff6f9c'], ['M44 2l-14 26h10l-6 20 24-30H48l8-16Z', '#ffcc33']],
    pacte: [['M50 4q36 42 34 62q-4 31-34 31T16 66Q14 46 50 4Z', '#ff4d57'], ['M50 40q20 0 20 20 0 9-7 13v11H37V73q-7-4-7-13 0-20 20-20Z', '#fff3d6'], [ring(42, 62, 5), '#7a1023'], [ring(58, 62, 5), '#7a1023']],
    eruption: [['M6 94l28-48h32l28 48Z', '#6b3b33'], ['M34 46h32l-6 14-6-8-6 22-8-20-4 8Z', '#ff8a34'], [ring(50, 22, 11), '#ffcc33'], [ring(22, 26, 8), '#ff8a34'], [ring(78, 22, 9), '#ff4d57']],
    // Nouvelles compétences, fusions et passifs
    phenix: [['M50 30Q34 4 6 14q16 8 14 22L4 34q6 22 30 28L20 82l22-10 8 26 8-26 22 10-14-20q24-6 30-28l-16 2q-2-14 14-22Q66 4 50 30Z', '#ff7a1f'], [ring(50, 42, 12), '#ffcc33'], [ring(54, 39, 3), '#1a162c']],
    portails: [[ring(32, 40, 28), '#ff9d2e'], [ring(32, 40, 15), '#1a162c'], [ring(68, 64, 28), '#a066ff'], [ring(68, 64, 15), '#1a162c']],
    marteau: [['M44 46h13v48H44Z', '#8a5a2b'], ['M12 10h76q6 0 6 6v26q0 6-6 6H12q-6 0-6-6V16q0-6 6-6Z', '#e9b949'], ['M16 17h68v8H16Z', '#fff3c4'], [ring(50, 34, 8), '#4ddcff']],
    serpent: [['M12 86q-10-24 20-30t30-12q4-12-16-12L40 16q46-12 48 22q0 22-30 30t-24 14q12 10 40 4l-4 12q-44 14-58-12Z', '#4ddcff'], [ring(52, 22, 5), '#1a162c'], ['M40 16L22 22l20 8Z', '#2bb4e6'], ['M22 22L6 18l10 8-10 8Z', '#ff4d7f']],
    lune: [[ring(50, 50, 42), '#e5384f'], [ring(36, 40, 10), '#a11f34'], [ring(64, 62, 7), '#a11f34'], [ring(62, 30, 5), '#a11f34']],
    tourelle: [['M20 92l12-34h36l12 34Z', '#64748b'], ['M46 30h48v16H46Z', '#334155'], [ring(46, 38, 22), '#ffcf45'], [ring(46, 38, 7), '#1a162c']],
    sable: [['M6 16h84l-6 14H14Z', '#f3d9a0'], ['M16 36h66L72 50H26Z', '#e0b060'], ['M28 56h44L64 70H38Z', '#c9933f'], ['M40 76h24L50 96Z', '#a8742a']],
    marion: [['M12 6h76v12H12Z', '#8a5a2b'], ['M22 18l18 36h-4L18 18ZM78 18L60 54h4l18-36Z', '#f8fafc'], [ring(50, 56, 17), '#ff6fb0'], ['M36 72h28l8 24H28Z', '#b83b7a'], [ring(44, 54, 3), '#1a162c'], [ring(56, 54, 3), '#1a162c']],
    immortel: [['M50 30Q34 4 6 14q16 8 14 22L4 34q6 22 30 28L20 82l22-10 8 26 8-26 22 10-14-20q24-6 30-28l-16 2q-2-14 14-22Q66 4 50 30Z', '#4ddcff'], [ring(50, 42, 12), '#ffcc33'], [ring(50, 42, 5), '#fff']],
    colere: [['M46 50h12v44H46Z', '#8a5a2b'], ['M18 28h66v26H18Z', '#e9b949'], ['M30 0L14 30h14l-4 18 22-28H34l8-20ZM74 0L62 28h12l-4 22 24-32H80l6-18Z', '#ffe45e']],
    leviathan: [['M6 74q4-34 34-30t20-20L44 8l26 8 8-12 4 22q18 16 2 26L70 44q-2 34-30 30t-14 14q8 8 28 4l-6 12q-44 8-52-30Z', '#3f6fd9'], [ring(68, 28, 6), '#ffe45e'], ['M84 52l12 10-16 2Z', '#ffe45e']],
    eclipse: [[ring(50, 50, 46), '#ff6f9c'], [ring(54, 47, 39), '#120820'], [star(78, 76, 4, 14, 4), '#fff']],
    forteresse: [['M4 34h92L76 62H24Z', '#475569'], ['M32 34l8-18h20l8 18Z', '#64748b'], ['M26 62h9v18h-9ZM45 62h10v22H45ZM65 62h9v18h-9Z', '#ffcf45'], [ring(50, 30, 7), '#4ddcff'], ['M2 14h32v7H2ZM66 14h32v7H66Z', '#cbd5e1']],
    blizzard: [['M44 4h12v26l23-13 6 10-23 14 23 13-6 11-23-13v40H44V52L21 65l-6-11 23-13-23-14 6-10 23 13Z', '#dff9ff'], [ring(50, 41, 13), '#4ab8f0']],
    possession: [[ring(32, 34, 18), '#ff6fb0'], ['M14 54h36l8 40H6Z', '#ff6fb0'], [ring(68, 34, 18), '#3b2a6e'], ['M50 54h36l8 40H42Z', '#3b2a6e'], [ring(62, 32, 4), '#ff6fb0'], [ring(74, 32, 4), '#ff6fb0']],
    arsenal: [[ring(50, 56, 36), '#a066ff'], [ring(50, 56, 22), '#1a162c'], ['M50 2l10 16-3 44H43l-3-44ZM14 20l18 6 20 34-10 6-24-30ZM86 20l-18 6-20 34 10 6 24-30Z', '#dff9ff']],
    cloche: [['M50 8q26 0 28 34v26l10 14H12l10-14V42Q24 8 50 8Z', '#9be8d8'], [ring(50, 88, 8), '#fff'], ['M34 30q6-12 16-12v8q-7 2-10 10Z', '#fff']],
    brodeuse: [['M50 40L8 10M50 40L92 10M50 60L8 92M50 60L92 92M46 50H6M54 50H94l0 4H54ZM10 8l38 30-4 6L6 14ZM90 8L52 38l4 6 38-30ZM6 88l38-32 4 6L12 94ZM94 88L56 56l-4 6 36 32Z', '#ffb3f0'], [ring(50, 52, 20), '#b0519c'], [ring(43, 46, 4), '#fff'], [ring(57, 46, 4), '#fff']],
    maree: [['M4 66q10-46 48-52 30-2 36 22-10-14-24-8-14 8-4 22 8 10 22 4-6 26-34 26H4Z', '#5aa9ff'], ['M6 84q12-10 22 0t22 0 22 0 22 0v10q-12 8-22 0t-22 0-22 0-22 0Z', '#dff9ff']],
    lanterne: [['M38 6h24v10H38Z', '#64748b'], ['M22 18h56l8 14H14Z', '#475569'], ['M24 32h52v46H24Z', '#ffb84d'], ['M16 78h68v14H16Z', '#475569'], ['M34 48l10 6-10 6ZM66 48l-10 6 10 6ZM38 66h24l-6 8-6-6-6 6Z', '#3b1d1a']],
    ancre: [[ring(50, 16, 12), '#7fd4ff'], ['M44 26h12v56H44ZM28 38h44v10H28Z', '#7fd4ff'], ['M8 56l18 2-6 8q10 14 24 16v14Q16 90 14 68l-8 6ZM92 56l-18 2 6 8q-10 14-24 16v14q28-6 30-28l8 6Z', '#3a8fc4']],
    prisme: [['M50 4L88 72H12Z', '#d6c2ff'], ['M50 4l8 40-16 28H12Z', '#a58bff'], ['M60 80l30 6-20 10ZM20 82l18 12-26 2Z', '#8ff3ff'], [ring(50, 52, 7), '#fff']],
    mue: [['M50 6q32 8 34 40 0 34-34 48-34-14-34-48Q18 14 50 6Z', '#c8f7c5'], ['M50 20q20 6 22 28 0 22-22 32-22-10-22-32 2-22 22-28Z', '#1a162c'], ['M50 32q10 4 10 20 0 10-10 16-10-6-10-16 0-16 10-20Z', '#8be04a']],
    boussole: [[ring(50, 50, 45), '#7a3b2e'], [ring(50, 50, 33), '#fff3d6'], ['M50 16l11 34H39Z', '#dc2626'], ['M50 84L39 50h22Z', '#475569'], [ring(50, 50, 6), '#ffcf45']],
    catalyseur: [['M38 8h24v26l22 46q6 14-10 14H26Q10 94 16 80l22-46Z', '#e5e7eb'], ['M28 62h44l10 22q2 6-6 6H24q-8 0-6-6Z', '#a3e635'], ['M34 4h32v10H34Z', '#64748b'], [ring(44, 74, 5), '#fff'], [ring(60, 80, 3), '#fff']],
    grimoire: [['M14 10h66q8 0 8 8v72H22q-8 0-8-8Z', '#6d28d9'], ['M22 74h66v16H22q-8 0-8-8t8-8Z', '#fff3d6'], [star(52, 42, 6, 22, 10), '#ffcf45'], [ring(52, 42, 6), '#4ddcff']],
    familier: [[ring(50, 66, 24), '#f59e0b'], [ring(20, 42, 12), '#f59e0b'], [ring(39, 24, 12), '#f59e0b'], [ring(61, 24, 12), '#f59e0b'], [ring(80, 42, 12), '#f59e0b'], [ring(50, 66, 10), '#fff3c4']],
    instabilite: [[ring(26, 50, 18), '#fb923c'], ['M42 40l30-26 6 8 16-16-4 28-12-2-28 22ZM42 60l30 26 6-8 16 16-4-28-12 2-28-22Z', '#ffd23f']],
    souffle: [[ring(50, 50, 45), '#38bdf8'], [ring(50, 50, 32), '#1a162c'], ['M50 74C28 58 24 44 30 36q10-10 20 4q10-14 20-4q6 8-20 38Z', '#f43f5e']],
    execution: [['M50 6q34 0 34 32 0 16-12 24v18H28V62Q16 54 16 38 16 6 50 6Z', '#f1f5f9'], [ring(35, 40, 10), '#dc2626'], [ring(65, 40, 10), '#dc2626'], ['M38 80v14M50 80v16M62 80v14Z', '#f1f5f9'], ['M50 50l8 14H42Z', '#1a162c']],
    cinetique: [['M56 4L22 54h20L32 96l46-58H56l18-34Z', '#22d3ee'], ['M2 30h24v8H2ZM4 52h18v8H4ZM2 74h24v8H2Z', '#f8fafc']],
    resonance: [[ring(50, 50, 46), '#1e3a5f'], [star(50, 50, 8, 38, 18), '#fb923c'], [ring(50, 50, 15), '#8ff3ff'], [ring(50, 50, 6), '#fff']],
    butin: [[ring(50, 50, 40), '#ffcf45'], [ring(50, 50, 28), '#e9a825'], [star(50, 50, 5, 20, 9), '#fff3c4']],
    // Équipement
    casque: [['M10 62q0-48 40-52q40 4 40 52v8H10Z', '#4d7c0f'], ['M6 66h88v14H6Z', '#365314'], ['M28 24q16-10 34-4l-4 8q-14-4-26 4Z', '#a3e635'], [star(50, 48, 5, 13, 6), '#facc15']],
    veste: [['M24 10l16-4q10 14 20 0l16 4 18 24-12 12-6-6v54H24V40l-6 6L6 34Z', '#92400e'], ['M46 22h8v70h-8Z', '#451a03'], ['M28 56h16v14H28ZM56 56h16v14H56Z', '#b45309']],
    gants: [['M26 46V16q0-8 7-8t7 8v20V10q0-8 8-8t8 8v26V14q0-8 7-8t7 8v34l8-10q8-6 12 2L72 76v10H30V66Z', '#dc2626'], ['M28 80h46v16H28Z', '#1f2937'], ['M34 54h34v8H34Z', '#fca5a5']],
    bottes: [['M22 8h32v46l34 14q8 4 8 16v4H22Z', '#7c2d12'], ['M18 84h80v12H18Z', '#1f2937'], ['M22 20h32v9H22ZM22 40h32v9H22Z', '#facc15']],
    coffre: [['M8 38q0-26 28-26h28q28 0 28 26v10H8Z', '#b45309'], ['M8 46h84v42q0 6-6 6H14q-6 0-6-6Z', '#92400e'], ['M8 44h84v12H8ZM22 14h10v80H22ZM68 14h10v80H68Z', '#facc15'], ['M40 42h20v24H40Z', '#fde047'], [ring(50, 52, 4), '#451a03']]
  };
  const SHEET = ['multi', 'arriere', 'cotes', 'perce', 'ricochet', 'givre', 'brasier', 'critique', 'cadence', 'degats', 'basket', 'aimant', 'coeur', 'regen', 'vampire', 'calme', 'echo', 'leurre', 'surcharge', 'ronces'];
  const listeners = [];
  const image = src => { const img = new Image(); img.onload = () => listeners.forEach(f => f()); img.src = src; return img; };
  const atlas = image('img/icones.png');
  // Chaque icône dessinée par le code est peinte une seule fois : contour épais, ombre et reflet.
  const cache = {};
  function painted(name) {
    const cv = canvas(144), c = cv.getContext('2d');
    c.scale(1.2, 1.2); c.translate(10, 10); c.lineJoin = 'round';
    const paths = ICONS[name].map(([d, color]) => [new Path2D(d), color]);
    c.strokeStyle = INK; c.lineWidth = 13; c.save(); c.translate(0, 4); paths.forEach(([p]) => c.stroke(p)); c.restore();
    paths.forEach(([p]) => c.stroke(p));
    for (const [p, color] of paths) {
      const g = c.createLinearGradient(20, 0, 70, 100);
      g.addColorStop(0, light(color)); g.addColorStop(.45, color); g.addColorStop(1, dark(color));
      c.fillStyle = g; c.fill(p); c.strokeStyle = '#12061f66'; c.lineWidth = 2; c.stroke(p);
    }
    return cv;
  }
  function icon(c, name, x, y, size, angle = 0) {
    const at = SHEET.indexOf(name), pair = at < 0 && !ICONS[name] && window.MAGIE?.FUSIONS[name]?.need;
    if (pair) {   // fusion sans dessin à elle : les deux silhouettes se combinent
      icon(c, pair[0][1], x - size * .15, y - size * .15, size * .74, angle);
      icon(c, pair[1][1], x + size * .17, y + size * .17, size * .68, angle);
      return;
    }
    c.save(); c.translate(x, y); if (angle) c.rotate(angle);
    if (window.ARMES?.LIST[name]) { c.rotate(-.6); const k = size / (name === 'sniper' ? 58 : name === 'katana' || name === 'arc' || name === 'neant' ? 46 : 44); c.scale(k, k); c.translate(name === 'sniper' ? -13 : name === 'katana' ? -16 : -9, name === 'neant' ? 3 : 0); ARMES.draw(c, name, { time: .4 }); }
    else if (at >= 0) c.drawImage(atlas, at % 5 * 128, Math.floor(at / 5) * 128, 128, 128, -size / 2, -size / 2, size, size);
    else c.drawImage(cache[name] ||= painted(name), -size * .6, -size * .6, size * 1.2, size * 1.2);
    c.restore();
  }

  /* ---------- Personnages ---------- */
  // Un « pinceau » qui dessine des formes ombrées avec contour ; flash = silhouette blanche quand on touche.
  function brush(c, flash) {
    const paint = (fill, r, y = 0) => {
      if (flash) return '#fff';
      if (!/^#[0-9a-f]{6}$/i.test(fill)) return fill;
      const g = c.createRadialGradient(-r * .4, y - r * .5, r * .1, 0, y, r * 1.5);
      g.addColorStop(0, light(fill, .3)); g.addColorStop(.55, fill); g.addColorStop(1, dark(fill, .4));
      return g;
    };
    const done = (fill, line) => { c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };
    return {
      oval(x, y, rx, ry, fill, line = 1.8, angle = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, TAU); c.save(); c.translate(x, 0); const p = paint(fill, Math.max(rx, ry), y); c.translate(-x, 0); done(p, line); c.restore(); },
      poly(points, fill, line = 1.8) { c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); done(flash ? '#fff' : fill, line); },
      line(points, color, width) { c.beginPath(); points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.lineWidth = width; c.strokeStyle = flash ? '#fff' : color; c.stroke(); },
      limb(points, color, width) { this.line(points, INK, width + 3); this.line(points, color, width); }
    };
  }

  // Survivant : même style, tourné vers la droite. look = {shirt, hat, hair, skin, style}
  function survivor(c, x, y, look, step = 0, k = 1) {
    c.save(); c.translate(x, y); c.scale(k, k); c.lineJoin = c.lineCap = 'round';
    const b = brush(c), { shirt, hat, hair, skin, style } = look;
    b.limb([[-5, 9], [-6 - step * 4, 17]], '#334155', 5); b.limb([[5, 9], [6 + step * 4, 17]], '#3f4f68', 5);
    b.oval(-10, 3, 6, 8, '#8a5a2b', 1.8);
    b.limb([[-6, 2], [-9, 9 + step * 2]], shirt, 4.5);
    b.oval(0, 4, style === 'brute' ? 12 : 9.5, 9, shirt, 2);
    b.line([[-8, 7], [8, 7]], '#1f2937', 2.6);
    b.oval(1, -9, 11.5, 11, skin, 2);
    if (style === 'couettes') for (const s of [-1, 1]) b.oval(s * 12 + 1, -6, 4.5, 7, hair, 1.6, -s * .4);
    if (style === 'barbe') b.poly([[-7, -5], [12, -5], [9, 4], [2, 7], [-4, 3]], hair, 1.6);
    b.poly([[-10.5, -10], [-9, -18], [0, -22], [9, -19], [13, -11], [6, -14], [-2, -12]], style === 'couettes' ? hair : hat, 1.8);
    if (style === 'casquette') b.poly([[7, -15], [19, -13], [18, -10], [8, -11]], hat, 1.6);
    if (style === 'lunettes') { b.line([[-10, -13], [13, -12]], '#1f2937', 2.4); for (const s of [2, 9]) b.oval(s, -12.5, 3.6, 3.2, '#22d3ee', 1.4); }
    for (const s of [3, 9]) { b.oval(s, -7, 2.3, 2.7, '#ffffff', 1); b.oval(s + .7, -6.8, 1.2, 1.6, '#12061f', 0); }
    b.line([[3, -1.5], [8, -2]], '#7c2d12', 1.5);
    b.limb([[5, 2], [11, 6]], shirt, 4.5); b.oval(12, 6.5, 2.8, 2.8, skin, 1.4);
    c.restore();
  }

  return { icon, frames: K => MONSTRES.frames(K), survivor, onload: f => listeners.push(f) };
})();
