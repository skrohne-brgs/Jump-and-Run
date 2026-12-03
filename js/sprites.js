'use strict';
/* Pixel-Grafiken: jede Figur ist als Zeichen-Raster gespeichert.
   Jedes Zeichen steht für eine Farbe aus der Palette, '.' ist durchsichtig. */

const PAL = {
  k: '#1a1c2c', w: '#f4f4f4', s: '#f4c49a', h: '#6b3e26', c: '#ff8a1f', y: '#ffcd4d',
  g: '#38b764', b: '#3b5dc9', r: '#b13e53', p: '#7b3f8c', q: '#c06cc4', l: '#73eff7',
  L: '#41a6f6', B: '#29366f', e: '#566c86', E: '#94b0c2', R: '#e43b44', o: '#ef7d57', d: '#333c57'
};

function makeSprite(rows, extra) {
  const pal = Object.assign({}, PAL, extra || {});
  const h = rows.length, w = Math.max(...rows.map(r => r.length));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  rows.forEach((row, yy) => {
    for (let xx = 0; xx < row.length; xx++) {
      const col = pal[row[xx]];
      if (!col || row[xx] === '.') continue;
      x.fillStyle = col;
      x.fillRect(xx, yy, 1, 1);
    }
  });
  return c;
}

function flipSprite(src) {
  const c = document.createElement('canvas');
  c.width = src.width; c.height = src.height;
  const x = c.getContext('2d');
  x.translate(src.width, 0);
  x.scale(-1, 1);
  x.drawImage(src, 0, 0);
  return c;
}

function paar(rows, extra) {
  const r = makeSprite(rows, extra);
  return { r, l: flipSprite(r) };
}

/* ---------- Spielfiguren „Jo“ und „Jule“ (16 x 20) ---------- */
const JO_OBEN = [
  ".....kkkkkk.....",
  "....kcccccck....",
  "...kccyycccck...",
  "...kccccccccckk.",
  "...kkkkkkkkkkk..",
  "...khhssssswsk..",
  "...khssssssksk..",
  "...kssssssssssk.",
  "....ksssssrrsk..",
  ".....kksssskk...",
  "....kggggggggk..",
  "...kggggyyggggk.",
  "...ksggyyyyggsk.",
  "...ksgggyygggsk.",
  "....kggggggggk.."
];
const JULE_OBEN = [
  ".....kkkkkk.....",
  "....khhhhhhk....",
  "...khhhhhhhhk...",
  "..kkRRRRRRRRk...",
  ".khhhhhssssshk..",
  "khhkhhssssswsk..",
  "khhkhssssssksk..",
  ".kkkksssssssssk.",
  "....ksssssrrsk..",
  ".....kksssskk...",
  "....kppppppppk..",
  "...kppppyyppppk.",
  "...ksppyyyyppsk.",
  "...kspppyypppsk.",
  "....kppppppppk.."
];
const BEINE = {
  idle: [
    "....kbbbbbbbbk..",
    "....kbbbkkbbbk..",
    "....kbbk..kbbk..",
    "...krrrk..krrrk.",
    "...kkkkk..kkkkk."],
  lauf1: [
    "....kbbbbbbbbk..",
    "...kbbbk..kbbbk.",
    "..kbbk......kbbk",
    ".krrrk.....krrrk",
    ".kkkkk.....kkkkk"],
  lauf2: [
    "....kbbbbbbbbk..",
    ".....kbbbbbbk...",
    ".....kbbbbbbk...",
    ".....krrrrrrk...",
    ".....kkkkkkkk..."],
  lauf3: [
    "....kbbbbbbbbk..",
    "...kbbbkkbbbk...",
    "...kbbk..kbbk...",
    "..krrrk..krrrk..",
    "..kkkkk..kkkkk.."],
  sprung: [
    "....kbbbbbbbbk..",
    "...kbbbk.kbbbbk.",
    "..krrrk...kbbk..",
    "..kkkk....krrrk.",
    "..........kkkkk."],
  fall: [
    "....kbbbbbbbbk..",
    "....kbbk.kbbk...",
    "...kbbk...kbbk..",
    "...krrk...krrk..",
    "...kkk.....kkk.."]
};
const FIGUREN = {
  jo: { name: 'Jo', oben: JO_OBEN, farben: {} },
  jule: { name: 'Jule', oben: JULE_OBEN, farben: { b: '#257179' } }
};
function auaGesicht(rows) {
  const r = rows.map(z => z.split(''));
  r[5][11] = 'k'; r[6][11] = 's'; r[5][10] = 'k';
  r[8][10] = 'k'; r[8][11] = 'k';
  return r.map(z => z.join(''));
}

const FAUST = ["kkkk.", "ksssk", "ksssk", "kkkk."];

/* ---------- Gegner ---------- */
const KAEFER_A = [
  "...y........y...",
  "....k......k....",
  ".....k....k.....",
  "....kkkkkkkk....",
  "...kppppppppk...",
  "..kpqpppppqppk..",
  "..kppwkppwkppk..",
  "..kppkkppkkppk..",
  "..kppppppppppk..",
  "...kkkkkkkkkk...",
  "...k.k....k.k..."];
const KAEFER_B = KAEFER_A.slice(0, 10).concat(["....kk....kk...."]);

const FUNKE_A = [
  ".kk......kk.",
  "kllk....kllk",
  "kllkkkkkkllk",
  ".kkyyyyyykk.",
  "..kyywyywk..",
  "..kyykyykyk.",
  "..kyyyyyyk..",
  "...kyyyyk...",
  "....kkkk...."];
const FUNKE_B = [
  "............",
  "............",
  "..kkkkkkkk..",
  "kkkyyyyyykkk",
  "kllyywyywllk",
  "kllyykyykylk",
  ".kkyyyyyykk.",
  "...kyyyyk...",
  "....kkkk...."];

const WAECHTER = [
  ".......kk.......",
  ".......ky.......",
  "...kkkkkkkkkk...",
  "..kEEEEEEEEEEk..",
  "..kEkkkkkkkkEk..",
  "..kEkLLLLLLkEk..",
  "..kEkLLwwLLkEk..",
  "..kEkLLLLwLkEk..",
  "..kEkLLLwLLkEk..",
  "..kEkLLLLLLkEk..",
  "..kEkLLLwLLkEk..",
  "..kEkkkkkkkkEk..",
  "..kEEEEEEEEEEk..",
  "...kkkkkkkkkk...",
  ".....keeeek.....",
  "...kkkeeeekkk...",
  "..keeeeyyeeeek..",
  ".keekeeyyeekeek.",
  ".kek.keeeek.kek.",
  ".kk..keeeek..kk.",
  ".....keeeek.....",
  "....kek..kek....",
  "...keek..keek...",
  "...kkkk..kkkk..."];

/* Bosse werden weiter unten Pixel für Pixel im Code gezeichnet. */

/* ---------- Gegenstände ---------- */
const KRISTALL = [
  "...kk...",
  "..kllk..",
  ".kllwLk.",
  "kllwLLLk",
  "klLLLLLk",
  "kLLLLLBk",
  ".kLLLBk.",
  "..kLBk..",
  "...kk...",
  "........"];
const HERZ = [
  ".kk...kk.",
  "kRRk.kRRk",
  "kRwRkRRRk",
  "kRRRRRRRk",
  ".kRRRRRk.",
  "..kRRRk..",
  "...kRk...",
  "....k...."];
const HERZ_LEER = HERZ.map(r => r.replace(/R/g, 'd').replace(/w/g, 'e'));

/* ---------- Bosse (48 x 48), mit automatischer Umrandung ---------- */
function pixelLeinwand(w, h) {
  const g = Array.from({ length: h }, () => new Array(w).fill(null));
  const P = {
    px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c; },
    rect(x, y, ww, hh, c) { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) P.px(x + i, y + j, c); },
    ell(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
          if (dx * dx + dy * dy <= 1) P.px(x, y, c);
        }
    },
    line(x0, y0, x1, y1, c, d) {
      d = d || 1;
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) P.rect(Math.round(x0 + (x1 - x0) * i / n - (d - 1) / 2), Math.round(y0 + (y1 - y0) * i / n - (d - 1) / 2), d, d, c);
    },
    umranden(c) {
      const k = g.map(r => r.slice());
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (k[y][x]) continue;
        if ((x > 0 && k[y][x - 1]) || (x < w - 1 && k[y][x + 1]) || (y > 0 && k[y - 1][x]) || (y < h - 1 && k[y + 1][x])) g[y][x] = c || '#1a1c2c';
      }
    },
    canvas() {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const x = cv.getContext('2d');
      for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) if (g[yy][xx]) { x.fillStyle = g[yy][xx]; x.fillRect(xx, yy, 1, 1); }
      return cv;
    }
  };
  return P;
}

const K_ = '#1a1c2c';
function bossBorkus(f) {
  const P = pixelLeinwand(48, 48);
  const r = '#7a5230', rD = '#5a3a22', rH = '#a0703f', l = '#38b764', lD = '#257149', lH = '#8be07a';
  const a = f ? 3 : -2;
  P.line(15, 27, 4, 15 + a, rD, 3); P.line(33, 27, 44, 15 + a, rD, 3);
  P.ell(4, 13 + a, 5, 4, lD); P.ell(44, 13 + a, 5, 4, lD); P.ell(3, 12 + a, 2, 2, l); P.ell(43, 12 + a, 2, 2, l);
  P.rect(9, 43, 30, 4, rD); P.line(10, 46, 3, 46, rD, 2); P.line(38, 46, 45, 46, rD, 2);
  P.rect(13, 15, 22, 30, r); P.rect(13, 15, 4, 30, rH); P.rect(31, 15, 4, 30, rD);
  for (let y = 36; y < 44; y += 4) { P.rect(19, y, 2, 3, rD); P.rect(27, y + 2, 2, 3, rD); }
  P.ell(24, 10, 17, 9, lD); P.ell(16, 8, 9, 6, l); P.ell(32, 8, 9, 6, l); P.ell(24, 4, 9, 5, l);
  P.ell(19, 3, 3, 2, lH); P.ell(31, 6, 3, 2, lH); P.ell(12, 9, 2, 2, lH);
  P.ell(19, 24, 3, 3, K_); P.ell(29, 24, 3, 3, K_);
  P.rect(19, 24, 2, 2, '#ffcd4d'); P.rect(28, 24, 2, 2, '#ffcd4d');
  P.line(15, 19, 21, 21, K_, 2); P.line(33, 19, 27, 21, K_, 2);
  P.rect(18, 30, 13, 4, K_);
  for (const x of [19, 23, 27]) P.rect(x, 30, 2, 2, '#f4f4f4');
  P.umranden();
  return P.canvas();
}
function bossRollo(f) {
  const P = pixelLeinwand(48, 48);
  const c = '#e43b44', cD = '#a02830', cH = '#ff7a6a', gold = '#ffcd4d';
  P.rect(0, 46, 48, 2, '#94b0c2');
  P.rect(5, 16, 38, 22, c); P.rect(7, 14, 34, 2, c);
  P.rect(7, 16, 34, 3, cH); P.rect(5, 33, 38, 5, cD);
  for (const wx of [11, 24, 37]) {
    P.ell(wx, 41, 5, 5, '#333c57'); P.ell(wx, 41, 2, 2, '#94b0c2');
    if (f) { P.px(wx - 3, 41, '#94b0c2'); P.px(wx + 3, 41, '#94b0c2'); } else { P.px(wx, 38, '#94b0c2'); P.px(wx, 44, '#94b0c2'); }
  }
  P.line(9, 14, 9, 7, gold, 2); P.line(39, 14, 39, 7, gold, 2); P.rect(9, 6, 31, 2, gold);
  P.rect(16, 1, 16, 4, gold); P.rect(16, 0, 2, 1, gold); P.rect(23, 0, 2, 1, gold); P.rect(30, 0, 2, 1, gold); P.rect(23, 2, 2, 2, c);
  P.ell(16, 24, 5, 5, '#f4f4f4'); P.ell(32, 24, 5, 5, '#f4f4f4');
  const blick = f ? -2 : -1;
  P.ell(16 + blick, 25, 2, 3, K_); P.ell(32 + blick, 25, 2, 3, K_);
  P.line(11, 18, 19, 20, K_, 2); P.line(37, 18, 29, 20, K_, 2);
  P.rect(14, 30, 20, 4, K_);
  for (let x = 15; x < 33; x += 4) P.rect(x, 30, 2, 2, '#f4f4f4');
  P.umranden();
  return P.canvas();
}
function bossVolt(f) {
  const P = pixelLeinwand(48, 48);
  const m = '#5b8fd6', mD = '#2c4a8a', mH = '#9cc4f2', glut = f ? '#73eff7' : '#ffcd4d';
  P.rect(23, 2, 2, 6, '#94b0c2'); P.ell(24, 2, 2, 2, f ? '#ffcd4d' : '#e43b44');
  P.rect(14, 38, 7, 7, mD); P.rect(27, 38, 7, 7, mD);
  P.rect(12, 44, 10, 3, '#333c57'); P.rect(26, 44, 10, 3, '#333c57');
  if (f) { P.line(11, 25, 3, 15, mD, 3); P.line(37, 25, 45, 15, mD, 3); P.rect(1, 12, 5, 3, '#94b0c2'); P.rect(42, 12, 5, 3, '#94b0c2'); }
  else { P.line(11, 25, 4, 35, mD, 3); P.line(37, 25, 44, 35, mD, 3); P.rect(2, 35, 5, 3, '#94b0c2'); P.rect(41, 35, 5, 3, '#94b0c2'); }
  P.rect(10, 22, 28, 17, m); P.rect(10, 22, 28, 2, mH); P.rect(10, 37, 28, 2, mD);
  P.rect(17, 26, 14, 10, K_);
  [[25, 27], [24, 28], [23, 29], [22, 30], [23, 30], [24, 30], [25, 30], [24, 31], [23, 32], [22, 33]].forEach(([x, y]) => P.px(x, y, '#ffcd4d'));
  P.rect(12, 7, 24, 15, m); P.rect(12, 7, 24, 2, mH);
  P.rect(15, 10, 18, 9, K_);
  P.rect(18, 13, 4, 3, glut); P.rect(26, 13, 4, 3, glut);
  P.line(17, 11, 22, 12, mH, 1); P.line(31, 11, 26, 12, mH, 1);
  for (const [x, y] of [[13, 24], [35, 24], [13, 35], [35, 35]]) P.px(x, y, mD);
  P.umranden();
  return P.canvas();
}
function bossGraf(f) {
  const P = pixelLeinwand(48, 48);
  const cape = '#7b3f8c', capeD = '#4e2560', futter = '#b13e53', anzug = '#333c57', haut = '#e8d4c0';
  for (let y = 22; y < 47; y++) {
    const hw = 8 + (y - 22) * 0.62 + (f && y > 36 ? 2 : 0);
    P.rect(Math.round(24 - hw), y, Math.round(hw * 2), 1, y > 42 ? capeD : cape);
    if (y > 26) { const iw = hw - 4; P.rect(Math.round(24 - iw), y, Math.round(iw * 2), 1, futter); }
  }
  P.rect(18, 22, 12, 25, anzug); P.rect(22, 22, 4, 9, '#f4f4f4'); P.rect(21, 23, 6, 2, '#e43b44');
  P.ell(9, 34 + (f ? 1 : 0), 2, 2, haut); P.ell(39, 32 - (f ? 1 : 0), 2, 2, haut);
  P.line(40, 32, 42, 46, '#ffcd4d', 1); P.ell(40, 31, 2, 1, '#ffcd4d');
  P.ell(24, 15, 8, 8, haut);
  P.rect(16, 9, 16, 3, K_); P.rect(16, 9, 2, 7, K_); P.rect(30, 9, 2, 7, K_);
  P.rect(14, 6, 20, 2, K_); P.rect(17, 0, 14, 6, K_); P.rect(17, 4, 14, 1, '#e43b44');
  P.rect(19, 14, 2, 2, K_); P.line(18, 12, 22, 13, K_, 1);
  P.ell(28, 15, 3, 3, '#ffcd4d'); P.ell(28, 15, 2, 2, haut); P.rect(28, 15, 1, 1, K_);
  P.line(18, 20, 23, 19, K_, 1); P.line(25, 19, 30, 20, K_, 1); P.px(17, 19, K_); P.px(31, 19, K_);
  P.rect(21, 22, 6, 1, K_);
  P.umranden();
  return P.canvas();
}
const BOSS_ZEICHNER = [bossBorkus, bossRollo, bossVolt, bossGraf];

const SPR = {};
function baueSprites() {
  SPR.figuren = {};
  for (const [id, fig] of Object.entries(FIGUREN)) {
    const set = {};
    for (const [name, beine] of Object.entries(BEINE)) set[name] = paar(fig.oben.concat(beine), fig.farben);
    set.aua = paar(auaGesicht(fig.oben).concat(BEINE.fall), fig.farben);
    SPR.figuren[id] = set;
  }
  SPR.faust = paar(FAUST);
  SPR.kaefer = [paar(KAEFER_A), paar(KAEFER_B)];
  SPR.funke = [makeSprite(FUNKE_A), makeSprite(FUNKE_B)];
  SPR.waechter = makeSprite(WAECHTER);
  SPR.kristall = makeSprite(KRISTALL);
  SPR.herz = makeSprite(HERZ);
  SPR.herzLeer = makeSprite(HERZ_LEER);
  SPR.boss = BOSS_ZEICHNER.map(fn => [fn(0), fn(1)]);
}

/* ---------- Mini-Pixelschrift (3 x 5) für Zahlen im Spielfeld ---------- */
const FONT = {
  '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'],
  '2': ['111', '001', '111', '100', '111'], '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'],
  '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'], '9': ['111', '101', '111', '001', '111'],
  'x': ['000', '101', '010', '101', '000'], '?': ['111', '001', '011', '000', '010'],
  '!': ['010', '010', '010', '000', '010'], 'W': ['101', '101', '101', '111', '101'],
  'J': ['011', '001', '001', '101', '111'], ' ': ['000', '000', '000', '000', '000']
};
function pixelText(ctx, text, x, y, farbe, groesse) {
  const g = groesse || 1;
  ctx.fillStyle = farbe;
  let cx = x;
  for (const ch of String(text)) {
    const z = FONT[ch];
    if (z) {
      for (let yy = 0; yy < 5; yy++) for (let xx = 0; xx < 3; xx++) {
        if (z[yy][xx] === '1') ctx.fillRect(cx + xx * g, y + yy * g, g, g);
      }
    }
    cx += 4 * g;
  }
}
