# Designrichtlinien

Diese Richtlinien halten Streamlines Oberfläche klar, konsistent und zugänglich. Sie orientieren sich an allgemeinen Prinzipien der Apple Human Interface Guidelines, ohne Apples Oberflächen oder Markenauftritt nachzuahmen.

## Visuelle Sprache

- Bevorzuge eine ruhige, aufgeräumte Oberfläche mit klarer Hierarchie und wenigen gleichzeitig betonten Elementen.
- Verwende die Systemschrift: `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `sans-serif`.
- Nutze die bestehenden CSS-Variablen für Flächen, Text, Akzent, Linien, Zustände und Schatten. Neue Farben nach Möglichkeit als Theme-Variablen definieren.
- Unterstütze alle sechs Akzentfarben in heller und dunkler Darstellung. Achte auf ausreichenden Kontrast und gut lesbare Beschriftungen.
- Setze Abstände, Radien, Linien und Schatten sparsam und einheitlich ein. Vermeide unnötige Umrandungen und dekorative Effekte.

## Interaktion

- Bedienelemente sollen verständlich beschriftet sein und einen klar erkennbaren Hover-, Aktiv- und Tastaturfokuszustand haben.
- Verwende native, semantische HTML-Elemente und sinnvolle ARIA-Beschriftungen, wo native Semantik nicht ausreicht.
- Animationen unterstützen Orientierung und Rückmeldung; respektiere `prefers-reduced-motion`.
- Die Modi **Einfach**, **Fortgeschritten** und **Erweitert** verändern ausschließlich die Funktionsauswahl und den Arbeitsbereich. Im Erweitert-Modus kann im ausklappbaren Arbeitsbereich zwischen Tabelle und Diagramm-CLI gewechselt werden. Andere Werkzeuge und das aktuelle Diagramm bleiben unverändert.
- Die Funktionssuche bleibt beim Scrollen der Bausteinpalette sichtbar.

## Diagramm und Layout

- Das Diagramm ist der Arbeitsbereich: Bedienelemente ordnen sich klar darum an, ohne Bausteine oder Verbindungen zu verdecken.
- Hintergrundraster und Diagramm bewegen sich gemeinsam beim Verschieben. Rasterpunkte und Rasterabstand behalten beim Zoomen ihre Bildschirmgröße.
- Die Diagramm-Kopfzeile setzt das Raster visuell fort. Seitenleisten und ihre Einklapp-Schaltflächen haben ausgewogene, konsistente Innenabstände.
- Layouts müssen bei schmalen Viewports bedienbar bleiben; Inhalte dürfen nicht durch feste Breiten oder Überläufe abgeschnitten werden.

## Umsetzung

- Vorhandene Komponenten, CSS-Variablen und Interaktionsmuster wiederverwenden.
- Änderungen auf den betroffenen Bereich beschränken und bestehende Projekt- und Diagrammdaten erhalten.
- Nach UI-Änderungen mindestens `git diff --check` ausführen und betroffene Ansichten auf Desktop und Mobilgeräten prüfen.
