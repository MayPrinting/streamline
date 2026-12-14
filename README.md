<a href="https://mayprinting.github.io/streamline/">Streamline Web</a>
<p>Vielen Dank an
<a href="https://www.github.com/Makeduino">@Makeduino</a> 
für die Mitarbeit.
</p>

# Streamline

Streamline ist die weiterentwickelte Oberfläche der Datenfluss-Werkstatt. Die bisherige Funktionsbibliothek und Diagramm-Logik bleiben erhalten.

Eine Web-App, mit der sich Formeln und Berechnungen als **Datenflussdiagramm** zusammenklicken lassen – mit den Funktionsnamen und der Syntax von LibreOffice Calc (deutsch). Läuft im Browser ohne Build-Schritt; Font Awesome Free 6.7.2 wird für Icons über cdnjs geladen (Internetzugang erforderlich, wenn die Icons angezeigt werden sollen).

## Funktionen

- **Diagramm-Editor:** Bausteine aus der Palette anklicken oder per Drag & Drop ins Diagramm ziehen, Ausgänge mit Eingängen verbinden, Bausteine verschieben, Zoomen und Verschieben der Zeichenfläche (Mausrad, Ziehen, auf Touchgeräten Pinch-Zoom).
- **Live-Auswertung:** Jeder Baustein zeigt sofort sein Ergebnis; Fehler (`#DIV/0!`, `#WERT!` …) werden farbig markiert.
- **Funktionsbibliothek** mit deutschen Calc-Namen: Rechnen, Mathematik, Vergleich, Logik, Text, Datum und Suche (z. B. `SUMME`, `RUNDEN`, `WENN`, `SVERWEIS`, `LINKS`, `DATUM`).
- **Tabelle:** Kleine Tabellenkalkulation (A–Z, 50 Zeilen) mit Formeln (`=SUMME(A1:A3)`), Zellbezüge und Bereiche lassen sich als Bausteine ins Diagramm übernehmen.
- **Term ⇄ Diagramm:** Formeln wie `=WENN(A1>=50;"ja";"nein")` in ein Diagramm umwandeln; das Diagramm zeigt außerdem seine Termdarstellung.
- **Eigene Funktionen:** Ein Diagramm als Funktion speichern (Eingaben = Parameter, Ausgabe = Rückgabewert) und in anderen Diagrammen verwenden – auch rekursiv.
- **Datenfluss-Animation:** Kleine Punkte fahren in zeitlich sinnvoller Reihenfolge über die Linien und zeigen den gerade transportierten Wert. Die Geschwindigkeit lässt sich per Regler anpassen.
- **Projektverwaltung:** Rückgängig/Wiederholen, automatisches Speichern im Browser, Speichern/Importieren als Datenfluss-Datei, Tabellenimport aus XLSX und CSV/TSV, Beispiele.
- **Bedienoberfläche:** Die Seitenleisten lassen sich ausblenden und über die Trennstege in der Breite anpassen. Die Ausführen-Leiste sitzt direkt am Diagramm.
- **Arbeitsmodi:** Einfach zeigt die wichtigsten Bausteine und den geführten Einstieg. Fortgeschritten ergänzt Funktionsbibliothek, Tabelle und eigene Funktionen. Erweitert schaltet Import, PDF und DIN-Design frei.
- **Bausteinhilfe:** Jeder Baustein in der Palette und jeder ausgewählte Diagrammblock bietet eine kurze Erklärung und ein passendes Formelbeispiel.
- **Dialoge:** Hinweise, Bestätigungen und Texteingaben erscheinen in thematisch passenden In-App-Dialogen.
- **Farbschemas:** Hell oder dunkel mit blauen, violetten oder türkisen Akzenten.
- **Werkzeugleiste:** Projekte, Beispiele und Verlauf sind direkt erreichbar. Zusätzliche Import-, Export- und Diagrammoptionen erscheinen erst in den passenden Arbeitsmodi.

Der Tabellenimport verarbeitet XLSX-Dateien lokal im Browser und benötigt keine Microsoft-Software oder zusätzliche Bibliothek. Excel- und CSV-/TSV-Import sind als Beta gekennzeichnet. Unterstützte Excel-Formeln werden in Datenfluss-Bausteine übersetzt; nicht unterstützte Formeln bleiben mit ihrem gespeicherten Ergebnis in der Tabelle. Jeder Dateiimport öffnet ein neues Projekt. Das bisherige Projekt wird automatisch gespeichert und lässt sich über **Projekte** wieder öffnen. Auch beim Anlegen eines leeren Projekts wird das bisherige Projekt zuvor gespeichert. Im Dialog **Projekte** wird das aktuelle Projekt angezeigt; gespeicherte andere Projekte können dort geöffnet oder gelöscht werden. Excel ist eine Marke der Microsoft Corporation; dieses unabhängige Projekt ist weder mit Microsoft verbunden noch von Microsoft unterstützt. CSV- und TSV-Dateien werden ebenfalls lokal eingelesen. Der Import übernimmt höchstens 26 Spalten und 50 Zeilen; beim XLSX-Import wird das erste Tabellenblatt verwendet.

## Design „DIN 66001“

Über das Dropdown **Design** in der Toolbar lässt sich zwischen dem Standarddesign und einer Darstellung nach DIN 66001 (Sinnbilder für Programmablaufpläne) umschalten. Im DIN-Design gilt:

| Baustein | Sinnbild |
| --- | --- |
| Eingabe, Ausgabe, Zellbezug, Bereich | Parallelogramm (Ein-/Ausgabe) |
| Funktion | Rechteck (Operation) |
| Eigene Funktion | Rechteck mit Doppelstrichen (Unterprogramm) |
| `WENN` | Raute (Verzweigung) mit „ja“ / „nein“ |
| Verteiler | Kreis (Übergangsstelle) |

Erzwungen werden außerdem:

- einheitliche Sinnbildgröße und Einrasten auf einem Raster,
- rechtwinklige Ablauflinien mit Pfeilspitze, Hauptrichtung von oben nach unten,
- ein Ausgang je Sinnbild (bei mehreren Verbrauchern wird automatisch ein Verteiler eingefügt),
- automatisches Ausrichten des Diagramms beim Umschalten, beim Umwandeln von Termen und bei Verstößen.

Berechnete Werte erscheinen als Kommentar (offene Klammer) neben dem Sinnbild.

> **Hinweis:** Funktionsgraphen mit mehreren Eingängen sind in der Norm nicht vorgesehen und wurden sinngemäß umgesetzt. Grenzstellen (Anfang/Ende) werden nicht automatisch ergänzt. Das Projekt erhebt keinen Anspruch auf vollständige Normkonformität.

## PDF-Export

Der Button **PDF** exportiert das aktuelle Diagramm als Vektor-PDF (A4 quer), ohne zusätzliche Bibliothek. Im DIN-Design enthält es einen Zeichnungsrahmen mit Heftrand und Schriftfeld (Benennung, Datum, Blatt); der Druck erfolgt immer schwarz auf weiß.

## Starten

Es gibt nichts zu installieren:

1. Repository klonen oder herunterladen.
2. `index.html` im Browser öffnen (oder das Verzeichnis mit einem beliebigen statischen Webserver ausliefern, z. B. `python3 -m http.server`).

```
.
├── index.html
├── img/
│   ├── favicon.png
│   └── logo.png
├── css/
│   └── style.css
└── js/
    ├── functions.js   # Funktionsbibliothek (Calc-Funktionen, deutsch)
    └── app.js         # Editor, Auswertung, DIN-Design, PDF-Export, Animation
```

## Bedienung

Der Modus lässt sich jederzeit oben wechseln und wird im Browser gespeichert. Im Modus **Einfach** startest du mit Eingabe, Ausgabe und den gebräuchlichsten Rechenbausteinen. **Fortgeschritten** zeigt die komplette Funktionspalette, die aufklappbare Tabelle und Werkzeuge zum Erstellen eigener Funktionen. **Erweitert** ergänzt Import, PDF-Export und DIN-Design. Ein Wechsel des Modus blendet nur Bedienelemente ein oder aus; Diagramm und Projekt bleiben unverändert.

| Aktion | Bedienung |
| --- | --- |
| Baustein hinzufügen | In der Palette anklicken oder ins Diagramm ziehen |
| Verbinden | Vom rechten bzw. unteren Ausgangspunkt zum Eingangspunkt eines anderen Bausteins ziehen |
| Verschieben / Zoomen | Hintergrund ziehen, Mausrad oder Pinch |
| Löschen | `Entf` |
| Rückgängig / Wiederholen | `Strg+Z` / `Strg+Y` |
| Formel in der Tabelle | Zelle auswählen, in der Formelzeile mit `=` beginnen |

Formelsyntax wie in der deutschen Calc-Version: Argumente werden mit `;` getrennt, das Dezimalzeichen ist `,`, Wahrheitswerte heißen `WAHR` und `FALSCH`.

## Technik

Reines HTML, CSS und JavaScript ohne Frameworks. Der Zustand wird im `localStorage` des Browsers gesichert; das PDF wird direkt aus dem Diagrammmodell erzeugt.
