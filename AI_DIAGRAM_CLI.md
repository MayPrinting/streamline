# Streamline-Diagramm-CLI: Guideline für KI-Assistenten

Diese Anleitung beschreibt die ausführbaren Befehle der Diagramm-CLI. Sie ist für Assistenten gedacht, die aus einer Beschreibung ein Streamline-Diagramm erstellen oder ändern.

## Arbeitsweise

1. Im Modus **Erweitert** den Arbeitsbereich öffnen und **CLI** auswählen.
2. Ein Befehl pro Zeile schreiben und das Skript ausführen. `Strg+Enter` (macOS: `Cmd+Enter`) funktioniert ebenfalls.
3. Kennungen für neu angelegte Bausteine vergeben und diese Kennungen in späteren Befehlen verwenden.
4. Bei bestehenden Diagrammen zuerst `list` ausführen. Die Ausgabe enthält CLI-Kennungen oder die Baustein-IDs, die `connect`, `set` und `delete` akzeptieren.
5. Bei gewünschtem Datei-Export genau einen `export`-Befehl als letzte Skriptzeile anhängen.

Ein Skript wird vor der Ausführung geprüft. Bei einem Fehler wird keine der Diagrammänderungen des Skripts angewendet. Erfolgreiche Änderungen lassen sich mit **Rückgängig** zurücknehmen. Bausteine werden nach strukturellen Änderungen automatisch angeordnet.

## Befehlssyntax

```text
help
list
add <kennung> <typ> [funktion|wert|zellbezug]
connect <quelle> <ziel> [eingang]
set <kennung> value|ref <wert>
delete <kennung>
tidy
fit
export svg|png|pdf|project
```

- Eine Kennung beginnt mit einem ASCII-Buchstaben und enthält danach nur ASCII-Buchstaben, Ziffern, `-` oder `_`. Kennungen sind unabhängig von Groß-/Kleinschreibung eindeutig.
- Kommentare beginnen mit `#` am Zeilenanfang; Leerzeilen werden ignoriert.
- Textwerte müssen in doppelte Anführungszeichen. Zahlen und Wahrheitswerte wie `WAHR` oder `FALSCH` werden ohne Anführungszeichen geschrieben.
- `connect` nummeriert Eingänge ab **1**. Ohne Nummer wird Eingang 1 verwendet. Verbindungen auf einen bereits belegten Eingang ersetzen die bisherige Verbindung.
- Zellbezüge verwenden A1-Notation. `cell` erwartet eine einzelne Zelle; `range` akzeptiert eine Zelle oder einen Bereich wie `A1:A5`.
- `set ... value ...` gilt für `input` und `const`; `set ... ref ...` gilt für `cell` und `range`.
- Funktionsnamen entsprechen der deutschen Funktionsbibliothek, z. B. `SUMME`, `WENN`, `RUNDEN` oder `SVERWEIS`.
- `export project` lädt eine Streamline-Projektdatei (`.json`) herunter. `export svg`, `export png` und `export pdf` exportieren das aktive Diagramm.

## Bausteintypen

| CLI-Typ | Zweck | Beispiel |
| --- | --- | --- |
| `input` | Eingabe oder Parameter | `add menge input 12` |
| `const` | Fester Wert | `add faktor const 2` |
| `fn` | Funktionsbaustein; Funktionsname folgt | `add summe fn SUMME` |
| `output` | Diagrammausgabe | `add ergebnis output` |
| `cell` | Einzelner Tabellenbezug | `add steuer cell B2` |
| `range` | Tabellenbereich | `add werte range A1:A5` |
| `split` | Verteilt einen Wert | `add verteiler split` |

Die gebräuchlichen deutschen Typnamen `eingabe`, `konstante`, `funktion`, `ausgabe`, `zelle`, `bereich` und `verteiler` sind ebenfalls zulässig.

## Beispiel: Summe als Diagramm

```text
add links input 12
add rechts input 30
add summe fn SUMME
add ergebnis output
connect links summe 1
connect rechts summe 2
connect summe ergebnis
export svg
```

## Beispiel: Bedingtes Ergebnis mit WENN

`WENN` hat die Eingänge 1 = Bedingung, 2 = Dann-Wert und 3 = Sonst-Wert.

```text
add punkte input 42
add grenze const 50
add vergleich fn >=
add bestanden const "bestanden"
add nicht_bestanden const "nicht bestanden"
add entscheidung fn WENN
add ergebnis output
connect punkte vergleich 1
connect grenze vergleich 2
connect vergleich entscheidung 1
connect bestanden entscheidung 2
connect nicht_bestanden entscheidung 3
connect entscheidung ergebnis
export pdf
```

## Hinweise zur Diagrammqualität

- Bausteine vollständig verbinden; insbesondere jede Funktions-Eingabe und jede Ausgabe berücksichtigen.
- Bei Funktionen mit mehreren Eingängen die Portnummern ausdrücklich angeben, damit die Argumentreihenfolge klar ist.
- `WENN` ist im DIN-66001-Design als Raute dargestellt. Andere Funktionsbausteine sind Rechtecke, eigene Funktionen Rechtecke mit Doppelstrichen, Ein-/Ausgabe- und Tabellenbausteine Parallelogramme und Verteiler Kreise.
- Die CLI baut das Diagramm im aktiven Unterdiagramm auf. Vor Änderungen an einem bestehenden Diagramm `list` verwenden und nur die benötigten Bausteine ändern.
- Keine zusätzlichen JavaScript-Ausdrücke, Shell-Befehle oder nicht dokumentierten Befehle erzeugen.
