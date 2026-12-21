<img src="/img/logo.png" width="100p" height="auto">
<a href="https://mayprinting.github.io/streamline/">Streamline Web</a>
<p>Vielen Dank an
<a href="https://www.github.com/Makeduino">@Makeduino</a> 
für die Mitarbeit.
</p>

# Streamline

Streamline ist die weiterentwickelte Oberfläche der Datenfluss-Werkstatt. Die bisherige Funktionsbibliothek und Diagramm-Logik bleiben erhalten.

Eine Web-App, mit der sich Formeln und Berechnungen als **Datenflussdiagramm** zusammenklicken lassen – mit den Funktionsnamen und der Syntax von LibreOffice Calc (deutsch). Läuft im Browser ohne Build-Schritt; Font Awesome Free 6.7.2 wird für Icons über cdnjs geladen (Internetzugang erforderlich, wenn die Icons angezeigt werden sollen).

## Funktionen

- **Diagramm-Editor:** Bausteine aus der Palette per Drag & Drop ins Diagramm ziehen, Ausgänge mit Eingängen verbinden, Bausteine verschieben, vergrößern oder bis zur Mindestgröße zurückskalieren und in der Eigenschaftenleiste einklappen. Im Standarddesign sind Blockrahmen größer und weiter auseinander; Texte und Symbole behalten ihre Größe. Farbe und Rundungen bleiben in allen Schwierigkeitsmodi gleich. Verbindungslinien lassen sich über die Scheren-Schaltfläche trennen.
- **Live-Auswertung:** Jeder Baustein zeigt sofort sein Ergebnis; Fehler (`#DIV/0!`, `#WERT!` …) werden farbig markiert.
- **Funktionsbibliothek** mit deutschen Calc-Namen: Rechnen, Mathematik, Vergleich, Logik, Text, Datum und Suche (z. B. `SUMME`, `RUNDEN`, `WENN`, `SVERWEIS`, `LINKS`, `DATUM`).
- **Integralrechnung:** `INTEGRAL("x^2";0;1;100)` berechnet eine numerische Näherung des bestimmten Integrals mit der Simpson-Regel. Messwertreihen lassen sich mit `INTEGRAL(A1:A5;0,5)` nach der Trapezregel integrieren.
- **Tabelle und Diagramm-CLI:** Kleine Tabellenkalkulation (A–Z, 50 Zeilen) mit Formeln (`=SUMME(A1:A3)`); im Erweitert-Modus wahlweise als ausklappbarer Arbeitsbereich. Die CLI erstellt, verbindet, ändert und löscht Bausteine und exportiert das Diagramm.
- **Term ⇄ Diagramm:** Formeln wie `=WENN(A1>=50;"ja";"nein")` in ein Diagramm umwandeln; das Diagramm zeigt außerdem seine Termdarstellung.
- **Eigene Funktionen:** Ein Diagramm als Funktion speichern (Eingaben = Parameter, Ausgabe = Rückgabewert) und in anderen Diagrammen verwenden – auch rekursiv.
- **Datenfluss-Animation:** „Datenfluss“ spielt den gesamten Ablauf in einem Zug ab; „Weiter“ teilt ihn in Abschnitte. Kleine Punkte zeigen den transportierten Wert. Die Animation lässt sich stoppen, Werte auf den Verbindungen sind ein- und ausblendbar und die Geschwindigkeit ist einstellbar.
- **Automatisches Aufräumen:** Richtet Bausteine anhand ihrer Abhängigkeiten vertikal von Eingabe zu Ausgabe aus und zentriert verbundene Verzweigungen. Im Einfach-Modus werden überlappende Bausteine automatisch neu angeordnet.
- **Eigenschaftenleiste:** Eingaben, Zellbezüge und Bereiche lassen sich gesammelt in der rechten Seitenleiste bearbeiten. Ausgaben und berechnete Ergebnisse werden dort ebenfalls angezeigt.
- **Funktionstest:** Eigene Funktionen lassen sich direkt im Funktionsdiagramm mit frei eingegebenen Parameterwerten testen; Testwerte ändern das Diagramm nicht.
- **Canvas:** Verbindungen laufen im Standarddesign von oben nach unten. Alle Modi zeigen Anschlussbezeichnungen; Einfach nutzt verständliche Bausteinnamen, Erweitert ergänzt Anschlussnummern und Block-IDs. `WENN` hat von Anfang an Anschlüsse für Bedingung, Dann und Sonst.
- **Bildexport:** SVG-Vektorgrafik, PNG-Bild und PDF sind zusammen im Menü **Exportieren** verfügbar. Die Darstellung bleibt unabhängig vom Arbeitsmodus erreichbar.
- **Projektverwaltung:** Rückgängig/Wiederholen, automatisches Speichern im Browser, Export/Import als Projektdatei (.json), Tabellenimport aus XLSX und CSV/TSV, Beispiele.
- **Bedienoberfläche:** Die Seitenleisten lassen sich ausblenden und über die Trennstege in der Breite anpassen. Die Ausführen-Leiste sitzt direkt am Diagramm.
- **Funktionssuche:** Die Suchleiste bleibt beim Scrollen der Funktionspalette sichtbar.
- **Arbeitsmodi:** Die Modi beeinflussen Funktionsauswahl und Arbeitsbereich. Einfach zeigt Grundbausteine mit verständlichen Namen. Fortgeschritten ergänzt Funktionsbibliothek, Tabelle und Anschlussbeschriftungen. Erweitert schaltet Datums- und Suchfunktionen, Anschlussnummern und Block-IDs frei und bietet die Wahl zwischen Tabelle und Diagramm-CLI. Alle übrigen Werkzeuge bleiben in jedem Modus verfügbar.
- **Bausteinhilfe:** Jeder Baustein in der Palette und jeder ausgewählte Diagrammblock bietet eine kurze Erklärung und ein passendes Formelbeispiel.
- **Dialoge:** Hinweise, Bestätigungen und Texteingaben erscheinen in thematisch passenden In-App-Dialogen.
- **Farbschemas:** Sechs Akzentfarben (Blau, Violett, Türkis, Grün, Orange und Rosé), jeweils in einer hellen und dunklen Variante.
- **Gestaltung:** An Apples Human Interface Guidelines orientierte Systemschrift, klare Hierarchie, zurückhaltende Flächen und gut sichtbare Tastaturfokusse.
- **Werkzeugleiste:** Projekte, Beispiele und Verlauf sind direkt erreichbar. Zusätzliche Import-, Export- und Diagrammoptionen erscheinen erst in den passenden Arbeitsmodi.

Der Tabellenimport verarbeitet XLSX-Dateien lokal im Browser und benötigt keine Microsoft-Software oder zusätzliche Bibliothek. Excel- und CSV-/TSV-Import sind als Beta gekennzeichnet. Unterstützte Excel-Formeln werden in Datenfluss-Bausteine übersetzt; nicht unterstützte Formeln bleiben mit ihrem gespeicherten Ergebnis in der Tabelle. Jeder Dateiimport öffnet ein neues Projekt. Das bisherige Projekt wird automatisch gespeichert und lässt sich über **Projekte** wieder öffnen. Auch beim Anlegen eines leeren Projekts wird das bisherige Projekt zuvor gespeichert. Im Dialog **Projekte** wird das aktuelle Projekt angezeigt; gespeicherte andere Projekte können dort geöffnet oder gelöscht werden. Excel ist eine Marke der Microsoft Corporation; dieses unabhängige Projekt ist weder mit Microsoft verbunden noch von Microsoft unterstützt. CSV- und TSV-Dateien werden ebenfalls lokal eingelesen. Der Import übernimmt höchstens 26 Spalten und 50 Zeilen; beim XLSX-Import wird das erste Tabellenblatt verwendet.

## Design „DIN 66001“

Über das Dropdown **Design** in der Toolbar lässt sich zwischen dem Standarddesign und einer Darstellung nach DIN 66001 (Sinnbilder für Programmablaufpläne) umschalten. Im DIN-Design gilt:

| Baustein | Sinnbild |
| --- | --- |
| Eingabe, Ausgabe, Zellbezug, Bereich | Parallelogramm (Ein-/Ausgabe) |
| Funktion | Rechteck (Operation) |
| Eigene Funktion | Rechteck mit Doppelstrichen (Unterprogramm) |
| `WENN` | Rechteck (bedingte Wertauswahl als Verarbeitungsschritt) |
| Verteiler | Kreis (Übergangsstelle) |

Erzwungen werden außerdem:

- einheitliche Sinnbildgröße und Einrasten auf einem Raster,
- rechtwinklige Ablauflinien mit Pfeilspitze, Hauptrichtung von oben nach unten; der Router vermeidet Kreuzungen und überlagerte Leitungsstücke,
- ein Ausgang je Sinnbild (bei mehreren Verbrauchern wird automatisch ein Verteiler eingefügt),
- automatisches Ausrichten des Diagramms beim Umschalten, beim Umwandeln von Termen und bei Verstößen.

Berechnete Werte erscheinen als Kommentar (offene Klammer) neben dem Sinnbild.

> **Hinweis:** Funktionsgraphen mit mehreren Eingängen sind in der Norm nicht vorgesehen und wurden sinngemäß umgesetzt. Grenzstellen (Anfang/Ende) werden nicht automatisch ergänzt. Das Projekt erhebt keinen Anspruch auf vollständige Normkonformität.

## Export

Über **Exportieren** werden das aktuelle Diagramm als SVG-Vektorgrafik, PNG-Bild oder PDF exportiert. Der PNG-Export wird lokal aus der SVG-Darstellung erstellt. **Projektdatei (.json)** speichert das vollständige Projekt einschließlich aller Diagramme und eigenen Funktionen.

Im DIN-Design enthält das Vektor-PDF einen Zeichnungsrahmen mit Heftrand und Schriftfeld (Benennung, Datum, Blatt); der Druck erfolgt immer schwarz auf weiß.

## Starten

Es gibt nichts zu installieren:

1. Repository klonen oder herunterladen.
2. `index.html` im Browser öffnen (oder das Verzeichnis mit einem beliebigen statischen Webserver ausliefern, z. B. `python3 -m http.server`).

```
.
├── index.html
├── AI_DIAGRAM_CLI.md
├── img/
│   ├── favicon.png
│   └── logo.png
├── css/
│   └── style.css
└── js/
    ├── functions.js   # Funktionsbibliothek (Calc-Funktionen, deutsch)
    └── app.js         # Editor, Auswertung, DIN-Design, Bild-/PDF-Export, Animation
```

## Bedienung

Der Modus lässt sich jederzeit oben wechseln und wird im Browser gespeichert. Er verändert ausschließlich die Funktionsauswahl und die Verfügbarkeit des Arbeitsbereichs: **Einfach** zeigt die gebräuchlichsten Funktionen, **Fortgeschritten** ergänzt die übrige Standardbibliothek und die aufklappbare Tabelle, **Erweitert** schaltet zusätzlich Datums- und Suchfunktionen frei und bietet im Arbeitsbereich die Wahl zwischen Tabelle und CLI. Import, Export, PDF, DIN-Design und alle weiteren Werkzeuge bleiben in jedem Modus sichtbar. Diagramm und Projekt bleiben beim Moduswechsel unverändert.

| Aktion | Bedienung |
| --- | --- |
| Baustein hinzufügen | Aus der Palette ins Diagramm ziehen |
| Verbinden | Vom rechten bzw. unteren Ausgangspunkt zum Eingangspunkt eines anderen Bausteins ziehen |
| Verschieben / Zoomen | Hintergrund ziehen, Mausrad oder Pinch; die Zeichenfläche läuft transparent unter der Diagrammleiste weiter |
| Löschen | `Entf` |
| Rückgängig / Wiederholen | `Strg+Z` / `Strg+Y` |
| Formel in der Tabelle | Zelle auswählen, in der Formelzeile mit `=` beginnen |
| Diagramm mit CLI erstellen | Erweitert wählen, Arbeitsbereich öffnen, **CLI** auswählen; Befehlssyntax und Beispiele stehen in [AI_DIAGRAM_CLI.md](./AI_DIAGRAM_CLI.md) |

Formelsyntax wie in der deutschen Calc-Version: Argumente werden mit `;` getrennt, das Dezimalzeichen ist `,`, Wahrheitswerte heißen `WAHR` und `FALSCH`.

Die CLI verarbeitet ausschließlich dokumentierte Diagrammbefehle, keinen JavaScript-Code. Mehrere Befehle können zeilenweise als Skript ausgeführt werden; Änderungen sind rückgängig zu machen. Exportbefehle müssen am Skriptende stehen.

## Technik

Reines HTML, CSS und JavaScript ohne Frameworks. Der Zustand wird im `localStorage` des Browsers gesichert; das PDF wird direkt aus dem Diagrammmodell erzeugt.
