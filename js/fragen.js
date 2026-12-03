/* =====================================================================
   FRAGEN UND EINSTELLUNGEN – diese Datei können Lehrkräfte anpassen.
   ---------------------------------------------------------------------
   Die Datei lässt sich mit jedem Texteditor bearbeiten (z. B. Editor,
   Notepad++, TextEdit im Modus „Reiner Text“). Bitte auf Kommas und
   Anführungszeichen achten. Nach dem Speichern die Seite neu laden.

   AUFGABENTYPEN
   -------------
   1) Multiple Choice ("mc")
      { typ: "mc",
        frage: "Fragetext",
        antworten: ["RICHTIGE Antwort", "falsch", "falsch", "falsch"],
        erklaerung: "Kurze Erklärung, die nach dem Antworten erscheint." }
      -> Die ERSTE Antwort ist immer die richtige. Das Spiel mischt die
         Antworten automatisch. 2 bis 4 Antworten sind möglich.

   2) Richtig oder falsch ("rf")
      { typ: "rf", aussage: "Eine Aussage.", richtig: true, erklaerung: "..." }
      -> richtig: true  = die Aussage stimmt
         richtig: false = die Aussage stimmt nicht

   3) Energiekette ("kette")
      { typ: "kette", frage: "Arbeitsauftrag",
        glieder: ["1. Glied", "2. Glied", "3. Glied"], erklaerung: "..." }
      -> Die Glieder in der RICHTIGEN Reihenfolge eintragen.
         Das Spiel mischt sie, die Lernenden bringen sie in die Reihenfolge.

   Jede Welt hat zwei Aufgabenstapel:
     gegner: für die Energiewächter (Zwischengegner) – eher leichter
     boss:   für das Duell am Ende der Welt – eher anspruchsvoller
   Die Aufgaben werden zufällig gezogen. Erst wenn alle Aufgaben eines
   Stapels dran waren, wiederholen sie sich.
   ===================================================================== */

const EINSTELLUNGEN = {
  startHerzen: 3,              // Herzen zu Beginn jeder Welt
  herzVerlustBeiFehler: true,  // false = falsche Antworten kosten kein Herz
  // Codes zum direkten Einstieg in Welt 2, 3 und 4 (nur GROSSBUCHSTABEN, ohne Umlaute)
  codes: ["", "PENDEL", "DYNAMO", "REIBUNG"],
  preise: { joker: 8, herz: 20, maxHerzen: 6 }
};

const FRAGEN = [
  /* ===================== WELT 1: ENERGIEWALD – Energieformen ===================== */
  {
    gegner: [
      { typ: "mc", frage: "Ein Apfel hängt hoch oben im Baum. Welche Energieform besitzt er wegen seiner Höhe?",
        antworten: ["Lageenergie", "Bewegungsenergie", "Spannenergie", "elektrische Energie"],
        erklaerung: "Körper, die sich in einer gewissen Höhe befinden, besitzen Lageenergie. Je höher der Apfel hängt, desto mehr Lageenergie hat er." },
      { typ: "mc", frage: "Ein Bogenschütze spannt seinen Bogen. In welcher Energieform ist die Energie im gespannten Bogen gespeichert?",
        antworten: ["Spannenergie", "Lageenergie", "chemische Energie", "Strahlungsenergie"],
        erklaerung: "Elastisch verformte Körper – z. B. ein gespannter Bogen oder eine zusammengedrückte Feder – besitzen Spannenergie." },
      { typ: "mc", frage: "Ein Fußball rollt über den Rasen. Welche Energieform besitzt er, weil er sich bewegt?",
        antworten: ["Bewegungsenergie", "Lageenergie", "Spannenergie", "chemische Energie"],
        erklaerung: "Jeder Körper, der sich bewegt, besitzt Bewegungsenergie. Je schneller er ist, desto mehr Bewegungsenergie hat er." },
      { typ: "mc", frage: "In welcher Energieform ist die Energie in Lebensmitteln wie Brot oder Schokolade gespeichert?",
        antworten: ["chemische Energie", "thermische Energie", "Bewegungsenergie", "Lageenergie"],
        erklaerung: "Lebensmittel, Holz, Benzin und Batterien speichern chemische Energie. Dein Körper wandelt sie z. B. in Bewegungsenergie und thermische Energie um." },
      { typ: "mc", frage: "Die Sonne sendet Energie zur Erde. In welcher Form kommt diese Energie bei uns an?",
        antworten: ["als Strahlungsenergie (Licht)", "als elektrische Energie", "als chemische Energie", "als Spannenergie"],
        erklaerung: "Die Sonne gibt Energie als Strahlung (Licht) ab. Diese Strahlungsenergie nutzen z. B. Pflanzen und Solarzellen." },
      { typ: "mc", frage: "Eine Tasse mit heißem Tee hat mehr … als eine gleich große Tasse mit kaltem Tee.",
        antworten: ["thermische Energie", "Lageenergie", "Spannenergie", "elektrische Energie"],
        erklaerung: "Je höher die Temperatur eines Körpers ist, desto mehr thermische Energie besitzt er." },
      { typ: "mc", frage: "In welcher Form wird Energie über das Kabel von der Steckdose zur Lampe übertragen?",
        antworten: ["als elektrische Energie", "als chemische Energie", "als Spannenergie", "als Lageenergie"],
        erklaerung: "Über Kabel wird Energie als elektrische Energie übertragen – zum Beispiel von der Steckdose zur Lampe." },
      { typ: "rf", aussage: "Ein Auto, das an der roten Ampel steht, besitzt Bewegungsenergie.", richtig: false,
        erklaerung: "Das stehende Auto bewegt sich nicht, also hat es keine Bewegungsenergie. Im Tank steckt aber chemische Energie." },
      { typ: "mc", frage: "In einer Batterie ist Energie gespeichert. In welcher Energieform?",
        antworten: ["chemische Energie", "Strahlungsenergie", "Lageenergie", "Bewegungsenergie"],
        erklaerung: "In der Batterie ist chemische Energie gespeichert. Schaltet man ein Gerät ein, wird sie in elektrische Energie umgewandelt." },
      { typ: "mc", frage: "In welcher Einheit gibt man Energie an?",
        antworten: ["Joule (J)", "Meter (m)", "Kilogramm (kg)", "Grad Celsius (°C)"],
        erklaerung: "Energie wird in Joule (J) angegeben – benannt nach dem englischen Physiker James Prescott Joule." },
      { typ: "rf", aussage: "Ein Stein oben auf einer Klippe hat mehr Lageenergie als derselbe Stein unten am Fuß der Klippe.", richtig: true,
        erklaerung: "Je höher ein Körper liegt, desto größer ist seine Lageenergie." },
      { typ: "mc", frage: "Welcher Gegenstand besitzt Spannenergie?",
        antworten: ["eine zusammengedrückte Feder", "ein Glas Wasser auf dem Tisch", "eine leuchtende Lampe", "ein Stück Holz"],
        erklaerung: "Eine zusammengedrückte (oder gedehnte) Feder ist elastisch verformt und speichert dadurch Spannenergie." }
    ],
    boss: [
      { typ: "mc", frage: "Ein Flugzeug fliegt schnell in großer Höhe. Welche Energieformen besitzt es wegen seiner Höhe und seiner Geschwindigkeit?",
        antworten: ["Lageenergie und Bewegungsenergie", "nur Lageenergie", "nur Bewegungsenergie", "Spannenergie und Strahlungsenergie"],
        erklaerung: "Das Flugzeug ist hoch (Lageenergie) und schnell (Bewegungsenergie). Zusätzlich steckt im Treibstoff chemische Energie." },
      { typ: "mc", frage: "Was haben Holz, Benzin und Schokolade gemeinsam?",
        antworten: ["Sie speichern chemische Energie.", "Sie speichern Spannenergie.", "Sie besitzen keine Energie.", "Sie übertragen elektrische Energie."],
        erklaerung: "Holz, Benzin und Schokolade sind Energieträger mit chemischer Energie. Beim Verbrennen bzw. Verdauen wird diese Energie umgewandelt." },
      { typ: "rf", aussage: "Ein Stein, der auf dem Boden liegt, besitzt überhaupt keine Energie.", richtig: false,
        erklaerung: "Der Stein hat (bezogen auf den Boden) zwar weder Lage- noch Bewegungsenergie. Er besitzt aber z. B. thermische Energie – jeder Körper hat eine Temperatur." },
      { typ: "mc", frage: "Welches Beispiel passt NICHT zur Spannenergie?",
        antworten: ["ein rollender Ball", "ein gedehntes Gummiband", "eine zusammengedrückte Feder", "ein gespannter Bogen"],
        erklaerung: "Der rollende Ball besitzt Bewegungsenergie. Gummiband, Feder und Bogen sind elastisch verformt und speichern Spannenergie." },
      { typ: "mc", frage: "Zwei gleiche Fahrräder fahren unterschiedlich schnell. Welches hat mehr Bewegungsenergie?",
        antworten: ["das schnellere Fahrrad", "das langsamere Fahrrad", "beide haben gleich viel", "keins von beiden"],
        erklaerung: "Je schneller ein Körper ist, desto größer ist seine Bewegungsenergie." },
      { typ: "mc", frage: "Welche Energieformen spielen bei einer brennenden Kerze eine Rolle?",
        antworten: ["chemische Energie, thermische Energie und Strahlungsenergie", "nur elektrische Energie", "nur Lageenergie", "Spannenergie und Bewegungsenergie"],
        erklaerung: "Im Wachs steckt chemische Energie. Die Flamme gibt thermische Energie und Strahlungsenergie (Licht) ab." }
    ]
  },

  /* ===================== WELT 2: ACHTERBAHN-BERGE – Energieumwandlung ===================== */
  {
    gegner: [
      { typ: "mc", frage: "Ein Achterbahnwagen rollt vom höchsten Punkt nach unten. Welche Energieumwandlung findet statt?",
        antworten: ["Lageenergie → Bewegungsenergie", "Bewegungsenergie → Lageenergie", "elektrische Energie → Spannenergie", "Bewegungsenergie → chemische Energie"],
        erklaerung: "Beim Herabrollen nimmt die Höhe ab und die Geschwindigkeit zu: Lageenergie wird in Bewegungsenergie umgewandelt." },
      { typ: "mc", frage: "Du wirfst einen Ball senkrecht nach oben. Was passiert auf dem Weg nach oben?",
        antworten: ["Bewegungsenergie wird in Lageenergie umgewandelt.", "Lageenergie wird in Bewegungsenergie umgewandelt.", "Die Energie des Balls wird vernichtet.", "Spannenergie wird in Lageenergie umgewandelt."],
        erklaerung: "Der Ball wird langsamer und steigt höher: Bewegungsenergie wird in Lageenergie umgewandelt." },
      { typ: "mc", frage: "An welcher Stelle hat ein schwingendes Pendel die größte Bewegungsenergie?",
        antworten: ["am tiefsten Punkt", "an den beiden Umkehrpunkten", "kurz vor einem Umkehrpunkt", "überall gleich viel"],
        erklaerung: "Am tiefsten Punkt ist das Pendel am schnellsten – dort ist die meiste Lageenergie in Bewegungsenergie umgewandelt." },
      { typ: "mc", frage: "An welcher Stelle hat ein schwingendes Pendel die größte Lageenergie?",
        antworten: ["an den Umkehrpunkten", "am tiefsten Punkt", "auf halber Höhe", "überall gleich viel"],
        erklaerung: "An den Umkehrpunkten ist das Pendel am höchsten und kurz in Ruhe: Dort liegt die Energie als Lageenergie vor." },
      { typ: "mc", frage: "Ein Pfeil wird mit einem Bogen abgeschossen. Welche Umwandlung findet beim Abschuss statt?",
        antworten: ["Spannenergie → Bewegungsenergie", "Bewegungsenergie → Spannenergie", "Lageenergie → chemische Energie", "thermische Energie → Spannenergie"],
        erklaerung: "Die Spannenergie des gespannten Bogens wird beim Loslassen in Bewegungsenergie des Pfeils umgewandelt." },
      { typ: "mc", frage: "Ein Radfahrer rollt, ohne zu treten, einen Berg hinunter und wird immer schneller. Woher kommt die zusätzliche Bewegungsenergie?",
        antworten: ["aus der Lageenergie", "aus dem Fahrtwind", "aus dem Nichts", "aus der Spannenergie der Reifen"],
        erklaerung: "Mit abnehmender Höhe wird Lageenergie in Bewegungsenergie umgewandelt." },
      { typ: "rf", aussage: "Am höchsten Punkt seiner Flugbahn ist ein senkrecht hochgeworfener Ball kurz in Ruhe und hat dort keine Bewegungsenergie.", richtig: true,
        erklaerung: "Im höchsten Punkt kehrt der Ball um. Seine Bewegungsenergie ist dort vollständig in Lageenergie umgewandelt." },
      { typ: "kette", frage: "Ein Bungee-Springer springt von einer Brücke, bis das Seil ihn unten abbremst. Bringe die Energieformen in die richtige Reihenfolge.",
        glieder: ["Lageenergie (oben auf der Brücke)", "Bewegungsenergie (im Fall)", "Spannenergie (gedehntes Seil)"],
        erklaerung: "Oben hat der Springer Lageenergie. Beim Fallen wird sie in Bewegungsenergie umgewandelt. Das Seil bremst ihn und speichert die Energie als Spannenergie." },
      { typ: "mc", frage: "Das gedehnte Trampolintuch schleudert ein Kind nach oben. Welche Umwandlung findet dabei statt?",
        antworten: ["Spannenergie → Bewegungsenergie", "Lageenergie → Spannenergie", "Bewegungsenergie → chemische Energie", "Strahlungsenergie → Bewegungsenergie"],
        erklaerung: "Das gedehnte Tuch gibt seine Spannenergie ab – das Kind erhält Bewegungsenergie." },
      { typ: "mc", frage: "Wasser stürzt einen Wasserfall hinunter. Welche Energieumwandlung findet statt?",
        antworten: ["Lageenergie → Bewegungsenergie", "Bewegungsenergie → Lageenergie", "chemische Energie → Lageenergie", "elektrische Energie → Bewegungsenergie"],
        erklaerung: "Das Wasser verliert an Höhe und wird dabei schneller: Lageenergie wird in Bewegungsenergie umgewandelt." },
      { typ: "rf", aussage: "Wenn ein Ball herunterfällt, wird Bewegungsenergie in Lageenergie umgewandelt.", richtig: false,
        erklaerung: "Beim Herunterfallen ist es umgekehrt: Lageenergie wird in Bewegungsenergie umgewandelt." }
    ],
    boss: [
      { typ: "mc", frage: "Eine Skaterin startet ohne Anschwung oben am Rand einer Halfpipe. Warum erreicht sie auf der anderen Seite nicht ganz dieselbe Höhe?",
        antworten: ["Durch Reibung wird ein Teil der Energie in thermische Energie umgewandelt.", "Die Energie wird beim Fahren verbraucht und verschwindet.", "Ihre Lageenergie wird beim Fahren immer größer.", "Die Halfpipe speichert die Energie dauerhaft als Spannenergie."],
        erklaerung: "Durch Reibung wird ein Teil der Energie in thermische Energie umgewandelt. Diese Energie fehlt dann für die Bewegung – verschwunden ist sie aber nicht." },
      { typ: "kette", frage: "Ein Pfeil wird senkrecht nach oben geschossen. Ordne die Energieformen vom gespannten Bogen bis zum höchsten Punkt.",
        glieder: ["Spannenergie", "Bewegungsenergie", "Lageenergie"],
        erklaerung: "Gespannter Bogen: Spannenergie. Abschuss: Bewegungsenergie. Der Pfeil steigt und wird langsamer: Lageenergie." },
      { typ: "mc", frage: "Zwei gleiche Bälle werden fallen gelassen: Ball A aus 1 m Höhe, Ball B aus 3 m Höhe. Welcher hat kurz vor dem Aufprall mehr Bewegungsenergie?",
        antworten: ["Ball B, weil er am Anfang mehr Lageenergie hatte", "Ball A, weil er früher unten ankommt", "beide haben gleich viel", "keiner, beim Fallen geht die Energie verloren"],
        erklaerung: "Ball B startet höher und hat deshalb mehr Lageenergie. Diese wird beim Fallen in Bewegungsenergie umgewandelt." },
      { typ: "mc", frage: "Wo ist ein Achterbahnwagen am schnellsten?",
        antworten: ["am tiefsten Punkt der Bahn", "am höchsten Punkt der Bahn", "in der Mitte jeder Steigung", "überall gleich schnell"],
        erklaerung: "Am tiefsten Punkt ist am meisten Lageenergie in Bewegungsenergie umgewandelt." },
      { typ: "kette", frage: "Eine Murmel rollt in einer Murmelbahn einen Hügel hinunter und auf der anderen Seite wieder hinauf. Ordne die Energieformen.",
        glieder: ["Lageenergie (oben am Start)", "Bewegungsenergie (unten im Tal)", "Lageenergie (auf dem nächsten Hügel)"],
        erklaerung: "Lageenergie → Bewegungsenergie → Lageenergie: Die Energie wird hin und her umgewandelt." },
      { typ: "mc", frage: "Ein Flummi springt nach jedem Aufprall etwas weniger hoch. Was stimmt?",
        antworten: ["Bei jedem Aufprall wird ein Teil der Energie in thermische Energie umgewandelt.", "Der Flummi verbraucht seine Energie, bis keine mehr da ist.", "Seine Lageenergie wird bei jedem Sprung größer.", "Der Boden vernichtet bei jedem Aufprall etwas Energie."],
        erklaerung: "Bei jedem Aufprall wird ein Teil der Energie in thermische Energie von Ball, Boden und Luft umgewandelt. Diese Energie fehlt für den nächsten Sprung." }
    ]
  },

  /* ===================== WELT 3: KRAFTWERKSSTADT – Energiewandler und Energieketten ===================== */
  {
    gegner: [
      { typ: "mc", frage: "Eine Taschenlampe ist eingeschaltet. Welche Umwandlung findet in der Lampe statt?",
        antworten: ["elektrische Energie → Strahlungsenergie (und thermische Energie)", "Strahlungsenergie → elektrische Energie", "chemische Energie → Lageenergie", "Bewegungsenergie → elektrische Energie"],
        erklaerung: "Das Leuchtmittel wandelt elektrische Energie in Licht (Strahlungsenergie) um. Ein Teil wird dabei zu thermischer Energie." },
      { typ: "mc", frage: "Welche Umwandlung findet in einem Elektromotor statt?",
        antworten: ["elektrische Energie → Bewegungsenergie", "Bewegungsenergie → elektrische Energie", "thermische Energie → chemische Energie", "Strahlungsenergie → Spannenergie"],
        erklaerung: "Ein Elektromotor wandelt elektrische Energie in Bewegungsenergie um – z. B. im Ventilator oder in der Bohrmaschine." },
      { typ: "mc", frage: "Welche Umwandlung findet in einem Fahrraddynamo statt?",
        antworten: ["Bewegungsenergie → elektrische Energie", "elektrische Energie → Bewegungsenergie", "chemische Energie → Strahlungsenergie", "Lageenergie → thermische Energie"],
        erklaerung: "Der Dynamo ist ein Generator: Er wandelt Bewegungsenergie in elektrische Energie um." },
      { typ: "mc", frage: "Was passiert in einer Solarzelle?",
        antworten: ["Strahlungsenergie → elektrische Energie", "elektrische Energie → Strahlungsenergie", "chemische Energie → elektrische Energie", "thermische Energie → Lageenergie"],
        erklaerung: "Die Solarzelle wandelt die Strahlungsenergie des Sonnenlichts in elektrische Energie um." },
      { typ: "mc", frage: "Ein Wasserkocher erhitzt Wasser. Welche Umwandlung ist dabei erwünscht?",
        antworten: ["elektrische Energie → thermische Energie", "thermische Energie → elektrische Energie", "chemische Energie → Bewegungsenergie", "Lageenergie → elektrische Energie"],
        erklaerung: "Der Wasserkocher wandelt elektrische Energie in thermische Energie des Wassers um." },
      { typ: "mc", frage: "Was ist ein Energiewandler?",
        antworten: ["ein Gerät, das eine Energieform in eine andere umwandelt", "ein Gerät, das Energie aus dem Nichts erzeugt", "ein Gerät, das Energie vernichtet", "ein anderes Wort für Steckdose"],
        erklaerung: "Energiewandler wie Motor, Generator, Lampe oder Solarzelle wandeln eine Energieform in eine andere um." },
      { typ: "kette", frage: "Fahrradlicht mit Dynamo: Ordne die Energiekette vom Frühstück bis zum Licht der Lampe.",
        glieder: ["chemische Energie (Nahrung)", "Bewegungsenergie (Radfahren)", "elektrische Energie (Dynamo)", "Strahlungsenergie (Licht)"],
        erklaerung: "Dein Körper wandelt die chemische Energie der Nahrung in Bewegungsenergie um, der Dynamo macht daraus elektrische Energie und die Lampe Licht." },
      { typ: "mc", frage: "Ein Windrad wandelt …",
        antworten: ["Bewegungsenergie des Windes in elektrische Energie um.", "elektrische Energie in Bewegungsenergie des Windes um.", "Strahlungsenergie in chemische Energie um.", "Lageenergie in Spannenergie um."],
        erklaerung: "Der Wind dreht die Rotorblätter. Ein Generator wandelt diese Bewegungsenergie in elektrische Energie um." },
      { typ: "mc", frage: "Wie wird Energie vom Kraftwerk zu dir nach Hause übertragen?",
        antworten: ["als elektrische Energie über Stromleitungen", "als Lageenergie über Wasserrohre", "als Strahlungsenergie durch die Luft", "gar nicht – jedes Haus hat ein eigenes Kraftwerk"],
        erklaerung: "Über das Stromnetz wird die Energie als elektrische Energie übertragen." },
      { typ: "mc", frage: "In einem Energieflussdiagramm sind die Pfeile unterschiedlich breit. Was zeigt die Breite eines Pfeils?",
        antworten: ["wie viel Energie übertragen wird", "wie schnell sich die Energie bewegt", "wie warm das Gerät ist", "wie lang das Kabel ist"],
        erklaerung: "Je breiter der Pfeil, desto mehr Energie wird in diese Richtung übertragen bzw. umgewandelt." },
      { typ: "mc", frage: "Bei welchem Vorgang wird chemische Energie in thermische Energie umgewandelt?",
        antworten: ["beim Verbrennen von Holz im Kamin", "beim Laden einer Solarlampe in der Sonne", "beim Herunterfallen eines Steins", "beim Spannen eines Gummibands"],
        erklaerung: "Holz enthält chemische Energie. Beim Verbrennen wird sie in thermische Energie (und Licht) umgewandelt." }
    ],
    boss: [
      { typ: "kette", frage: "Wasserkraftwerk: Ordne die Energiekette vom Stausee bis zur Lampe in deinem Zimmer.",
        glieder: ["Lageenergie (Wasser im Stausee)", "Bewegungsenergie (Wasser und Turbine)", "elektrische Energie (Generator)", "Strahlungsenergie (Lampe)"],
        erklaerung: "Das hoch gelegene Wasser strömt nach unten und treibt die Turbine an. Der Generator wandelt die Bewegungsenergie in elektrische Energie um, die Lampe macht daraus Licht." },
      { typ: "kette", frage: "Kohlekraftwerk: Ordne die Energiekette.",
        glieder: ["chemische Energie (Kohle)", "thermische Energie (heißer Dampf)", "Bewegungsenergie (Turbine)", "elektrische Energie (Generator)"],
        erklaerung: "Beim Verbrennen der Kohle entsteht heißer Dampf. Er treibt die Turbine an, und der Generator wandelt deren Bewegungsenergie in elektrische Energie um." },
      { typ: "mc", frage: "Im Energieflussdiagramm einer Glühlampe ist der Pfeil für thermische Energie viel breiter als der Pfeil für Licht. Was bedeutet das?",
        antworten: ["Der größte Teil der elektrischen Energie wird in thermische Energie umgewandelt, nur ein kleiner Teil in Licht.", "Die Lampe gibt mehr Licht als thermische Energie ab.", "Die Lampe erzeugt zusätzliche Energie.", "Die Breite der Pfeile hat keine Bedeutung."],
        erklaerung: "Die Pfeilbreite zeigt, wie viel Energie umgewandelt wird. Bei der Glühlampe wird nur ein kleiner Teil zu Licht – der Rest wird zu thermischer Energie." },
      { typ: "mc", frage: "Welche Aufgabe hat der Generator in einem Kraftwerk?",
        antworten: ["Er wandelt Bewegungsenergie in elektrische Energie um.", "Er wandelt elektrische Energie in Bewegungsenergie um.", "Er speichert die elektrische Energie.", "Er verbrennt die Kohle."],
        erklaerung: "Die Turbine dreht den Generator. Er wandelt diese Bewegungsenergie in elektrische Energie um." },
      { typ: "mc", frage: "Warum ist eine LED-Lampe besser als eine Glühlampe?",
        antworten: ["Sie wandelt einen größeren Teil der elektrischen Energie in Licht um.", "Sie erzeugt Energie aus dem Nichts.", "Sie braucht keine elektrische Energie.", "Sie wandelt Licht in elektrische Energie um."],
        erklaerung: "Bei der LED wird ein viel größerer Anteil der elektrischen Energie in Licht umgewandelt; weniger Energie wird zu thermischer Energie." },
      { typ: "kette", frage: "Solaranlage auf dem Dach: Ordne die Energiekette bis zum Ventilator im Zimmer.",
        glieder: ["Strahlungsenergie (Sonnenlicht)", "elektrische Energie (Solarzelle)", "Bewegungsenergie (Ventilator)"],
        erklaerung: "Die Solarzelle wandelt Strahlungsenergie in elektrische Energie um. Der Motor des Ventilators macht daraus Bewegungsenergie." }
    ]
  },

  /* ===================== WELT 4: THERMO-HÖHLEN – Energieerhaltung und Entwertung ===================== */
  {
    gegner: [
      { typ: "rf", aussage: "Energie kann verbraucht werden und ist danach verschwunden.", richtig: false,
        erklaerung: "Energie geht nie verloren, sie wird nur umgewandelt – oft in thermische Energie der Umgebung, die wir kaum noch nutzen können. Das meint man im Alltag mit „Energieverbrauch“." },
      { typ: "mc", frage: "Du reibst deine Hände kräftig aneinander und sie werden warm. Welche Umwandlung findet statt?",
        antworten: ["Bewegungsenergie → thermische Energie", "thermische Energie → Bewegungsenergie", "elektrische Energie → thermische Energie", "Lageenergie → Spannenergie"],
        erklaerung: "Durch die Reibung wird Bewegungsenergie in thermische Energie umgewandelt." },
      { typ: "mc", frage: "Was versteht man unter Energieentwertung?",
        antworten: ["Energie wird in eine Form umgewandelt, die man kaum noch nutzen kann – meist thermische Energie der Umgebung.", "Energie wird vernichtet.", "Energie wird teurer.", "Energie wird aus dem Nichts erzeugt."],
        erklaerung: "Die Energie ist noch da, aber sie ist so in der Umgebung verteilt, dass wir sie kaum noch nutzen können." },
      { typ: "mc", frage: "Ein Fahrrad bremst bis zum Stillstand. Was passiert mit seiner Bewegungsenergie?",
        antworten: ["Sie wird durch Reibung in thermische Energie umgewandelt – Bremsen und Umgebung werden wärmer.", "Sie verschwindet einfach.", "Sie wird in Lageenergie umgewandelt.", "Sie wird im Fahrrad als elektrische Energie gespeichert."],
        erklaerung: "Beim Bremsen wird die Bewegungsenergie durch Reibung in thermische Energie umgewandelt." },
      { typ: "mc", frage: "Was besagt der Energieerhaltungssatz?",
        antworten: ["Energie kann weder erzeugt noch vernichtet werden – sie wird nur umgewandelt oder übertragen.", "Energie wird bei jeder Umwandlung weniger.", "Man kann Energie aus dem Nichts erzeugen.", "Energie bleibt immer in derselben Form."],
        erklaerung: "Die Gesamtenergie bleibt immer gleich. Sie wird nur von einer Form in andere umgewandelt oder von einem Körper auf einen anderen übertragen." },
      { typ: "mc", frage: "Ein Elektromotor erhält 100 J elektrische Energie und gibt 70 J als Bewegungsenergie ab. Wie viel Energie wird in thermische Energie umgewandelt (entwertet)?",
        antworten: ["30 J", "70 J", "170 J", "0 J"],
        erklaerung: "100 J − 70 J = 30 J. Die Energie geht nicht verloren: 30 J werden als thermische Energie an die Umgebung abgegeben." },
      { typ: "mc", frage: "Ein Radfahrer hört auf zu treten. Warum wird er auf ebener Strecke langsamer?",
        antworten: ["Durch Reibung (Luft, Reifen, Lager) wird Bewegungsenergie in thermische Energie umgewandelt.", "Die Bewegungsenergie wird vernichtet.", "Die Bewegungsenergie wird in Lageenergie umgewandelt.", "Weil das Fahrrad seine Energie verbraucht hat."],
        erklaerung: "Durch Reibung wird die Bewegungsenergie nach und nach in thermische Energie umgewandelt." },
      { typ: "mc", frage: "Eine Lampe erhält 60 J elektrische Energie und gibt 6 J als Licht ab. Wie viel Energie gibt sie als thermische Energie ab?",
        antworten: ["54 J", "6 J", "60 J", "66 J"],
        erklaerung: "60 J − 6 J = 54 J. Insgesamt bleibt die Energie erhalten: 6 J + 54 J = 60 J." },
      { typ: "rf", aussage: "Ein Kraftwerk erzeugt Energie.", richtig: false,
        erklaerung: "Genau genommen wandelt ein Kraftwerk Energie nur um, z. B. chemische Energie der Kohle in elektrische Energie. Energie kann nicht erzeugt werden." },
      { typ: "rf", aussage: "Bei Energieumwandlungen im Alltag wird praktisch immer auch thermische Energie an die Umgebung abgegeben.", richtig: true,
        erklaerung: "Durch Reibung o. Ä. wird fast immer ein Teil der Energie in thermische Energie umgewandelt. Diese Energie ist entwertet." },
      { typ: "mc", frage: "Warum wird ein Handy-Ladegerät beim Laden warm?",
        antworten: ["Ein Teil der elektrischen Energie wird in thermische Energie umgewandelt.", "Das Ladegerät erzeugt zusätzliche Energie.", "Das Ladegerät speichert Strahlungsenergie.", "Der Akku vernichtet Energie."],
        erklaerung: "Nicht die gesamte elektrische Energie landet im Akku – ein Teil wird in thermische Energie umgewandelt." }
    ],
    boss: [
      { typ: "mc", frage: "Ein Flummi springt immer niedriger und bleibt schließlich liegen. Wo ist seine Energie geblieben?",
        antworten: ["Sie wurde in thermische Energie von Ball, Boden und Luft umgewandelt.", "Sie ist vollständig verschwunden.", "Sie steckt als Lageenergie im liegenden Ball.", "Sie wurde in chemische Energie umgewandelt."],
        erklaerung: "Bei jedem Aufprall wird ein Teil der Energie entwertet. Am Ende ist sie als thermische Energie in der Umgebung verteilt." },
      { typ: "mc", frage: "Warum kann es kein „Perpetuum mobile“ geben – eine Maschine, die ohne Energiezufuhr ewig läuft?",
        antworten: ["Energie entsteht nicht aus dem Nichts, und durch Reibung wird ständig Energie entwertet.", "Weil Maschinen irgendwann rosten.", "Weil die Energie in der Maschine immer mehr wird.", "Weil niemand eine solche Maschine bauen darf."],
        erklaerung: "Ohne Energiezufuhr wird durch Reibung immer mehr Energie in thermische Energie umgewandelt – bis die Maschine stehen bleibt." },
      { typ: "mc", frage: "Ein Wasserkocher erhält 2000 J elektrische Energie. 1800 J erwärmen das Wasser. Wie viel Energie wird an die Umgebung (Gehäuse, Luft) abgegeben?",
        antworten: ["200 J", "1800 J", "3800 J", "0 J"],
        erklaerung: "2000 J − 1800 J = 200 J werden an die Umgebung abgegeben. Zusammen sind es wieder 2000 J." },
      { typ: "mc", frage: "Energie bleibt immer erhalten. Warum ist es trotzdem sinnvoll, „Energie zu sparen“?",
        antworten: ["Weil gut nutzbare Energie (z. B. elektrische oder chemische) in kaum nutzbare thermische Energie der Umgebung umgewandelt wird.", "Weil Energie beim Benutzen vernichtet wird.", "Weil sonst zu viel Energie auf der Erde entsteht.", "Das ist gar nicht sinnvoll."],
        erklaerung: "Die Energie verschwindet nicht, aber sie wird entwertet. Nutzbare Energieträger wie Kohle, Öl oder Gas sind dann aufgebraucht." },
      { typ: "kette", frage: "Ein Auto fährt los und bremst dann bis zum Stillstand. Ordne die Energieformen.",
        glieder: ["chemische Energie (Benzin)", "Bewegungsenergie (fahrendes Auto)", "thermische Energie (heiße Bremsen, Umgebung)"],
        erklaerung: "Der Motor wandelt chemische Energie in Bewegungsenergie um. Beim Bremsen wird diese in thermische Energie umgewandelt." },
      { typ: "rf", aussage: "Wenn ein Ball auf dem Boden ausrollt, ist am Ende genauso viel Energie vorhanden wie am Anfang – nur in anderer Form.", richtig: true,
        erklaerung: "Das ist der Energieerhaltungssatz: Die Bewegungsenergie wurde in thermische Energie umgewandelt." }
    ]
  }
];
