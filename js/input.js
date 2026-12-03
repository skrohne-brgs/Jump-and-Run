'use strict';
/* Steuerung über Tastatur und Touch-Knöpfe */
const Input = (function () {
  const s = { links: false, rechts: false, springen: false, schlagen: false, sprungNeu: false, schlagNeu: false };
  const tasten = {
    ArrowLeft: 'links', KeyA: 'links', ArrowRight: 'rechts', KeyD: 'rechts',
    ArrowUp: 'springen', KeyW: 'springen', Space: 'springen',
    KeyX: 'schlagen', KeyJ: 'schlagen', KeyK: 'schlagen'
  };
  let beiPause = null, beiTon = null, beiEnergie = null;

  function setze(a, an) {
    if (an && !s[a]) {
      if (a === 'springen') s.sprungNeu = true;
      if (a === 'schlagen') s.schlagNeu = true;
    }
    s[a] = an;
  }
  function reset() { for (const k in s) s[k] = false; }

  addEventListener('keydown', e => {
    if (Quiz.sichtbar()) return;
    if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); if (beiPause) beiPause(); return; }
    if (e.code === 'KeyM') { if (beiTon) beiTon(); return; }
    if (e.code === 'KeyE') { if (beiEnergie) beiEnergie(); return; }
    const a = tasten[e.code];
    if (!a) return;
    e.preventDefault();
    setze(a, true);
  });
  addEventListener('keyup', e => { const a = tasten[e.code]; if (a) s[a] = false; });
  addEventListener('blur', reset);

  // Touch-Knöpfe
  document.querySelectorAll('[data-taste]').forEach(btn => {
    const a = btn.dataset.taste;
    const aktiv = new Set();
    btn.addEventListener('pointerdown', e => {
      e.preventDefault();
      aktiv.add(e.pointerId);
      setze(a, true);
      btn.classList.add('gedrueckt');
    });
    const los = e => {
      aktiv.delete(e.pointerId);
      if (!aktiv.size) { s[a] = false; btn.classList.remove('gedrueckt'); }
    };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => btn.addEventListener(t, los));
    btn.addEventListener('contextmenu', e => e.preventDefault());
  });

  // Touch-Geräte erkennen
  const touch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window);
  if (touch) document.body.classList.add('touch');
  addEventListener('touchstart', () => document.body.classList.add('touch'), { once: true, passive: true });

  return {
    zustand: s,
    reset,
    schrittEnde() { s.sprungNeu = false; s.schlagNeu = false; },
    istTouch() { return document.body.classList.contains('touch'); },
    beiPause(fn) { beiPause = fn; },
    beiTon(fn) { beiTon = fn; },
    beiEnergie(fn) { beiEnergie = fn; }
  };
})();
