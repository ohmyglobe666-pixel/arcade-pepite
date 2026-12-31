// Sons synthétisés avec Web Audio : aucun fichier à charger, fonctionne hors ligne.
(() => {
  let ac, out, noise, stroke = null, muted = false, lastSparkle = 0;
  try { muted = localStorage.getItem('atelier-muet') === '1'; } catch {}

  // Le navigateur n'autorise le son qu'après un geste : on crée le contexte à ce moment-là.
  function ready() {
    if (muted) return false;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return false;
    if (!ac) {
      ac = new Context();
      out = ac.createDynamicsCompressor();   // évite la saturation quand les sons se superposent
      out.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume();   // « interrupted » sur iPhone après un appel
    return true;
  }

  function envelope(volume, at, duration) {
    const g = ac.createGain();
    g.gain.setValueAtTime(.0001, at);
    g.gain.exponentialRampToValueAtTime(volume, at + .008);
    g.gain.exponentialRampToValueAtTime(.0001, at + duration);
    g.connect(out);
    return g;
  }
  function tone(from, to, duration, volume, delay = 0, type = 'sine') {
    const at = ac.currentTime + delay, o = ac.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, at);
    o.frequency.exponentialRampToValueAtTime(to, at + duration);
    o.connect(envelope(volume, at, duration));
    o.start(at); o.stop(at + duration + .02);
  }
  function whoosh(from, to, duration, volume, delay = 0) {
    const at = ac.currentTime + delay, source = ac.createBufferSource(), filter = ac.createBiquadFilter();
    source.buffer = noise;
    filter.type = 'bandpass'; filter.Q.value = 1.2;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + duration);
    source.connect(filter).connect(envelope(volume, at, duration));
    source.start(at, Math.random()); source.stop(at + duration + .02);
  }
  const chime = (notes, gap, volume) =>
    notes.forEach((f, i) => { tone(f, f, .5, volume, i * gap); tone(f * 2, f * 2, .3, volume * .3, i * gap); });
  const sparkle = () => { const f = 2200 + Math.random() * 2600; tone(f, f * 1.02, .12, .05); };

  let combo = 0, lastPop = 0;
  const BUZZ = { pop: 15, fill: 30, drop: 10, remove: 20, locked: [20, 40, 20], level: [30, 50, 30, 50, 60], miam: [40, 60, 40] };

  const SOUNDS = {
    tick: () => tone(1500, 900, .045, .08),
    pop: () => {                        // de plus en plus aigu quand on enchaîne
      combo = Date.now() - lastPop < 2000 ? Math.min(combo + 1, 10) : 0;
      lastPop = Date.now();
      const k = 2 ** (combo / 8);
      tone(280 * k, 900 * k, .11, .35); whoosh(3000 * k, 5000 * k, .04, .12);
    },
    xp: () => { tone(1320, 1320, .12, .07, .15); tone(1760, 1760, .18, .06, .22); },
    miam: () => { for (const d of [0, .16, .32]) { whoosh(1400, 300, .09, .45, d); tone(200, 90, .09, .2, d); } tone(500, 900, .25, .2, .55); },
    remove: () => tone(650, 130, .16, .3),
    drop: () => tone(330, 160, .1, .25),
    fill: () => {                       // « bloup » de peinture qui coule
      tone(160, 620, .28, .35); tone(240, 900, .22, .15, .07); tone(420, 1200, .16, .1, .15);
      whoosh(300, 2400, .35, .18);
    },
    undo: () => { whoosh(2600, 500, .18, .22); tone(700, 420, .12, .12); },
    redo: () => { whoosh(500, 2600, .18, .22); tone(420, 700, .12, .12); },
    clear: () => { whoosh(4000, 200, .6, .35); tone(500, 90, .45, .12); },
    locked: () => { tone(160, 110, .12, .3, 0, 'triangle'); tone(150, 100, .14, .3, .11, 'triangle'); },
    save: () => { chime([784, 1047, 1319], .09, .18); whoosh(5000, 9000, .5, .06, .2); },
    level: () => {
      chime([523, 659, 784, 1047, 1319], .1, .2);
      for (let i = 0; i < 14; i++) tone(2000 + Math.random() * 3000, 2500, .15, .04, .45 + i * .05);
    }
  };

  // Bruit continu pendant qu'on peint : le volume suit la vitesse du doigt.
  const BRUSHES = {
    brush:  { type: 'lowpass',  freq: 900,  q: .7, volume: .3 },
    marker: { type: 'bandpass', freq: 2300, q: 7,  volume: .45 },
    spray:  { type: 'highpass', freq: 4200, q: .7, volume: .22 },
    neon:   { type: 'bandpass', freq: 1200, q: 3,  volume: .12, hum: 220 },
    eraser: { type: 'bandpass', freq: 500,  q: 1.5, volume: .5 },
    stars:   { type: 'highpass', freq: 6000, q: 1,   volume: .08, sparkly: true },
    bubbles: { type: 'lowpass',  freq: 450,  q: 9,   volume: .35, sparkly: true },
    beads:   { type: 'bandpass', freq: 1700, q: 9,   volume: .4, sparkly: true }
  };

  window.SFX = {
    play(name) {
      if (!ready()) return;
      SOUNDS[name]();
      // Vibration (Android seulement), après un premier toucher.
      if (BUZZ[name] && navigator.userActivation?.hasBeenActive) navigator.vibrate?.(BUZZ[name]);
    },
    strokeStart(tool, material) {
      this.strokeEnd();
      if (!ready()) return;
      const preset = BRUSHES[tool], source = ac.createBufferSource(), filter = ac.createBiquadFilter(), gain = ac.createGain();
      source.buffer = noise; source.loop = true;
      filter.type = preset.type; filter.frequency.value = preset.freq; filter.Q.value = preset.q;
      gain.gain.value = 0;
      source.connect(filter).connect(gain).connect(out);
      const sources = [source];
      if (preset.hum) {
        const hum = ac.createOscillator();
        hum.frequency.value = preset.hum; hum.connect(gain); hum.start(); sources.push(hum);
      }
      source.start();
      stroke = { preset, filter, gain, sources, material };
      this.strokeMove(10);
    },
    strokeMove(distance) {
      if (!stroke) return;
      const { preset, filter, gain, material } = stroke, now = ac.currentTime, speed = Math.min(1, distance / 35);
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(preset.volume * (.35 + speed * .65), now, .02);
      gain.gain.setTargetAtTime(preset.hum ? preset.volume * .25 : 0, now + .07, .05);   // doigt immobile
      filter.frequency.setTargetAtTime(preset.freq * (.8 + speed * .6), now, .03);
      if ((material || preset.sparkly) && distance > 4 && now - lastSparkle > .07) { lastSparkle = now; sparkle(); }
    },
    strokeEnd() {
      if (!stroke) return;
      const { gain, sources } = stroke, now = ac.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0, now, .025);
      sources.forEach(s => s.stop(now + .2));
      stroke = null;
    },
    get muted() { return muted; },
    toggle() {
      this.strokeEnd();
      muted = !muted;
      try { localStorage.setItem('atelier-muet', muted ? '1' : '0'); } catch {}
      if (ac && muted) ac.suspend();
      this.play('pop');
    }
  };
})();
