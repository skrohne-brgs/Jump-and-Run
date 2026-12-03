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

/* ---------- Spielfigur „Jo“ (16 x 20) ---------- */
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
const JO_BEINE = {
  idle: [
    "....kbbbbbbbbk..",
    "....kbbbkkbbbk..",
    "....kbbk..kbbk..",
    "...krrrk..krrrk.",
    "...kkkkk..kkkkk."],
  laufA: [
    "....kbbbbbbbbk..",
    "...kbbbk..kbbbk.",
    "..kbbk......kbbk",
    ".krrrk.....krrrk",
    ".kkkkk.....kkkkk"],
  laufB: [
    "....kbbbbbbbbk..",
    ".....kbbbbbbk...",
    ".....kbbbbbbk...",
    ".....krrrrrrk...",
    ".....kkkkkkkk..."],
  sprung: [
    "....kbbbbbbbbk..",
    "...kbbbk.kbbbbk.",
    "..krrrk...kbbk..",
    "..kkkk....krrrk.",
    "..........kkkkk."]
};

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

const BOSS = [
  "........kkkkkkkk........",
  "......kkmmmmmmmmkk......",
  ".....kmmmmmmmmmmmmk.....",
  "....kmmmmmmmmmmmmmmk....",
  "...kmmkkmmmmmmmmkkmmk...",
  "...kmmmkkmmmmmmkkmmmk...",
  "..kmmmkwwwkmmkwwwkmmmk..",
  "..kmmmkwkwkmmkwkwkmmmk..",
  "..kmmmkwwwkmmkwwwkmmmk..",
  "..kmmmmkkkmmmmkkkmmmmk..",
  "..kmmmmmmmmmmmmmmmmmmk..",
  "..kmmmkkkkkkkkkkkkmmmk..",
  "..kmmmkwkwkwkwkwkkmmmk..",
  "..kmmmkkkkkkkkkkkkmmmk..",
  "...kmmmmmmmmmmmmmmmmk...",
  "....kmmmmmmmmmmmmmmk....",
  "...kknmmmmmmmmmmmmnkk...",
  "..knnknmmmmmmmmmmnknnk..",
  ".knnk.knmmmmmmmmnk.knnk.",
  ".kkk..kmmmmmmmmmmk..kkk.",
  "......kmmmkkkkmmmk......",
  ".....kmmmk....kmmmk.....",
  "....knnnnk....knnnnk....",
  "....kkkkkk....kkkkkk...."];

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

const SPR = {};
function baueSprites() {
  SPR.spieler = {};
  for (const [name, beine] of Object.entries(JO_BEINE)) SPR.spieler[name] = paar(JO_OBEN.concat(beine));
  SPR.faust = paar(FAUST);
  SPR.kaefer = [paar(KAEFER_A), paar(KAEFER_B)];
  SPR.funke = [makeSprite(FUNKE_A), makeSprite(FUNKE_B)];
  SPR.waechter = makeSprite(WAECHTER);
  SPR.kristall = makeSprite(KRISTALL);
  SPR.herz = makeSprite(HERZ);
  SPR.herzLeer = makeSprite(HERZ_LEER);
  SPR.boss = WORLDS.map(W => makeSprite(BOSS, { m: W.boss.m, n: W.boss.n }));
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
