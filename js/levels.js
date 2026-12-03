'use strict';
/* =====================================================================
   WELTEN UND LEVEL
   Jedes Level wird aus Bausteinen (Abschnitten) zusammengesetzt.
   Zeichen in den Abschnitten:
     .  Luft             #  Boden            S  Stein (fest)
     B  Mauer (zerschlagbar)   ?  Kristall-Block   *  Herz-Block
     =  Plattform (von unten durchspringbar)   ^  Stacheln
     T  Trampolin        P  Startpunkt       c  Kristall
     e  Funkenkäfer      f  Glühfunke        Q  Energiewächter (Aufgabe)
     X  Boss             K  Zwischenspeicher (Fahne)
     i  Hinweisschild (Text in "hinweise" der Welt)
   Die Zeilen eines Abschnitts sind von UNTEN ausgerichtet:
   die letzten beiden Zeilen sind der Boden.
   ===================================================================== */

const TILE = 16, ROWS = 15;

const CHUNKS = {
  start: [
    "..........",
    "..........",
    ".P........",
    "##########",
    "##########"],
  flach: [
    "........",
    "########",
    "########"],
  schild: [
    "......",
    "..i...",
    "######",
    "######"],
  bloecke: [
    "....?BB?.....",
    ".............",
    ".............",
    ".........e...",
    "#############",
    "#############"],
  mauer: [
    "....SS....",
    "....SS....",
    "....SS....",
    "....SS....",
    "....BB....",
    "....BB....",
    "....BB....",
    "....BB....",
    "##########",
    "##########"],
  grube: [
    "...c...",
    ".......",
    ".......",
    ".......",
    "##...##",
    "##...##"],
  treppe: [
    "........S.....",
    "......SSS.....",
    "....SSSSS.....",
    "..SSSSSSS.....",
    "##############",
    "##############"],
  plattformen: [
    "..........c.c....",
    ".........=====...",
    ".................",
    "....c.c..........",
    "...=====.........",
    ".............f...",
    ".................",
    "#################",
    "#################"],
  grubeplatt: [
    ".....c.....",
    "....===....",
    "...........",
    "...........",
    "##.......##",
    "##.......##"],
  stacheln: [
    "....?.....",
    "..........",
    "..........",
    "...^^^....",
    "##########",
    "##########"],
  gegner: [
    "...BBBB......",
    ".............",
    ".............",
    "..e......e...",
    "#############",
    "#############"],
  waechter: [
    "..........",
    "..........",
    ".....Q....",
    "##########",
    "##########"],
  fahne: [
    "......",
    "..K...",
    "######",
    "######"],
  herz: [
    "...*....",
    "........",
    "........",
    "........",
    "########",
    "########"],
  trampolin: [
    "..........c.c.c...",
    "..................",
    "..........SSSSSS..",
    "..........S.......",
    "..........S.......",
    "..........S.......",
    "..........S.......",
    "..........S.......",
    "..........S.......",
    "######TT##########",
    "##################"],
  boss: [
    "...........................",
    "...........................",
    "..................X........",
    "###########################",
    "###########################"]
};

const WORLDS = [
  {
    name: "Energiewald", thema: "Energieformen", deko: "wald", bossLeben: 3,
    farben: {
      himmel: ["#6cc4f0", "#d6f2ff"], wolke: "#ffffff", fern: "#9fd8a5", mitte: "#5aa86a", nah: "#2f7d4f", stamm: "#5a3a22",
      gras: "#4cc35a", grasHell: "#8be07a", grasDunkel: "#2e8b45", erde: "#8b5a2b", erdeDunkel: "#6b4220", erdeHell: "#a87444",
      stein: "#8a8f99", ziegel: "#c0703a", block: "#f2b233"
    },
    intro: "<p>Energie steckt in allem! Hier lernst du die <b>Energieformen</b> kennen:</p>" +
      "<p>Lageenergie (Apfel hoch im Baum) · Bewegungsenergie (rollender Ball) · Spannenergie (gespannter Bogen) · " +
      "chemische Energie (Nahrung, Holz) · thermische Energie (heißer Tee) · Strahlungsenergie (Sonnenlicht) · elektrische Energie (Kabel zur Lampe)</p>",
    hinweise: [
      { tastatur: "Laufen: ← → (oder A / D) · Springen: Leertaste oder ↑", touch: "Laufen: ◀ ▶ · Springen: A" },
      { tastatur: "Schlagen: X oder J – zerschlage die Mauer!", touch: "Schlagen: B – zerschlage die Mauer!" },
      { tastatur: "Ein Energiewächter! Berühre ihn und löse seine Aufgabe, um weiterzukommen.", touch: "Ein Energiewächter! Berühre ihn und löse seine Aufgabe, um weiterzukommen." },
      { tastatur: "Goldene Blöcke enthalten Energie-Kristalle. Spring von unten dagegen oder schlag zu!", touch: "Goldene Blöcke enthalten Energie-Kristalle. Spring von unten dagegen oder schlag zu!" }
    ],
    boss: {
      name: "Borkus, der Baumriese", kurz: "Borkus", m: "#6b8e3a", n: "#3f5a22",
      intro: "„Haaalt! Ich bin Borkus, der Baumriese. Graf Vergeuder hat mir befohlen, niemanden durchzulassen, der die Energieformen nicht kennt!“",
      outro: "„Uff … du kennst dich ja richtig gut aus! Der Graf ist weiter in die Achterbahn-Berge gezogen.“"
    },
    sequenz: ["start", "schild:1", "flach", "schild:4", "bloecke", "schild:2", "mauer", "gegner", "schild:3", "waechter",
      "grube", "flach", "treppe", "fahne", "plattformen", "waechter", "stacheln", "gegner", "grubeplatt", "herz",
      "waechter", "bloecke", "fahne", "gegner", "waechter", "flach", "boss"]
  },
  {
    name: "Achterbahn-Berge", thema: "Energieumwandlung", deko: "berge", bossLeben: 3,
    farben: {
      himmel: ["#ff9f6b", "#ffe1a8"], wolke: "#fff1dc", fern: "#b48aa6", mitte: "#7a5c84", nah: "#5a3f66", stamm: "#4a3a52",
      gras: "#9bc53d", grasHell: "#c8e46a", grasDunkel: "#6b8f22", erde: "#9c6b4e", erdeDunkel: "#7a4f38", erdeHell: "#b98463",
      stein: "#9b8f99", ziegel: "#d0603a", block: "#f2b233", schiene: "#c23b3b"
    },
    intro: "<p>Energie kann von einer Form in eine andere <b>umgewandelt</b> werden.</p>" +
      "<p>Auf der Achterbahn geht es auf und ab: Lageenergie wird zu Bewegungsenergie – und wieder zurück. " +
      "Schau dir den Wagen im Hintergrund an: Wo ist er am schnellsten?</p>",
    hinweise: [
      { tastatur: "Spring auf das Trampolin! Die Spannenergie des Tuchs schleudert dich hoch hinauf. Halte die Sprungtaste für extra Schwung.",
        touch: "Spring auf das Trampolin! Die Spannenergie des Tuchs schleudert dich hoch hinauf. Halte A für extra Schwung." }
    ],
    boss: {
      name: "Rollo Rumpel, der Loopingkönig", kurz: "Rollo Rumpel", m: "#d0603a", n: "#7a2f1d",
      intro: "„Ich bin Rollo Rumpel! Hier oben dreht sich alles um Lage- und Bewegungsenergie. Bei mir wird dir schwindelig!“",
      outro: "„Wow, du hast den Dreh raus! Der Graf will die Kraftwerksstadt lahmlegen – beeil dich!“"
    },
    sequenz: ["start", "flach", "gegner", "schild:1", "trampolin", "waechter", "grube", "plattformen", "fahne",
      "trampolin", "waechter", "stacheln", "grubeplatt", "herz", "waechter", "treppe", "fahne", "gegner", "grube",
      "waechter", "flach", "boss"]
  },
  {
    name: "Kraftwerksstadt", thema: "Energiewandler und Energieketten", deko: "stadt", bossLeben: 3,
    farben: {
      himmel: ["#8fb3d1", "#e3ecf4"], wolke: "#f4f7fa", fern: "#8a9bb2", mitte: "#5f708a", nah: "#3b475a", stamm: "#3b475a",
      gras: "#a3adb8", grasHell: "#d0d7de", grasDunkel: "#5a616b", erde: "#6c7480", erdeDunkel: "#555c66", erdeHell: "#7f8894",
      stein: "#5e6b7d", ziegel: "#b5543a", block: "#f2b233"
    },
    intro: "<p>Geräte wie Motor, Generator, Lampe oder Solarzelle sind <b>Energiewandler</b>.</p>" +
      "<p>Mehrere Umwandlungen hintereinander bilden eine <b>Energiekette</b> – z. B. vom Stausee bis zur Lampe in deinem Zimmer. " +
      "In einem <b>Energieflussdiagramm</b> zeigt die Breite der Pfeile, wie viel Energie übertragen wird.</p>",
    hinweise: [],
    boss: {
      name: "Volt-O-Tron 3000", kurz: "Volt-O-Tron", m: "#41a6f6", n: "#29366f",
      intro: "„BIEP! VOLT-O-TRON AKTIVIERT. ENERGIEKETTEN-PRÜFUNG BEGINNT. FEHLER WERDEN NICHT TOLERIERT.“",
      outro: "„SYSTEM … ÜBERLASTET … Graf Vergeuder … versteckt sich … in den Thermo-Höhlen … BIEP.“"
    },
    sequenz: ["start", "bloecke", "gegner", "waechter", "mauer", "plattformen", "fahne", "grubeplatt", "waechter",
      "stacheln", "trampolin", "herz", "waechter", "gegner", "fahne", "treppe", "grube", "waechter", "flach", "boss"]
  },
  {
    name: "Thermo-Höhlen", thema: "Energieerhaltung und Energieentwertung", deko: "hoehle", bossLeben: 4, lava: true,
    farben: {
      himmel: ["#1d1020", "#4a1f2a"], wolke: "#000", fern: "#3a2030", mitte: "#2c1824", nah: "#22121b", stamm: "#22121b",
      gras: "#7b4a3a", grasHell: "#a8643f", grasDunkel: "#4e2c24", erde: "#4a2c2a", erdeDunkel: "#341d1c", erdeHell: "#5e3a36",
      stein: "#5b4a55", ziegel: "#8a3f2f", block: "#f2b233"
    },
    intro: "<p><b>Energie geht nie verloren!</b> Sie wird nur umgewandelt oder übertragen (Energieerhaltung).</p>" +
      "<p>Bei jeder Umwandlung entsteht aber auch thermische Energie, die sich in der Umgebung verteilt und kaum noch nutzbar ist. " +
      "Das nennt man <b>Energieentwertung</b>. Vorsicht vor der Lava!</p>",
    hinweise: [
      { tastatur: "Vorsicht, Lava! Ein Sturz kostet ein Herz.", touch: "Vorsicht, Lava! Ein Sturz kostet ein Herz." }
    ],
    boss: {
      name: "Graf Vergeuder", kurz: "Graf Vergeuder", m: "#7b3f8c", n: "#3e1f47",
      intro: "„Hahaha! Ich habe alle Energie VERBRAUCHT! Sie ist für immer verschwunden!“ – {NAME}: „Das kann gar nicht sein!“",
      outro: "„Neiiin! Du hast recht: Energie kann nicht verschwinden – sie wird nur umgewandelt. Die Energie-Kristalle gehören wieder allen!“"
    },
    sequenz: ["start", "schild:1", "gegner", "grube", "waechter", "stacheln", "grubeplatt", "fahne", "mauer", "waechter",
      "plattformen", "herz", "grube", "waechter", "fahne", "trampolin", "gegner", "stacheln", "waechter", "flach", "boss"]
  }
];

function erzeugeObjekt(ch, tx, ty, W) {
  const bx = tx * TILE, by = ty * TILE, boden = by + TILE;
  switch (ch) {
    case 'e': return { typ: 'kaefer', x: bx + 2, y: boden - 11, w: 12, h: 11, vx: 0, vy: 0, dir: -1, wach: false };
    case 'f': return { typ: 'funke', x0: bx + 2, y0: by + 2, x: bx + 2, y: by + 2, w: 12, h: 9, t: tx * 37 % 300 };
    case 'Q': return { typ: 'waechter', x: bx, y: boden - 24, w: 16, h: 24, pause: 0 };
    case 'X': return { typ: 'boss', x: bx - 16, y: boden - 48, w: 48, h: 48, hp: W.bossLeben, max: W.bossLeben, aktiv: false, trefferFrame: -999 };
    case 'c': return { typ: 'kristall', x: bx + 4, y: by + 3, w: 8, h: 10, t: tx * 7 };
    case 'H': return { typ: 'herz', x: bx + 4, y: by + 4, w: 9, h: 8 };
    case 'K': return { typ: 'fahne', x: bx + 6, y: boden - 32, w: 6, h: 32, aktiv: false };
  }
  if (/[1-9]/.test(ch)) return { typ: 'schild', x: bx + 1, y: boden - 14, w: 14, h: 14, nr: +ch - 1 };
  return null;
}

function buildLevel(idx) {
  const W = WORLDS[idx];
  const rows = Array.from({ length: ROWS }, () => []);
  for (const eintrag of W.sequenz) {
    const [name, arg] = eintrag.split(':');
    const chunk = CHUNKS[name];
    if (!chunk) throw new Error('Unbekannter Level-Abschnitt: ' + name);
    const breite = Math.max(...chunk.map(r => r.length));
    const versatz = ROWS - chunk.length;
    for (let y = 0; y < ROWS; y++) {
      const zeile = y < versatz ? '' : chunk[y - versatz];
      for (let x = 0; x < breite; x++) {
        let ch = zeile[x] || '.';
        if (ch === 'i') ch = arg || '1';
        rows[y].push(ch);
      }
    }
  }
  // Abschlusswand
  for (let y = 0; y < ROWS; y++) rows[y].push('S', 'S');
  const w = rows[0].length;
  // Lava in Gruben
  if (W.lava) {
    for (let x = 0; x < w; x++) if (rows[ROWS - 1][x] === '.' && rows[ROWS - 2][x] === '.') rows[ROWS - 1][x] = '~';
  }
  // Objekte herauslösen
  const objekte = [];
  let spawn = { x: 32, y: 100 };
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < w; x++) {
      const ch = rows[y][x];
      if (ch === 'P') { spawn = { x: x * TILE + 3, y: (y + 1) * TILE - 18 }; rows[y][x] = '.'; continue; }
      const o = erzeugeObjekt(ch, x, y, W);
      if (o) { objekte.push(o); rows[y][x] = '.'; }
    }
  }
  return { map: rows, w, h: ROWS, spawn, objekte, bumps: [], theme: W };
}
