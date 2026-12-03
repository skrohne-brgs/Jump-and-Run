'use strict';
/* Einfache Soundeffekte, direkt im Browser erzeugt (keine Audiodateien nötig). */
const Sound = (function () {
  let ac = null, an = true;

  function init() {
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
    } catch (e) { ac = null; }
  }

  function ton(f, dauer, typ, laut, f2, verz) {
    if (!ac || !an) return;
    const t = ac.currentTime + (verz || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = typ || 'square';
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dauer);
    g.gain.setValueAtTime(laut || 0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dauer);
    o.connect(g); g.connect(ac.destination);
    o.start(t); o.stop(t + dauer + 0.02);
  }

  const S = {
    sprung: () => ton(300, 0.14, 'square', 0.04, 620),
    kristall: () => { ton(988, 0.06, 'square', 0.035); ton(1319, 0.12, 'square', 0.035, null, 0.06); },
    schlag: () => ton(220, 0.06, 'triangle', 0.08, 110),
    bruch: () => { ton(140, 0.16, 'sawtooth', 0.05, 50); ton(90, 0.1, 'square', 0.04, 40, 0.03); },
    dumpf: () => ton(110, 0.07, 'triangle', 0.08, 70),
    plopp: () => ton(520, 0.12, 'square', 0.04, 130),
    aua: () => ton(420, 0.32, 'sawtooth', 0.05, 90),
    richtig: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.14, 'square', 0.04, null, i * 0.09)),
    falsch: () => { ton(311, 0.2, 'square', 0.045); ton(220, 0.38, 'square', 0.045, null, 0.18); },
    trampolin: () => ton(180, 0.3, 'sine', 0.12, 900),
    fahne: () => [392, 523, 659].forEach((f, i) => ton(f, 0.12, 'triangle', 0.07, null, i * 0.08)),
    treffer: () => { ton(160, 0.25, 'sawtooth', 0.06, 60); ton(800, 0.1, 'square', 0.03, 400); },
    sieg: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => ton(f, 0.18, 'square', 0.045, null, i * 0.12)),
    kauf: () => { ton(784, 0.08, 'square', 0.04); ton(1175, 0.15, 'square', 0.04, null, 0.08); },
    herz: () => [660, 880, 1100].forEach((f, i) => ton(f, 0.1, 'triangle', 0.07, null, i * 0.07))
  };

  return {
    init,
    play(name) { if (S[name]) S[name](); },
    umschalten() { an = !an; return an; },
    get an() { return an; }
  };
})();
