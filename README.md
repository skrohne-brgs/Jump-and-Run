# Jo & Jule und die Energie-Expedition

Ein Jump-and-Run für den Physikunterricht in Klasse 7 zum Thema **Energie**. Statt nur zu kämpfen, lösen die Schülerinnen und Schüler an Zwischengegnern („Energiewächtern“) und in Bossduellen Physikaufgaben.

## Besonderheiten
- **Wählbare Figur:** Vor dem Start wählen die Lernenden zwischen Jo und Jule.
- **Energieanzeige:** Oben rechts zeigen Balken live die Lage-, Bewegungs- und Spannenergie der Spielfigur und deren Summe (in J). Ein- und ausschalten lässt sie sich mit der Taste E oder im Pause-Menü.
  - **Im Sprung** wandelt sich Bewegungsenergie in Lageenergie um und zurück, die Summe bleibt konstant.
  - **Bei der Landung** fällt die Summe. Kleine Wärmefunken zeigen, dass die Energie in thermische Energie umgewandelt wurde.
  - **Auf dem Trampolin** gibt das Tuch kurz nach, die Bewegungsenergie wird zu Spannenergie. Die Summe steigt dabei, weil sich die Figur zusätzlich mit den Beinen abdrückt: Sie setzt chemische Energie aus ihrer Nahrung ein. Das ist ein guter Anlass für ein Unterrichtsgespräch.
  - **Modellannahmen:** Das Nullniveau der Lageenergie ist der Boden, und die Joule-Werte sind mit einem festen Umrechnungsfaktor im Modell berechnet.

## Starten
- **`index.html` doppelklicken.** Das Spiel läuft in jedem aktuellen Browser (Chrome, Edge, Firefox, Safari), auch offline.
- Es braucht keine Installation, kein Konto und keine Internetverbindung.
- Zum Verteilen den ganzen Ordner (z. B. als ZIP) weitergeben oder auf einen Schulserver bzw. GitHub Pages legen.

## Datenschutz
Das Spiel speichert und überträgt **keine Daten**. Es gibt keine Anmeldung, keine Cookies, kein Tracking und es werden keine externen Schriften oder Bibliotheken geladen. Den Fortschritt halten die Lernenden über **Level-Codes** fest, die sie sich aufschreiben.

## Aufbau (ca. 45 Minuten)
| Welt | Thema | Inhalte |
|---|---|---|
| 1 Energiewald | Energieformen | Lage-, Bewegungs-, Spann-, chemische, thermische, elektrische Energie, Strahlungsenergie; Einheit Joule |
| 2 Achterbahn-Berge | Energieumwandlung | Lage- ↔ Bewegungsenergie, Pendel, Trampolin, Bogen, Bungee |
| 3 Kraftwerksstadt | Energiewandler und Energieketten | Motor, Generator, Solarzelle, Kraftwerke, Energieflussdiagramme |
| 4 Thermo-Höhlen | Energieerhaltung und Entwertung | Reibung, Energieerhaltungssatz, Fehlvorstellung „Energieverbrauch“, einfache Energiebilanzen in J |

Jede Welt hat 4 Energiewächter mit je einer Aufgabe und am Ende einen Boss, der durch 3 richtige Antworten besiegt wird (in Welt 4 durch 4). Nach jeder Antwort erscheint eine kurze **Erklärung**. Am Ende zeigt eine **Ergebnisübersicht** die Trefferquote je Welt und die Aufgaben, die falsch beantwortet wurden. Diese Übersicht eignet sich gut für die Besprechung im Unterricht.

**Level-Codes** (Einstieg direkt in eine Welt): Welt 2 `PENDEL`, Welt 3 `DYNAMO`, Welt 4 `REIBUNG`.

## Steuerung
- **Tastatur:** ← → bzw. A/D laufen, Leertaste/↑ springen, X/J schlagen, P Pause, M Ton. In Aufgaben wählen die Zahlen 1–4 eine Antwort, Enter geht weiter.
- **Tablet:** Bildschirmknöpfe ◀ ▶ zum Laufen, A zum Springen, B zum Schlagen.

## Aufgaben anpassen
Alle Aufgaben und Einstellungen stehen in **`js/fragen.js`**. Die Datei lässt sich mit einem einfachen Texteditor bearbeiten, eine Formatbeschreibung steht oben in der Datei. Es gibt drei Aufgabentypen:
- Multiple Choice: Die erste Antwort ist immer die richtige, das Spiel mischt die Antworten.
- Richtig/Falsch
- Energiekette in die richtige Reihenfolge bringen

In den Einstellungen lässt sich außerdem festlegen, ob falsche Antworten ein Herz kosten. Dort stehen auch die Level-Codes und die Preise im Laden.

Bitte gleichen Sie die Fachbegriffe (z. B. „thermische Energie“, „Strahlungsenergie“, „Energieentwertung“) mit dem eingeführten Schulbuch und dem schulinternen Curriculum ab und passen Sie sie bei Bedarf an.

## Dateien
- `index.html`: Startseite
- `css/style.css`: Gestaltung der Dialoge
- `js/fragen.js`: **Aufgaben und Einstellungen**
- `js/levels.js`: Welten, Texte und Levelbausteine
- `js/sprites.js`: Pixelgrafiken
- `js/game.js`: Spiel-Engine
- `js/quiz.js`: Aufgabendialoge
- `js/input.js`: Steuerung
- `js/audio.js`: Soundeffekte
