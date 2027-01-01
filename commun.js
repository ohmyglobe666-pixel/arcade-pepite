// Ce que les jeux partagent : écran, sons, menu, record et boucle.
window.Arcade = game => {
  const $ = id => document.getElementById(id);
  const canvas = $('game'), c = canvas.getContext('2d');
  const W = 360, H = 640, FONT = '"Lilita One", "Arial Black", system-ui, sans-serif';
  const read = (key, fallback) => { try { return localStorage.getItem(game.key + '-' + key) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(game.key + '-' + key, value); } catch {} };
  const view = { scale: 1, x: 0, y: 0, w: W, h: H };   // x, y : décalage du terrain 360×640 ; w, h : écran entier
  let mode = 'menu', overAt = 0, audio, muted = read('muet', '0') === '1', best = +read('record', 0) || 0, before = best;

  function tone(from, to, duration, volume, type = 'sine', delay = 0) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (muted || !Context) return;
    audio ??= new Context();
    if (audio.state !== 'running') audio.resume();
    const at = audio.currentTime + delay, osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, at);
    osc.frequency.exponentialRampToValueAtTime(to, at + duration);
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(.001, at + duration);
    osc.connect(gain).connect(audio.destination);
    osc.start(at); osc.stop(at + duration);
  }
  const buzz = v => navigator.userActivation?.hasBeenActive && navigator.vibrate?.(v);
  function text(s, x, y, size, color = '#fff', align = 'center') {
    c.font = `${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    c.lineWidth = size / 5; c.strokeStyle = '#12061f'; c.strokeText(s, x, y); c.fillStyle = color; c.fillText(s, x, y);
  }
  function save(points) { if (points > best) { best = points; write('record', best); } }

  function showMenu() {
    $('menu').hidden = false;
    $('stats').textContent = game.stats ? game.stats(best) : `Record : ${best}`;
    if ($('again')) $('again').hidden = mode !== 'pause';
    game.menu?.(mode);   // certains jeux habillent leurs propres écrans
  }
  function play() { mode = 'run'; $('menu').hidden = true; }
  function fresh() { before = best; game.reset(); $('title').textContent = document.title; play(); }
  function end(title, detail, label = 'Rejouer') {
    if (mode !== 'run') return;
    mode = 'over'; overAt = performance.now();
    $('title').textContent = title; $('result').textContent = detail; $('play').textContent = label;
    showMenu();
  }
  $('play').onclick = () => {
    if (mode === 'over' && performance.now() - overAt < 500) return;   // pas de relance par accident
    if (mode === 'pause') play(); else fresh();
  };
  if ($('again')) $('again').onclick = fresh;
  const pause = () => {
    if (mode !== 'run') return;
    mode = 'pause'; $('title').textContent = 'Pause'; $('play').textContent = 'Reprendre'; showMenu();
  };
  if ($('pause')) $('pause').onclick = pause;
  document.addEventListener('visibilitychange', () => { previous = null; if (document.hidden) pause(); });
  const label = () => (game.sounds || ['🔊', '🔇'])[muted ? 1 : 0];   // certains jeux écrivent le mot à la place du dessin
  $('sound').onclick = () => { muted = !muted; write('muet', muted ? '1' : '0'); $('sound').textContent = label(); tone(600, 900, .1, .2); };
  $('sound').textContent = label();

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    const scale = Math.min(w / W, h / H);
    Object.assign(view, { scale: scale * ratio, x: (w / scale - W) / 2, y: (h / scale - H) / 2, w: w / scale, h: h / scale });
  }
  addEventListener('resize', resize);

  const point = e => {
    const r = canvas.getBoundingClientRect(), k = canvas.width / r.width / view.scale;
    return [(e.clientX - r.left) * k - view.x, (e.clientY - r.top) * k - view.y];
  };
  let finger = null;
  canvas.addEventListener('pointerdown', e => {
    if (finger !== null || mode !== 'run') return;
    finger = e.pointerId; canvas.setPointerCapture(e.pointerId); game.down?.(...point(e));
  });
  canvas.addEventListener('pointermove', e => { if (mode === 'run' && e.pointerId === finger) game.move?.(...point(e)); });
  const release = e => { if (e.pointerId === finger) { finger = null; game.up?.(...point(e)); } };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  addEventListener('keydown', e => { if (mode === 'run') game.press?.(e.code); });
  addEventListener('keyup', e => game.release?.(e.code));

  let previous = null, pending = 0;
  function frame(now) {
    pending += Math.min(.1, (now - (previous ?? now)) / 1000); previous = now;
    while (pending >= 1 / 120) { if (mode === 'run') game.step(1 / 120); pending -= 1 / 120; }
    c.setTransform(view.scale, 0, 0, view.scale, view.x * view.scale, view.y * view.scale);
    game.draw(c);
    requestAnimationFrame(frame);
  }

  return {
    W, H, view, tone, buzz, text, end, save, read, write,
    get mode() { return mode; },
    get best() { return best; },
    get record() { return best > before; },
    start() { resize(); game.reset(); showMenu(); requestAnimationFrame(frame); },
    home() { mode = 'menu'; showMenu(); },
    resume() { before = best; $('title').textContent = document.title; play(); }   // reprend une partie enregistrée
  };
};
