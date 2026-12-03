'use strict';
/* Dialoge: Aufgaben, Infotexte, Menüs. Alles läuft über das #overlay-Element. */
const Quiz = (function () {
  const ov = document.getElementById('overlay');
  let bereitAb = 0;

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function mischen(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function zeige(html, klasse) {
    ov.innerHTML = `<div class="panel ${klasse || ''}" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
    ov.classList.add('sichtbar');
    // kurze Sperre, damit ein noch gedrückter Sprung-/Schlagknopf nicht versehentlich antwortet
    bereitAb = performance.now() + 350;
    const p = ov.querySelector('.panel');
    if (p) p.focus({ preventScroll: true });
  }
  function schliessen() { ov.classList.remove('sichtbar'); ov.innerHTML = ''; }
  function sichtbar() { return ov.classList.contains('sichtbar'); }
  function bereit() { return performance.now() >= bereitAb; }
  function klick(sel, fn) {
    ov.querySelectorAll(sel).forEach(el => el.addEventListener('click', ev => {
      if (!bereit()) return;
      fn(el, ev);
    }));
  }

  // Tastatur in Dialogen: Ziffern wählen Antworten, Enter bestätigt
  document.addEventListener('keydown', e => {
    if (!sichtbar() || e.repeat) return;
    if (/^Digit[1-9]$|^Numpad[1-9]$/.test(e.code) && e.target.tagName !== 'INPUT') {
      const nr = e.code.slice(-1);
      const b = ov.querySelector(`[data-nr="${nr}"]`);
      if (b && !b.disabled) { b.click(); e.preventDefault(); }
    } else if (e.key === 'Enter') {
      const b = ov.querySelector('[data-enter]');
      if (b && !b.disabled) { b.click(); e.preventDefault(); }
    }
  });

  /* Menü mit Knöpfen (data-v="wert"). Liefert {wert, text} */
  function menue(html, klasse) {
    return new Promise(res => {
      zeige(html, klasse);
      klick('[data-v]', el => {
        const inp = ov.querySelector('input');
        res({ wert: el.dataset.v, text: inp ? inp.value : '' });
      });
      const inp = ov.querySelector('input');
      if (inp) setTimeout(() => inp.focus(), 60);
    });
  }

  function info(o) {
    const html =
      (o.titel ? `<h2>${esc(o.titel)}</h2>` : '') +
      (o.untertitel ? `<p class="unter">${esc(o.untertitel)}</p>` : '') +
      `<div class="text">${o.text || ''}</div>` +
      `<div class="knoepfe"><button class="hauptknopf" data-v="ok" data-enter>${esc(o.knopf || 'Weiter')}</button></div>`;
    return menue(html, o.klasse).then(() => undefined);
  }

  function rueckmeldung(ok, q, loesung, opt) {
    const folge = ok ? opt.nachRichtig : opt.nachFalsch;
    const html =
      `<div class="rueck ${ok ? 'gut' : 'schlecht'}">` +
      `<h2>${ok ? 'Richtig!' : 'Leider falsch.'}</h2>` +
      (ok ? '' : `<p>${loesung}</p>`) +
      (q.erklaerung ? `<p class="erkl">${esc(q.erklaerung)}</p>` : '') +
      (folge ? `<p class="folge">${esc(folge)}</p>` : '') +
      `</div><div class="knoepfe"><button class="hauptknopf" data-v="ok" data-enter>Weiter</button></div>`;
    return menue(html, 'quiz');
  }

  /* Stellt eine Aufgabe. Liefert true (richtig) oder false (falsch). */
  function frage(q, opt) {
    opt = opt || {};
    return new Promise(res => {
      const typ = q.typ || 'mc';
      const kopf = `<div class="quizkopf"><span class="marke">${esc(opt.titel || 'Aufgabe')}</span>` +
        `<span class="status">${opt.status ? opt.status() : ''}</span></div>`;
      const fertig = (ok, loesung) => {
        Sound.play(ok ? 'richtig' : 'falsch');
        rueckmeldung(ok, q, loesung, opt).then(() => res(ok));
      };

      if (typ === 'mc') {
        const reihenfolge = mischen(q.antworten.map((_, i) => i));
        let html = kopf + `<p class="frage">${esc(q.frage)}</p><div class="antworten">`;
        reihenfolge.forEach((orig, n) => {
          html += `<button class="antwort" data-nr="${n + 1}" data-i="${orig}"><span class="nr">${n + 1}</span><span>${esc(q.antworten[orig])}</span></button>`;
        });
        html += '</div>';
        if (opt.joker && opt.joker.anzahl() > 0 && q.antworten.length > 2) {
          html += `<div class="knoepfe"><button class="joker" data-joker>50:50-Joker einsetzen (${opt.joker.anzahl()} übrig)</button></div>`;
        }
        zeige(html, 'quiz');
        klick('.antwort', el => fertig(el.dataset.i === '0', `<b>Richtige Antwort:</b> ${esc(q.antworten[0])}`));
        klick('[data-joker]', el => {
          opt.joker.nutzen();
          const falsche = mischen([...ov.querySelectorAll('.antwort')].filter(b => b.dataset.i !== '0'));
          falsche.slice(0, falsche.length - 1).forEach(b => { b.disabled = true; b.classList.add('weg'); });
          el.remove();
        });

      } else if (typ === 'rf') {
        const html = kopf +
          `<p class="frage">Stimmt diese Aussage?</p><p class="zitat">${esc(q.aussage)}</p>` +
          `<div class="antworten"><button class="antwort" data-nr="1" data-w="1"><span class="nr">1</span><span>Ja, das stimmt.</span></button>` +
          `<button class="antwort" data-nr="2" data-w="0"><span class="nr">2</span><span>Nein, das stimmt nicht.</span></button></div>`;
        zeige(html, 'quiz');
        klick('.antwort', el => fertig((el.dataset.w === '1') === !!q.richtig,
          `Die Aussage ist <b>${q.richtig ? 'richtig' : 'falsch'}</b>.`));

      } else if (typ === 'kette') {
        const n = q.glieder.length;
        let reihenfolge = mischen(q.glieder.map((_, i) => i));
        while (n > 1 && reihenfolge.every((v, i) => v === i)) reihenfolge = mischen(reihenfolge);
        const gewaehlt = [];
        let html = kopf + `<p class="frage">${esc(q.frage)}</p>` +
          `<div class="kette" id="kettenfeld"></div>` +
          `<p class="mini">Tippe die Glieder in der richtigen Reihenfolge an (oder drücke die Zahlen).</p><div class="antworten">`;
        reihenfolge.forEach((orig, k) => {
          html += `<button class="antwort" data-nr="${k + 1}" data-k="${orig}"><span class="nr">${k + 1}</span><span>${esc(q.glieder[orig])}</span></button>`;
        });
        html += `</div><div class="knoepfe"><button data-reset>Zurücksetzen</button>` +
          `<button class="hauptknopf" data-pruefen data-enter disabled>Prüfen</button></div>`;
        zeige(html, 'quiz');
        const feld = ov.querySelector('#kettenfeld');
        const pruefen = ov.querySelector('[data-pruefen]');
        const aktualisiere = () => {
          feld.innerHTML = gewaehlt.length
            ? gewaehlt.map(i => `<span class="glied">${esc(q.glieder[i])}</span>`).join('<span class="pfeil">→</span>')
            : '<span class="leer">Deine Energiekette …</span>';
          ov.querySelectorAll('[data-k]').forEach(b => {
            const drin = gewaehlt.includes(+b.dataset.k);
            b.disabled = drin;
            b.classList.toggle('gewaehlt', drin);
          });
          pruefen.disabled = gewaehlt.length !== n;
        };
        aktualisiere();
        klick('[data-k]', el => { const k = +el.dataset.k; if (!gewaehlt.includes(k)) { gewaehlt.push(k); aktualisiere(); } });
        klick('[data-reset]', () => { gewaehlt.length = 0; aktualisiere(); });
        klick('[data-pruefen]', () => {
          if (gewaehlt.length !== n) return;
          const ok = gewaehlt.every((v, i) => v === i);
          fertig(ok, `<b>Richtige Reihenfolge:</b> ${q.glieder.map(esc).join(' → ')}`);
        });
      } else {
        console.warn('Unbekannter Aufgabentyp', q);
        res(true);
      }
    });
  }

  return { frage, info, menue, schliessen, sichtbar, esc };
})();
