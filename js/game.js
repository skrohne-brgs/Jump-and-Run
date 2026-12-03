'use strict';
/* =====================================================================
   SPIEL-ENGINE: Physik, Gegner, Darstellung, Spielablauf
   ===================================================================== */

const VW = 400, VH = 240;
const PHYS = { grav: 0.42, sprung: 7.6, maxV: 2.3, maxFall: 8 };
const FEST = new Set(['#', 'S', 'B', '?', '*', 'U', 'T']);

const canvas = document.getElementById('spiel');
const ctx = canvas.getContext('2d');
const hinweisEl = document.getElementById('hinweis');

const G = {
  state: 'titel',          // titel | spiel | pause | vorbei
  welt: 0, kristalle: 0, herzen: 3, maxHerzen: 3, joker: 0,
  frame: 0, camX: 0, wagenX: 0,
  level: null, spieler: null, partikel: [], pools: null, tiles: null,
  statistik: [], fehler: [], snapshot: null, hinweisAktiv: -1,
  figur: 'jo', energieAn: true
};
const figurName = () => FIGUREN[G.figur].name;
const mitName = t => String(t).replace(/\{NAME\}/g, figurName());

/* ---------------- Hilfsfunktionen ---------------- */
const ueberlapp = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
function mischen(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function hash(n) {
  n = (n << 13) ^ n;
  return ((n * (n * n * 15731 + 789221) + 1376312589) & 0x7fffffff) / 0x7fffffff;
}
class Stapel {
  constructor(liste) { this.liste = liste.slice(); this.rest = []; }
  naechste() {
    if (!this.rest.length) this.rest = mischen(this.liste.slice());
    return this.rest.pop();
  }
}
function tileAt(L, tx, ty) {
  if (tx < 0 || tx >= L.w) return 'S';
  if (ty < 0 || ty >= L.h) return '.';
  return L.map[ty][tx];
}
const istFest = (L, tx, ty) => FEST.has(tileAt(L, tx, ty));
function setTile(L, tx, ty, ch) { if (tx >= 0 && tx < L.w && ty >= 0 && ty < L.h) L.map[ty][tx] = ch; }

/* ---------------- Kacheln je Welt erzeugen ---------------- */
function rng(seed) { let s = seed; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
function kachel(zeichne) {
  const c = document.createElement('canvas'); c.width = c.height = TILE;
  const x = c.getContext('2d'); zeichne(x); return c;
}
function baueKacheln(W) {
  const f = W.farben, T = {};
  T.erde = kachel(x => {
    x.fillStyle = f.erde; x.fillRect(0, 0, 16, 16);
    const r = rng(7);
    x.fillStyle = f.erdeDunkel; for (let i = 0; i < 7; i++) x.fillRect(Math.floor(r() * 15), Math.floor(r() * 15), 2, 1);
    x.fillStyle = f.erdeHell; for (let i = 0; i < 4; i++) x.fillRect(Math.floor(r() * 15), Math.floor(r() * 15), 1, 1);
  });
  T.decke = kachel(x => {
    x.drawImage(T.erde, 0, 0);
    x.fillStyle = f.gras; x.fillRect(0, 0, 16, 5);
    x.fillStyle = f.grasDunkel; x.fillRect(0, 5, 16, 1);
    for (let i = 1; i < 16; i += 4) x.fillRect(i, 6, 2, 1);
    x.fillStyle = f.grasHell; for (let i = 0; i < 16; i += 3) x.fillRect(i, 0, 2, 1);
  });
  T.S = kachel(x => {
    x.fillStyle = f.stein; x.fillRect(0, 0, 16, 16);
    x.fillStyle = '#ffffff40'; x.fillRect(0, 0, 16, 2); x.fillRect(0, 0, 2, 16);
    x.fillStyle = '#00000050'; x.fillRect(0, 14, 16, 2); x.fillRect(14, 0, 2, 16);
    x.fillStyle = '#00000030'; x.fillRect(5, 5, 4, 1); x.fillRect(8, 6, 1, 3);
  });
  T.B = kachel(x => {
    x.fillStyle = f.ziegel; x.fillRect(0, 0, 16, 16);
    x.fillStyle = '#00000055';
    x.fillRect(0, 7, 16, 1); x.fillRect(0, 15, 16, 1);
    x.fillRect(7, 0, 1, 7); x.fillRect(3, 8, 1, 7); x.fillRect(12, 8, 1, 7);
    x.fillStyle = '#ffffff30'; x.fillRect(0, 0, 7, 1); x.fillRect(8, 0, 8, 1); x.fillRect(0, 8, 3, 1); x.fillRect(4, 8, 8, 1);
  });
  const block = (symbol) => kachel(x => {
    x.fillStyle = '#1a1c2c'; x.fillRect(0, 0, 16, 16);
    x.fillStyle = f.block; x.fillRect(1, 1, 14, 14);
    x.fillStyle = '#ffffff60'; x.fillRect(1, 1, 14, 1); x.fillRect(1, 1, 1, 14);
    x.fillStyle = '#00000040'; x.fillRect(1, 14, 14, 1); x.fillRect(14, 1, 1, 14);
    x.fillStyle = '#7a4a10'; [[2, 2], [13, 2], [2, 13], [13, 13]].forEach(([a, b]) => x.fillRect(a, b, 1, 1));
    if (symbol === 'k') {
      x.fillStyle = '#1a1c2c';
      x.fillRect(7, 3, 2, 1); x.fillRect(6, 4, 4, 1); x.fillRect(5, 5, 6, 5); x.fillRect(6, 10, 4, 1); x.fillRect(7, 11, 2, 1);
      x.fillStyle = '#73eff7'; x.fillRect(7, 4, 2, 1); x.fillRect(6, 5, 4, 5); x.fillRect(7, 10, 2, 1);
      x.fillStyle = '#41a6f6'; x.fillRect(8, 6, 2, 4);
    } else {
      x.drawImage(SPR.herz, 4, 4);
    }
  });
  T['?'] = block('k');
  T['*'] = block('h');
  T.U = kachel(x => {
    x.fillStyle = '#1a1c2c'; x.fillRect(0, 0, 16, 16);
    x.fillStyle = '#8a6a4a'; x.fillRect(1, 1, 14, 14);
    x.fillStyle = '#00000040'; x.fillRect(1, 14, 14, 1); x.fillRect(14, 1, 1, 14);
    x.fillStyle = '#5a4030'; [[3, 3], [12, 3], [3, 12], [12, 12]].forEach(([a, b]) => x.fillRect(a, b, 1, 1));
  });
  T['='] = kachel(x => {
    x.fillStyle = '#1a1c2c'; x.fillRect(0, 0, 16, 6);
    x.fillStyle = '#c08850'; x.fillRect(0, 1, 16, 4);
    x.fillStyle = '#e0b070'; x.fillRect(0, 1, 16, 1);
    x.fillStyle = '#80502a'; x.fillRect(7, 1, 1, 4); x.fillRect(15, 1, 1, 4);
  });
  T['^'] = kachel(x => {
    for (let s = 0; s < 3; s++) {
      const bx = s * 5 + 1;
      for (let r = 0; r < 8; r++) {
        const half = Math.floor(r / 3);
        x.fillStyle = '#1a1c2c'; x.fillRect(bx + 2 - half - 0, 8 + r, half * 2 + 1, 1);
        x.fillStyle = r < 2 ? '#f4f4f4' : '#94b0c2'; if (half > 0) x.fillRect(bx + 2 - half + 1, 8 + r, half * 2 - 1, 1);
      }
    }
  });
  T.T = kachel(x => {
    x.drawImage(T.erde, 0, 0);
    x.fillStyle = '#1a1c2c'; x.fillRect(0, 0, 16, 7);
    x.fillStyle = '#e43b44'; x.fillRect(0, 1, 16, 4);
    x.fillStyle = '#f4f4f4'; x.fillRect(0, 2, 16, 1);
    x.fillStyle = '#94b0c2'; x.fillRect(2, 7, 2, 9); x.fillRect(12, 7, 2, 9);
  });
  return T;
}

/* ---------------- Level laden ---------------- */
function ladeLevel(i) {
  const L = buildLevel(i);
  G.level = L;
  G.tiles = baueKacheln(WORLDS[i]);
  G.partikel = [];
  const F = FRAGEN[i] || { gegner: [], boss: [] };
  G.pools = { gegner: new Stapel(F.gegner), boss: new Stapel(F.boss.length ? F.boss : F.gegner) };
  G.herzen = G.maxHerzen;
  G.spieler = {
    x: L.spawn.x, y: L.spawn.y, w: 10, h: 18, vx: 0, vy: 0, blick: 1, amBoden: false,
    schlag: 0, unverwundbar: 0, coyote: 0, sprungPuffer: 0, laufT: 0, anim: 'idle', federt: false, getroffen: null, feder: null, aua: 0
  };
  L.checkpoint = { x: L.spawn.x, y: L.spawn.y };
  G.camX = 0;
  G.wagenX = 0;
  G.hinweisAktiv = -1;
  zeigeHinweis(null);
}

/* ---------------- Physik ---------------- */
function bewege(e, L) {
  const res = { boden: null, kopf: null, wand: false };
  // waagrecht
  e.x += e.vx;
  if (e.vx !== 0) {
    const y0 = Math.floor(e.y / TILE), y1 = Math.floor((e.y + e.h - 0.01) / TILE);
    if (e.vx > 0) {
      const tx = Math.floor((e.x + e.w - 0.01) / TILE);
      for (let ty = y0; ty <= y1; ty++) if (istFest(L, tx, ty)) { e.x = tx * TILE - e.w; e.vx = 0; res.wand = true; break; }
    } else {
      const tx = Math.floor(e.x / TILE);
      for (let ty = y0; ty <= y1; ty++) if (istFest(L, tx, ty)) { e.x = (tx + 1) * TILE; e.vx = 0; res.wand = true; break; }
    }
  }
  // senkrecht
  const vorherUnten = e.y + e.h;
  e.y += e.vy;
  e.amBoden = false;
  const x0 = Math.floor(e.x / TILE), x1 = Math.floor((e.x + e.w - 0.01) / TILE);
  if (e.vy > 0) {
    const ty = Math.floor((e.y + e.h - 0.01) / TILE);
    for (let tx = x0; tx <= x1; tx++) {
      const ch = tileAt(L, tx, ty);
      if (FEST.has(ch) || (ch === '=' && vorherUnten <= ty * TILE + 0.5)) {
        e.y = ty * TILE - e.h; e.vy = 0; e.amBoden = true;
        if (!res.boden || ch === 'T') { res.boden = ch; res.bx = tx; res.by = ty; }
      }
    }
  } else if (e.vy < 0) {
    const ty = Math.floor(e.y / TILE);
    const mitte = Math.floor((e.x + e.w / 2) / TILE);
    let treffer = -1;
    for (let tx = x0; tx <= x1; tx++) if (istFest(L, tx, ty) && (treffer < 0 || tx === mitte)) treffer = tx;
    if (treffer >= 0) { e.y = (ty + 1) * TILE; e.vy = 0; res.kopf = tileAt(L, treffer, ty); res.kx = treffer; res.ky = ty; }
  }
  return res;
}

/* ---------------- Blöcke, Partikel ---------------- */
function partikel(x, y, farbe, n, staerke) {
  for (let i = 0; i < n; i++) {
    G.partikel.push({ x, y, vx: (Math.random() - 0.5) * staerke * 2, vy: -Math.random() * staerke * 1.5 - 1, leben: 30 + Math.random() * 20, farbe, g: 0.2, gr: 2 });
  }
}
function wolke(x, y, farbe) {
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    G.partikel.push({ x, y, vx: Math.cos(a) * 1.3, vy: Math.sin(a) * 1.3, leben: 22, farbe: farbe || '#f4f4f4', g: 0, gr: 3 });
  }
}
function kristallPlus(n) { G.kristalle += n; Sound.play('kristall'); }

function trefferBlock(L, tx, ty) {
  const ch = tileAt(L, tx, ty);
  if (ch === 'B') {
    setTile(L, tx, ty, '.');
    partikel(tx * TILE + 8, ty * TILE + 8, L.theme.farben.ziegel, 10, 2.2);
    Sound.play('bruch');
    return true;
  }
  if (ch === '?') {
    setTile(L, tx, ty, 'U');
    L.bumps.push({ tx, ty, t: 8 });
    kristallPlus(1);
    L.objekte.push({ typ: 'pop', x: tx * TILE + 4, y: ty * TILE - 10, w: 8, h: 10, t: 0 });
    return true;
  }
  if (ch === '*') {
    setTile(L, tx, ty, 'U');
    L.bumps.push({ tx, ty, t: 8 });
    L.objekte.push({ typ: 'herz', x: tx * TILE + 4, y: ty * TILE - 8, w: 9, h: 8 });
    Sound.play('plopp');
    return true;
  }
  return false;
}

function besiege(e) {
  e.weg = true;
  wolke(e.x + e.w / 2, e.y + e.h / 2);
  Sound.play('plopp');
}

/* ---------------- Spieler ---------------- */
function schaden(quelle) {
  const p = G.spieler;
  if (p.unverwundbar > 0 || G.state !== 'spiel') return;
  G.herzen--;
  p.unverwundbar = 90;
  p.aua = 22;
  p.feder = null;
  Sound.play('aua');
  p.vy = -4;
  p.vx = (p.x + p.w / 2 < quelle.x + quelle.w / 2) ? -2.5 : 2.5;
  if (G.herzen <= 0) spielVorbei();
}

function absturz() {
  const p = G.spieler, L = G.level;
  G.herzen--;
  Sound.play('aua');
  if (G.herzen <= 0) { spielVorbei(); return; }
  p.x = L.checkpoint.x; p.y = L.checkpoint.y; p.vx = 0; p.vy = 0;
  p.unverwundbar = 90;
  G.camX = kameraGrenze(p.x - VW * 0.4);
}

function updateSpieler(p, L) {
  const s = Input.zustand;
  const richtung = (s.rechts ? 1 : 0) - (s.links ? 1 : 0);
  if (richtung) { p.vx += richtung * (p.amBoden ? 0.32 : 0.22); p.blick = richtung; }
  else { p.vx *= p.amBoden ? 0.72 : 0.94; if (Math.abs(p.vx) < 0.05) p.vx = 0; }
  p.vx = Math.max(-PHYS.maxV, Math.min(PHYS.maxV, p.vx));

  if (s.sprungNeu) p.sprungPuffer = 7; else if (p.sprungPuffer > 0) p.sprungPuffer--;
  if (p.amBoden) p.coyote = 6; else if (p.coyote > 0) p.coyote--;
  // Trampolin: das Tuch gibt kurz nach (Bewegungsenergie -> Spannenergie) und schleudert dann hoch
  if (p.feder) {
    const f = p.feder;
    f.t++;
    p.vy = 0;
    bewege(p, L);
    f.aus = s.springen ? 11.6 : 10.2;
    if (f.t >= f.dauer) {
      p.vy = -f.aus; p.feder = null; p.federt = true; p.amBoden = false; p.coyote = 0;
      Sound.play('trampolin');
    }
    p.anim = 'idle';
    if (p.unverwundbar > 0) p.unverwundbar--;
    return;
  }

  if (p.sprungPuffer > 0 && p.coyote > 0) {
    p.vy = -PHYS.sprung; p.sprungPuffer = 0; p.coyote = 0; p.amBoden = false;
    Sound.play('sprung');
  }
  if (p.vy >= 0) p.federt = false;
  if (!s.springen && !p.federt && p.vy < -3) p.vy = -3;   // kurzer Sprung, wenn die Taste früh losgelassen wird
  p.vy = Math.min(p.vy + PHYS.grav, PHYS.maxFall);

  if (s.schlagNeu && p.schlag <= 0) { p.schlag = 16; p.getroffen = new Set(); Sound.play('schlag'); }
  if (p.schlag > 0) p.schlag--;

  const warBoden = p.amBoden, vAufprall = p.vy;
  const r = bewege(p, L);
  if (r.boden === 'T') {
    p.feder = { t: 0, dauer: 9, ein: 0.5 * vAufprall * vAufprall, aus: 10.2 };
    p.vy = 0; p.amBoden = false; p.coyote = 0;
    L.bumps.push({ tx: r.bx, ty: r.by, t: 18, max: 18, runter: true });
    if (tileAt(L, r.bx + 1, r.by) === 'T') L.bumps.push({ tx: r.bx + 1, ty: r.by, t: 18, max: 18, runter: true });
    if (tileAt(L, r.bx - 1, r.by) === 'T') L.bumps.push({ tx: r.bx - 1, ty: r.by, t: 18, max: 18, runter: true });
  } else if (!warBoden && p.amBoden && vAufprall > 3) {
    landeEffekt(p, vAufprall);
  }
  if (r.kopf) {
    if (!trefferBlock(L, r.kx, r.ky)) Sound.play('dumpf');
  }
  if (p.schlag >= 4 && p.schlag <= 12) schlagen(p, L);

  // Gefahren
  const x0 = Math.floor(p.x / TILE), x1 = Math.floor((p.x + p.w - 0.01) / TILE);
  const y0 = Math.floor(p.y / TILE), y1 = Math.floor((p.y + p.h - 0.01) / TILE);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const ch = tileAt(L, tx, ty);
    if (ch === '^' && ueberlapp(p, { x: tx * TILE + 2, y: ty * TILE + 9, w: 12, h: 7 })) schaden({ x: tx * TILE, y: ty * TILE, w: 16, h: 16 });
    if (ch === '~' && p.y + p.h > ty * TILE + 4) { absturz(); return; }
  }
  if (p.y > L.h * TILE + 16) { absturz(); return; }
  if (p.unverwundbar > 0) p.unverwundbar--;

  // Animation
  if (p.aua > 0) { p.aua--; p.anim = 'aua'; }
  else if (!p.amBoden) p.anim = p.vy < 0 ? 'sprung' : 'fall';
  else if (Math.abs(p.vx) > 0.3) {
    p.laufT += Math.abs(p.vx);
    p.anim = ['lauf1', 'lauf2', 'lauf3', 'lauf2'][Math.floor(p.laufT / 7) % 4];
  } else p.anim = 'idle';
}

/* Beim Landen: Staub – und bei harten Landungen kleine Wärmefunken (Bewegungsenergie -> thermische Energie) */
function landeEffekt(p, v) {
  const fx = p.x + p.w / 2, fy = p.y + p.h;
  for (let i = 0; i < 6; i++) {
    G.partikel.push({ x: fx + (i - 2.5) * 2, y: fy - 1, vx: (i < 3 ? -1 : 1) * (0.4 + Math.random() * 0.8), vy: -Math.random() * 0.4, leben: 14 + Math.random() * 6, farbe: '#e8e0d0', g: 0, gr: 2 });
  }
  if (v > 5.5) {
    for (let i = 0; i < 5; i++) {
      G.partikel.push({ x: fx + (Math.random() - 0.5) * 10, y: fy - 2, vx: (Math.random() - 0.5) * 0.4, vy: -0.5 - Math.random() * 0.6, leben: 26 + Math.random() * 10, farbe: i % 2 ? '#ff8a1f' : '#ffcd4d', g: 0.005, gr: 1 });
    }
  }
}

function schlagBox(p) {
  return { x: p.blick > 0 ? p.x + p.w : p.x - 12, y: p.y + 4, w: 12, h: 10 };
}
function schlagen(p, L) {
  const b = schlagBox(p);
  const x0 = Math.floor(b.x / TILE), x1 = Math.floor((b.x + b.w - 0.01) / TILE);
  const y0 = Math.floor(b.y / TILE), y1 = Math.floor((b.y + b.h - 0.01) / TILE);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const key = tx + ',' + ty;
    if (p.getroffen.has(key)) continue;
    p.getroffen.add(key);
    if (!trefferBlock(L, tx, ty) && istFest(L, tx, ty) && p.getroffen.size < 3) Sound.play('dumpf');
  }
  for (const e of L.objekte) {
    if ((e.typ === 'kaefer' || e.typ === 'funke') && !e.weg && ueberlapp(b, e)) besiege(e);
  }
}

/* ---------------- Objekte (Gegner, Gegenstände) ---------------- */
function updateObjekt(e, p, L) {
  const sichtbar = e.x + e.w > G.camX - 48 && e.x < G.camX + VW + 48;
  switch (e.typ) {
    case 'kaefer': {
      if (!sichtbar && !e.wach) return;
      e.wach = true;
      e.vx = e.dir * 0.5;
      e.vy = Math.min(e.vy + PHYS.grav, PHYS.maxFall);
      const r = bewege(e, L);
      if (r.wand) e.dir *= -1;
      else if (e.amBoden) {
        const fx = e.dir > 0 ? e.x + e.w + 1 : e.x - 1;
        const ftx = Math.floor(fx / TILE), fty = Math.floor((e.y + e.h + 1) / TILE);
        const ch = tileAt(L, ftx, fty);
        if (!FEST.has(ch) && ch !== '=') e.dir *= -1;
      }
      if (e.y > L.h * TILE) e.weg = true;
      beruehrung(e, p);
      break;
    }
    case 'funke':
      e.t++;
      e.x = e.x0 + Math.sin(e.t * 0.025) * 28;
      e.y = e.y0 + Math.sin(e.t * 0.07) * 8;
      if (sichtbar) beruehrung(e, p);
      break;
    case 'kristall':
      e.t++;
      if (ueberlapp(p, e)) { e.weg = true; kristallPlus(1); partikel(e.x + 4, e.y + 5, '#73eff7', 5, 1.2); }
      break;
    case 'herz':
      if (ueberlapp(p, e)) {
        e.weg = true;
        if (G.herzen < G.maxHerzen) G.herzen++; else G.kristalle += 3;
        Sound.play('herz');
      }
      break;
    case 'pop':
      e.t++; e.y -= Math.max(0, 2.2 - e.t * 0.12);
      if (e.t > 24) e.weg = true;
      break;
    case 'fahne':
      if (!e.aktiv && ueberlapp(p, { x: e.x - 4, y: e.y, w: e.w + 8, h: e.h })) {
        e.aktiv = true;
        L.checkpoint = { x: e.x - 2, y: e.y + e.h - 18 };
        Sound.play('fahne');
        partikel(e.x + 6, e.y + 4, '#38b764', 8, 1.5);
      }
      break;
    case 'waechter':
      if (e.pause > 0) e.pause--;
      if (e.pause <= 0 && G.state === 'spiel' && ueberlapp(p, { x: e.x + 2, y: e.y - 240, w: e.w - 4, h: e.h + 240 })) waechterAufgabe(e);
      break;
    case 'boss':
      if (!e.aktiv && G.state === 'spiel' && p.x > e.x - 140) bossKampf(e);
      break;
  }
}

function beruehrung(e, p) {
  if (e.weg || !ueberlapp(p, e)) return;
  if (p.vy > 0 && p.y + p.h - p.vy <= e.y + 5) {   // von oben draufgesprungen
    besiege(e);
    p.vy = Input.zustand.springen ? -7 : -5;
    p.federt = true;
  } else {
    schaden(e);
  }
}

/* ---------------- Aufgaben: Wächter und Boss ---------------- */
function statusHerzen() {
  return `<span class="herzen" title="Herzen">${'♥'.repeat(Math.max(0, G.herzen))}<span class="leer">${'♥'.repeat(Math.max(0, G.maxHerzen - G.herzen))}</span></span>`;
}
function jokerApi() {
  return { anzahl: () => G.joker, nutzen: () => { G.joker = Math.max(0, G.joker - 1); } };
}
function merke(q, ok) {
  const st = G.statistik[G.welt];
  st.gesamt++;
  if (ok) st.richtig++;
  else {
    const text = q.frage || q.aussage;
    if (!G.fehler.some(f => f.text === text)) G.fehler.push({ welt: G.welt, text });
  }
}

async function waechterAufgabe(e) {
  G.state = 'pause';
  const p = G.spieler;
  p.vx = 0;
  const herzWeg = EINSTELLUNGEN.herzVerlustBeiFehler;
  const q = G.pools.gegner.naechste();
  const ok = await Quiz.frage(q, {
    titel: 'Energiewächter', status: statusHerzen, joker: jokerApi(),
    nachRichtig: 'Der Wächter lässt dich durch. +3 Kristalle!',
    nachFalsch: herzWeg ? 'Du verlierst ein Herz. Der Wächter stellt dir gleich eine neue Aufgabe.' : 'Der Wächter stellt dir gleich eine neue Aufgabe.'
  });
  merke(q, ok);
  Quiz.schliessen();
  if (ok) {
    e.weg = true;
    wolke(e.x + 8, e.y + 12, '#73eff7');
    G.kristalle += 3;
  } else {
    if (herzWeg) G.herzen--;
    e.pause = 45;
    p.x = e.x - p.w - 18; p.vx = 0; p.vy = 0;
    p.unverwundbar = 45;
    if (G.herzen <= 0) { spielVorbei(); return; }
  }
  weiterSpielen();
}

function statusBoss(b) {
  const W = WORLDS[G.welt];
  return `<span class="bossleiste">${Quiz.esc(W.boss.kurz)} <span class="balken"><i style="width:${Math.round(b.hp / b.max * 100)}%"></i></span></span>${statusHerzen()}`;
}

async function bossKampf(b) {
  b.aktiv = true;
  G.state = 'pause';
  G.spieler.vx = 0;
  const W = WORLDS[G.welt];
  const herzWeg = EINSTELLUNGEN.herzVerlustBeiFehler;
  await Quiz.info({
    titel: W.boss.name,
    text: `<p class="zitat">${mitName(W.boss.intro)}</p><p>Beantworte <b>${b.max} Aufgaben</b> richtig, um ${Quiz.esc(W.boss.kurz)} zu besiegen.` +
      (herzWeg ? ' Bei jeder falschen Antwort verlierst du ein Herz.' : '') + '</p>',
    knopf: 'Duell starten!'
  });
  while (b.hp > 0 && G.herzen > 0) {
    const q = G.pools.boss.naechste();
    const ok = await Quiz.frage(q, {
      titel: 'Duell', status: () => statusBoss(b), joker: jokerApi(),
      nachRichtig: b.hp > 1 ? `Treffer! ${W.boss.kurz} wankt.` : 'Volltreffer!',
      nachFalsch: herzWeg ? (G.herzen > 1 ? 'Autsch – du verlierst ein Herz.' : 'Oh nein – das war dein letztes Herz!') : 'Versuch es mit der nächsten Aufgabe!'
    });
    merke(q, ok);
    if (ok) { b.hp--; b.trefferFrame = G.frame; Sound.play('treffer'); }
    else if (herzWeg) G.herzen--;
  }
  if (G.herzen <= 0) { Quiz.schliessen(); spielVorbei(); return; }
  b.weg = true;
  for (let i = 0; i < 4; i++) partikel(b.x + 24, b.y + 24, i % 2 ? W.boss.m : '#ffcd4d', 12, 3);
  wolke(b.x + 24, b.y + 24);
  Sound.play('sieg');
  await Quiz.info({ titel: 'Geschafft!', text: `<p class="zitat">${W.boss.outro}</p>`, knopf: 'Weiter' });
  weltGeschafft();
}

/* ---------------- Spielablauf ---------------- */
function weiterSpielen() {
  Quiz.schliessen();
  Input.reset();
  G.state = 'spiel';
  document.body.classList.add('imspiel');
}
function anhalten() {
  G.state = 'pause';
  document.body.classList.remove('imspiel');
  zeigeHinweis(null);
}

function neuesSpiel() {
  G.kristalle = 0; G.joker = 0;
  G.maxHerzen = EINSTELLUNGEN.startHerzen;
  G.statistik = WORLDS.map(() => ({ richtig: 0, gesamt: 0 }));
  G.fehler = [];
}

async function startWelt(i) {
  G.welt = i;
  G.snapshot = { kristalle: G.kristalle, joker: G.joker, maxHerzen: G.maxHerzen };
  ladeLevel(i);
  anhalten();
  const W = WORLDS[i];
  await Quiz.info({ titel: `Welt ${i + 1}: ${W.name}`, untertitel: 'Thema: ' + W.thema, text: W.intro, knopf: "Los geht's!" });
  weiterSpielen();
}

async function spielVorbei() {
  if (G.state === 'vorbei') return;
  anhalten();
  G.state = 'vorbei';
  Sound.play('falsch');
  await Quiz.info({
    titel: 'Keine Herzen mehr!',
    text: '<p>Kein Problem – aus Fehlern lernt man! Lies dir die Erklärungen in Ruhe durch und versuche es noch einmal.</p>' +
      '<p>Die Welt beginnt von vorn. Deine Kristalle und Joker bekommst du so zurück, wie sie am Anfang der Welt waren.</p>',
    knopf: 'Welt neu starten'
  });
  Object.assign(G, G.snapshot);
  startWelt(G.welt);
}

async function weltGeschafft() {
  anhalten();
  const i = G.welt, st = G.statistik[i];
  const letzte = i === WORLDS.length - 1;
  const bonus = 10;
  G.kristalle += bonus;
  let text = `<p>Du hast <b>${WORLDS[i].name}</b> durchquert!</p>` +
    `<p>Aufgaben in dieser Welt: <b>${st.richtig} von ${st.gesamt}</b> richtig.</p>` +
    `<p>Bonus: +${bonus} Kristalle (jetzt ${G.kristalle})</p>`;
  if (!letzte) {
    text += `<p class="code">Code für Welt ${i + 2}: <b>${EINSTELLUNGEN.codes[i + 1]}</b></p>` +
      `<p class="mini">Schreib dir den Code auf – damit kannst du später direkt in Welt ${i + 2} einsteigen.</p>`;
  }
  while (true) {
    const r = await Quiz.menue(`<h2>Welt ${i + 1} geschafft!</h2>${text}<div class="knoepfe">` +
      (letzte ? '' : '<button data-v="laden">Zum Kristall-Laden</button>') +
      `<button class="hauptknopf" data-v="weiter" data-enter>${letzte ? 'Zum Ergebnis' : 'Weiter zu Welt ' + (i + 2)}</button></div>`);
    if (r.wert === 'laden') { await laden(); text = text.replace(/\(jetzt \d+\)/, `(jetzt ${G.kristalle})`); continue; }
    break;
  }
  if (letzte) ergebnis(); else startWelt(i + 1);
}

async function laden() {
  const P = EINSTELLUNGEN.preise;
  while (true) {
    const jokerOk = G.kristalle >= P.joker;
    const herzOk = G.kristalle >= P.herz && G.maxHerzen < P.maxHerzen;
    const r = await Quiz.menue(
      `<h2>Kristall-Laden</h2><p>Deine Kristalle: <b>${G.kristalle}</b></p><div class="laden">` +
      `<div class="ware"><div><b>50:50-Joker</b><br><span class="mini">Streicht bei einer Auswahlaufgabe falsche Antworten weg, bis nur noch zwei übrig sind. Du hast: ${G.joker}</span></div>` +
      `<button data-v="joker" ${jokerOk ? '' : 'disabled'}>${P.joker} Kristalle</button></div>` +
      `<div class="ware"><div><b>Extra-Herz</b><br><span class="mini">Du startest jede Welt mit einem Herz mehr. Du hast: ${G.maxHerzen} (höchstens ${P.maxHerzen})</span></div>` +
      `<button data-v="herz" ${herzOk ? '' : 'disabled'}>${P.herz} Kristalle</button></div>` +
      `</div><div class="knoepfe"><button class="hauptknopf" data-v="fertig" data-enter>Laden verlassen</button></div>`);
    if (r.wert === 'joker' && jokerOk) { G.kristalle -= P.joker; G.joker++; Sound.play('kauf'); }
    else if (r.wert === 'herz' && herzOk) { G.kristalle -= P.herz; G.maxHerzen++; Sound.play('kauf'); }
    else if (r.wert === 'fertig') break;
  }
}

async function ergebnis() {
  anhalten();
  let richtig = 0, gesamt = 0;
  let zeilen = '';
  G.statistik.forEach((st, i) => {
    richtig += st.richtig; gesamt += st.gesamt;
    zeilen += `<tr><td>Welt ${i + 1}: ${WORLDS[i].name}</td><td>${st.gesamt ? st.richtig + ' / ' + st.gesamt : '–'}</td></tr>`;
  });
  const fehler = G.fehler.slice(0, 12).map(f => `<li>${Quiz.esc(f.text)}</li>`).join('');
  await Quiz.menue(
    `<h2>Du hast Graf Vergeuder besiegt!</h2>` +
    `<p>${figurName()} und du habt bewiesen: <b>Energie geht nicht verloren – sie wird umgewandelt.</b></p>` +
    `<table class="ergebnis"><tr><th>Welt</th><th>richtig</th></tr>${zeilen}` +
    `<tr><th>Gesamt</th><th>${richtig} / ${gesamt}</th></tr></table>` +
    (fehler ? `<p><b>Diese Aufgaben solltest du dir noch einmal ansehen:</b></p><ul class="fehlerliste">${fehler}</ul>` : '<p><b>Perfekt – keine einzige falsche Antwort!</b></p>') +
    `<p class="mini">Gesammelte Kristalle: ${G.kristalle}</p>` +
    `<div class="knoepfe"><button class="hauptknopf" data-v="ok" data-enter>Zum Titelbildschirm</button></div>`);
  titel();
}

function steuerungText() {
  return '<p><b>Tastatur</b><br>Laufen: ← → oder A / D<br>Springen: Leertaste, ↑ oder W (länger drücken = höher springen)<br>' +
    'Schlagen: X oder J<br>Pause: P oder Esc · Ton an/aus: M · Energieanzeige an/aus: E<br>In Aufgaben: Zahlen 1–4 wählen eine Antwort, Enter = weiter</p>' +
    '<p><b>Tablet</b><br>◀ ▶ laufen · A springen · B schlagen · II Pause</p>' +
    '<p><b>Tipps</b><br>Zerschlage Mauern und Gegner mit Schlägen oder spring von oben auf Gegner. ' +
    'Goldene Blöcke enthalten Kristalle. Fahnen speichern deinen Fortschritt im Level.</p>';
}

async function pause() {
  if (G.state !== 'spiel') return;
  anhalten();
  while (true) {
    const r = await Quiz.menue(`<h2>Pause</h2><div class="knoepfe senkrecht">` +
      `<button class="hauptknopf" data-v="weiter" data-enter>Weiterspielen</button>` +
      `<button data-v="ton">Ton: ${Sound.an ? 'an' : 'aus'}</button>` +
      `<button data-v="energie">Energieanzeige: ${G.energieAn ? 'an' : 'aus'}</button>` +
      `<button data-v="steuerung">Steuerung</button>` +
      `<button data-v="neu">Welt neu starten</button>` +
      `<button data-v="titel">Zum Titelbildschirm</button></div>`);
    if (r.wert === 'ton') { Sound.umschalten(); continue; }
    if (r.wert === 'energie') { G.energieAn = !G.energieAn; continue; }
    if (r.wert === 'steuerung') { await Quiz.info({ titel: 'Steuerung', text: steuerungText() }); continue; }
    if (r.wert === 'neu') { Object.assign(G, G.snapshot); startWelt(G.welt); return; }
    if (r.wert === 'titel') { titel(); return; }
    weiterSpielen();
    return;
  }
}

async function figurWaehlen() {
  const bild = id => SPR.figuren[id].idle.r.toDataURL();
  const r = await Quiz.menue(
    `<h2>Mit wem möchtest du spielen?</h2><div class="figuren">` +
    Object.entries(FIGUREN).map(([id, f]) =>
      `<button class="figur" data-v="${id}"><img src="${bild(id)}" alt=""><span>${f.name}</span></button>`).join('') +
    `</div>`, 'titel');
  G.figur = FIGUREN[r.wert] ? r.wert : 'jo';
}

async function titel() {
  anhalten();
  G.state = 'titel';
  G.level = null;
  G.welt = 0;
  while (true) {
    const r = await Quiz.menue(
      `<h1 class="logo">Jo &amp; Jule und die<br><span>Energie-Expedition</span></h1>` +
      `<p>Ein Physik-Jump-and-Run zum Thema Energie</p>` +
      `<div class="knoepfe mitte"><button class="hauptknopf" data-v="start" data-enter>Spiel starten</button>` +
      `<button data-v="code">Code eingeben</button><button data-v="steuerung">Steuerung</button></div>`, 'titel');
    Sound.init();
    if (r.wert === 'start') {
      neuesSpiel();
      await figurWaehlen();
      await Quiz.info({
        titel: 'Die Geschichte',
        text: '<p>Der fiese <b>Graf Vergeuder</b> hat die Energie-Kristalle des Landes gestohlen. Er prahlt: ' +
          '<i>„Ich verbrauche einfach alle Energie, bis keine mehr übrig ist!“</i></p>' +
          `<p>${figurName()} ist sich sicher, dass da etwas nicht stimmen kann … Hilf ${figurName()}, durch vier Welten zu reisen und den Grafen zu stellen!</p>` +
          '<p>Unterwegs versperren dir <b>Energiewächter</b> den Weg, und am Ende jeder Welt wartet ein <b>Boss</b>. ' +
          'Besiegen kannst du sie nur mit deinem Wissen über Energie.</p>',
        knopf: "Auf geht's!"
      });
      startWelt(0);
      return;
    }
    if (r.wert === 'code') {
      const c = await Quiz.menue(
        `<h2>Code eingeben</h2><p>Gib den Code ein, den du am Ende einer Welt bekommen hast.</p>` +
        `<input type="text" autocomplete="off" spellcheck="false" maxlength="20" aria-label="Code">` +
        `<div class="knoepfe"><button data-v="zurueck">Zurück</button><button class="hauptknopf" data-v="ok" data-enter>Los</button></div>`);
      if (c.wert !== 'ok') continue;
      const code = c.text.trim().toUpperCase().replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/ß/g, 'SS');
      const idx = EINSTELLUNGEN.codes.indexOf(code);
      if (idx > 0 && code) {
        neuesSpiel();
        await figurWaehlen();
        G.kristalle = idx * 15;
        startWelt(idx);
        return;
      }
      await Quiz.info({ titel: 'Hmm …', text: '<p>Diesen Code kenne ich nicht. Prüfe bitte die Schreibweise.</p>' });
      continue;
    }
    if (r.wert === 'steuerung') await Quiz.info({ titel: 'Steuerung', text: steuerungText() });
  }
}

/* ---------------- Hinweise ---------------- */
function zeigeHinweis(text) {
  if (!text) { hinweisEl.classList.remove('sichtbar'); return; }
  hinweisEl.textContent = text;
  hinweisEl.classList.add('sichtbar');
}
function pruefeHinweise(p, L) {
  let nr = -1;
  for (const e of L.objekte) {
    if (e.typ === 'schild' && Math.abs((e.x + 7) - (p.x + p.w / 2)) < 56) { nr = e.nr; break; }
  }
  if (nr !== G.hinweisAktiv) {
    G.hinweisAktiv = nr;
    const h = L.theme.hinweise && L.theme.hinweise[nr];
    zeigeHinweis(h ? (Input.istTouch() ? h.touch : h.tastatur) : null);
  }
}

/* ---------------- Kamera ---------------- */
function kameraGrenze(x) {
  const L = G.level;
  return Math.max(0, Math.min(L.w * TILE - VW, x));
}

/* ---------------- Haupt-Update ---------------- */
function update() {
  const L = G.level, p = G.spieler;
  updateSpieler(p, L);
  for (const e of L.objekte) if (!e.weg && G.state !== 'vorbei') updateObjekt(e, p, L);
  L.objekte = L.objekte.filter(e => !e.weg);
  const ziel = kameraGrenze(p.x + p.w / 2 - VW * 0.42);
  G.camX += (ziel - G.camX) * 0.12;
  if (G.state === 'spiel') pruefeHinweise(p, L);
}

function updateImmer() {
  G.frame++;
  for (const t of G.partikel) { t.x += t.vx; t.y += t.vy; t.vy += t.g; t.leben--; }
  G.partikel = G.partikel.filter(t => t.leben > 0);
  if (G.level) {
    for (const b of G.level.bumps) b.t--;
    G.level.bumps = G.level.bumps.filter(b => b.t > 0);
  }
  if (G.state === 'titel') G.camX += 0.4;
}

/* =====================================================================
   DARSTELLUNG
   ===================================================================== */
function huegel(farbe, par, basis, amp, freq, seed) {
  const off = G.camX * par;
  ctx.fillStyle = farbe;
  ctx.beginPath();
  ctx.moveTo(0, VH);
  for (let x = 0; x <= VW; x += 4) {
    const wx = x + off;
    const y = basis + Math.sin(wx * freq + seed) * amp + Math.sin(wx * freq * 2.7 + seed * 1.3) * amp * 0.35;
    ctx.lineTo(x, Math.round(y));
  }
  ctx.lineTo(VW, VH);
  ctx.closePath();
  ctx.fill();
}

function wolken(farbe, par) {
  const off = G.camX * par + G.frame * 0.08, abst = 150;
  const i0 = Math.floor(off / abst) - 1;
  ctx.fillStyle = farbe;
  for (let i = i0; i < i0 + 5; i++) {
    const x = Math.round(i * abst - off + hash(i + 500) * 60);
    const y = 18 + Math.floor(hash(i + 99) * 50);
    ctx.fillRect(x, y, 40, 8);
    ctx.fillRect(x + 6, y - 6, 24, 8);
    ctx.fillRect(x + 14, y - 10, 12, 6);
  }
}

function wiederholt(par, abst, fn) {
  const off = G.camX * par;
  const i0 = Math.floor(off / abst) - 1;
  for (let i = i0; i <= i0 + Math.ceil(VW / abst) + 2; i++) fn(Math.round(i * abst - off), i);
}

function bahnY(wx) { return 118 + Math.sin(wx * 0.012) * 34 + Math.sin(wx * 0.031) * 12; }

function zeichneHintergrund(W) {
  const f = W.farben;
  const grd = ctx.createLinearGradient(0, 0, 0, VH);
  grd.addColorStop(0, f.himmel[0]); grd.addColorStop(1, f.himmel[1]);
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, VW, VH);

  if (W.deko === 'wald') {
    wolken(f.wolke, 0.1);
    huegel(f.fern, 0.15, 150, 18, 0.012, 1);
    huegel(f.mitte, 0.3, 175, 14, 0.02, 4);
    wiederholt(0.5, 40, (x, i) => {
      const h = 30 + Math.floor(hash(i) * 40);
      const b = 212;
      ctx.fillStyle = f.stamm; ctx.fillRect(x + 7, b - h, 4, h);
      ctx.fillStyle = f.nah;
      ctx.fillRect(x, b - h - 16, 18, 20);
      ctx.fillRect(x + 3, b - h - 24, 12, 8);
      ctx.fillStyle = '#ffffff18'; ctx.fillRect(x + 3, b - h - 14, 5, 4);
    });
  } else if (W.deko === 'berge') {
    // Sonne
    ctx.fillStyle = '#fff2c4'; ctx.fillRect(300, 30, 26, 26); ctx.fillRect(296, 34, 34, 18); ctx.fillRect(304, 26, 18, 34);
    wolken(f.wolke, 0.08);
    wiederholt(0.12, 110, (x, i) => {
      const h = 70 + hash(i) * 60;
      ctx.fillStyle = f.fern;
      ctx.beginPath(); ctx.moveTo(x - 70, 200); ctx.lineTo(x, 200 - h); ctx.lineTo(x + 70, 200); ctx.fill();
      ctx.fillStyle = '#ffffffaa';
      ctx.beginPath(); ctx.moveTo(x - 12, 200 - h + 17); ctx.lineTo(x, 200 - h); ctx.lineTo(x + 12, 200 - h + 17); ctx.fill();
    });
    // Achterbahn im Hintergrund
    const par = 0.35, off = G.camX * par;
    ctx.fillStyle = f.mitte;
    for (let x = -(off % 20); x < VW; x += 20) { const y = bahnY(x + off); ctx.fillRect(Math.round(x), Math.round(y), 2, VH - y); }
    ctx.strokeStyle = f.schiene; ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= VW; x += 4) { const y = bahnY(x + off); if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
    // Wagen: unten schnell, oben langsam (Lage- und Bewegungsenergie!)
    let sx = G.wagenX - off;
    if (sx > VW + 40 || sx < -80) { G.wagenX = off - 40; sx = -40; }
    const wy = bahnY(G.wagenX);
    G.wagenX += 0.4 + Math.max(0, wy - 80) * 0.03;
    ctx.fillStyle = '#1a1c2c'; ctx.fillRect(Math.round(sx) - 1, Math.round(wy) - 9, 14, 8);
    ctx.fillStyle = '#ffcd4d'; ctx.fillRect(Math.round(sx), Math.round(wy) - 8, 12, 6);
    ctx.fillStyle = '#1a1c2c'; ctx.fillRect(Math.round(sx) + 2, Math.round(wy) - 12, 3, 4); ctx.fillRect(Math.round(sx) + 7, Math.round(wy) - 12, 3, 4);
    huegel(f.nah, 0.5, 200, 10, 0.03, 2);
  } else if (W.deko === 'stadt') {
    wolken(f.wolke, 0.08);
    wiederholt(0.12, 26, (x, i) => {
      const h = 50 + Math.floor(hash(i) * 70), w = 18 + Math.floor(hash(i + 7) * 8);
      ctx.fillStyle = f.fern; ctx.fillRect(x, 200 - h, w, h);
      ctx.fillStyle = '#ffe9a0';
      for (let yy = 200 - h + 5; yy < 195; yy += 8) for (let xx = x + 3; xx < x + w - 3; xx += 5) if (hash(xx * 3 + yy) > 0.6) ctx.fillRect(xx, yy, 2, 3);
    });
    // Windräder
    wiederholt(0.3, 150, (x, i) => {
      const hy = 95 + Math.floor(hash(i + 3) * 20);
      ctx.fillStyle = '#e8eef4'; ctx.fillRect(x - 1, hy, 3, VH - hy);
      ctx.strokeStyle = '#f4f7fa'; ctx.lineWidth = 2;
      const a0 = G.frame * 0.04 + i;
      for (let k = 0; k < 3; k++) {
        const a = a0 + k * 2.094;
        ctx.beginPath(); ctx.moveTo(x, hy); ctx.lineTo(x + Math.cos(a) * 24, hy + Math.sin(a) * 24); ctx.stroke();
      }
      ctx.fillStyle = '#c3cfe0'; ctx.fillRect(x - 2, hy - 2, 5, 5);
    });
    // Strommasten mit Leitungen
    ctx.strokeStyle = f.nah; ctx.lineWidth = 1;
    wiederholt(0.5, 120, (x) => {
      ctx.fillStyle = f.nah;
      ctx.beginPath(); ctx.moveTo(x - 7, 214); ctx.lineTo(x - 1, 140); ctx.lineTo(x + 1, 140); ctx.lineTo(x + 7, 214); ctx.closePath(); ctx.fill();
      ctx.fillRect(x - 12, 146, 24, 2); ctx.fillRect(x - 9, 158, 18, 2);
      ctx.beginPath(); ctx.moveTo(x - 11, 148); ctx.quadraticCurveTo(x + 60, 162, x + 109, 148); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 11, 148); ctx.quadraticCurveTo(x + 70, 164, x + 131, 148); ctx.stroke();
    });
  } else if (W.deko === 'hoehle') {
    wiederholt(0.2, 30, (x, i) => {
      const len = 20 + Math.floor(hash(i) * 50);
      ctx.fillStyle = f.fern;
      ctx.beginPath(); ctx.moveTo(x - 10, 0); ctx.lineTo(x, len); ctx.lineTo(x + 10, 0); ctx.fill();
    });
    huegel(f.mitte, 0.3, 185, 16, 0.025, 3);
    const glut = ctx.createLinearGradient(0, VH - 80, 0, VH);
    glut.addColorStop(0, 'rgba(255,90,30,0)'); glut.addColorStop(1, 'rgba(255,90,30,0.45)');
    ctx.fillStyle = glut; ctx.fillRect(0, VH - 80, VW, 80);
    for (let i = 0; i < 16; i++) {
      const x = (hash(i) * VW + G.frame * 0.3 * (1 + hash(i + 5))) % VW;
      const y = VH - ((G.frame * (0.4 + hash(i + 9) * 0.6) + hash(i + 3) * VH) % VH);
      ctx.fillStyle = i % 2 ? '#ffcd4d' : '#ef7d57';
      ctx.fillRect(Math.round(x), Math.round(y), 2, 2);
    }
  }
}

function zeichneKacheln(L) {
  const T = G.tiles;
  const tx0 = Math.floor(G.camX / TILE) - 1, tx1 = tx0 + Math.ceil(VW / TILE) + 2;
  for (let ty = 0; ty < L.h; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      if (tx < 0 || tx >= L.w) continue;
      const ch = L.map[ty][tx];
      if (ch === '.') continue;
      let img = null;
      if (ch === '#') img = FEST.has(tileAt(L, tx, ty - 1)) ? T.erde : T.decke;
      else if (ch === '~') {
        const y = ty * TILE;
        ctx.fillStyle = '#e43b44'; ctx.fillRect(tx * TILE, y + 3, TILE, TILE - 3);
        ctx.fillStyle = '#ff8a1f';
        const w = Math.sin((tx * 16 + G.frame * 2) * 0.15) > 0 ? 2 : 3;
        ctx.fillRect(tx * TILE, y + w, TILE, 3);
        ctx.fillStyle = '#ffcd4d'; ctx.fillRect(tx * TILE + ((G.frame >> 3) + tx * 5) % 14, y + w, 2, 1);
        continue;
      } else img = T[ch];
      if (!img) continue;
      let dy = 0;
      for (const b of L.bumps) if (b.tx === tx && b.ty === ty) dy = (b.runter ? 1 : -1) * Math.round(Math.sin(b.t / (b.max || 8) * Math.PI) * 4);
      ctx.drawImage(img, tx * TILE, ty * TILE + dy);
      if (ch === '?') {
        const g = (G.frame + tx * 13) % 150;
        if (g < 12) { ctx.fillStyle = '#ffffffb0'; const sx = tx * TILE + 1 + g; ctx.fillRect(sx, ty * TILE + 2 + dy, 1, 12); if (sx + 1 < tx * TILE + 15) ctx.fillRect(sx + 1, ty * TILE + 2 + dy, 1, 12); }
      }
    }
  }
}

function zeichneObjekt(e) {
  const fr = G.frame;
  switch (e.typ) {
    case 'kaefer': {
      const s = SPR.kaefer[Math.floor(fr / 10) % 2];
      ctx.drawImage(e.dir > 0 ? s.l : s.r, Math.round(e.x) - 2, Math.round(e.y));
      if (fr % 20 < 10) { ctx.fillStyle = '#ffcd4d'; ctx.fillRect(Math.round(e.x) + (e.dir > 0 ? 11 : 1), Math.round(e.y) - 1, 1, 1); }
      break;
    }
    case 'funke':
      ctx.drawImage(SPR.funke[Math.floor(fr / 6) % 2], Math.round(e.x), Math.round(e.y));
      break;
    case 'kristall':
      ctx.drawImage(SPR.kristall, Math.round(e.x), Math.round(e.y + Math.sin(e.t * 0.08) * 2));
      break;
    case 'pop':
      ctx.globalAlpha = Math.max(0, 1 - e.t / 24);
      ctx.drawImage(SPR.kristall, Math.round(e.x), Math.round(e.y));
      ctx.globalAlpha = 1;
      break;
    case 'herz':
      ctx.drawImage(SPR.herz, Math.round(e.x), Math.round(e.y + Math.sin(fr * 0.1) * 1.5));
      break;
    case 'fahne': {
      const x = Math.round(e.x), y = Math.round(e.y);
      ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x, y, 3, e.h);
      ctx.fillStyle = '#e8eef4'; ctx.fillRect(x + 1, y + 1, 1, e.h - 1);
      ctx.fillStyle = '#ffcd4d'; ctx.fillRect(x - 1, y - 2, 5, 3);
      const wehen = Math.floor(fr / 12) % 2;
      ctx.fillStyle = e.aktiv ? '#38b764' : '#94b0c2';
      ctx.fillRect(x + 3, y + 2, 12, 8);
      ctx.fillRect(x + 15, y + 3 + wehen, 2, 6 - wehen);
      ctx.fillStyle = '#ffffff60'; ctx.fillRect(x + 3, y + 2, 12, 1);
      if (e.aktiv) pixelText(ctx, '!', x + 8, y + 3, '#f4f4f4');
      break;
    }
    case 'schild': {
      const x = Math.round(e.x), y = Math.round(e.y);
      ctx.fillStyle = '#5a3a22'; ctx.fillRect(x + 6, y + 8, 3, 6);
      ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x, y, 15, 10);
      ctx.fillStyle = '#c08850'; ctx.fillRect(x + 1, y + 1, 13, 8);
      pixelText(ctx, '!', x + 6, y + 2, '#1a1c2c');
      break;
    }
    case 'waechter': {
      const bob = Math.round(Math.sin(fr * 0.06) * 1);
      const x = Math.round(e.x), y = Math.round(e.y);
      ctx.drawImage(SPR.waechter, x, y + bob);
      // Sprechblase mit Fragezeichen
      const by = y - 16 + Math.round(Math.sin(fr * 0.1) * 2);
      ctx.fillStyle = '#1a1c2c'; ctx.fillRect(x + 2, by - 1, 13, 11);
      ctx.fillStyle = '#f4f4f4'; ctx.fillRect(x + 3, by, 11, 9); ctx.fillRect(x + 6, by + 9, 3, 2);
      pixelText(ctx, '?', x + 7, by + 2, '#e43b44');
      break;
    }
    case 'boss': {
      const bob = Math.round(Math.sin(fr * 0.05) * 2);
      const x = Math.round(e.x), y = Math.round(e.y) + bob;
      const getroffen = G.frame - e.trefferFrame < 40;
      if (getroffen && Math.floor(fr / 3) % 2) break;
      ctx.drawImage(SPR.boss[G.welt][Math.floor(fr / 30) % 2], x, y);
      break;
    }
  }
}

function zeichneSpieler(p) {
  if (p.unverwundbar > 0 && Math.floor(G.frame / 4) % 2) return;
  const set = SPR.figuren[G.figur];
  const spr = set[p.anim] || set.idle;
  const dip = p.feder ? Math.round(Math.sin(p.feder.t / 18 * Math.PI) * 4) : 0;
  const sx = Math.round(p.x - 3), sy = Math.round(p.y - 2) - (p.anim === 'lauf2' ? 1 : 0) + dip;
  ctx.drawImage(p.blick > 0 ? spr.r : spr.l, sx, sy);
  if (p.schlag > 2) {
    const raus = p.schlag > 8 ? 3 : 1;
    if (p.blick > 0) ctx.drawImage(SPR.faust.r, sx + 13 + raus, sy + 11);
    else ctx.drawImage(SPR.faust.l, sx - 2 - raus, sy + 11);
  }
}

function zeichneHUD() {
  ctx.fillStyle = '#1a1c2ccc';
  ctx.fillRect(3, 3, Math.max(56, G.maxHerzen * 10 + 6), 27);
  for (let i = 0; i < G.maxHerzen; i++) ctx.drawImage(i < G.herzen ? SPR.herz : SPR.herzLeer, 6 + i * 10, 6);
  ctx.drawImage(SPR.kristall, 6, 17);
  pixelText(ctx, 'x' + G.kristalle, 16, 20, '#f4f4f4');
  if (G.joker > 0) {
    const jx = 48;
    ctx.fillStyle = '#b13e53'; ctx.fillRect(jx, 18, 7, 9);
    pixelText(ctx, 'J', jx + 2, 20, '#f4f4f4');
    pixelText(ctx, 'x' + G.joker, jx + 9, 20, '#f4f4f4');
  }
}

function render() {
  ctx.imageSmoothingEnabled = false;
  const W = G.level ? G.level.theme : WORLDS[0];
  zeichneHintergrund(W);
  if (!G.level) return;
  ctx.save();
  ctx.translate(-Math.round(G.camX), 0);
  zeichneKacheln(G.level);
  for (const e of G.level.objekte) if (e.x + 60 > G.camX && e.x - 60 < G.camX + VW) zeichneObjekt(e);
  zeichneSpieler(G.spieler);
  for (const t of G.partikel) { ctx.fillStyle = t.farbe; ctx.fillRect(Math.round(t.x), Math.round(t.y), t.gr, t.gr); }
  ctx.restore();
  zeichneHUD();
}

/* ---------------- Energieanzeige ----------------
   Modell: Nullniveau der Lageenergie ist die Oberkante des Bodens.
   Lageenergie ~ g·h, Bewegungsenergie ~ ½·v², umgerechnet mit einem festen Faktor in Joule.
   Im Flug bleibt die Summe (ohne Luftwiderstand) gleich. */
const E_FAKTOR = 28, E_MAX = 2200;
const energieEl = document.getElementById('energie');
const eTeile = {};
energieEl.querySelectorAll('[data-e]').forEach(z => { eTeile[z.dataset.e] = { b: z.querySelector('i'), w: z.querySelector('.ewert'), alt: -1 }; });
function energien(p) {
  const h = Math.max(0, 13 * TILE - (p.y + p.h));
  // Die Spielphysik rechnet in Einzelschritten; mit vy + g/2 bleibt die Summe im Flug exakt erhalten.
  const vy = p.amBoden ? 0 : p.vy + PHYS.grav / 2;
  let L = PHYS.grav * h, B = 0.5 * (p.vx * p.vx + vy * vy), S = 0;
  if (p.feder) {
    const k = Math.min(1, p.feder.t / p.feder.dauer);
    B = 0.5 * p.vx * p.vx + p.feder.ein * (1 - k);
    S = 0.5 * p.feder.aus * p.feder.aus * k;
  }
  return { L: L * E_FAKTOR, B: B * E_FAKTOR, S: S * E_FAKTOR };
}
function zeigeEnergie() {
  const an = G.energieAn && G.level && (G.state === 'spiel' || G.state === 'pause');
  energieEl.classList.toggle('sichtbar', !!an);
  if (!an) return;
  const e = energien(G.spieler);
  e.Summe = e.L + e.B + e.S;
  for (const k of ['L', 'B', 'S', 'Summe']) {
    const v = Math.round(e[k] / 10) * 10, t = eTeile[k];
    if (v === t.alt) continue;
    t.alt = v;
    t.b.style.width = Math.min(100, v / E_MAX * 100) + '%';
    t.w.textContent = v + ' J';
  }
}

/* ---------------- Hauptschleife ---------------- */
let letzte = performance.now(), akku = 0;
const SCHRITT = 1000 / 60;
function schleife(jetzt) {
  akku += Math.min(100, jetzt - letzte);
  letzte = jetzt;
  while (akku >= SCHRITT) {
    if (G.state === 'spiel' && G.level) update();
    updateImmer();
    Input.schrittEnde();
    akku -= SCHRITT;
  }
  render();
  zeigeEnergie();
  requestAnimationFrame(schleife);
}

function groesse() {
  const s = Math.min(innerWidth / VW, innerHeight / VH);
  canvas.style.width = Math.floor(VW * s) + 'px';
  canvas.style.height = Math.floor(VH * s) + 'px';
  document.getElementById('rahmen').style.fontSize = Math.max(10, Math.min(18, VW * s / 400 * 5.2)) + 'px';
}

/* ---------------- Start ---------------- */
baueSprites();
groesse();
addEventListener('resize', groesse);
Input.beiPause(pause);
Input.beiTon(() => Sound.umschalten());
Input.beiEnergie(() => { G.energieAn = !G.energieAn; });
document.getElementById('knopfPause').addEventListener('click', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'spiel') pause(); });
requestAnimationFrame(schleife);
titel();
