/* Datenfluss-Werkstatt – Anwendungslogik */
(function () {
  'use strict';
  const FN = window.FN, CF = 'Eigene Funktionen';
  const $ = (id) => document.getElementById(id);
  const uid = () => Math.random().toString(36).slice(2, 9);
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fail = (c) => { throw new Error(c); };
  const fresh = () => ({
    name: 'Mein Datenfluss', cells: {}, style: 'std', active: 'main', view: { x: 60, y: 60, z: 1 },
    tabs: [{ id: 'main', name: 'Hauptdiagramm', nodes: [], edges: [] }],
  });
  const LS = 'dfw.state';
  const PROJECTS_LS = 'dfw.projects', PROJECT_ID_LS = 'dfw.currentProject';
  const MODE_LS = 'dfw.mode';
  const MODE_INFO = {
    einfach: 'Grundbausteine mit verständlichen Namen und wenig technischen Details.',
    fortgeschritten: 'Mehr Funktionen, benannte Anschlüsse und die Tabelle.',
    erweitert: 'Alle Funktionen einschließlich Datum und Suche, Anschlussnummern und technischen Block-IDs; Tabelle oder Diagramm-CLI.',
  };
  const MODE_OFFSETS = {
    einfach: '0%',
    fortgeschritten: 'calc(100% + 3px)',
    erweitert: 'calc(200% + 6px)',
  };
  const SIMPLE_FNS = new Set(['+', '-', '*', '/', 'SUMME', 'MITTELWERT', 'WENN']);
  const SIMPLE_LABELS = {
    '+': 'Addieren', '-': 'Subtrahieren', '*': 'Multiplizieren', '/': 'Teilen',
    SUMME: 'Summe', MITTELWERT: 'Durchschnitt', WENN: 'WENN',
  };
  const ADVANCED_HIDDEN_CATEGORIES = new Set(['Datum', 'Suche']);
  const NAMES = { input: 'Eingabe', const: 'Konstante', output: 'Ausgabe', split: 'Verteiler', cell: 'Zellbezug', range: 'Bereich' };
  const DESC = {
    input: 'Ein Wert (Zahl, Text, WAHR/FALSCH). In Funktionen wird er zum Parameter.',
    const: 'Ein fester Zahlen-, Text- oder Wahrheitswert.',
    output: 'Zeigt das Ergebnis. In Funktionen ist sie der Rückgabewert.',
    split: 'Gibt einen Wert an mehrere Bausteine weiter.',
    cell: 'Liest eine Zelle der Tabelle, z. B. A1.',
    range: 'Liest einen Zellbereich, z. B. A1:B5.',
  };
  const BLOCK_HELP = {
    input: { description: 'Legt einen festen Wert fest oder stellt einen Funktionsparameter bereit.', example: 'Wert: 12\nText: "Hallo"' },
    const: { description: 'Legt einen festen Wert im Diagramm fest, ohne ihn zu einem Funktionsparameter zu machen.', example: 'Konstante 12 → Ausgabe 12' },
    output: { description: 'Gibt den verbundenen Wert als Ergebnis des Diagramms aus.', example: 'Eingabe 12 → Ausgabe 12' },
    split: { description: 'Verteilt denselben Wert an mehrere nachfolgende Bausteine.', example: 'Eine Eingabe mit zwei Funktionen verbinden' },
    cell: { description: 'Liest einen einzelnen Wert aus der Tabelle.', example: 'Zelle A1 mit 12 → Zellbezug A1' },
    range: { description: 'Liest eine Tabelle oder einen Zellbereich als zusammenhängende Werte.', example: 'Bereich A1:A3 → SUMME' },
  };
  const CATEGORY_HELP = {
    Rechnen: 'Rechenbausteine führen Grundrechenarten und Auswertungen mit Zahlen aus.',
    Mathematik: 'Mathematikbausteine berechnen unter anderem Integrale, Beträge, Wurzeln und Rundungen.',
    Vergleich: 'Vergleichsbausteine prüfen zwei Werte und liefern WAHR oder FALSCH.',
    Logik: 'Logikbausteine verknüpfen Wahrheitswerte oder wählen abhängig von einer Bedingung.',
    Text: 'Textbausteine verbinden, prüfen und verändern Zeichenfolgen.',
    Datum: 'Datumsbausteine lesen oder berechnen Bestandteile eines Datums.',
    Suche: 'Suchbausteine lesen Werte oder Zeilen aus einem Bereich.',
    [CF]: 'Eigene Funktionen führen ein selbst erstelltes Diagramm mit seinen Parametern aus.',
  };
  const FUNCTION_HELP = {
    '+': 'Addiert zwei Werte.', '-': 'Zieht den zweiten Wert vom ersten ab.', '*': 'Multipliziert zwei Werte.',
    '/': 'Teilt den ersten Wert durch den zweiten.', '^': 'Berechnet eine Potenz.', neg: 'Kehrt das Vorzeichen um.',
    SUMME: 'Addiert alle verbundenen Zahlen.', PRODUKT: 'Multipliziert alle verbundenen Zahlen.',
    MITTELWERT: 'Berechnet den arithmetischen Mittelwert.', MAX: 'Gibt den größten verbundenen Wert zurück.',
    MIN: 'Gibt den kleinsten verbundenen Wert zurück.', ANZAHL: 'Zählt verbundene Zahlen.',
    ANZAHL2: 'Zählt verbundene, nicht leere Werte.', MEDIAN: 'Gibt den mittleren Wert einer sortierten Zahlenreihe zurück.',
    VARIANZ: 'Berechnet die Stichprobenvarianz.', STABW: 'Berechnet die Stichproben-Standardabweichung.',
    ABS: 'Gibt den Abstand einer Zahl zu null zurück.', WURZEL: 'Berechnet die Quadratwurzel.',
    EXP: 'Berechnet die Exponentialfunktion zur Basis e.', LN: 'Berechnet den natürlichen Logarithmus.',
    INTEGRAL: 'Nähert ein bestimmtes Integral mit der Simpson-Regel an: Funktionsterm als Text, untere und obere Grenze, optional die Schrittzahl (Standard: 256). Für Messwerte kannst du einen eindimensionalen Zellbereich und den konstanten x-Abstand verwenden; dafür gilt die Trapezregel.',
    LOG10: 'Berechnet den Zehnerlogarithmus.', SIN: 'Berechnet den Sinus eines Winkels im Bogenmaß.',
    COS: 'Berechnet den Kosinus eines Winkels im Bogenmaß.', TAN: 'Berechnet den Tangens eines Winkels im Bogenmaß.',
    ASIN: 'Berechnet den Arkussinus und gibt den Winkel im Bogenmaß zurück.',
    ACOS: 'Berechnet den Arkuskosinus und gibt den Winkel im Bogenmaß zurück.',
    ATAN: 'Berechnet den Arkustangens und gibt den Winkel im Bogenmaß zurück.',
    GRAD: 'Wandelt einen Winkel vom Bogenmaß in Grad um.',
    BOGENMASS: 'Wandelt einen Winkel von Grad in Bogenmaß um.',
    GANZZAHL: 'Rundet eine Zahl auf die nächste kleinere ganze Zahl ab.',
    VORZEICHEN: 'Gibt −1, 0 oder 1 zurück – abhängig vom Vorzeichen der Zahl.',
    'FAKULTÄT': 'Berechnet das Produkt aller positiven ganzen Zahlen bis zum Eingabewert.',
    PI: 'Gibt die Kreiszahl π zurück.', POTENZ: 'Berechnet die erste Zahl hoch der zweiten Zahl.',
    REST: 'Gibt den Rest einer ganzzahligen Division zurück.', LOG: 'Berechnet den Logarithmus mit wählbarer Basis.',
    RUNDEN: 'Rundet eine Zahl auf die angegebene Stellenzahl.', AUFRUNDEN: 'Rundet eine Zahl von null weg.',
    ABRUNDEN: 'Rundet eine Zahl in Richtung null ab.', GGT: 'Berechnet den größten gemeinsamen Teiler.',
    KGV: 'Berechnet das kleinste gemeinsame Vielfache.', ISTGERADE: 'Prüft, ob eine Zahl gerade ist.',
    ZUFALLSZAHL: 'Erzeugt eine zufällige Zahl zwischen null und eins.',
    ZUFALLSBEREICH: 'Erzeugt eine zufällige ganze Zahl im angegebenen Bereich.',
    '=': 'Prüft, ob zwei Werte gleich sind.', '<>': 'Prüft, ob zwei Werte verschieden sind.',
    '<': 'Prüft, ob der erste Wert kleiner ist.', '>': 'Prüft, ob der erste Wert größer ist.',
    '<=': 'Prüft, ob der erste Wert kleiner oder gleich ist.', '>=': 'Prüft, ob der erste Wert größer oder gleich ist.',
    WENN: 'Wählt abhängig von WAHR oder FALSCH einen von zwei Werten aus.',
    UND: 'Liefert WAHR, wenn alle verbundenen Werte WAHR sind.',
    ODER: 'Liefert WAHR, wenn mindestens ein verbundener Wert WAHR ist.',
    XODER: 'Liefert WAHR, wenn eine ungerade Anzahl verbundener Werte WAHR ist.',
    NICHT: 'Kehrt einen Wahrheitswert um.', WAHR: 'Liefert den Wahrheitswert WAHR.',
    FALSCH: 'Liefert den Wahrheitswert FALSCH.', ISTZAHL: 'Prüft, ob ein Wert eine Zahl ist.',
    ISTTEXT: 'Prüft, ob ein Wert Text ist.', '&': 'Verbindet zwei Texte.',
    VERKETTEN: 'Verbindet mehrere Texte zu einer Zeichenfolge.', LINKS: 'Liest Zeichen vom Anfang eines Textes.',
    RECHTS: 'Liest Zeichen vom Ende eines Textes.', TEIL: 'Liest Zeichen aus einem Textabschnitt.',
    LÄNGE: 'Zählt die Zeichen in einem Text.', GROSS: 'Wandelt Text in Großbuchstaben um.',
    KLEIN: 'Wandelt Text in Kleinbuchstaben um.', GLÄTTEN: 'Entfernt überflüssige Leerzeichen.',
    WIEDERHOLEN: 'Wiederholt einen Text die angegebene Anzahl.', WECHSELN: 'Ersetzt einen Teil eines Textes.',
    FINDEN: 'Sucht Text und gibt seine Position zurück.', WERT: 'Wandelt eine Zahl als Text in einen Zahlenwert um.',
    HEUTE: 'Gibt das heutige Datum zurück.', JETZT: 'Gibt das aktuelle Datum und die Uhrzeit zurück.',
    JAHR: 'Liest das Jahr aus einem Datum.', MONAT: 'Liest den Monat aus einem Datum.',
    TAG: 'Liest den Tag aus einem Datum.', DATUM: 'Erstellt ein Datum aus Jahr, Monat und Tag.',
    INDEX: 'Liest einen Wert an einer Zeile und Spalte eines Bereichs.',
    ZEILEN: 'Gibt die Anzahl der Zeilen eines Bereichs zurück.',
    SVERWEIS: 'Sucht in der ersten Spalte eines Bereichs und gibt einen passenden Wert zurück.',
  };
  const FUNCTION_EXAMPLES = {
    '+': '=2+3', '-': '=7-2', '*': '=4*3', '/': '=8/2', '^': '=2^3', neg: '=-4',
    SUMME: '=SUMME(1;2;3)', PRODUKT: '=PRODUKT(2;3)', MITTELWERT: '=MITTELWERT(2;4;6)',
    MAX: '=MAX(2;5)', MIN: '=MIN(2;5)', ANZAHL: '=ANZAHL(2;5)', ANZAHL2: '=ANZAHL2(2;5)',
    MEDIAN: '=MEDIAN(1;4;9)', VARIANZ: '=VARIANZ(1;3)', STABW: '=STABW(1;3)',
    ABS: '=ABS(-5)', WURZEL: '=WURZEL(9)', EXP: '=EXP(1)', LN: '=LN(1)', LOG10: '=LOG10(100)',
    SIN: '=SIN(0)', COS: '=COS(0)', TAN: '=TAN(0)', ASIN: '=ASIN(1)', ACOS: '=ACOS(1)',
    ATAN: '=ATAN(1)', GRAD: '=GRAD(1)', BOGENMASS: '=BOGENMASS(180)', GANZZAHL: '=GANZZAHL(3,8)',
    VORZEICHEN: '=VORZEICHEN(-5)', FAKULTÄT: '=FAKULTÄT(5)',
    INTEGRAL: '=INTEGRAL("x^2";0;1;100)\nMesswerte: =INTEGRAL(A1:A5;0,5)',
    PI: '=PI()', POTENZ: '=POTENZ(2;3)',
    REST: '=REST(7;3)', LOG: '=LOG(100;10)', RUNDEN: '=RUNDEN(3,14159;2)',
    AUFRUNDEN: '=AUFRUNDEN(3,14;1)', ABRUNDEN: '=ABRUNDEN(3,19;1)',
    GGT: '=GGT(12;18)', KGV: '=KGV(4;6)', ISTGERADE: '=ISTGERADE(4)',
    ZUFALLSBEREICH: '=ZUFALLSBEREICH(1;6)', '=': '=3=3', '<>': '=3<>4',
    '<': '=2<3', '>': '=3>2', '<=': '=2<=3', '>=': '=3>=2',
    WENN: '=WENN(WAHR;1;0)', UND: '=UND(WAHR;WAHR)', ODER: '=ODER(FALSCH;WAHR)',
    XODER: '=XODER(WAHR;FALSCH)', NICHT: '=NICHT(WAHR)', WAHR: '=WAHR()', FALSCH: '=FALSCH()',
    ISTZAHL: '=ISTZAHL(5)', ISTTEXT: '=ISTTEXT("Text")', '&': '="Hallo "&"Welt"',
    VERKETTEN: '=VERKETTEN("Hallo";" ";"Welt")', LINKS: '=LINKS("Streamline";4)',
    RECHTS: '=RECHTS("Streamline";4)', TEIL: '=TEIL("Streamline";2;3)', LÄNGE: '=LÄNGE("Text")',
    GROSS: '=GROSS("Hallo")', KLEIN: '=KLEIN("HALLO")', GLÄTTEN: '=GLÄTTEN("  Hallo  Welt ")',
    WIEDERHOLEN: '=WIEDERHOLEN("Ha";3)', WECHSELN: '=WECHSELN("Hallo";"l";"x")',
    FINDEN: '=FINDEN("m";"Streamline")', WERT: '=WERT("42")',
    HEUTE: '=HEUTE()', JETZT: '=JETZT()', JAHR: '=JAHR(45292)', MONAT: '=MONAT(45292)',
    TAG: '=TAG(45292)', DATUM: '=DATUM(2024;1;1)',
    INDEX: '=INDEX(A1:B3;2;1)', ZEILEN: '=ZEILEN(A1:A3)', SVERWEIS: '=SVERWEIS("A";A1:B3;2)',
  };
  const COLS = 26, ROWS = 50, NW = 208, NORMAL_FN_WIDTH = 240, NORMAL_FN_HEIGHT = 100;
  const NORMAL_GAP_X = 96, NORMAL_GAP_Y = 96;
  let S = fresh(), sel = null, LAST = {}, CC = {}, depth = 0, drag = null, dragSpec = null, fitAfterAutoTidy = false;
  let undo = [], redo = [], typing = false, saveT = 0, SC = 'A1', fnSig = '', currentProjectId = uid();
  const hidden = new Set(), ptrs = new Map(), testValues = {};
  let showVals = true, RUN = null, sheetView = 'table';
  const getMode = () => document.body.dataset.mode || 'einfach';
  const cur = () => S.tabs.find((t) => t.id === S.active) || S.tabs[0];
  const byId = (t, id) => t.nodes.find((n) => n.id === id);
  const positionMessage = () => { $('msg').style.top = `${Math.ceil(document.querySelector('.bar').getBoundingClientRect().bottom + 12)}px`; };
  const say = (m) => { $('msg').textContent = m; positionMessage(); clearTimeout(say.t); say.t = setTimeout(() => ($('msg').textContent = ''), 4000); };
  function showAppDialog({ mode = 'notice', title, message, contentHtml, acceptLabel = 'OK', fieldLabel = '', placeholder = '', value = '' }) {
    return new Promise((resolve) => {
      const dialog = $('appDialog'), inputWrap = $('appDialogInputWrap'), input = $('appDialogInput');
      const accept = $('appDialogAccept'), cancel = $('appDialogCancel');
      $('appDialogTitle').textContent = title;
      if (contentHtml !== undefined) $('appDialogMessage').innerHTML = contentHtml;
      else $('appDialogMessage').textContent = message;
      accept.textContent = acceptLabel;
      cancel.hidden = mode === 'notice';
      inputWrap.hidden = mode !== 'prompt';
      $('appDialogInputLabel').textContent = fieldLabel;
      input.placeholder = placeholder;
      input.value = value;
      dialog.returnValue = '';
      accept.onclick = () => dialog.close('accept');
      cancel.onclick = () => dialog.close('cancel');
      $('appDialogDismiss').onclick = () => dialog.close(mode === 'notice' ? 'accept' : 'cancel');
      input.onkeydown = mode === 'prompt' ? (e) => {
        if (e.key === 'Enter') { e.preventDefault(); dialog.close('accept'); }
      } : null;
      dialog.onclose = () => {
        const accepted = dialog.returnValue === 'accept';
        resolve(mode === 'prompt' ? (accepted ? input.value : null) : accepted);
        dialog.onclose = null;
      };
      dialog.showModal();
      if (mode === 'prompt') input.focus();
      else if (mode === 'confirm') cancel.focus();
      else accept.focus();
    });
  }
  function normalLabelsOverlap() {
    const labels = [...W.querySelectorAll('.node:not(.din) .pl2')]
      .filter((label) => getComputedStyle(label).visibility !== 'hidden')
      .map((label) => label.getBoundingClientRect());
    const values = [...EG.querySelectorAll('.flow-value')].map((value) => value.getBoundingClientRect());
    return labels.some((label) => values.some((value) =>
      label.left < value.right && label.right > value.left && label.top < value.bottom && label.bottom > value.top));
  }
  const confirmDialog = (title, message, acceptLabel = 'Bestätigen') => showAppDialog({ mode: 'confirm', title, message, acceptLabel });
  const promptDialog = (title, message, fieldLabel, placeholder) => showAppDialog({ mode: 'prompt', title, message, fieldLabel, placeholder, acceptLabel: 'Anlegen' });
  const noticeDialog = (title, message) => showAppDialog({ mode: 'notice', title, message, acceptLabel: 'Schließen' });
  const helpDialog = (title, description, example, guidance = '') => showAppDialog({
    mode: 'notice',
    title,
    contentHtml: `<p>${esc(description)}</p><div class="help-example"><span>Beispiel</span><code>${esc(example)}</code></div>${guidance ? `<p>${esc(guidance)}</p>` : ''}`,
    acceptLabel: 'Schließen',
  });
  function showGeneralHelp() {
    const sections = [
      ['Diagramm aufbauen', [
        ['Baustein hinzufügen', 'Ziehe Bausteine wie Eingabe, Konstante oder Funktionen aus der linken Liste auf die Arbeitsfläche.'],
        ['Verbinden', 'Ziehe vom Ausgang eines Bausteins zum Eingang des nächsten.'],
        ['Verschieben und Größe', 'Ziehe Bausteine am Kopf. Mit dem Griff unten rechts vergrößerst du sie; in der Eigenschaftenleiste kannst du sie einklappen.'],
      ]],
      ['Ablauf ansehen', [
        ['Datenfluss', 'Spielt den gesamten Ablauf in einem Zug ab.'],
        ['Weiter', 'Spielt den nächsten Abschnitt des Datenflusses ab.'],
        ['Werte und Tempo', 'Blende Werte auf Verbindungen ein oder aus und stelle die Geschwindigkeit ein.'],
      ]],
      ['Funktionen', [
        ['Arbeitsmodus', 'Einfach nutzt verständliche Bausteinnamen; Fortgeschritten ergänzt Funktionspalette und Tabelle; Erweitert zeigt zusätzlich Datums- und Suchfunktionen, Anschlussnummern und Block-IDs und bietet die Wahl zwischen Tabelle und Diagramm-CLI.'],
        ['Eigene Funktion', 'Lege eine Funktion mit Eingabeparametern und genau einer Ausgabe an.'],
        ['INTEGRAL', 'Berechnet Integrale aus einem Funktionsterm oder aus Messwerten eines Tabellenbereichs.'],
      ]],
      ['Projekte', [
        ['Rückgängig', 'Strg+Z macht die letzte Änderung rückgängig; Strg+Y stellt sie wieder her.'],
        ['Speichern und Dateien', 'Projekte werden im Browser gespeichert. Importiere Datenfluss-, Excel- oder CSV-Dateien und exportiere Diagramme als SVG, PNG oder PDF.'],
        ['Ansicht', 'Blende die Seitenleisten über die Pfeile ein oder aus; wähle Farben und DIN 66001 im Design-Menü.'],
      ]],
    ];
    const contentHtml = `<div class="help-sections">${sections.map(([title, items]) =>
      `<section class="help-section"><h3>${esc(title)}</h3><ul>${items.map(([label, description]) =>
        `<li><b>${esc(label)}</b><span>${esc(description)}</span></li>`).join('')}</ul></section>`).join('')}</div>`;
    return showAppDialog({ mode: 'notice', title: 'Hilfe', contentHtml, acceptLabel: 'Schließen' });
  }
  function showBlockHelp(type, fn) {
    if (type) {
      const help = BLOCK_HELP[type];
      if (!help) return noticeDialog('Blockhilfe', 'Für diesen Baustein ist keine Hilfe verfügbar.');
      return helpDialog(`Blockhilfe · ${NAMES[type]}`, help.description, help.example);
    }
    const f = FN[fn];
    if (!f) return noticeDialog(`Blockhilfe · ${fn}`, 'Diese Funktion ist im aktuellen Diagramm nicht verfügbar.');
    const args = Array.from({ length: Math.min(Math.max(f.min, 1), 3) }, () => (f.cat === 'Text' ? '"Text"' : '1'));
    const example = FUNCTION_EXAMPLES[fn]
      || (f.cat === CF
        ? `=${f.name}(${(f.params || []).map((param, i) => param || `wert${i + 1}`).join('; ')})`
        : f.min === 0 ? `=${fn}()` : `=${fn}(${args.join('; ')})`);
    const arity = fn === 'INTEGRAL' ? 'Ausdruck: 3 Eingänge, optional mit Schrittzahl. Messwerte: 2 Eingänge (Wertebereich und Abstand).'
      : f.min === 0 ? 'Benötigt keine Eingänge.'
      : f.min === f.max ? `Benötigt ${f.min} ${f.min === 1 ? 'Eingang' : 'Eingänge'}.`
        : f.min === 1 ? 'Benötigt mindestens einen Eingang; weitere können optional sein.'
          : `Benötigt mindestens ${f.min} Eingänge; weitere können optional sein.`;
    const description = FUNCTION_HELP[fn] || `${CATEGORY_HELP[f.cat] || 'Dieser Funktionsbaustein wertet einen Funktionsaufruf aus.'} ${arity}`;
    return helpDialog(`Blockhilfe · ${fn}`, description, example, `Verbinde die benötigten Eingänge mit den passenden Werten. ${arity}`);
  }

  /* ---------- Werte & Zellen ---------- */
  const out = (v) => (typeof v === 'number' && !isFinite(v) ? fail('#ZAHL!') : v);
  const parseLit = (s) => {
    s = String(s ?? '').trim();
    if (s === '') return '';
    if (/^-?\d+([.,]\d+)?([eE][-+]?\d+)?$/.test(s)) return Number(s.replace(',', '.'));
    const u = s.toUpperCase();
    if (u === 'WAHR') return true;
    if (u === 'FALSCH') return false;
    return s.length > 1 && s[0] === '"' && s.endsWith('"') ? s.slice(1, -1).replace(/""/g, '"') : s;
  };
  const colN = (s) => [...s].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
  const colL = (n) => { let s = ''; for (; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
  const refOf = (a) => { const m = /^\$?([A-Z]+)\$?(\d+)$/.exec(String(a).toUpperCase()); return m ? [colN(m[1]), +m[2]] : fail('#BEZUG!'); };
  const cellVal = (a) => {
    a = String(a).toUpperCase().replace(/\$/g, '');
    refOf(a);
    const c = CC[a];
    if (c) return c.b ? fail('#ZIRKEL!') : c.e ? fail(c.e) : c.v;
    const o = (CC[a] = { b: 1 }), raw = S.cells[a] ?? '';
    try { o.v = raw[0] === '=' ? evalAst(parse(raw.slice(1)), ENV) : parseLit(raw); }
    catch (e) { o.e = e.message; throw e; }
    finally { o.b = 0; }
    return o.v;
  };
  const rangeVal = (s) => {
    const [p, q] = s.split(':'), a = refOf(p), b = refOf(q || p), r = [];
    for (let y = Math.min(a[1], b[1]); y <= Math.max(a[1], b[1]); y++) {
      const row = [];
      for (let x = Math.min(a[0], b[0]); x <= Math.max(a[0], b[0]); x++) row.push(cellVal(colL(x) + y));
      r.push(row);
    }
    return r;
  };
  const ENV = { cell: cellVal, rng: rangeVal, name: () => fail('#NAME?') };
  const tp = (v) => (Array.isArray(v) ? 'rng' : typeof v === 'number' ? 'num' : typeof v === 'boolean' ? 'bool' : 'txt');
  const fmt = (v) => (typeof v === 'number' ? String(+v.toPrecision(12)).replace('.', ',')
    : typeof v === 'boolean' ? (v ? 'WAHR' : 'FALSCH')
    : Array.isArray(v) ? `[${v.length}×${v[0].length}]` : v ?? '');

  /* ---------- Formel-Parser (Calc-Syntax: ; trennt, , ist Dezimalzeichen) ---------- */
  function parse(src) {
    const s = src.trim(), T = [];
    const re = /\s*(?:(\d+(?:[.,]\d+)?(?:[eE][-+]?\d+)?)|"((?:[^"]|"")*)"|(\$?[A-Za-z]+\$?\d+(?::\$?[A-Za-z]+\$?\d+)?)(?![\wÄÖÜäöüß.(])|([A-Za-zÄÖÜäöüß_][\wÄÖÜäöüß.]*)|(<>|<=|>=|[-+*/^&=<>();]))/gy;
    for (let pos = 0; pos < s.length;) {
      re.lastIndex = pos;
      const m = re.exec(s);
      if (!m) fail('#SYNTAX!');
      pos = re.lastIndex;
      if (m[1]) T.push({ k: 'n', v: m[1] });
      else if (m[2] !== undefined) T.push({ k: 's', v: m[2].replace(/""/g, '"') });
      else if (m[3]) T.push({ k: 'c', v: m[3].toUpperCase().replace(/\$/g, '') });
      else if (m[4]) T.push({ k: 'w', v: m[4] });
      else T.push({ k: 'o', v: m[5] });
    }
    let i = 0;
    const is = (...o) => T[i] && T[i].k === 'o' && o.includes(T[i].v);
    const bin = (next, ...ops) => () => {
      let l = next();
      while (is(...ops)) { const op = T[i++].v; l = { t: 'op', op, l, r: next() }; }
      return l;
    };
    const primary = () => {
      const t = T[i++];
      if (!t) fail('#SYNTAX!');
      if (t.k === 'n') return { t: 'n', v: t.v };
      if (t.k === 's') return { t: 's', v: t.v };
      if (t.k === 'c') return { t: t.v.includes(':') ? 'r' : 'c', v: t.v };
      if (t.k === 'o' && t.v === '(') { const e = cmpE(); if (!is(')')) fail('#SYNTAX!'); i++; return e; }
      if (t.k !== 'w') fail('#SYNTAX!');
      const u = t.v.toUpperCase();
      if (!is('(')) return u === 'WAHR' || u === 'FALSCH' ? { t: 'b', v: u === 'WAHR' } : { t: 'w', v: t.v };
      i++;
      const a = [];
      if (!is(')')) { do { if (is(';')) i++; a.push(cmpE()); } while (is(';')); }
      if (!is(')')) fail('#SYNTAX!');
      i++;
      return { t: 'call', n: u, a };
    };
    const unary = () => (is('-') ? (i++, { t: 'neg', x: unary() }) : is('+') ? (i++, unary()) : primary());
    const pow = bin(unary, '^'), mul = bin(pow, '*', '/'), add = bin(mul, '+', '-'), cat = bin(add, '&');
    const cmpE = bin(cat, '=', '<>', '<', '>', '<=', '>=');
    const r = cmpE();
    return i < T.length ? fail('#SYNTAX!') : r;
  }
  function evalAst(a, E) {
    switch (a.t) {
      case 'n': return Number(a.v.replace(',', '.'));
      case 's': case 'b': return a.v;
      case 'c': return E.cell(a.v);
      case 'r': return E.rng(a.v);
      case 'w': return E.name(a.v);
      case 'neg': return FN.neg.fn(evalAst(a.x, E));
      case 'op': return out(FN[a.op].fn(evalAst(a.l, E), evalAst(a.r, E)));
      default: {
        const f = FN[a.n];
        if (!f) fail('#NAME?');
        if (a.a.length < f.min) fail('#NV!');
        if (a.n === 'INTEGRAL') {
          if (a.a.length > f.max) fail('#NV!');
          const args = a.a.map((x) => evalAst(x, E));
          if (typeof args[0] === 'string') {
            if (args.length < 3) fail('#NV!');
            return out(integralExpression(args[0], args[1], args[2], args[3]));
          }
          return out(f.fn(...args));
        }
        return out(f.fn(...a.a.map((x) => (f.lazy ? () => evalAst(x, E) : evalAst(x, E)))));
      }
    }
  }
  function integralExpression(expression, start, end, steps) {
    if (typeof expression !== 'string' || !expression.trim()) fail('#WERT!');
    const ast = parse(expression);
    const integrand = (x) => evalAst(ast, {
      ...ENV,
      name: (name) => String(name).toUpperCase() === 'X' ? x : fail('#NAME?'),
    });
    return steps === undefined
      ? FN.INTEGRAL.fn(integrand, start, end)
      : FN.INTEGRAL.fn(integrand, start, end, steps);
  }

  /* ---------- Diagramm-Auswertung ---------- */
  const inOrder = (t) => t.nodes.filter((n) => n.type === 'input').sort((a, b) => a.y - b.y || a.x - b.x).map((n) => n.id);
  const hiPort = (t, n) => t.edges.reduce((m, e) => (e.to === n.id ? Math.max(m, e.port + 1) : m), 0);
  function portN(t, n) {
    if (['input', 'const', 'cell', 'range'].includes(n.type)) return 0;
    if (n.type !== 'fn') return 1;
    const f = FN[n.fn];
    if (!f) return Math.max(1, hiPort(t, n));
    const minimum = n.fn === 'WENN' ? 3 : n.fn === 'ODER' ? 2 : f.min;
    return f.min === f.max ? f.min : Math.min(f.max, Math.max(minimum, hiPort(t, n) + 1));
  }
  function ev(cx, n) {
    const r = cx.m[n.id];
    if (r) return r.e ? fail(r.e) : r.v;
    if (cx.busy.has(n.id)) fail('#ZIRKEL!');
    cx.busy.add(n.id);
    try { const v = calc(cx, n); cx.m[n.id] = { v }; return v; }
    catch (e) { cx.m[n.id] = { e: e.message }; throw e; }
    finally { cx.busy.delete(n.id); }
  }
  function calc(cx, n) {
    const t = cx.tab;
    const src = (i) => { const e = t.edges.find((x) => x.to === n.id && x.port === i); return e && byId(t, e.from); };
    switch (n.type) {
      case 'input': return cx.args ? cx.args[cx.order.indexOf(n.id)] : parseLit(n.val);
      case 'const': return parseLit(n.val);
      case 'output': case 'split': { const s = src(0); return s ? ev(cx, s) : fail('#NV!'); }
      case 'cell': return cellVal(n.ref || 'A1');
      case 'range': return String(n.ref).includes(':') ? rangeVal(n.ref) : cellVal(n.ref);
    }
    const f = FN[n.fn];
    if (!f) fail('#NAME?');
    if (n.fn === 'WENN' && (!src(0) || !src(1))) return '';
    const hi = hiPort(t, n), a = [];
    if (hi < f.min) fail('#NV!');
    if (n.fn === 'INTEGRAL' && hi > f.max) fail('#NV!');
    for (let i = 0; i < hi; i++) {
      const s = src(i);
      a.push(f.lazy ? (s ? () => ev(cx, s) : undefined) : s ? ev(cx, s) : '');
    }
    if (n.fn === 'INTEGRAL' && typeof a[0] === 'string') {
      if (a.length < 3) fail('#NV!');
      return out(integralExpression(a[0], a[1], a[2], a[3]));
    }
    return out(f.fn(...a));
  }
  function runFn(t, args) {
    if (depth > 100) fail('#STAPEL!');
    depth++;
    try {
      const o = t.nodes.find((n) => n.type === 'output');
      return o ? ev({ tab: t, args, order: inOrder(t), m: {}, busy: new Set() }, o) : fail('#BEZUG!');
    } finally { depth--; }
  }
  function syncFns() {
    Object.keys(FN).forEach((k) => FN[k].cat === CF && delete FN[k]);
    S.tabs.filter((t) => t.id !== 'main' && t.nodes.filter((n) => n.type === 'output').length === 1).forEach((t) => {
      const ps = inOrder(t).map((id, i) => byId(t, id).label || 'Wert' + (i + 1));
      FN[t.name] = { cat: CF, name: t.name, min: ps.length, max: ps.length, params: ps, label: `${t.name}(${ps.join('; ')})`, fn: (...a) => runFn(t, a) };
    });
  }

  /* ---------- Term <-> Diagramm ---------- */
  const OPS = ['+', '-', '*', '/', '^', '&', '=', '<>', '<', '>', '<=', '>='];
  const lit = (v) => (typeof v === 'string' ? `"${v}"` : fmt(v));
  function termOf(t, n, seen = new Set()) {
    if (seen.has(n.id)) return '…';
    seen = new Set(seen).add(n.id);
    const arg = (i) => { const e = t.edges.find((x) => x.to === n.id && x.port === i); return e ? termOf(t, byId(t, e.from), seen) : ''; };
    switch (n.type) {
      case 'input': return n.label || lit(parseLit(n.val));
      case 'const': return lit(parseLit(n.val));
      case 'cell': case 'range': return n.ref;
      case 'output': case 'split': return arg(0);
      default: {
        const a = Array.from({ length: hiPort(t, n) }, (_, i) => arg(i));
        if (n.fn === 'neg') return '-' + a[0];
        return OPS.includes(n.fn) ? `(${a[0]}${n.fn}${a[1]})` : `${n.fn}(${a.join(';')})`;
      }
    }
  }
  const strip = (s) => (s[0] === '(' && s.endsWith(')') && !s.slice(1, -1).includes('(') ? s.slice(1, -1) : s);
  const hgt = (t, n) => n.type === 'input' || n.type === 'const' ? 100
    : n.type === 'cell' || n.type === 'range' ? 104
      : n.type === 'fn' && n.fn === 'WENN' ? 38 + 28 * portN(t, n) + (getMode() === 'einfach' ? 24 : 48)
        : n.type === 'fn' ? NORMAL_FN_HEIGHT : 86;
  function tidy(t) {
    if (din()) {
      const L = {};
      const lay = (n, seen = new Set()) => {
        if (L[n.id] != null) return L[n.id];
        if (seen.has(n.id)) return 0;
        seen.add(n.id);
        const ins = t.edges.filter((e) => e.to === n.id && byId(t, e.from));
        return (L[n.id] = ins.length ? 1 + Math.max(...ins.map((e) => lay(byId(t, e.from), seen))) : 0);
      };
      t.nodes.forEach((n) => lay(n));
      return dinLay(t, L);
    }
    if (!t.nodes.length) return;
    const valid = (e) => byId(t, e.from) && byId(t, e.to);
    const outgoing = (n) => t.edges.filter((e) => e.from === n.id && valid(e));
    const incoming = (n) => t.edges.filter((e) => e.to === n.id && valid(e));
    const distance = {}, busy = new Set();
    const remaining = (n) => {
      if (distance[n.id] != null) return distance[n.id];
      if (busy.has(n.id)) return 0;
      busy.add(n.id);
      const edges = outgoing(n);
      const value = edges.length ? 1 + Math.max(...edges.map((e) => remaining(byId(t, e.to)))) : 0;
      busy.delete(n.id);
      return (distance[n.id] = value);
    };
    t.nodes.forEach((n) => remaining(n));
    const deepest = Math.max(...Object.values(distance));
    const rows = Array.from({ length: deepest + 1 }, () => []);
    const position = {}, center = {};
    t.nodes.forEach((n) => rows[deepest - distance[n.id]].push(n));
    const downstreamKey = (n) => Math.min(...outgoing(n).map((e) => (position[e.to] ?? 0) * 100 + e.port));
    for (let row = deepest; row >= 0; row--) {
      rows[row].sort((a, b) => (row === deepest ? a.x - b.x || a.y - b.y : downstreamKey(a) - downstreamKey(b) || a.x - b.x));
      rows[row].forEach((n, i) => { position[n.id] = i; });
    }
    let y = 40;
    rows.forEach((row) => {
      const rowHeight = Math.max(...row.map((n) => sh(t, n)));
      let x = 40;
      row.forEach((n) => {
        const parents = incoming(n).filter((e) => center[e.from] != null);
        const width = sw(n);
        const desired = parents.length ? parents.reduce((total, e) => total + center[e.from], 0) / parents.length : null;
        n.x = Math.max(x, desired != null ? desired - width / 2 : x);
        n.y = y + (rowHeight - sh(t, n)) / 2;
        center[n.id] = n.x + width / 2;
        x = n.x + width + NORMAL_GAP_X;
      });
      y += rowHeight + NORMAL_GAP_Y;
    });
    const minX = Math.min(...t.nodes.map((n) => n.x)) - 40;
    t.nodes.forEach((n) => { n.x = snp(n.x - minX); n.y = snp(n.y); });
  }
  /* ---------- Normdesign (DIN 66001) ---------- */
  const din = () => S.style === 'din';
  const DW = 176, DH = 72, DG = 8, DV = 56, DNOTE = 184; // Sinnbildgröße, Raster, Abstand für Randnotizen
  const dinDiamondPoints = (x, y, w, h) => [[x + w / 2, y + 1], [x + w - 1, y + h / 2], [x + w / 2, y + h - 1], [x + 1, y + h / 2]];
  const baseNodeWidth = (n) => din() ? (n.type === 'split' ? 40 : DW)
    : n.type === 'fn' ? n.fn === 'WENN' ? 240 : NORMAL_FN_WIDTH : NW;
  const baseNodeHeight = (t, n) => din() ? (n.type === 'split' ? 40 : DH) : hgt(t, n);
  const sw = (n) => din() ? (n.type === 'split' ? 40 : DW)
    : n.collapsed ? 56 : Math.max(baseNodeWidth(n), n.w || 0);
  const sh = (t, n) => din() ? (n.type === 'split' ? 40 : DH)
    : n.collapsed ? 52 : Math.max(baseNodeHeight(t, n), n.h || 0);
  const snp = (v) => (din() ? Math.round(v / DG) * DG : Math.round(v));
  const outPt = (t, n) => [n.x + sw(n) / 2, n.y + sh(t, n)];
  const inPt = (t, n, i) => {
    const w = sw(n);
    if (n.type === 'fn' && n.fn === 'WENN') return [n.x + (w * (2 * i + 1)) / 6, n.y];
    return [n.x + (w * (i + 1)) / (portN(t, n) + 1), n.y];
  };
  const portLabelWidth = (t, n, count = portN(t, n)) => {
    const gap = count > 1
      ? Math.min(...Array.from({ length: count - 1 }, (_, i) => inPt(t, n, i + 1)[0] - inPt(t, n, i)[0]))
      : sw(n);
    return Math.max(1, Math.floor(gap) - 6);
  };
  const rc = (t, n) => [n.x, n.y, n.x + sw(n), n.y + sh(t, n)];
  const hasOverlaps = (t) => t.nodes.some((a, i) => {
    const [al, at, ar, ab] = rc(t, a);
    return t.nodes.slice(i + 1).some((b) => {
      const [bl, bt, br, bb] = rc(t, b);
      return al < br && ar > bl && at < bb && ab > bt;
    });
  });
  const tidyIfOverlapping = (t) => {
    if (!hasOverlaps(t)) return false;
    tidy(t);
    return true;
  };
  const vHit = (t, x, ya, yb, sk) => t.nodes.some((n) => { if (sk.includes(n)) return false; const [l, tp, r, bt] = rc(t, n); return x > l - 8 && x < r + 8 && Math.max(ya, yb) > tp - 4 && Math.min(ya, yb) < bt + 4; });
  const hHit = (t, y, xa, xb, sk) => t.nodes.some((n) => { if (sk.includes(n)) return false; const [l, tp, r, bt] = rc(t, n); return y > tp - 4 && y < bt + 4 && Math.max(xa, xb) > l - 8 && Math.min(xa, xb) < r + 8; });
  const compactRoute = (points) => points.filter((point, i) => {
    if (!i) return true;
    const previous = points[i - 1];
    if (point[0] === previous[0] && point[1] === previous[1]) return false;
    if (i < points.length - 1) {
      const next = points[i + 1];
      return (previous[0] === point[0]) !== (point[0] === next[0]);
    }
    return true;
  });
  const routeCrosses = (a, b) => {
    const intersections = new Set();
    const endpoints = (path) => [path[0], path[path.length - 1]];
    const sharedEndpoint = (x, y) => endpoints(a).some(([px, py]) => px === x && py === y)
      && endpoints(b).some(([px, py]) => px === x && py === y);
    for (let i = 1; i < a.length; i++) {
      const [ax, ay] = a[i - 1], [bx, by] = a[i], ah = ay === by;
      for (let j = 1; j < b.length; j++) {
        const [cx, cy] = b[j - 1], [dx, dy] = b[j], ch = cy === dy;
        if (ah === ch) {
          if (ah ? ay !== cy : ax !== cx) continue;
          const a0 = ah ? Math.min(ax, bx) : Math.min(ay, by);
          const a1 = ah ? Math.max(ax, bx) : Math.max(ay, by);
          const b0 = ah ? Math.min(cx, dx) : Math.min(cy, dy);
          const b1 = ah ? Math.max(cx, dx) : Math.max(cy, dy);
          const lo = Math.max(a0, b0), hi = Math.min(a1, b1);
          const sharedStem = i === 1 && j === 1 && a[0][0] === b[0][0] && a[0][1] === b[0][1]
            && lo === (ah ? a[0][0] : a[0][1]);
          if (hi > lo && !sharedStem) intersections.add(`${ah ? 'h' : 'v'}:${ah ? ay : ax}:${lo}:${hi}`);
          else if (hi === lo) {
            const x = ah ? lo : ax, y = ah ? ay : lo;
            if (!sharedEndpoint(x, y)) intersections.add(`${x},${y}`);
          }
          return;
        }
        const horizontal = ah ? [ax, ay, bx, by] : [cx, cy, dx, dy];
        const vertical = ah ? [cx, cy, dx, dy] : [ax, ay, bx, by];
        const x = vertical[0], y = horizontal[1];
        if (x < Math.min(horizontal[0], horizontal[2]) || x > Math.max(horizontal[0], horizontal[2])
          || y < Math.min(vertical[1], vertical[3]) || y > Math.max(vertical[1], vertical[3])) continue;
        if (!sharedEndpoint(x, y)) intersections.add(`${x},${y}`);
      }
    }
    return intersections.size;
  };
  const routeClear = (t, points, a, b) => points.slice(1).every((point, i) => {
    const previous = points[i];
    return previous[0] === point[0]
      ? !vHit(t, point[0], previous[1], point[1], [a, b])
      : !hHit(t, point[1], previous[0], point[0], [a, b]);
  });
  const routeScore = (t, points, a, b, reserved) => {
    const clear = routeClear(t, points, a, b);
    const crossings = reserved.reduce((count, path) => count + routeCrosses(points, path), 0);
    const length = points.slice(1).reduce((sum, point, i) => sum + Math.abs(point[0] - points[i][0]) + Math.abs(point[1] - points[i][1]), 0);
    return (clear ? 0 : 1_000_000) + crossings * 100_000 + length;
  };
  /* Routes prefer obstacle-free lanes that do not cross already-routed lines. */
  const route = (t, e, a, b, x1, y1, x2, y2, reserved = []) => {
    const g = 16, edgeIndex = t.edges.indexOf(e), offset = ((edgeIndex % 5) - 2) * 6;
    const candidates = [];
    if (y2 >= y1 + 2 * g) {
      const levels = new Set([
        y1 + g, y1 + g + 8, y1 + g + 16,
        y2 - g, y2 - g - 8, y2 - g - 16,
        y1 + (y2 - y1) / 2 + offset,
        ...t.nodes.flatMap((n) => [n.y - g, n.y + sh(t, n) + g]),
      ]);
      levels.forEach((middle) => {
        if (middle > y1 + 2 && middle < y2 - 2) candidates.push([[x1, y1], [x1, middle], [x2, middle], [x2, y2]]);
      });
    }
    const direction = y2 >= y1 ? 1 : -1;
    const ya = y1 + direction * g, yb = y2 - direction * g;
    const lanes = new Set([
      x1 - g, x1 + g, x2 - g, x2 + g, (x1 + x2) / 2 + offset,
      ...t.nodes.flatMap((n) => [n.x - 24, n.x + sw(n) + 24]),
    ]);
    lanes.forEach((lane) => {
      [4, g, g + 8, g + 16].forEach((startGap) => {
        [4, g, g + 8, g + 16].forEach((endGap) => {
          if (Math.abs(y2 - y1) <= startGap + endGap) return;
          const startY = y1 + direction * startGap, endY = y2 - direction * endGap;
          candidates.push([[x1, y1], [x1, startY], [lane, startY], [lane, endY], [x2, endY], [x2, y2]]);
        });
      });
    });
    let best = null, bestScore = Infinity;
    candidates.forEach((raw) => {
      const points = compactRoute(raw);
      const score = routeScore(t, points, a, b, reserved);
      if (score < bestScore) { best = points; bestScore = score; }
    });
    const orthogonal = best && best.length > 1
      && best[0][0] === x1 && best[0][1] === y1
      && best[best.length - 1][0] === x2 && best[best.length - 1][1] === y2
      && best.slice(1).every((point, i) => point[0] === best[i][0] || point[1] === best[i][1])
      && best[best.length - 2][0] === x2 && best[best.length - 2][1] !== y2;
    if (orthogonal) return best;
    const approachDirection = y2 >= y1 ? 1 : -1;
    const approachY = y2 - approachDirection * (Math.min(g, Math.abs(y2 - y1) / 2) || g);
    if (x1 === x2 && y1 === y2) return [[x1, y1], [x1 + g, y1], [x1 + g, y1 - g], [x2, y2 - g], [x2, y2]];
    if (x1 === x2) return [[x1, y1], [x2, y2]];
    return [[x1, y1], [x1, approachY], [x2, approachY], [x2, y2]];
  };
  function routeAll(t) {
    const routes = new Map(), reserved = [];
    const distance = (e) => {
      const a = byId(t, e.from), b = byId(t, e.to);
      if (!a || !b || e.port >= portN(t, b)) return -Infinity;
      const [x1, y1] = outPt(t, a), [x2, y2] = inPt(t, b, e.port);
      return Math.abs(x2 - x1) + Math.abs(y2 - y1);
    };
    const ordered = t.edges.slice().sort((a, b) => distance(b) - distance(a));
    ordered.forEach((e) => {
      const a = byId(t, e.from), b = byId(t, e.to);
      if (!a || !b || e.port >= portN(t, b)) return;
      const points = route(t, e, a, b, ...outPt(t, a), ...inPt(t, b, e.port), reserved);
      routes.set(e.id, points);
      reserved.push(points);
    });
    for (let pass = 0; pass < 2; pass++) {
      let changed = false;
      ordered.forEach((e) => {
        const a = byId(t, e.from), b = byId(t, e.to), current = routes.get(e.id);
        if (!a || !b || !current) return;
        const reserved = [...routes].filter(([id]) => id !== e.id).map(([, points]) => points);
        const candidate = route(t, e, a, b, ...outPt(t, a), ...inPt(t, b, e.port), reserved);
        if (routeScore(t, candidate, a, b, reserved) < routeScore(t, current, a, b, reserved)) {
          routes.set(e.id, candidate);
          changed = true;
        }
      });
      if (!changed) break;
    }
    return routes;
  }
  function dinLay(t, L) {
    t.nodes.forEach((n) => {
      if (t.edges.some((e) => e.to === n.id)) return;
      const o = t.edges.filter((e) => e.from === n.id && byId(t, e.to));
      if (o.length) L[n.id] = Math.min(...o.map((e) => L[e.to] ?? 1)) - 1;
    });
    const rows = {};
    t.nodes.forEach((n) => (rows[L[n.id]] = rows[L[n.id]] || []).push(n));
    const levels = Object.keys(rows).map(Number).sort((a, b) => a - b);
    const sharedTargetOrder = (a, b) => {
      const aEdges = t.edges.filter((e) => e.from === a.id);
      const bEdges = t.edges.filter((e) => e.from === b.id);
      for (const edge of aEdges) {
        const other = bEdges.find((candidate) => candidate.to === edge.to);
        if (other && edge.port !== other.port) return edge.port - other.port;
      }
      return 0;
    };
    const arrange = (reverse) => {
      const cx = {};
      levels.forEach((l) => {
        const want = (n) => { const p = t.edges.filter((e) => e.to === n.id && cx[e.from] != null); return p.length ? p.reduce((q, e) => q + cx[e.from], 0) / p.length : null; };
        const r = rows[l].slice().sort((a, b) => {
          const targetOrder = sharedTargetOrder(a, b);
          if (targetOrder) return targetOrder;
          const aw = want(a), bw = want(b);
          if (aw == null || bw == null) return aw == null ? bw == null ? a.x - b.x : 1 : -1;
          return (reverse ? bw - aw : aw - bw) || a.x - b.x;
        });
        let x = 40;
        r.forEach((n) => {
          const w = sw(n), d = want(n), left = Math.max(x, d != null ? d - w / 2 : x);
          n.x = left; n.y = 40 + l * (DH + DV) + (DH - sh(t, n)) / 2; cx[n.id] = left + w / 2; x = left + w + DNOTE;
        });
      });
      const paths = [...routeAll(t).values()];
      return paths.reduce((score, path, i) => score + paths.slice(i + 1).reduce((sum, other) => sum + routeCrosses(path, other), 0), 0);
    };
    const leftToRightScore = arrange(false), rightToLeftScore = arrange(true);
    if (leftToRightScore < rightToLeftScore) arrange(false);
  }
  const DEFS = '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill="#000"/></marker></defs>';
  const DEFS_STD = '<defs>' + ['n', 'num', 'txt', 'bool', 'rng', 'err'].map((type) => `<marker id="ah-${type}" class="m-${type}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z"/></marker>`).join('') + '</defs>';
  /* Erzwingt: ein Ausgang je Sinnbild (sonst Verteiler/Übergangsstelle) und Ablauf von oben nach unten. */
  function dinFix(t) {
    let ch = false;
    t.nodes.slice().forEach((n) => {
      if (n.type === 'split' || n.type === 'output') return;
      const outs = t.edges.filter((e) => e.from === n.id);
      if (outs.length < 2) return;
      const v = { id: uid(), type: 'split', x: n.x, y: n.y };
      t.nodes.push(v); t.edges.push({ id: uid(), from: n.id, to: v.id, port: 0 });
      outs.forEach((e) => { e.from = v.id; });
      ch = true;
    });
    const up = t.edges.some((e) => { const a = byId(t, e.from), b = byId(t, e.to); return a && b && inPt(t, b, e.port)[1] < outPt(t, a)[1] + 16; });
    if (ch || up) tidy(t);
    return ch || up;
  }
  const dtitle = (t, n) => {
    const f = n.type === 'fn' ? FN[n.fn] : null;
    return n.type === 'fn' ? (f ? f.label : n.fn)
      : n.type === 'input' ? `Eingabe${n.label ? `: ${n.label}` : ''}`
        : n.type === 'output' ? `Ausgabe${n.label ? `: ${n.label}` : ''}` : NAMES[n.type];
  };
  function dinHtml(t, n) {
    const w = sw(n), h = sh(t, n), np = portN(t, n), f = n.type === 'fn' ? FN[n.fn] : null, k = 'fill="#fff" stroke="#000" stroke-width="1.5"';
    let s;
    if (n.type === 'split') s = `<circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) / 2 - 1}" ${k}/>`;
    else if (n.type === 'fn' && n.fn === 'WENN') s = `<polygon points="${dinDiamondPoints(0, 0, w, h).map(([x, y]) => `${x},${y}`).join(' ')}" ${k}/>`;
    else if (n.type === 'fn') s = `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" ${k}/>` + (f && f.cat === CF ? `<path d="M10 1V${h - 1}M${w - 10} 1V${h - 1}" ${k}/>` : '');
    else s = `<polygon points="14,1 ${w - 1},1 ${w - 14},${h - 1} 1,${h - 1}" ${k}/>`;
    const fld = n.type === 'input' || n.type === 'const' ? 'val' : n.type === 'cell' || n.type === 'range' ? 'ref' : '';
    const txt = n.type === 'split' ? '' : `<div class="dtxt"><span>${esc(dtitle(t, n))}</span>${fld ? `<input class="nin" data-f="${fld}" value="${esc(n[fld])}" aria-label="Wert">` : ''}</div>`;
    let p = '';
    for (let i = 0; i < np; i++) {
      const [x, y] = inPt(t, n, i);
      p += `<i class="port in" data-i="${i}" style="left:${x - n.x - 7}px;top:${y - n.y - 7}px"></i>`;
    }
    if (n.type !== 'output') p += `<i class="port out" style="left:${w / 2 - 7}px;top:${h - 7}px"></i>`;
    return `<div class="node din" data-id="${n.id}" style="left:${n.x}px;top:${n.y}px;width:${w}px;height:${h}px"><svg class="shape" width="${w}" height="${h}">${s}</svg>${txt}${p}<div class="nval cmt"></div></div>`;
  }

  /* ---------- PDF-Export (Vektor, ohne Bibliothek) ---------- */
  const AW = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, ...Array(10).fill(556), 278, 278, 584, 584, 584, 556, 1015,
    667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611,
    278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
  const tw = (str) => [...String(str)].reduce((a, c) => a + (AW[c.charCodeAt(0) - 32] ?? 556), 0) / 1000;
  const enc = (str) => String(str).replace(/[–≤≥≠…]/g, (c) => ({ '–': '\x96', '≤': '<=', '≥': '>=', '≠': '<>', '…': '\x85' }[c])).replace(/[^\x20-\xFF]/g, '?').replace(/[\\()]/g, '\\$&');
  const wrap = (str, mw, fs) => {
    const L = []; let c = '';
    String(str).split(' ').forEach((w) => { const q = c ? c + ' ' + w : w; if (c && tw(q) * fs > mw) { L.push(c); c = w; } else c = q; });
    L.push(c); return L.slice(0, 3);
  };
  function exportPdf() {
    const t = cur(), D = din();
    if (!t.nodes.length) return say('Nichts zu exportieren');
    const PW = 842, PH = 595, mm = 2.8346, fl = D ? 20 * mm : 28, fo = D ? 10 * mm : 28, tb = D ? 20 * mm : 0;
    const x0 = Math.min(...t.nodes.map((n) => n.x)) - 30, y0 = Math.min(...t.nodes.map((n) => n.y)) - 10;
    const x1 = Math.max(...t.nodes.map((n) => n.x + sw(n))) + 20, y1 = Math.max(...t.nodes.map((n) => n.y + sh(t, n))) + 10;
    const ax = fl + 14, top = fo + 14 + (D ? 0 : 20), aw = PW - fo - ax - 14, ah = PH - top - fo - 14 - tb;
    const s = Math.min(aw / (x1 - x0), ah / (y1 - y0), 0.9), ox = ax + (aw - (x1 - x0) * s) / 2, oy = top + (ah - (y1 - y0) * s) / 2;
    const m = (x, y) => [ox + (x - x0) * s, PH - oy - (y - y0) * s];
    const o = [], f2 = (v) => v.toFixed(2);
    const path = (pts, close, paint) => o.push(pts.map(([x, y], i) => `${f2(x)} ${f2(y)} ${i ? 'l' : 'm'}`).join(' ') + (close ? ' h ' : ' ') + paint);
    const txt = (x, y, str, fs, ctr, bold) => o.push(`BT /F${bold ? 2 : 1} ${f2(fs)} Tf ${f2(ctr ? x - (tw(str) * fs) / 2 : x)} ${f2(y)} Td (${enc(str)}) Tj ET`);
    const circ = (cx, cy, r) => { const k = 0.5523 * r, c = (a, b) => `${f2(a)} ${f2(b)}`; o.push(`${c(cx + r, cy)} m ${c(cx + r, cy + k)} ${c(cx + k, cy + r)} ${c(cx, cy + r)} c ${c(cx - k, cy + r)} ${c(cx - r, cy + k)} ${c(cx - r, cy)} c ${c(cx - r, cy - k)} ${c(cx - k, cy - r)} ${c(cx, cy - r)} c ${c(cx + k, cy - r)} ${c(cx + r, cy - k)} ${c(cx + r, cy)} c B`); };
    o.push('0 G 0 g');
    if (D) {
      const bx = PW - fo - 180 * mm, bw = 180 * mm, c1 = bx + bw * 0.62, c2 = bx + bw * 0.82;
      o.push('1.4 w'); path([[fl, fo], [PW - fo, fo], [PW - fo, PH - fo], [fl, PH - fo]], 1, 'S');
      path([[bx, fo], [bx + bw, fo], [bx + bw, fo + tb], [bx, fo + tb]], 1, 'S'); path([[c1, fo], [c1, fo + tb]], 0, 'S'); path([[c2, fo], [c2, fo + tb]], 0, 'S');
      txt(bx + 4, fo + tb - 9, 'Benennung', 6); txt(bx + 4, fo + 25, S.name, 13, 0, 1); txt(bx + 4, fo + 8, 'Datenflussplan nach DIN 66001 – ' + t.name, 7);
      txt(c1 + 4, fo + tb - 9, 'Datum', 6); txt(c1 + 4, fo + 8, new Date().toLocaleDateString('de-DE'), 10);
      txt(c2 + 4, fo + tb - 9, 'Blatt', 6); txt(c2 + 4, fo + 8, '1/1', 10);
    } else txt(fl, PH - fo - 4, S.name + ' – ' + t.name, 14, 0, 1);
    o.push(`${f2(Math.max(0.5, 1.5 * s))} w`);
    const routes = D ? routeAll(t) : null;
    t.edges.forEach((e) => {
      const a = byId(t, e.from), b = byId(t, e.to);
      if (!a || !b || e.port >= portN(t, b)) return;
      const [px, py] = outPt(t, a), [qx, qy] = inPt(t, b, e.port);
      if (D) {
        path(routes.get(e.id).map(([x, y]) => m(x, y)), 0, 'S');
        path([[qx, qy], [qx - 4.5, qy - 10], [qx + 4.5, qy - 10]].map(([x, y]) => m(x, y)), 1, 'f');
      } else {
        const [a1, b1] = m(px, py), [a2, b2] = m(qx, qy), d = Math.max(40, Math.abs(qy - py) / 2) * s;
        path([[qx, qy], [qx - 4.5, qy - 10], [qx + 4.5, qy - 10]].map(([x, y]) => m(x, y)), 1, 'f');
        o.push(`${f2(a1)} ${f2(b1)} m ${f2(a1)} ${f2(b1 - d)} ${f2(a2)} ${f2(b2 + d)} ${f2(a2)} ${f2(b2)} c S`);
      }
    });
    t.nodes.forEach((n) => {
      const w = sw(n), h = sh(t, n), P = (a) => a.map(([x, y]) => m(n.x + x, n.y + y));
      o.push('1 g');
      if (D && n.type === 'split') circ(...m(n.x + 20, n.y + 20), 19 * s);
      else if (D && n.type === 'fn' && n.fn === 'WENN') path(P(dinDiamondPoints(0, 0, w, h)), 1, 'B');
      else if (D && n.type !== 'fn') path(P([[14, 0], [w, 0], [w - 14, h], [0, h]]), 1, 'B');
      else {
        path(P([[0, 0], [w, 0], [w, h], [0, h]]), 1, 'B');
        if (D && FN[n.fn] && FN[n.fn].cat === CF) { path(P([[10, 0], [10, h]]), 0, 'S'); path(P([[w - 10, 0], [w - 10, h]]), 0, 'S'); }
      }
      if (!D && n.type === 'fn' && n.fn === 'WENN' && getMode() !== 'einfach') {
        const L = switchLayout(w, h), edge = t.edges.find((item) => item.to === n.id && item.port === 0);
        const condition = edge && LAST[edge.from], active = condition && !condition.e ? (condition.v ? 1 : 2) : 0;
        o.push('0.5 G 1.5 w');
        path(P([[L.a, L.inputStart], [L.a, L.conditionEnd]]), 0, 'S');
        path(P([[L.b, L.inputStart], [L.b, L.branchY]]), 0, 'S');
        path(P([[L.c, L.inputStart], [L.c, L.branchY]]), 0, 'S');
        path(P([[L.b, L.outputY], [L.b, h]]), 0, 'S');
        if (active) {
          o.push('0 G 2.5 w');
          path(P(active === 1 ? [[L.b, L.outputY], [L.b, L.branchY]] : [[L.b, L.outputY], [L.c, L.branchY]]), 0, 'S');
        }
        o.push('1 g 0.5 G 1.5 w');
        circ(...m(n.x + L.b, n.y + L.branchY), 4 * s);
        circ(...m(n.x + L.c, n.y + L.branchY), 4 * s);
        o.push('0 g 0 G');
        circ(...m(n.x + L.b, n.y + L.outputY), 5 * s);
        if (condition) txt(...m(n.x + L.a, n.y + h - 30), condition.e || fmt(condition.v), 7 * s, 1);
        o.push('0 G 0 g');
      }
      o.push('0 g');
      if (n.type === 'split') return;
      if (!D && n.collapsed) {
        const icon = n.type === 'fn' ? n.fn : { input: '123', const: '12', output: '>', cell: 'A1', range: 'A:A' }[n.type];
        txt(...m(n.x + w / 2, n.y + h / 2 + 4), icon, 12 * s, 1, 1);
        return;
      }
      const v = n.type === 'input' || n.type === 'const' ? n.val : n.type === 'cell' || n.type === 'range' ? n.ref : null;
      wrap(v != null ? `${dtitle(t, n)}: ${v}` : dtitle(t, n), DW - 44, 12).forEach((ln, i, A) => {
        const titleY = !D && n.type === 'fn' && n.fn === 'WENN' && getMode() !== 'einfach' ? 22 : h / 2 + 4;
        const [cx, cy] = m(n.x + w / 2, n.y + titleY + (i - (A.length - 1) / 2) * 14);
        txt(cx, cy, ln, 12 * s, 1);
      });
      if (!D && n.fn === 'WENN' && getMode() !== 'einfach') {
        for (let i = 0; i < portN(t, n); i++) {
          const [px] = inPt(t, n, i);
          txt(...m(px, n.y - 7), plabel(FN[n.fn], n, i), 8 * s, 1);
        }
      }
    });
    const stream = o.join('\n');
    const objs = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>',
      `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PW} ${PH}]/Resources<</Font<</F1 4 0 R/F2 5 0 R>>>>/Contents 6 0 R>>`,
      '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>',
      `<</Length ${stream.length}>>\nstream\n${stream}\nendstream`];
    let pdf = '%PDF-1.4\n'; const off = [];
    objs.forEach((b, i) => { off.push(pdf.length); pdf += `${i + 1} 0 obj\n${b}\nendobj\n`; });
    const xr = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${off.map((v) => String(v).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${objs.length + 1}/Root 1 0 R>>\nstartxref\n${xr}\n%%EOF`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([Uint8Array.from(pdf, (c) => c.charCodeAt(0))], { type: 'application/pdf' }));
    a.download = S.name.replace(/[^\wÄÖÜäöüß-]+/g, '_') + '.pdf';
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); say('PDF exportiert');
  }

  function svgDoc() {
    const t = cur(), D = din(), styles = getComputedStyle(document.documentElement);
    const css = (name) => styles.getPropertyValue(name).trim();
    const colors = D
      ? { bg: '#fff', node: '#fff', text: '#000', muted: '#000' }
      : { bg: css('--bg'), node: css('--node'), text: css('--tx'), muted: css('--mut') };
    const kind = (n) => n.type === 'fn'
      ? n.fn === 'WENN' ? css('--bool') : FN[n.fn]?.cat === CF ? css('--c-cf') : css('--c-fn')
      : css(`--c-${n.type === 'range' ? 'cell' : n.type}`);
    const edgeColor = (id) => {
      const result = LAST[id];
      return D || !result ? colors.muted : css(`--${result.e ? 'err' : tp(result.v)}`);
    };
    const text = (x, y, value, size = 12, fill = colors.text, extra = '') =>
      `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="middle" ${extra}>${esc(value)}</text>`;
    const bounds = t.nodes.flatMap((n) => [[n.x - 24, n.y - 28], [n.x + sw(n) + (D ? 150 : 24), n.y + sh(t, n) + 24]]);
    let lines = '', blocks = '';
    const markerDefs = ['n', 'num', 'txt', 'bool', 'rng', 'err'].map((type) =>
      `<marker id="arrow-${type}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5L0 10z" fill="${D ? '#000' : type === 'n' ? '#8993a5' : css(`--${type}`)}"/></marker>`).join('');
    const routes = D ? routeAll(t) : null;
    t.edges.forEach((e) => {
      const a = byId(t, e.from), b = byId(t, e.to);
      if (!a || !b || e.port >= portN(t, b)) return;
      const [x1, y1] = outPt(t, a), [x2, y2] = inPt(t, b, e.port), color = edgeColor(a.id);
      const routed = D ? routes.get(e.id) : null;
      if (routed) bounds.push(...routed);
      const d = routed
        ? 'M' + routed.map((point) => point.join(' ')).join('L')
        : `M${x1} ${y1}C${x1} ${y1 + Math.max(40, Math.abs(y2 - y1) / 2)},${x2} ${y2 - Math.max(40, Math.abs(y2 - y1) / 2)},${x2} ${y2}`;
      const result = LAST[a.id];
      lines += `<path d="${d}" fill="none" stroke="${color}" stroke-width="${D ? 1.5 : 2}" marker-end="url(#arrow-${result && !result.e ? tp(result.v) : result?.e ? 'err' : 'n'})"/>`;
      if (showVals && !D && result) {
        const value = String(result.e || fmt(result.v)).slice(0, 14), width = Math.max(32, value.length * 6 + 14);
        const x = (x1 + x2) / 2, y = (y1 + y2) / 2;
        blocks += `<g><rect x="${x - width / 2}" y="${y - 9}" width="${width}" height="18" rx="9" fill="${colors.node}" stroke="${color}"/>${text(x, y + 4, value, 10, color)}</g>`;
      }
    });
    t.nodes.forEach((n) => {
      const x = n.x, y = n.y, w = sw(n), h = sh(t, n), middle = x + w / 2;
      const value = resultValue(n), own = n.type === 'input' || n.type === 'const' ? n.val : n.type === 'cell' || n.type === 'range' ? n.ref : null;
      const stroke = D ? '#000' : kind(n), fill = D ? '#fff' : colors.node;
      if (n.type === 'split') {
        blocks += `<circle cx="${middle}" cy="${y + h / 2}" r="${Math.min(w, h) / 2 - 1}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
        return;
      }
      if (D) {
        if (n.type === 'fn' && n.fn === 'WENN') {
          const points = dinDiamondPoints(x, y, w, h).map(([px, py]) => `${px},${py}`).join(' ');
          blocks += `<polygon points="${points}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
        } else if (n.type === 'fn') {
          blocks += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
          if (FN[n.fn]?.cat === CF) blocks += `<path d="M${x + 10} ${y}v${h}M${x + w - 10} ${y}v${h}" fill="none" stroke="${stroke}" stroke-width="1.5"/>`;
        } else blocks += `<polygon points="${x + 14},${y} ${x + w},${y} ${x + w - 14},${y + h} ${x},${y + h}" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
        blocks += text(middle, y + h / 2 + (own == null ? 4 : -4), dtitle(t, n), 12, colors.text);
        if (own != null) blocks += text(middle, y + h / 2 + 14, own, 11, colors.text);
        if (value && own == null) blocks += `<text x="${x + w + 14}" y="${y + h / 2 + 4}" fill="#555" font-size="11">[ ${esc(value)}</text>`;
        return;
      }
      const color = kind(n), radius = n.type === 'fn' ? 14 : 10;
      blocks += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" stroke="${color}" stroke-width="1.5"/>`;
      if (n.collapsed) {
        const icon = n.type === 'fn' ? n.fn : { input: '123', const: '12', output: '>', cell: 'A1', range: 'A:A' }[n.type];
        blocks += text(middle, y + h / 2 + 4, icon, 12, color, 'font-weight="700"');
        return;
      }
      if (n.type === 'fn') {
        blocks += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${color}" fill-opacity=".08"/>`;
        blocks += text(middle, y + 23, dtitle(t, n), 12, color, 'font-weight="700"');
        if (n.fn === 'WENN' && getMode() !== 'einfach') {
          const L = switchLayout(w, h), conditionEdge = t.edges.find((edge) => edge.to === n.id && edge.port === 0);
          const condition = conditionEdge && LAST[conditionEdge.from];
          const active = condition && !condition.e ? (condition.v ? 1 : 2) : 0;
          const pathColor = colors.muted;
          blocks += `<path d="M${x + L.a} ${y + L.inputStart}V${y + L.conditionEnd}M${x + L.b} ${y + L.inputStart}V${y + L.branchY}M${x + L.c} ${y + L.inputStart}V${y + L.branchY}M${x + L.b} ${y + L.outputY}V${y + h}" fill="none" stroke="${pathColor}" stroke-width="2"/>`;
          if (active) {
            const branchX = active === 1 ? x + L.b : x + L.c;
            blocks += `<path d="M${x + L.b} ${y + L.outputY}L${branchX} ${y + L.branchY}" fill="none" stroke="${colors.text}" stroke-width="3.5" stroke-linecap="round"/>`;
          }
          blocks += `<circle cx="${x + L.b}" cy="${y + L.branchY}" r="4" fill="${active === 1 ? colors.text : fill}" stroke="${active === 1 ? colors.text : pathColor}" stroke-width="2"/><circle cx="${x + L.c}" cy="${y + L.branchY}" r="4" fill="${active === 2 ? colors.text : fill}" stroke="${active === 2 ? colors.text : pathColor}" stroke-width="2"/><circle cx="${x + L.b}" cy="${y + L.outputY}" r="5" fill="${colors.text}"/>`;
          if (condition) {
            const label = String(condition.e || fmt(condition.v)).slice(0, 10), chipWidth = Math.max(32, label.length * 6 + 12);
            blocks += `<rect x="${x + L.a - chipWidth / 2}" y="${y + h - 36}" width="${chipWidth}" height="16" rx="8" fill="${colors.text}"/>${text(x + L.a, y + h - 25, label, 9, fill)}`;
          }
        }
        if (getMode() !== 'einfach') {
          for (let i = 0; i < portN(t, n); i++) {
            const [px] = inPt(t, n, i);
            blocks += text(px, y - 7, plabel(FN[n.fn], n, i), 9, colors.muted);
          }
        }
        if (value) blocks += text(middle, y + h - 8, value, 11, color);
      } else {
        blocks += text(middle, y + 22, n.label || NAMES[n.type], 11, color, 'font-weight="700"');
        blocks += text(middle, y + 50, own ?? value, 13, colors.text, 'font-weight="700"');
      }
    });
    if (!bounds.length) return { w: 0, h: 0, src: '' };
    const x0 = Math.floor(Math.min(...bounds.map((point) => point[0]))), y0 = Math.floor(Math.min(...bounds.map((point) => point[1])));
    const x1 = Math.ceil(Math.max(...bounds.map((point) => point[0]))), y1 = Math.ceil(Math.max(...bounds.map((point) => point[1])));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0);
    return {
      w, h,
      src: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x0} ${y0} ${w} ${h}" font-family="-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"><defs>${markerDefs}</defs><rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${colors.bg}"/>${lines}${blocks}</svg>`,
    };
  }
  const download = (blob, ext) => {
    const anchor = document.createElement('a');
    anchor.href = URL.createObjectURL(blob);
    anchor.download = S.name.replace(/[^\wÄÖÜäöüß-]+/g, '_') + ext;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
    say(`${ext.slice(1).toUpperCase()} exportiert`);
  };
  function exportImage(type) {
    if (!cur().nodes.length) return say('Nichts zu exportieren');
    refresh();
    const { w, h, src } = svgDoc();
    const blob = new Blob([src], { type: 'image/svg+xml' });
    if (type === 'svg') return download(blob, '.svg');
    const url = URL.createObjectURL(blob), image = new Image();
    image.onload = () => {
      const scale = Math.min(2, 8000 / Math.max(w, h));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      const context = canvas.getContext('2d');
      if (!context) { URL.revokeObjectURL(url); return say('Bildexport nicht möglich'); }
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((png) => (png ? download(png, '.png') : say('Bildexport nicht möglich')));
    };
    image.onerror = () => { URL.revokeObjectURL(url); say('Bildexport nicht möglich'); };
    image.src = url;
  }

  function build(t, term) {
    const ast = parse(term[0] === '=' ? term.slice(1) : term);
    const mk = (type, x) => { const n = { id: uid(), type, x: 0, y: 0, ...x }; t.nodes.push(n); return n; };
    const link = (a, b, port) => t.edges.push({ id: uid(), from: a.id, to: b.id, port });
    const walk = (a) => {
      switch (a.t) {
        case 'n': return mk('const', { val: a.v });
        case 's': return mk('const', { val: `"${a.v}"` });
        case 'b': return mk('const', { val: a.v ? 'WAHR' : 'FALSCH' });
        case 'c': return mk('cell', { ref: a.v });
        case 'r': return mk('range', { ref: a.v });
        case 'w': return t.nodes.find((n) => n.type === 'input' && n.label === a.v) || mk('input', { label: a.v, val: '0' });
        case 'neg': { const n = mk('fn', { fn: 'neg' }); link(walk(a.x), n, 0); return n; }
        case 'op': { const n = mk('fn', { fn: a.op }); link(walk(a.l), n, 0); link(walk(a.r), n, 1); return n; }
        default: {
          const f = FN[a.n];
          if (!f) fail('#NAME? ' + a.n);
          const n = mk('fn', { fn: a.n });
          a.a.forEach((x, i) => link(walk(x), n, i));
          return n;
        }
      }
    };
    const o = mk('output');
    link(walk(ast), o, 0);
    if (din()) dinFix(t);
    tidy(t);
  }

  /* ---------- Verlauf, Speichern ---------- */
  const snap = () => JSON.stringify({ name: S.name, tabs: S.tabs, cells: S.cells, style: S.style });
  const push = () => { undo.push(snap()); if (undo.length > 100) undo.shift(); redo = []; };
  function restore(js) {
    const o = JSON.parse(js);
    S.name = o.name; S.tabs = o.tabs; S.cells = o.cells; S.style = o.style || 'std';
    if (!S.tabs.some((t) => t.id === S.active)) S.active = 'main';
    sel = null; draw();
  }
  const doUndo = () => { if (undo.length) { redo.push(snap()); restore(undo.pop()); } };
  const doRedo = () => { if (redo.length) { undo.push(snap()); restore(redo.pop()); } };
  const save = () => {
    try { localStorage.setItem(LS, JSON.stringify(S)); localStorage.setItem(PROJECT_ID_LS, currentProjectId); }
    catch (e) { say('Autosave nicht möglich'); }
  };
  const later = () => { clearTimeout(saveT); saveT = setTimeout(save, 300); };
  function archivedProjects() {
    const raw = localStorage.getItem(PROJECTS_LS);
    if (!raw) return [];
    const items = JSON.parse(raw);
    if (!Array.isArray(items)) fail('Projektarchiv ist ungültig');
    return items;
  }
  function renderProjectsList() {
    const projects = archivedProjects().filter((project) => project.id !== currentProjectId);
    $('projectsList').innerHTML = `<ul>
      <li class="project-current" aria-current="true"><span>${esc(S.name || 'Unbenanntes Projekt')}</span><span class="project-current-label">Aktuell</span></li>
      ${projects.map((project) => {
        const name = project.name || 'Unbenanntes Projekt';
        return `<li><span>${esc(name)}</span><div class="project-actions"><button type="button" data-project="${esc(project.id)}"><i class="fa-solid fa-folder-open" aria-hidden="true"></i> Öffnen</button><button type="button" class="project-delete" data-delete-project="${esc(project.id)}" aria-label="${esc(`Projekt ${name} löschen`)}" title="Projekt löschen"><i class="fa-solid fa-trash-can" aria-hidden="true"></i></button></div></li>`;
      }).join('')}
    </ul>`;
  }
  function archiveCurrentProject() {
    const projects = archivedProjects();
    const saved = { id: currentProjectId, name: S.name, state: JSON.parse(JSON.stringify(S)) };
    const index = projects.findIndex((project) => project.id === currentProjectId);
    if (index < 0) projects.unshift(saved); else projects[index] = saved;
    localStorage.setItem(PROJECTS_LS, JSON.stringify(projects));
    renderProjectsList();
  }
  function startImportedProject(name, state) {
    if (state && (!Array.isArray(state.tabs) || !state.tabs.length)) fail('Keine gültige Datenfluss-Datei');
    archiveCurrentProject();
    if (state) load(state);
    else {
      S = fresh();
      undo = []; redo = []; sel = null; SC = 'A1';
    }
    S.name = name || S.name;
    currentProjectId = uid();
    localStorage.setItem(PROJECT_ID_LS, currentProjectId);
    if (getMode() === 'einfach' && tidyIfOverlapping(cur())) say('Überlappende Bausteine wurden im Einfach-Modus angeordnet.');
  }
  function switchProject(id) {
    const target = archivedProjects().find((project) => project.id === id);
    if (!target || !target.state || !Array.isArray(target.state.tabs) || !target.state.tabs.length) fail('Gespeichertes Projekt nicht gefunden oder ungültig');
    archiveCurrentProject();
    load(target.state);
    currentProjectId = target.id;
    if (getMode() === 'einfach' && tidyIfOverlapping(cur())) say('Überlappende Bausteine wurden im Einfach-Modus angeordnet.');
    localStorage.setItem(PROJECTS_LS, JSON.stringify(archivedProjects().filter((project) => project.id !== id)));
    localStorage.setItem(PROJECT_ID_LS, currentProjectId);
    save(); draw(); fit(); renderProjectsList();
    $('projectsDialog').close();
    say('Projekt geöffnet: ' + S.name);
  }
  async function deleteProject(id) {
    const projects = archivedProjects();
    const target = projects.find((project) => project.id === id);
    if (!target) fail('Gespeichertes Projekt nicht gefunden');
    const name = target.name || 'Unbenanntes Projekt';
    if (!await confirmDialog('Projekt löschen', `Projekt „${name}“ wirklich löschen? Das lässt sich nicht rückgängig machen.`, 'Löschen')) return;
    localStorage.setItem(PROJECTS_LS, JSON.stringify(projects.filter((project) => project.id !== id)));
    renderProjectsList();
    say('Projekt gelöscht: ' + name);
  }
  function load(o) {
    if (!o || !Array.isArray(o.tabs) || !o.tabs.length) fail('Keine gültige Datenfluss-Datei');
    S = { ...fresh(), ...o };
    S.tabs.forEach((t) => { t.nodes = t.nodes || []; t.edges = t.edges || []; });
    if (!S.tabs.some((t) => t.id === 'main')) S.tabs[0].id = 'main';
    if (!S.tabs.some((t) => t.id === S.active)) S.active = 'main';
    undo = []; redo = []; sel = null; SC = 'A1';
  }

  /* ---------- Darstellung ---------- */
  const VP = $('viewport'), W = $('world'), EG = $('edges'), CENTER = VP.parentElement;
  const applyView = () => {
    const v = S.view;
    W.style.transform = `translate(${v.x}px,${v.y}px) scale(${v.z})`;
    const headHeight = CENTER.querySelector('.canvas-head').getBoundingClientRect().height;
    CENTER.style.backgroundPosition = `${v.x - 12}px ${headHeight + v.y - 12}px`;
    $('zLbl').textContent = Math.round(v.z * 100) + ' %';
    later();
  };
  const toWorld = (cx, cy) => { const r = VP.getBoundingClientRect(), v = S.view; return [(cx - r.left - v.x) / v.z, (cy - r.top - v.y) / v.z]; };
  const zoomAt = (f, cx, cy) => {
    const v = S.view, r = VP.getBoundingClientRect(), z = Math.min(2.5, Math.max(0.2, v.z * f)), k = z / v.z;
    cx -= r.left; cy -= r.top;
    v.x = cx - (cx - v.x) * k; v.y = cy - (cy - v.y) * k; v.z = z;
    applyView();
  };
  function fit() {
    const t = cur(), R = VP.getBoundingClientRect();
    if (!t.nodes.length) { S.view = { x: 60, y: 60, z: 1 }; return applyView(); }
    const x0 = Math.min(...t.nodes.map((n) => n.x)), y0 = Math.min(...t.nodes.map((n) => n.y));
    const x1 = Math.max(...t.nodes.map((n) => n.x + sw(n))), y1 = Math.max(...t.nodes.map((n) => n.y + sh(t, n)));
    const z = Math.min(1.2, Math.max(0.2, Math.min((R.width - 80) / (x1 - x0), (R.height - 80) / (y1 - y0))));
    S.view = { z, x: (R.width - (x1 - x0) * z) / 2 - x0 * z, y: (R.height - (y1 - y0) * z) / 2 - y0 * z };
    applyView();
  }
  function palette() {
    const q = $('search').value.toLowerCase(), mode = getMode();
    const baseItems = [
      ['input', '123', 'Eingabe (Wert)'], ['const', '12', 'Konstante'], ['output', '▶', 'Ausgabe'],
      ...(mode === 'einfach' ? [] : [['split', '●', 'Verteiler'], ['cell', 'A1', 'Zellbezug'], ['range', 'A:A', 'Bereich']]),
    ];
    const G = new Map([['Ein- und Ausgabe', baseItems.map(([t, i, l]) => ({ d: `data-t="${t}"`, i, l, k: 'k-' + t }))]]);
    Object.values(FN).forEach((f) => {
      if (mode === 'einfach' && !SIMPLE_FNS.has(f.name)) return;
      if (mode === 'fortgeschritten' && ADVANCED_HIDDEN_CATEGORIES.has(f.cat)) return;
      if (!G.has(f.cat)) G.set(f.cat, []);
      G.get(f.cat).push({
        d: `data-fn="${esc(f.name)}"`, i: f.name.length < 3 ? f.name : 'ƒ',
        l: mode === 'einfach' ? SIMPLE_LABELS[f.name] || f.label : f.label,
        search: f.label.toLowerCase(),
        k: f.cat === CF ? 'k-cf' : 'k-fn',
      });
    });
    let h = '';
    G.forEach((a, g) => {
      a = a.filter((x) => x.l.toLowerCase().includes(q) || x.search?.includes(q));
      if (!a.length) return;
      const expanded = q || !hidden.has(g);
      h += `<button type="button" class="grp" data-g="${esc(g)}" aria-expanded="${expanded}"><span>${esc(g)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>`;
      if (q || !hidden.has(g)) h += a.map((x) => `<div class="pitem" draggable="true" ${x.d}><span class="ico ${x.k}">${esc(x.i)}</span><span class="block-label">${esc(x.l)}</span><button type="button" class="block-help" aria-label="Hilfe zu ${esc(x.l)}" title="Erklärung und Beispiel"><i class="fa-regular fa-circle-question" aria-hidden="true"></i></button></div>`).join('');
    });
    $('palette').innerHTML = h;
  }
  function setMode(mode, persist = true) {
    if (!Object.hasOwn(MODE_INFO, mode)) mode = 'einfach';
    document.body.dataset.mode = mode;
    if (mode !== 'erweitert' && sheetView === 'cli') setSheetView('table');
    document.querySelectorAll('.mode-switch [data-mode]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    });
    document.querySelector('.mode-options').style.setProperty('--mode-offset', MODE_OFFSETS[mode]);
    $('modeDescription').textContent = MODE_INFO[mode];
    if (mode === 'einfach') {
      const overlapping = S.tabs.filter((tab) => hasOverlaps(tab));
      if (overlapping.length) {
        if (persist) push();
        overlapping.forEach((tab) => tidy(tab));
        fitAfterAutoTidy = true;
        say('Überlappende Bausteine wurden im Einfach-Modus angeordnet.');
      }
    }
    palette();
    inspect();
    if (W.childElementCount) {
      draw();
      if (fitAfterAutoTidy) { fit(); fitAfterAutoTidy = false; }
    }
    if (persist) {
      try { localStorage.setItem(MODE_LS, mode); }
      catch (error) { say('Der Arbeitsmodus konnte nicht gespeichert werden: ' + error.message); }
    }
  }
  function setSheetView(view) {
    sheetView = view === 'cli' ? 'cli' : 'table';
    const isCli = sheetView === 'cli';
    $('sheetTable').hidden = isCli;
    $('sheetCli').hidden = !isCli;
    $('sheetTitle').innerHTML = isCli
      ? '<i class="fa-solid fa-terminal" aria-hidden="true"></i> Diagramm-CLI'
      : '<i class="fa-solid fa-table-cells-large" aria-hidden="true"></i> Tabelle &amp; Formeln';
    $('sheetDescription').textContent = isCli ? 'Befehle zum Bearbeiten und Exportieren des Diagramms' : 'Werte eingeben und Zellbezüge im Diagramm verwenden';
    document.querySelectorAll('[data-sheet-view]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.sheetView === sheetView));
    });
  }
  function tabs() {
    $('tabs').innerHTML = S.tabs.map((t) => `<button class="tab${t.id === S.active ? ' on' : ''}" data-id="${t.id}">${esc(t.id === 'main' ? t.name : 'ƒ ' + t.name)}${t.id === 'main' ? '' : '<span class="x" data-x="1">×</span>'}</button>`).join('')
      + '<button class="tab add" id="tAdd" data-level="fortgeschritten"><i class="fa-solid fa-plus" aria-hidden="true"></i> Funktion</button>';
  }
  const plabel = (f, n, i) => (f && f.params ? f.params[i]
    : n.fn === 'WENN' ? ['Bedingung', 'dann', 'sonst'][i]
      : /^(AUF|AB)?RUNDEN$/.test(n.fn) ? ['Zahl', 'Stellen'][i]
        : f && f.max === 1 ? 'Wert'
          : f && f.max === 2 ? `Wert ${i + 1}`
            : f && f.max > 2 ? `Zahl ${i + 1}` : `Eingang ${i + 1}`);
  const switchLayout = (w, h) => ({
    a: w / 6, b: w / 2, c: (5 * w) / 6,
    inputStart: 38, branchY: 78, conditionEnd: h - 44, outputY: h - 24,
  });
  const wsw = (w, h) => {
    const { a, b, c, inputStart, branchY, conditionEnd, outputY } = switchLayout(w, h);
    return `<svg class="logic-switch" viewBox="0 0 ${w} ${h}" aria-hidden="true"><line class="condition-line" x1="${a}" y1="${inputStart}" x2="${a}" y2="${conditionEnd}"/><line class="selector-line yes" x1="${b}" y1="${inputStart}" x2="${b}" y2="${branchY}"/><line class="selector-line no" x1="${c}" y1="${inputStart}" x2="${c}" y2="${branchY}"/><line class="active-line yes" x1="${b}" y1="${outputY}" x2="${b}" y2="${branchY}"/><line class="active-line no" x1="${b}" y1="${outputY}" x2="${c}" y2="${branchY}"/><line class="output-line" x1="${b}" y1="${outputY}" x2="${b}" y2="${h}"/><circle class="selector yes" cx="${b}" cy="${branchY}" r="4"/><circle class="selector no" cx="${c}" cy="${branchY}" r="4"/><circle class="switch-point" cx="${b}" cy="${outputY}" r="5"/></svg><span class="switch-value" style="left:${a}px;top:${h - 32}px"></span>`;
  };
  function nodeHtml(t, n) {
    if (din()) return dinHtml(t, n);
    const f = n.type === 'fn' ? FN[n.fn] : null, np = portN(t, n);
    const kind = n.type === 'fn' ? (f && f.cat === CF ? 'cf' : 'fn') : n.type;
    const ttl = n.type === 'fn' ? (getMode() === 'einfach' ? SIMPLE_LABELS[n.fn] || n.fn : n.fn)
      : n.type === 'input' && n.label ? `Eingabe: ${n.label}` : NAMES[n.type];
    const ico = n.type === 'fn' ? (n.fn.length < 3 ? n.fn : 'ƒ') : { input: '123', const: '12', output: '▶', split: '●', cell: 'A1', range: 'A:A' }[n.type];
    let rows = '', ports = '';
    if (n.type === 'input' || n.type === 'const') rows = `<div class="row input-row"><input class="nin" data-f="val" value="${esc(n.val)}" aria-label="Wert"></div>`;
    else if (n.type === 'cell' || n.type === 'range') rows = `<div class="row input-row"><input class="nin" data-f="ref" value="${esc(n.ref)}" aria-label="Bezug"></div><div class="row nval"></div>`;
    else {
      for (let i = 0; i < np; i++) {
        const lb = n.type === 'fn' ? plabel(f, n, i) : n.type === 'output' ? 'Ergebnis' : 'Wert';
        const [px] = inPt(t, n, i);
        ports += `<i class="port in" data-i="${i}" style="left:${px - n.x - 7}px;top:-7px"></i>`;
        const labelWidth = portLabelWidth(t, n, np);
        if (n.type === 'fn' && getMode() === 'einfach') {
          const simpleLabel = np > 1 ? `Eingang ${i + 1}` : 'Eingang';
          ports += `<span class="pl2" data-i="${i}" title="${simpleLabel}" style="left:${px - n.x}px;max-width:${labelWidth}px">${simpleLabel}</span>`;
        } else if (n.type === 'fn') ports += `<span class="pl2" data-level="fortgeschritten" data-i="${i}" title="${esc(lb)}" style="left:${px - n.x}px;max-width:${labelWidth}px">${esc(lb)}</span>`;
        else if (n.type === 'output' && getMode() === 'einfach') ports += `<span class="pl2" data-i="${i}" title="Eingang" style="left:${px - n.x}px;max-width:${labelWidth}px">Eingang</span>`;
      }
      rows += '<div class="row nval"></div>';
    }
    if (n.type !== 'output') {
      ports += `<i class="port out" style="left:${sw(n) / 2 - 7}px;top:${sh(t, n) - 7}px"></i>`;
      if (getMode() === 'einfach') ports += '<span class="pl2 pl-out">Ausgang</span>';
    }
    const switchHtml = n.type === 'fn' && n.fn === 'WENN' && getMode() !== 'einfach' ? wsw(sw(n), sh(t, n)) : '';
    const classes = ['node', n.type === 'fn' ? 'fn-node' : '', n.type === 'input' || n.type === 'const' ? 'value-node' : '', n.fn === 'WENN' ? 'if-node' : '', switchHtml ? 'has-switch' : '', n.collapsed ? 'collapsed' : ''].filter(Boolean).join(' ');
    const nodeId = getMode() === 'erweitert' ? `<span class="node-id">${esc(n.id)}</span>` : '';
    const resizeHandle = !n.collapsed ? '<span class="node-resize" title="Baustein vergrößern" aria-hidden="true"></span>' : '';
    return `<div class="${classes}" data-id="${n.id}" style="left:${n.x}px;top:${n.y}px;width:${sw(n)}px;height:${sh(t, n)}px"><div class="nhead"><span class="ico k-${kind}">${esc(ico)}</span><span class="ttl">${esc(ttl)}</span>${nodeId}</div>${switchHtml}${rows}${ports}${resizeHandle}</div>`;
  }
  function positionNodePorts(t, n, el) {
    const labelWidth = portLabelWidth(t, n);
    el.querySelectorAll('.port.in, .pl2:not(.pl-out)').forEach((port) => {
      const [x] = inPt(t, n, +port.dataset.i);
      port.style.left = `${x - n.x - (port.classList.contains('port') ? 7 : 0)}px`;
      if (port.classList.contains('pl2')) port.style.maxWidth = `${labelWidth}px`;
    });
    const output = el.querySelector('.port.out');
    if (output) {
      output.style.left = `${sw(n) / 2 - 7}px`;
      output.style.top = `${sh(t, n) - 7}px`;
    }
  }
  function drawEdges(tmp) {
    const t = cur();
    let h = '';
    const routes = din() ? routeAll(t) : null;
    t.edges.forEach((e) => {
      const a = byId(t, e.from), b = byId(t, e.to);
      if (!a || !b || e.port >= portN(t, b)) return;
      const [x1, y1] = outPt(t, a), [x2, y2] = inPt(t, b, e.port), d = Math.max(40, Math.abs(y2 - y1) / 2);
      const r = LAST[a.id], c = r ? (r.e ? 'err' : tp(r.v)) : '';
      const p = din() ? 'M' + routes.get(e.id).map((q) => q.join(' ')).join('L') : `M${x1} ${y1}C${x1} ${y1 + d},${x2} ${y2 - d},${x2} ${y2}`;
      let valueLabel = '';
      if (showVals && !din() && r) {
        const value = String(r.e || fmt(r.v)).slice(0, 14), width = Math.max(32, value.length * 6 + 14);
        const x = (x1 + x2) / 2, y = (y1 + y2) / 2;
        valueLabel = `<g class="flow-value ${c}" transform="translate(${x},${y})"><rect x="${-width / 2}" y="-9" width="${width}" height="18" rx="9"/><text y="4">${esc(value)}</text></g>`;
      }
      h += `<g class="edge-group"><path class="edge ${c}${sel && sel.id === e.id ? ' sel' : ''}" d="${p}" marker-end="url(#${din() ? 'ah' : 'ah-' + (c || 'n')})"/><path class="hit" data-e="${e.id}" d="${p}"/>${valueLabel}<path class="cut-bridge" d=""/><g class="cut-edge" data-cut="${e.id}" role="button" tabindex="0" aria-label="Verbindung trennen"><circle r="11"/><text y="5">✂</text></g></g>`;
    });
    EG.innerHTML = (din() ? DEFS : DEFS_STD) + h + (tmp || '');
    const blockers = [...W.querySelectorAll('.node'), ...EG.querySelectorAll('.flow-value')].map((el) => el.getBoundingClientRect());
    EG.querySelectorAll('.edge-group').forEach((group) => {
      const path = group.querySelector('.edge'), cut = group.querySelector('.cut-edge'), bridge = group.querySelector('.cut-bridge');
      const length = path.getTotalLength();
      const hasValue = !!group.querySelector('.flow-value');
      const fractions = hasValue ? [0.5, 0.24, 0.76, 0.32, 0.68, 0.18, 0.82] : [0.5, 0.35, 0.65];
      const offsets = [[0, 0], [0, -32], [0, 32], [-32, 0], [32, 0], [0, -48], [0, 48], [-48, 0], [48, 0], [-64, 0], [64, 0]];
      let best = null, bestCollisions = Infinity, bestCost = Infinity;
      cut.style.display = 'block';
      fractions.forEach((fraction) => {
        const anchor = path.getPointAtLength(length * fraction);
        offsets.forEach(([dx, dy]) => {
          cut.setAttribute('transform', `translate(${anchor.x + dx},${anchor.y + dy})`);
          const rect = cut.getBoundingClientRect();
          const collisions = blockers.reduce((count, blocker) =>
            count + Number(rect.left < blocker.right && rect.right > blocker.left && rect.top < blocker.bottom && rect.bottom > blocker.top), 0);
          const cost = length * Math.abs(fraction - 0.5) + Math.hypot(dx, dy);
          if (collisions < bestCollisions || (collisions === bestCollisions && cost < bestCost)) {
            best = { anchor, x: anchor.x + dx, y: anchor.y + dy };
            bestCollisions = collisions;
            bestCost = cost;
          }
        });
      });
      cut.style.removeProperty('display');
      cut.setAttribute('transform', `translate(${best.x},${best.y})`);
      bridge.setAttribute('d', `M${best.anchor.x} ${best.anchor.y}L${best.x} ${best.y}`);
    });
  }
  function positionDinComments(t) {
    if (!din()) return;
    const gap = 14, maxWidth = 140, minWidth = 24, noteHeight = 18, placed = [];
    const nodes = t.nodes.slice().sort((a, b) => a.y - b.y || a.x - b.x);
    const verticalOverlap = (a, top, bottom) => a.y < bottom && a.y + sh(t, a) > top;
    nodes.forEach((n) => {
      const el = W.querySelector(`.node[data-id="${n.id}"]`), note = el && el.querySelector('.cmt');
      if (!note || !note.textContent) return;
      const top = n.y + sh(t, n) / 2 - noteHeight / 2, bottom = top + noteHeight, right = n.x + sw(n);
      const blocks = nodes.filter((other) => other.id !== n.id && verticalOverlap(other, top, bottom));
      const notes = placed.filter((other) => other.top < bottom && other.bottom > top);
      const rightBlocked = blocks.some((other) => other.x < right && other.x + sw(other) > right)
        || notes.some((other) => other.left < right && other.right > right);
      const rightEdge = Math.min(...blocks.filter((other) => other.x >= right).map((other) => other.x),
        ...notes.filter((other) => other.left >= right).map((other) => other.left), Infinity);
      const rightWidth = rightBlocked ? 0 : Math.min(maxWidth, Math.max(0, rightEdge - right - gap));
      const leftBlocked = blocks.some((other) => other.x < n.x && other.x + sw(other) > n.x)
        || notes.some((other) => other.left < n.x && other.right > n.x);
      const leftEdge = Math.max(0, ...blocks.filter((other) => other.x + sw(other) <= n.x).map((other) => other.x + sw(other)),
        ...notes.filter((other) => other.right <= n.x).map((other) => other.right));
      const leftWidth = leftBlocked ? 0 : Math.min(maxWidth, Math.max(0, n.x - leftEdge - gap));
      const side = rightWidth >= leftWidth ? 'right' : 'left';
      const width = side === 'right' ? rightWidth : leftWidth;
      note.title = note.textContent;
      if (width < minWidth) {
        note.style.display = 'none';
        return;
      }
      note.style.display = '';
      note.style.maxWidth = `${width}px`;
      note.dataset.side = side;
      const noteLeft = side === 'right' ? right + gap : n.x - gap - width;
      placed.push({ left: noteLeft, right: noteLeft + width, top, bottom });
    });
  }
  function refresh() {
    CC = {};
    const t = cur(), cx = { tab: t, args: null, order: inOrder(t), m: {}, busy: new Set() };
    t.nodes.forEach((n) => { try { ev(cx, n); } catch (e) { /* Fehler stehen in cx.m */ } });
    LAST = cx.m;
    W.querySelectorAll('.node').forEach((el) => {
      const r = LAST[el.dataset.id], c = !r ? '' : r.e ? 'err' : tp(r.v);
      el.classList.remove('num', 'txt', 'bool', 'rng', 'err');
      if (c) { el.classList.add(c); el.dataset.t = c; } else delete el.dataset.t;
      const v = el.querySelector('.nval');
      if (v) v.textContent = r ? (r.e ? r.e : fmt(r.v)) : '';
      const n = byId(t, el.dataset.id), switchSvg = el.querySelector('.logic-switch');
      if (n && switchSvg) {
        const conditionEdge = t.edges.find((edge) => edge.to === n.id && edge.port === 0);
        const condition = conditionEdge && LAST[conditionEdge.from];
        switchSvg.dataset.active = condition && !condition.e ? (condition.v ? 1 : 2) : 0;
        const value = el.querySelector('.switch-value');
        if (value) value.textContent = condition ? (condition.e || fmt(condition.v)) : '';
      }
    });
    positionDinComments(t);
    drawEdges();
    $('grid').querySelectorAll('td[data-a]').forEach((td) => {
      const a = td.dataset.a, raw = S.cells[a] ?? '';
      td.className = a === SC ? 'cur' : '';
      if (raw === '') { td.textContent = ''; return; }
      try { const v = cellVal(a); td.textContent = fmt(v); if (typeof v === 'number') td.className += ' n'; }
      catch (e) { td.textContent = e.message; td.className += ' e'; }
    });
    updateInspectorResults();
    later();
  }
  const FIELD = { input: 'val', const: 'val', cell: 'ref', range: 'ref' };
  const fieldHtml = (n) => `<label class="ifield"><span>${esc(n.label || NAMES[n.type])}</span><input data-nid="${n.id}" data-f="${FIELD[n.type]}" value="${esc(n[FIELD[n.type]] ?? '')}" aria-label="${esc(n.label || NAMES[n.type])}"></label>`;
  const resultValue = (n) => {
    const result = LAST[n.id];
    return result ? result.e || fmt(result.v) : '';
  };
  function updateFunctionTest() {
    const t = cur(), result = $('testResult');
    if (!result || t.id === 'main') return;
    const raw = [...$('insp').querySelectorAll('[data-test-input]')].map((input) => input.value);
    testValues[t.id] = raw;
    try {
      const value = runFn(t, raw.map(parseLit));
      result.textContent = fmt(value);
      result.className = tp(value);
    } catch (error) {
      result.textContent = error.message;
      result.className = 'err';
    }
  }
  function updateInspectorResults() {
    $('insp').querySelectorAll('[data-output-result]').forEach((value) => {
      const output = byId(cur(), value.dataset.outputResult);
      if (output) {
        const result = LAST[output.id];
        value.textContent = result ? result.e || fmt(result.v) : '';
        value.className = result ? (result.e ? 'err' : tp(result.v)) : '';
      }
    });
    updateFunctionTest();
  }
  function functionTestMarkup(t) {
    if (t.id === 'main') return '';
    const inputs = inOrder(t).map((id, i) => byId(t, id));
    if (!testValues[t.id]) testValues[t.id] = inputs.map((n) => n.val || '0');
    const fields = inputs.map((n, i) => `<label class="test-field"><span>${esc(n.label || `Wert ${i + 1}`)}</span><input data-test-input="${i}" value="${esc(testValues[t.id][i] ?? n.val ?? '0')}" aria-label="${esc(n.label || `Wert ${i + 1}`)}"></label>`).join('');
    return `<section class="function-test"><h3>Funktion testen</h3><p>Teste die Funktion mit eigenen Werten; das Diagramm bleibt unverändert.</p><div class="test-call"><b>${esc(t.name)}(</b>${fields}<b>) = <span id="testResult"></span></b></div></section>`;
  }
  function inspect() {
    const t = cur(), n = sel && sel.k === 'n' && byId(t, sel.id);
    let h = '';
    if (n) {
      const f = FN[n.fn];
      h = `<h2>${esc(n.type === 'fn' ? n.fn : NAMES[n.type])}</h2><p>${esc(n.type === 'fn' ? (f ? f.label : 'Unbekannte Funktion') : DESC[n.type])}</p>`;
      h += '<button class="help-action" type="button" data-a="help"><i class="fa-regular fa-circle-question" aria-hidden="true"></i> Hilfe &amp; Beispiel</button>';
      if (!din()) h += `<button class="help-action" type="button" data-a="toggle-collapse"><i class="fa-solid fa-${n.collapsed ? 'up-right-and-down-left-from-center' : 'down-left-and-up-right-to-center'}" aria-hidden="true"></i> ${n.collapsed ? 'Baustein ausklappen' : 'Baustein einklappen'}</button>`;
      if (n.type === 'input') h += `<h3>Name (Parameter)</h3><input data-a="label" value="${esc(n.label || '')}" placeholder="z. B. netto">`;
      if (f && f.cat === CF) h += '<button data-a="open">Funktion bearbeiten</button>';
      h += `<h3>Term</h3><code>${esc(termOf(t, n) || '–')}</code><button data-a="del">Baustein löschen</button>`;
    } else {
      h = `<div class="inspector-overview"><span class="eyebrow">Diagramm</span><h2>${esc(t.name)}</h2><p>Wähle einen Baustein aus, um seine Werte und Verbindungen anzusehen.</p></div>`;
      h += '<div class="inspector-steps"><div><b>1</b><span>Eingaben hinzufügen</span></div><div><b>2</b><span>Bausteine verbinden</span></div><div><b>3</b><span>Ergebnis ansehen</span></div></div>';
    }
    const inputs = t.nodes.filter((node) => node.type === 'input').sort((a, b) => a.y - b.y || a.x - b.x);
    if (inputs.length) h += '<h3>Eingaben</h3><div class="inspector-inputs">' + inputs.map(fieldHtml).join('') + '</div>';
    const outputs = t.nodes.filter((node) => node.type === 'output');
    if (outputs.length) h += '<h3>Ergebnisse</h3><div class="inspector-results">' + outputs.map((output) => `<div class="inspector-result"><span>${esc(output.label || 'Ausgabe')}</span><b data-output-result="${output.id}"></b></div>`).join('') + '</div>';
    if (t.id === 'main') {
      h += '<div class="inspector-advanced" data-level="fortgeschritten"><h3>Als Funktion speichern</h3><input id="fnName" placeholder="Name, z. B. BRUTTO"><button data-a="mkfn">Diagramm <i class="fa-solid fa-arrow-right-long" aria-hidden="true"></i> Funktion</button><p>Benannte Eingaben werden zu Parametern, die Ausgabe zum Rückgabewert.</p>';
      h += '<h3>Termdarstellung</h3>' + (outputs.length ? outputs.map((output) => `<code>=${esc(strip(termOf(t, output)))}</code>`).join('') : '<p>Füge eine Ausgabe hinzu, um den Term zu sehen.</p>');
      h += '<h3>Term in Diagramm umwandeln</h3><textarea id="tIn" rows="2" placeholder=\'z. B. =WENN(A1>=50;"ja";"nein")\'></textarea><button class="primary" data-a="conv">Umwandeln</button><p>Argumente mit ; trennen, Dezimalstellen mit , schreiben.</p></div>';
    } else {
      if (outputs.length === 1) h += functionTestMarkup(t);
      else h += '<p class="function-status">Eine eigene Funktion benötigt genau eine Ausgabe, bevor sie verwendet werden kann.</p>';
      if (!n) {
        h += `<div class="inspector-advanced" data-level="fortgeschritten"><h3>Funktionsname</h3><input data-a="fname" value="${esc(t.name)}"><p>Parameter: ${esc((FN[t.name] ? FN[t.name].params : []).join('; ') || 'keine')}. Die Eingaben stehen von oben nach unten für Argument 1, 2, …</p>`;
        h += '<h3>Termdarstellung</h3>' + (outputs.length ? outputs.map((output) => `<code>=${esc(strip(termOf(t, output)))}</code>`).join('') : '<p>Füge eine Ausgabe hinzu, um den Term zu sehen.</p>') + '</div>';
      }
    }
    $('insp').innerHTML = h;
    updateInspectorResults();
  }
  function draw() {
    if (RUN) RUN.stop();
    anim++;
    syncFns();
    const sig = Object.values(FN).filter((f) => f.cat === CF).map((f) => f.label).join('|');
    if (sig !== fnSig) { fnSig = sig; palette(); }
    const t = cur();
    $('name').value = S.name;
    const design = S.style || 'std';
    document.body.classList.toggle('din', din());
    $('dsn').querySelector('.menu-label').textContent = 'Design';
    $('dsn').querySelectorAll('[data-design]').forEach((option) => option.setAttribute('aria-pressed', String(option.dataset.design === design)));
    tabs();
    const renderNodes = () => {
      W.querySelectorAll('.node').forEach((e) => e.remove());
      W.insertAdjacentHTML('beforeend', t.nodes.map((n) => nodeHtml(t, n)).join(''));
      $('empty').hidden = t.nodes.length > 0;
      selUI(); refresh(); applyView();
    };
    renderNodes();
    if (din() ? dinNeedsNoteSpacing(t) : normalLabelsOverlap()) {
      tidy(t);
      renderNodes();
      fit();
    }
  }
  function selUI() {
    W.querySelectorAll('.node').forEach((e) => e.classList.toggle('sel', !!sel && sel.k === 'n' && sel.id === e.dataset.id));
    drawEdges(); inspect();
  }
  const select = (s) => { sel = s; selUI(); };

  /* ---------- Aktionen ---------- */
  function dinNeedsNoteSpacing(t) {
    return t.nodes.some((a, i) => t.nodes.slice(i + 1).some((b) => {
      const verticalOverlap = a.y < b.y + sh(t, b) && a.y + sh(t, a) > b.y;
      const gap = Math.max(0, b.x - a.x - sw(a), a.x - b.x - sw(b));
      return verticalOverlap && gap < DNOTE;
    }));
  }
  function addNode(sp, x, y) {
    push();
    const n = { id: uid(), type: sp.t || 'fn', x: snp(x), y: snp(y) };
    if (sp.fn) n.fn = sp.fn;
    if (n.type === 'input' || n.type === 'const') n.val = '0';
    if (n.type === 'cell') n.ref = SC;
    if (n.type === 'range') n.ref = 'A1:A3';
    const t = cur();
    t.nodes.push(n);
    const autoTidied = getMode() === 'einfach' && tidyIfOverlapping(t);
    if (autoTidied) say('Überlappende Bausteine wurden im Einfach-Modus angeordnet.');
    sel = { k: 'n', id: n.id };
    draw();
    if (autoTidied) fit();
  }
  function del() {
    if (!sel) return;
    const t = cur();
    push();
    if (sel.k === 'n') { t.nodes = t.nodes.filter((n) => n.id !== sel.id); t.edges = t.edges.filter((e) => e.from !== sel.id && e.to !== sel.id); }
    else t.edges = t.edges.filter((e) => e.id !== sel.id);
    sel = null; draw();
  }
  const CLI_TYPES = {
    input: 'input', eingabe: 'input', const: 'const', konstante: 'const',
    output: 'output', ausgabe: 'output', split: 'split', verteiler: 'split',
    cell: 'cell', zelle: 'cell', range: 'range', bereich: 'range',
    fn: 'fn', function: 'fn', funktion: 'fn',
  };
  function cliTokens(source) {
    const tokens = [];
    let value = '', quoted = false, tokenQuoted = false, started = false, escaped = false;
    for (const char of source) {
      if (escaped) { value += char === 'n' ? '\n' : char; escaped = false; started = true; }
      else if (quoted && char === '\\') escaped = true;
      else if (char === '"') { quoted = !quoted; tokenQuoted = true; started = true; }
      else if (!quoted && /\s/.test(char)) {
        if (started) tokens.push({ value, quoted: tokenQuoted });
        value = ''; tokenQuoted = false; started = false;
      } else { value += char; started = true; }
    }
    if (escaped || quoted) fail('Nicht abgeschlossene Zeichenfolge');
    if (started) tokens.push({ value, quoted: tokenQuoted });
    return tokens;
  }
  function cliLiteral(token) { return token.quoted ? JSON.stringify(token.value) : token.value; }
  function runCli() {
    const report = [];
    const write = (lines, state = 'ok') => {
      $('cliOutput').textContent = lines.join('\n') || 'Keine Befehle ausgeführt.';
      $('cliOutput').dataset.state = state;
    };
    const commands = $('cliInput').value.split(/\r?\n/).map((text, index) => ({ text: text.trim(), line: index + 1 }))
      .filter((entry) => entry.text && !entry.text.startsWith('#'));
    if (!commands.length) return write(['Kein Befehl eingegeben.'], 'error');

    const t = cur();
    const model = { nodes: JSON.parse(JSON.stringify(t.nodes)), edges: JSON.parse(JSON.stringify(t.edges)) };
    const aliases = new Map();
    let duplicateAlias = '';
    model.nodes.forEach((node) => {
      if (!node.cliId) return;
      const key = node.cliId.toLowerCase();
      if (aliases.has(key)) duplicateAlias = node.cliId;
      else aliases.set(key, node.id);
    });
    if (duplicateAlias) return write([`Mehrfach verwendete CLI-Kennung: ${duplicateAlias}`], 'error');
    const ops = [];
    let structuralChange = false, wantsTidy = false, wantsFit = false;
    const resolve = (name) => {
      const id = aliases.get(name.toLowerCase());
      const node = id ? byId(model, id) : model.nodes.find((item) => item.id === name);
      if (!node) fail(`Unbekannte Baustein-Kennung: ${name}`);
      return node;
    };
    const nameKey = (name) => {
      if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(name)) fail(`Ungültige Kennung "${name}" (erlaubt: Buchstaben, Ziffern, _ und -)`);
      return name.toLowerCase();
    };
    try {
      commands.forEach(({ text, line }, commandIndex) => {
        try {
          const args = cliTokens(text), command = args[0].value.toLowerCase();
          if (command === 'help') {
            if (args.length !== 1) fail('Syntax: help');
            report.push('add <id> input|const|output|split [wert] | add <id> fn <FUNKTION>');
            report.push('add <id> cell|range <bezug> | connect <quelle> <ziel> [eingang 1-basiert]');
            report.push('set <id> value|ref <wert> | delete <id> | list | tidy | fit | export svg|png|pdf|project');
            report.push('Textwerte in doppelte Anführungszeichen setzen; # am Zeilenanfang startet einen Kommentar.');
            return;
          }
          if (command === 'list') {
            if (args.length !== 1) fail('Syntax: list');
            report.push(...model.nodes.map((node) => `${node.cliId ? `${node.cliId} (${node.id})` : node.id}: ${node.type === 'fn' ? node.fn : node.type}`));
            if (!model.nodes.length) report.push('Das Diagramm ist leer.');
            return;
          }
          if (command === 'add') {
            if (args.length < 3 || args.length > 4) fail('Syntax: add <id> <typ> [funktion|wert|bezug]');
            const alias = args[1].value, key = nameKey(alias), type = CLI_TYPES[args[2].value.toLowerCase()];
            if (!type) fail(`Unbekannter Bausteintyp: ${args[2].value}`);
            if (aliases.has(key)) fail(`Kennung bereits vergeben: ${alias}`);
            const n = { id: uid(), type, x: 40 + (model.nodes.length % 4) * 220, y: 40 + Math.floor(model.nodes.length / 4) * 112, cliId: alias };
            if (type === 'fn') {
              if (args.length !== 4) fail('Syntax: add <id> fn <FUNKTION>');
              n.fn = args[3].value.toUpperCase();
              if (!FN[n.fn]) fail(`Unbekannte Funktion: ${args[3].value}`);
            } else if (type === 'input' || type === 'const') {
              if (args.length === 4) n.val = cliLiteral(args[3]);
              else n.val = '0';
            } else if (type === 'cell' || type === 'range') {
              if (args.length !== 4) fail(`Syntax: add <id> ${type} <bezug>`);
              n.ref = args[3].value.toUpperCase();
              if (!/^\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?$/.test(n.ref) || (type === 'cell' && n.ref.includes(':'))) fail(`Ungültiger Zellbezug: ${n.ref}`);
            } else if (args.length !== 3) fail(`Für ${args[2].value} wird kein Zusatzwert verwendet.`);
            model.nodes.push(n); aliases.set(key, n.id);
            ops.push({ kind: 'add', node: n });
            structuralChange = true;
            report.push(`Baustein ${alias} hinzugefügt.`);
            return;
          }
          if (command === 'connect') {
            if (args.length < 3 || args.length > 4) fail('Syntax: connect <quelle> <ziel> [eingang 1-basiert]');
            const from = resolve(args[1].value), to = resolve(args[2].value);
            if (from.type === 'output') fail('Ein Ausgabe-Baustein kann keine Verbindung starten.');
            const port = args.length === 4 ? Number(args[3].value) - 1 : 0;
            if (!Number.isInteger(port) || port < 0 || port >= portN(model, to)) fail(`Ungültiger Eingang ${args[3] ? args[3].value : '1'} für ${args[2].value}.`);
            model.edges = model.edges.filter((edge) => !(edge.to === to.id && edge.port === port));
            model.edges.push({ id: uid(), from: from.id, to: to.id, port });
            ops.push({ kind: 'connect', from: from.id, to: to.id, port });
            structuralChange = true;
            report.push(`${args[1].value} mit ${args[2].value}, Eingang ${port + 1}, verbunden.`);
            return;
          }
          if (command === 'set') {
            if (args.length !== 4) fail('Syntax: set <id> value|ref <wert>');
            const node = resolve(args[1].value), field = args[2].value.toLowerCase();
            if (field === 'value' && ['input', 'const'].includes(node.type)) node.val = cliLiteral(args[3]);
            else if (field === 'ref' && ['cell', 'range'].includes(node.type)) {
              node.ref = args[3].value.toUpperCase();
              if (!/^\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?$/.test(node.ref) || (node.type === 'cell' && node.ref.includes(':'))) fail(`Ungültiger Zellbezug: ${node.ref}`);
            } else fail(`"${field}" passt nicht zum Baustein ${args[1].value}.`);
            ops.push({ kind: 'set', id: node.id, field, value: field === 'value' ? cliLiteral(args[3]) : node.ref });
            report.push(`${args[1].value} aktualisiert.`);
            return;
          }
          if (command === 'delete') {
            if (args.length !== 2) fail('Syntax: delete <id>');
            const node = resolve(args[1].value);
            model.nodes = model.nodes.filter((item) => item.id !== node.id);
            model.edges = model.edges.filter((edge) => edge.from !== node.id && edge.to !== node.id);
            if (node.cliId) aliases.delete(node.cliId.toLowerCase());
            ops.push({ kind: 'delete', id: node.id });
            structuralChange = true;
            report.push(`Baustein ${args[1].value} gelöscht.`);
            return;
          }
          if (command === 'tidy' || command === 'fit') {
            if (args.length !== 1) fail(`Syntax: ${command}`);
            if (command === 'tidy') wantsTidy = true; else wantsFit = true;
            report.push(command === 'tidy' ? 'Diagramm wird angeordnet.' : 'Diagramm wird eingepasst.');
            return;
          }
          if (command === 'export') {
            if (args.length !== 2 || !['svg', 'png', 'pdf', 'project'].includes(args[1].value.toLowerCase())) fail('Syntax: export svg|png|pdf|project');
            if (commandIndex !== commands.length - 1) fail('Der Exportbefehl muss am Ende des Skripts stehen.');
            ops.push({ kind: 'export', format: args[1].value.toLowerCase() });
            report.push(`Export ${args[1].value.toUpperCase()} wird gestartet.`);
            return;
          }
          fail(`Unbekannter Befehl: ${args[0].value}`);
        } catch (error) {
          fail(`Zeile ${line}: ${error.message}`);
        }
      });
    } catch (error) {
      return write([error.message], 'error');
    }

    const changed = ops.some((op) => ['add', 'connect', 'set', 'delete'].includes(op.kind)) || wantsTidy || structuralChange;
    if (changed) {
      push();
      ops.forEach((op) => {
        if (op.kind === 'add') t.nodes.push(op.node);
        else if (op.kind === 'connect') t.edges = t.edges.filter((edge) => !(edge.to === op.to && edge.port === op.port)).concat({ id: uid(), from: op.from, to: op.to, port: op.port });
        else if (op.kind === 'set') byId(t, op.id)[op.field === 'value' ? 'val' : 'ref'] = op.value;
        else if (op.kind === 'delete') {
          t.nodes = t.nodes.filter((node) => node.id !== op.id);
          t.edges = t.edges.filter((edge) => edge.from !== op.id && edge.to !== op.id);
          if (sel && sel.k === 'n' && sel.id === op.id) sel = null;
        }
      });
      if (structuralChange || wantsTidy) {
        if (din()) dinFix(t);
        tidy(t);
      }
      draw(); save();
    }
    if (wantsFit) fit();
    ops.filter((op) => op.kind === 'export').forEach((op) => {
      if (op.format === 'svg' || op.format === 'png') exportImage(op.format);
      else if (op.format === 'pdf') exportPdf();
      else $('bSave').click();
    });
    write(report);
  }
  function validName(raw, excludedTabId = null) {
    const n = raw.trim().toUpperCase().replace(/\s+/g, '_');
    if (!/^[A-ZÄÖÜ_][A-ZÄÖÜ0-9_.]*$/.test(n) || /^[A-Z]+\d+$/.test(n)) return say('Ungültiger Funktionsname'), null;
    if (FN[n] && FN[n].cat !== CF) return say('Name ist bereits eine Standardfunktion'), null;
    if (S.tabs.some((t) => t.id !== excludedTabId && t.name === n)) return say('Name ist schon vergeben'), null;
    return n;
  }
  function newFn(name, src) {
    if (src && src.nodes.filter((n) => n.type === 'output').length !== 1) {
      say('Eine eigene Funktion benötigt genau eine Ausgabe.');
      return false;
    }
    push();
    const t = { id: uid(), name, nodes: src ? JSON.parse(JSON.stringify(src.nodes)) : [], edges: src ? JSON.parse(JSON.stringify(src.edges)) : [] };
    S.tabs.push(t); S.active = t.id; sel = null;
    draw(); fit();
    say(src ? `Funktion ${name} gespeichert` : 'Setze Eingaben und eine Ausgabe, dann ist die Funktion einsatzbereit');
    return true;
  }
  const EX = [
    { n: 'Bestanden-Prüfung', t: '=WENN(punkte>=50;"bestanden";"durchgefallen")' },
    { n: 'Preis mit MwSt.', t: '=RUNDEN(netto*(1+satz/100);2)' },
    { n: 'Summe aus Tabelle', c: { A1: '12', A2: '30', A3: '7', B1: '=MITTELWERT(A1:A3)' }, t: '=SUMME(A1:A3)*2' },
    { n: 'Eigene Funktion: Fakultät', f: ['FAK', '=WENN(n<=1;1;n*FAK(n-1))'], t: '=FAK(5)' },
  ];
  function example(i) {
    const e = EX[i];
    const st = S.style; S = fresh(); S.style = st; S.name = e.n; S.cells = e.c || {};
    try {
      if (e.f) { const t = { id: uid(), name: e.f[0], nodes: [], edges: [] }; S.tabs.push(t); FN[t.name] = { cat: CF, name: t.name, min: 1, max: 1 }; build(t, e.f[1]); }
      syncFns(); build(S.tabs[0], e.t);
    } catch (x) { say(x.message); }
    undo = []; redo = []; sel = null; SC = 'A1'; draw(); fit();
  }
  function convert(term) {
    const t = cur();
    try {
      push(); const sn = snap();
      const tmp = { nodes: [], edges: [] };
      build(tmp, term);
      const dy = t.nodes.length ? Math.max(...t.nodes.map((n) => n.y + sh(t, n))) + 40 : 0;
      tmp.nodes.forEach((n) => { n.y += dy; });
      t.nodes.push(...tmp.nodes); t.edges.push(...tmp.edges);
      draw(); fit();
    } catch (e) { undo.pop(); say('Term nicht umwandelbar: ' + e.message); }
  }

  /* ---------- Datenfluss-Animation ---------- */
  let anim = 0;
  /* Zeitpunkt eines Bausteins = Länge des längsten Wegs bis zu ihm; ein Punkt fährt von der Fertigstellung der Quelle bis zum Start des Ziels. */
  function runAnim(step = false) {
    if (step && RUN) {
      const next = Math.floor(RUN.x + 1e-6) + 1;
      RUN.target = next > RUN.end + 0.5 ? Infinity : next;
      return;
    }
    if (RUN) RUN.stop();
    refresh();
    const t = cur(), T = {}, busy = new Set(), ns = 'http://www.w3.org/2000/svg';
    const ok = (e) => { const b = byId(t, e.to); return b && byId(t, e.from) && e.port < portN(t, b) && EG.querySelector(`.hit[data-e="${e.id}"]`); };
    const lv = (n) => {
      if (T[n.id] != null) return T[n.id];
      if (busy.has(n.id)) return 0;
      busy.add(n.id);
      const ins = t.edges.filter((e) => e.to === n.id && ok(e));
      return (T[n.id] = ins.length ? 1 + Math.max(...ins.map((e) => lv(byId(t, e.from)))) : 0);
    };
    t.nodes.forEach(lv);
    const es = t.edges.filter(ok);
    if (!es.length) return say('Nichts zu animieren – verbinde zuerst Bausteine');
    const id = ++anim, end = Math.max(...Object.values(T));
    const g = document.createElementNS(ns, 'g');
    EG.appendChild(g);
    const dots = es.map((e) => {
      const p = EG.querySelector(`.hit[data-e="${e.id}"]`).previousElementSibling, r = LAST[e.from];
      const d = document.createElementNS(ns, 'g');
      d.setAttribute('class', 'dot ' + (r ? (r.e ? 'err' : tp(r.v)) : ''));
      d.style.display = 'none';
      d.innerHTML = `<circle r="5"/><text x="9" y="-7">${esc(r ? (r.e ? r.e : fmt(r.v)) : '')}</text>`;
      g.appendChild(d);
      return { d, p, len: p.getTotalLength(), a: T[e.from], b: T[e.to] };
    });
    const els = {};
    W.querySelectorAll('.node').forEach((el) => { el.classList.remove('done', 'fire'); els[el.dataset.id] = el; });
    W.classList.add('running');
    const stop = () => {
      g.remove();
      W.classList.remove('running');
      Object.values(els).forEach((el) => el.classList.remove('done', 'fire'));
      if (RUN && RUN.id === id) RUN = null;
    };
    const run = (RUN = { id, x: 0, target: step ? 0 : Infinity, end, stop });
    let last = performance.now();
    const frame = (now) => {
      if (id !== anim) return;
      if (!g.isConnected) return stop();
      run.x = Math.min(run.target, run.x + (Math.min(now - last, 100) * (+$('speed').value || 1)) / 900); last = now;
      const x = run.x;
      Object.keys(T).forEach((k) => { const el = els[k]; if (el) { el.classList.toggle('done', x >= T[k]); el.classList.toggle('fire', x >= T[k] && x < T[k] + 0.5); } });
      dots.forEach((o) => {
        const q = (x - o.a) / (o.b - o.a), on = q >= 0 && q < 1;
        o.d.style.display = on ? '' : 'none';
        if (on) { const pt = o.p.getPointAtLength(o.len * q); o.d.setAttribute('transform', `translate(${pt.x},${pt.y})`); }
      });
      if (x > end + 0.8) return stop();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ---------- Ereignisse ---------- */
  $('palette').addEventListener('click', (e) => {
    const g = e.target.closest('.grp'), it = e.target.closest('.pitem');
    if (it && e.target.closest('.block-help')) {
      e.preventDefault();
      e.stopPropagation();
      showBlockHelp(it.dataset.t, it.dataset.fn);
      return;
    }
    if (g) { hidden.has(g.dataset.g) ? hidden.delete(g.dataset.g) : hidden.add(g.dataset.g); palette(); }
  });
  $('palette').addEventListener('dragstart', (e) => {
    const it = e.target.closest('.pitem');
    dragSpec = it && { t: it.dataset.t, fn: it.dataset.fn };
    if (dragSpec && e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'copy';
      e.dataTransfer.setData('text/plain', 'streamline-block');
    }
  });
  $('palette').addEventListener('dragend', () => { dragSpec = null; });
  VP.addEventListener('dragover', (e) => { if (dragSpec) e.preventDefault(); });
  VP.addEventListener('drop', (e) => { e.preventDefault(); if (dragSpec) { const [x, y] = toWorld(e.clientX, e.clientY); addNode(dragSpec, x - 88, y - 17); dragSpec = null; } });
  $('search').addEventListener('input', palette);
  document.querySelector('.mode-switch').addEventListener('click', (e) => {
    const button = e.target.closest('[data-mode]');
    if (button) setMode(button.dataset.mode);
  });
  document.querySelector('.sheet-views').addEventListener('click', (e) => {
    const button = e.target.closest('[data-sheet-view]');
    if (button) setSheetView(button.dataset.sheetView);
  });
  $('bCliRun').onclick = runCli;
  $('cliInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); runCli(); }
  });
  setSheetView(sheetView);
  $('bTryExample').onclick = () => example(0);

  EG.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.cut-edge,.cut-bridge')) { e.preventDefault(); e.stopPropagation(); }
  });
  EG.addEventListener('click', (e) => {
    const cut = e.target.closest('.cut-edge');
    if (!cut) return;
    e.stopPropagation();
    const id = cut.dataset.cut, t = cur();
    push();
    t.edges = t.edges.filter((edge) => edge.id !== id);
    if (sel?.k === 'e' && sel.id === id) sel = null;
    draw();
    say('Verbindung getrennt');
  });
  EG.addEventListener('keydown', (e) => {
    if (e.target.closest('.cut-edge') && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      e.target.closest('.cut-edge').click();
    }
  });

  VP.addEventListener('pointerdown', (e) => {
    const t = e.target;
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) {
      const [p, q] = [...ptrs.values()];
      drag = { k: 'pinch', d0: Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, z0: S.view.z, w: toWorld((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) };
      return;
    }
    if (ptrs.size > 2) return;
    if (e.button || t.closest('.runbar,.legend,.zoom,.empty')) return;
    if (t.closest('.cut-edge,.cut-bridge')) return;
    const node = t.closest('.node'), id = node && node.dataset.id, cn = cur();
    if (t.closest('.hit')) return select({ k: 'e', id: t.closest('.hit').dataset.e });
    if (t.matches('input')) return select({ k: 'n', id });
    if (t.closest('.port.out')) { e.preventDefault(); VP.classList.add('wiring'); drag = { k: 'wire', id }; return; }
    if (t.closest('.node-resize')) {
      const n = byId(cn, id);
      select({ k: 'n', id });
      drag = { k: 'node-resize', n, el: node, sx: e.clientX, sy: e.clientY, ox: n.x, width: sw(n), height: sh(cn, n), moved: false };
      return;
    }
    if (node) {
      select({ k: 'n', id });
      if (t.closest('.nhead,.dtxt,.shape')) { const n = byId(cn, id); drag = { k: 'node', n, el: node, sx: e.clientX, sy: e.clientY, ox: n.x, oy: n.y, moved: false }; }
      return;
    }
    select(null);
    drag = { k: 'pan', sx: e.clientX, sy: e.clientY, vx: S.view.x, vy: S.view.y };
  });
  window.addEventListener('pointermove', (e) => {
    if (ptrs.has(e.pointerId)) ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (!drag) return;
    if (drag.k === 'pinch') {
      if (ptrs.size < 2) return;
      const [p, q] = [...ptrs.values()], r = VP.getBoundingClientRect(), v = S.view;
      v.z = Math.min(2.5, Math.max(0.2, (drag.z0 * Math.hypot(p[0] - q[0], p[1] - q[1])) / drag.d0));
      v.x = (p[0] + q[0]) / 2 - r.left - drag.w[0] * v.z; v.y = (p[1] + q[1]) / 2 - r.top - drag.w[1] * v.z;
      return applyView();
    }
    const v = S.view;
    if (drag.k === 'pan') { v.x = drag.vx + e.clientX - drag.sx; v.y = drag.vy + e.clientY - drag.sy; applyView(); }
    else if (drag.k === 'node-resize') {
      const t = cur(), minWidth = baseNodeWidth(drag.n), minHeight = baseNodeHeight(t, drag.n);
      const width = Math.max(minWidth, Math.round(drag.width + (e.clientX - drag.sx) / v.z));
      const height = Math.max(minHeight, Math.round(drag.height + (e.clientY - drag.sy) / v.z));
      if (width === drag.width && height === drag.height) return;
      if (!drag.moved) { push(); drag.moved = true; }
      if (width === minWidth) delete drag.n.w; else drag.n.w = width;
      if (height === minHeight) delete drag.n.h; else drag.n.h = height;
      drag.n.x = drag.ox;
      drag.el.style.left = `${drag.n.x}px`;
      drag.el.style.width = `${width}px`;
      drag.el.style.height = `${height}px`;
      positionNodePorts(t, drag.n, drag.el);
      const switchSvg = drag.el.querySelector('.logic-switch');
      if (switchSvg) switchSvg.setAttribute('viewBox', `0 0 ${sw(drag.n)} ${sh(t, drag.n)}`);
      const switchValue = drag.el.querySelector('.switch-value');
      if (switchValue) {
        switchValue.style.left = `${sw(drag.n) / 6}px`;
        switchValue.style.top = `${sh(t, drag.n) - 32}px`;
      }
      drawEdges();
    } else if (drag.k === 'node') {
      if (!drag.moved) { push(); drag.moved = true; }
      drag.n.x = snp(drag.ox + (e.clientX - drag.sx) / v.z); drag.n.y = snp(drag.oy + (e.clientY - drag.sy) / v.z);
      drag.el.style.left = drag.n.x + 'px'; drag.el.style.top = drag.n.y + 'px';
      drawEdges();
    } else {
      const a = byId(cur(), drag.id), [x, y] = toWorld(e.clientX, e.clientY), [x1, y1] = outPt(cur(), a), d = Math.max(40, Math.abs(y - y1) / 2);
      const points = din() ? compactRoute([[x1, y1], [x1, y], [x, y]]) : null;
      const path = points ? `M${points.map((point) => point.join(' ')).join('L')}` : `M${x1} ${y1}C${x1} ${y1 + d},${x} ${y - d},${x} ${y}`;
      drawEdges(`<path class="edge tmp" d="${path}"/>`);
    }
  });
  window.addEventListener('pointercancel', (e) => {
    ptrs.delete(e.pointerId);
    if (drag && drag.k === 'wire') { drag = null; VP.classList.remove('wiring'); drawEdges(); }
    else if (drag && drag.k === 'pinch') drag = null;
  });
  window.addEventListener('pointerup', (e) => {
    ptrs.delete(e.pointerId);
    if (!drag) return;
    const d = drag; drag = null;
    if (d.k === 'pinch') return;
    if (d.k === 'wire') {
      VP.classList.remove('wiring');
      const p = document.elementFromPoint(e.clientX, e.clientY), port = p && p.closest('.port.in'), nd = port && port.closest('.node');
      if (nd && nd.dataset.id !== d.id) {
        const t = cur(), i = +port.dataset.i;
        push();
        t.edges = t.edges.filter((x) => !(x.to === nd.dataset.id && x.port === i));
        t.edges.push({ id: uid(), from: d.id, to: nd.dataset.id, port: i });
        if (din() && dinFix(t)) say('DIN 66001: Ein Ausgang je Sinnbild, Ablauf von oben nach unten – Diagramm angepasst');
        draw();
      } else drawEdges();
    } else if (d.k === 'node-resize') {
      if (d.moved) refresh();
    } else if (d.k === 'node') {
      if (din() && dinFix(cur())) { say('DIN 66001: Ein Ausgang je Sinnbild, Ablauf von oben nach unten – Diagramm angepasst'); draw(); }
      else if (getMode() === 'einfach' && tidyIfOverlapping(cur())) { say('Überlappende Bausteine wurden im Einfach-Modus angeordnet.'); draw(); fit(); }
      else refresh();
    }
  });
  VP.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX, e.clientY); }, { passive: false });
  W.addEventListener('input', (e) => {
    const f = e.target.dataset.f, n = f && byId(cur(), e.target.closest('.node').dataset.id);
    if (!n) return;
    if (!typing) { push(); typing = true; }
    n[f] = f === 'ref' ? e.target.value.toUpperCase() : e.target.value;
    const inspectorField = $('insp').querySelector(`[data-nid="${n.id}"][data-f="${f}"]`);
    if (inspectorField) inspectorField.value = n[f];
    refresh();
  });
  W.addEventListener('change', () => { typing = false; draw(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const menu = document.querySelector('.menu[open]');
      if (menu) { menu.open = false; menu.querySelector('summary').focus(); e.preventDefault(); return; }
    }
    const k = e.key.toLowerCase(), typingNow = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if ((e.ctrlKey || e.metaKey) && k === 'z' && !typingNow) { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); }
    else if ((e.ctrlKey || e.metaKey) && k === 'y' && !typingNow) { e.preventDefault(); doRedo(); }
    else if ((k === 'delete' || k === 'backspace') && !typingNow) { e.preventDefault(); del(); }
  });

  $('tabs').addEventListener('click', async (e) => {
    if (e.target.closest('#tAdd')) {
      const name = await promptDialog('Neue Funktion', 'Lege eine eigene Funktion an.', 'Funktionsname', 'z. B. BRUTTO');
      if (name === null) return;
      const n = validName(name);
      return n && newFn(n);
    }
    const b = e.target.closest('.tab');
    if (!b) return;
    if (e.target.dataset.x) {
      if (!await confirmDialog('Funktion löschen', `Die Funktion „${b.textContent.trim()}“ wirklich löschen?`, 'Löschen')) return;
      push(); S.tabs = S.tabs.filter((t) => t.id !== b.dataset.id); S.active = 'main';
    } else S.active = b.dataset.id;
    sel = null; draw(); fit();
  });
  $('insp').addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a, t = cur();
    if (a === 'del') del();
    else if (a === 'toggle-collapse' && sel?.k === 'n') {
      push();
      const n = byId(t, sel.id);
      n.collapsed = !n.collapsed;
      draw();
    }
    else if (a === 'open') { const x = S.tabs.find((q) => q.name === byId(t, sel.id).fn); if (x) { S.active = x.id; sel = null; draw(); fit(); } }
    else if (a === 'conv') convert($('tIn').value);
    else if (a === 'mkfn') { const n = validName($('fnName').value); if (n) newFn(n, t); }
    else if (a === 'help' && sel && sel.k === 'n') {
      const selected = byId(t, sel.id);
      showBlockHelp(selected.type === 'fn' ? null : selected.type, selected.type === 'fn' ? selected.fn : null);
    }
  });
  $('insp').addEventListener('change', (e) => {
    const a = e.target.dataset.a, t = cur();
    if (a === 'label') { push(); byId(t, sel.id).label = e.target.value.trim(); draw(); }
    if (a === 'fname') {
      const old = t.name, n = validName(e.target.value, t.id);
      if (!n) return draw();
      if (n === old) return;
      push(); S.tabs.forEach((q) => q.nodes.forEach((x) => { if (x.fn === old) x.fn = n; }));
      t.name = n; draw();
    }
  });
  $('insp').addEventListener('input', (e) => {
    if (e.target.matches('[data-test-input]')) return updateFunctionTest();
    const f = e.target.dataset.f, n = e.target.dataset.nid && byId(cur(), e.target.dataset.nid);
    if (!n || !FIELD[n.type] || f !== FIELD[n.type]) return;
    if (!typing) { push(); typing = true; }
    n[f] = f === 'ref' ? e.target.value.toUpperCase() : e.target.value;
    const canvasField = W.querySelector(`.node[data-id="${n.id}"] .nin`);
    if (canvasField) canvasField.value = n[f];
    refresh();
  });
  $('insp').addEventListener('focusout', (e) => { if (e.target.dataset.nid) typing = false; });

  $('bRun').onclick = () => runAnim(false);
  $('bStep').onclick = () => runAnim(true);
  $('bStop').onclick = () => { if (RUN) RUN.stop(); };
  $('speed').oninput = (e) => { $('spdLbl').textContent = e.target.value.replace('.', ',') + '×'; };
  $('showv').onchange = (e) => { showVals = e.target.checked; drawEdges(); };
  const sidebars = {
    left: { size: 230, min: 160, max: 440, ratio: 0.28, hiddenClass: 'hide-side', label: 'Bausteinleiste', toggle: $('tSide'), handle: $('resizeLeft'), sizeVar: '--left-panel-size' },
    right: { size: 300, min: 200, max: 500, ratio: 0.32, hiddenClass: 'hide-insp', label: 'Eigenschaftenleiste', toggle: $('tInsp'), handle: $('resizeRight'), sizeVar: '--right-panel-size' },
  };
  function sidebarBounds(sidebar) {
    const max = Math.min(sidebar.max, window.innerWidth * sidebar.ratio);
    return { min: Math.min(sidebar.min, max), max };
  }
  function updateSidebarRanges() {
    Object.values(sidebars).forEach((sidebar) => {
      const bounds = sidebarBounds(sidebar);
      sidebar.handle.setAttribute('aria-valuemin', String(Math.round(bounds.min)));
      sidebar.handle.setAttribute('aria-valuemax', String(Math.round(bounds.max)));
      sidebar.handle.setAttribute('aria-valuenow', String(Math.round(Math.min(sidebar.size, bounds.max))));
    });
  }
  function setSidebarHidden(name, hidden) {
    const sidebar = sidebars[name];
    document.body.classList.toggle(sidebar.hiddenClass, hidden);
    sidebar.toggle.setAttribute('aria-expanded', String(!hidden));
    sidebar.toggle.setAttribute('aria-label', `${sidebar.label} ${hidden ? 'einblenden' : 'ausblenden'}`);
    sidebar.toggle.title = `${sidebar.label} ${hidden ? 'einblenden' : 'ausblenden'}`;
    const icon = name === 'left'
      ? (hidden ? 'fa-angles-right' : 'fa-angles-left')
      : (hidden ? 'fa-angles-left' : 'fa-angles-right');
    sidebar.toggle.innerHTML = `<i class="fa-solid ${icon}" aria-hidden="true"></i>`;
  }
  function setSidebarSize(name, size) {
    const sidebar = sidebars[name];
    const bounds = sidebarBounds(sidebar);
    sidebar.size = Math.round(Math.max(bounds.min, Math.min(bounds.max, size)));
    document.body.style.setProperty(sidebar.sizeVar, sidebar.size + 'px');
    updateSidebarRanges();
    if (document.body.classList.contains(sidebar.hiddenClass)) setSidebarHidden(name, false);
  }
  Object.keys(sidebars).forEach((name) => {
    const sidebar = sidebars[name];
    sidebar.handle.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      activeResize = { name, pointerId: e.pointerId, x: e.clientX, size: sidebar.size };
      sidebar.handle.setPointerCapture(e.pointerId);
      document.body.classList.add('resizing');
    });
    sidebar.handle.addEventListener('pointermove', (e) => {
      if (!activeResize || activeResize.name !== name || activeResize.pointerId !== e.pointerId) return;
      const direction = name === 'left' ? 1 : -1;
      setSidebarSize(name, activeResize.size + (e.clientX - activeResize.x) * direction);
    });
    const endResize = (e) => {
      if (!activeResize || activeResize.name !== name || activeResize.pointerId !== e.pointerId) return;
      activeResize = null;
      document.body.classList.remove('resizing');
    };
    sidebar.handle.addEventListener('pointerup', endResize);
    sidebar.handle.addEventListener('pointercancel', endResize);
    sidebar.handle.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setSidebarHidden(name, !document.body.classList.contains(sidebar.hiddenClass));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const direction = name === 'left' ? (e.key === 'ArrowRight' ? 1 : -1) : (e.key === 'ArrowLeft' ? 1 : -1);
        setSidebarSize(name, sidebar.size + direction * (e.shiftKey ? 40 : 16));
      }
    });
  });
  let activeResize = null;
  $('tSide').onclick = () => setSidebarHidden('left', !document.body.classList.contains('hide-side'));
  $('tInsp').onclick = () => setSidebarHidden('right', !document.body.classList.contains('hide-insp'));
  updateSidebarRanges();
  const compactPanels = window.matchMedia('(max-width: 760px)');
  let previousPanelState = null;
  const updateCompactPanels = () => {
    if (compactPanels.matches && !previousPanelState) {
      previousPanelState = {
        left: document.body.classList.contains('hide-side'),
        right: document.body.classList.contains('hide-insp'),
      };
      setSidebarHidden('left', true);
      setSidebarHidden('right', true);
    } else if (!compactPanels.matches && previousPanelState) {
      setSidebarHidden('left', previousPanelState.left);
      setSidebarHidden('right', previousPanelState.right);
      previousPanelState = null;
    }
  };
  updateCompactPanels();
  compactPanels.addEventListener('change', updateCompactPanels);
  window.addEventListener('resize', updateSidebarRanges);
  $('zIn').onclick = () => { const r = VP.getBoundingClientRect(); zoomAt(1.2, r.left + r.width / 2, r.top + r.height / 2); };
  $('zOut').onclick = () => { const r = VP.getBoundingClientRect(); zoomAt(1 / 1.2, r.left + r.width / 2, r.top + r.height / 2); };
  $('zFit').onclick = fit;
  $('zTidy').onclick = () => { push(); if (din()) dinFix(cur()); tidy(cur()); draw(); fit(); };
  $('bUndo').onclick = doUndo;
  $('bRedo').onclick = doRedo;
  $('name').onchange = (e) => { push(); S.name = e.target.value.trim() || 'Mein Datenfluss'; renderProjectsList(); later(); };
  $('bNew').onclick = async () => {
    try {
      if (!await confirmDialog('Neues Projekt', 'Ein neues, leeres Projekt beginnen? Das aktuelle Projekt wird gespeichert.', 'Neues Projekt')) return;
      clearTimeout(saveT);
      archiveCurrentProject();
      const st = S.style;
      S = fresh(); S.style = st;
      currentProjectId = uid();
      undo = []; redo = []; sel = null;
      save(); draw();
      say('Neues Projekt erstellt; vorheriges Projekt gespeichert.');
    } catch (error) { say('Neues Projekt konnte nicht erstellt werden: ' + error.message); }
  };
  $('bProjects').onclick = () => {
    try { renderProjectsList(); $('projectsDialog').showModal(); }
    catch (error) { say('Projektliste konnte nicht geladen werden: ' + error.message); }
  };
  $('bCloseProjects').onclick = () => $('projectsDialog').close();
  $('projectsList').addEventListener('click', async (e) => {
    const remove = e.target.closest('[data-delete-project]');
    if (remove) {
      try { await deleteProject(remove.dataset.deleteProject); }
      catch (error) { say('Projekt konnte nicht gelöscht werden: ' + error.message); }
      return;
    }
    const option = e.target.closest('[data-project]');
    if (!option) return;
    try { switchProject(option.dataset.project); }
    catch (error) { say('Projektwechsel fehlgeschlagen: ' + error.message); }
  });
  $('bSave').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ dfw: 1, ...S }, null, 2)], { type: 'application/json' }));
    a.download = S.name.replace(/[^\wÄÖÜäöüß-]+/g, '_') + '.json';
    a.click(); URL.revokeObjectURL(a.href); say('Projektdatei exportiert');
  };
  document.querySelector('.import-menu').addEventListener('click', (e) => {
    const button = e.target.closest('[data-import]');
    if (!button) return;
    const input = $('file'), kind = button.dataset.import;
    input.dataset.import = kind;
    input.accept = kind === 'dfw' ? '.json,application/json' : kind === 'xlsx' ? '.xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : '.csv,.tsv,.txt,text/csv,text/tab-separated-values';
    document.querySelector('.import-menu').open = false;
    input.click();
  });
  $('file').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const kind = e.target.dataset.import;
    try {
      if (kind === 'dfw') {
        const state = JSON.parse(await f.text()), name = state.name || f.name.replace(/\.[^.]+$/, '');
        startImportedProject(name, state);
        draw(); fit(); save(); renderProjectsList(); say('Geöffnet: ' + f.name);
      } else {
        const workbook = kind === 'xlsx' ? await readXlsx(f) : { rows: parseDelimited(await f.text(), f.name), formulas: [] };
        importRows(workbook.rows, f.name, workbook.formulas);
      }
    } catch (x) { say('Importfehler: ' + x.message); }
    finally { e.target.value = ''; }
  };
  $('examples').querySelector('.sub-list').innerHTML = EX.map((x, i) => `<button type="button" data-example="${i}">${esc(x.n)}</button>`).join('');
  $('examples').addEventListener('click', (e) => {
    const option = e.target.closest('[data-example]');
    if (!option) return;
    $('examples').open = false;
    document.querySelector('.import-menu').open = false;
    example(+option.dataset.example);
  });
  document.querySelector('.theme-menu').addEventListener('click', (e) => {
    const button = e.target.closest('[data-theme-choice]');
    if (!button) return;
    const theme = button.dataset.themeChoice;
    document.documentElement.dataset.theme = theme;
    document.querySelectorAll('[data-theme-choice]').forEach((choice) => {
      choice.setAttribute('aria-pressed', String(choice.dataset.themeChoice === theme));
    });
    try { localStorage.setItem('dfw.theme', theme); } catch (x) { /* ignorieren */ }
    document.querySelector('.theme-menu').open = false;
  });
  $('dsn').addEventListener('click', (e) => {
    const option = e.target.closest('[data-design]');
    if (!option) return;
    $('dsn').open = false;
    if (option.dataset.design === (S.style || 'std')) return;
    push(); S.style = option.dataset.design; sel = null;
    S.tabs.forEach((t) => { if (din()) dinFix(t); tidy(t); });
    say(din() ? 'DIN 66001: Diagramm normgerecht ausgerichtet' : 'Standarddesign'); draw(); fit();
  });
  document.addEventListener('click', (e) => {
    const targetMenu = e.target.closest('.menu');
    document.querySelectorAll('.menu[open]').forEach((menu) => {
      if (menu !== targetMenu) menu.open = false;
    });
  });
  $('bPdf').onclick = exportPdf;
  document.querySelector('.export-menu').addEventListener('click', (e) => {
    if (e.target.closest('#bSave, #bSvg, #bPng, #bPdf')) document.querySelector('.export-menu').open = false;
  });
  $('bSvg').onclick = () => exportImage('svg');
  $('bPng').onclick = () => exportImage('png');
  $('bHelp').onclick = showGeneralHelp;

  /* ---------- Tabelle ---------- */
  let g = '<tr><th></th>' + Array.from({ length: COLS }, (_, c) => `<th>${colL(c + 1)}</th>`).join('') + '</tr>';
  for (let r = 1; r <= ROWS; r++) g += `<tr><td>${r}</td>${Array.from({ length: COLS }, (_, c) => `<td data-a="${colL(c + 1)}${r}"></td>`).join('')}</tr>`;
  $('grid').innerHTML = g;
  function parseDelimited(text, filename) {
    const source = text.replace(/^\uFEFF/, '');
    const firstLine = source.split(/\r\n|\n|\r/, 1)[0] || '';
    const candidates = filename.toLowerCase().endsWith('.tsv') ? ['\t'] : [',', ';', '\t'];
    const count = (line, delimiter) => {
      let n = 0, quoted = false;
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '"') {
          if (quoted && line[i + 1] === '"') i++;
          else quoted = !quoted;
        } else if (!quoted && line[i] === delimiter) n++;
      }
      return n;
    };
    const delimiter = candidates.reduce((best, d) => count(firstLine, d) > count(firstLine, best) ? d : best);
    const rows = [], row = [];
    let field = '', quoted = false;
    for (let i = 0; i < source.length; i++) {
      const c = source[i];
      if (c === '"') {
        if (quoted && source[i + 1] === '"') { field += '"'; i++; }
        else quoted = !quoted;
      } else if (!quoted && c === delimiter) { row.push(field); field = ''; }
      else if (!quoted && (c === '\n' || c === '\r')) {
        if (c === '\r' && source[i + 1] === '\n') i++;
        row.push(field); rows.push([...row]); row.length = 0; field = '';
      } else field += c;
    }
    if (quoted) fail('Die CSV-Datei enthält ein nicht geschlossenes Anführungszeichen');
    if (field !== '' || row.length) { row.push(field); rows.push(row); }
    return rows;
  }
  const EXCEL_FN = {
    SUM: 'SUMME', AVERAGE: 'MITTELWERT', COUNT: 'ANZAHL', COUNTA: 'ANZAHL2', PRODUCT: 'PRODUKT',
    IF: 'WENN', ROUND: 'RUNDEN', ROUNDUP: 'AUFRUNDEN', ROUNDDOWN: 'ABRUNDEN', SQRT: 'WURZEL',
    POWER: 'POTENZ', MOD: 'REST', AND: 'UND', OR: 'ODER', XOR: 'XODER', NOT: 'NICHT',
    LEFT: 'LINKS', RIGHT: 'RECHTS', MID: 'TEIL', LEN: 'LÄNGE', UPPER: 'GROSS', LOWER: 'KLEIN',
    TRIM: 'GLÄTTEN', CONCAT: 'VERKETTEN', CONCATENATE: 'VERKETTEN', VALUE: 'WERT',
    ISNUMBER: 'ISTZAHL', ISTEXT: 'ISTTEXT', TODAY: 'HEUTE', NOW: 'JETZT',
    YEAR: 'JAHR', MONTH: 'MONAT', DAY: 'TAG', DATE: 'DATUM',
  };
  function calcFormula(expression, sheetName) {
    let source = String(expression || '').trim().replace(/^=/, '');
    const sheetRef = /'((?:[^']|'')+)'!(\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?)/gi;
    source = source.replace(sheetRef, (full, quotedName, ref) => quotedName.replace(/''/g, "'") === sheetName ? ref : full);
    const unquotedSheetRef = /([A-Za-z_][A-Za-z0-9_. ]*)!(\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?)/g;
    source = source.replace(unquotedSheetRef, (full, name, ref) => name.trim() === sheetName ? ref : full);
    let result = '';
    for (let i = 0; i < source.length;) {
      const c = source[i];
      if (c === '"') {
        let end = i + 1;
        while (end < source.length) {
          if (source[end] === '"' && source[end + 1] === '"') end += 2;
          else if (source[end] === '"') { end++; break; }
          else end++;
        }
        result += source.slice(i, end); i = end; continue;
      }
      if (/\d/.test(c)) {
        const number = /^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(source.slice(i));
        if (number) { result += number[0].replace('.', ','); i += number[0].length; continue; }
      }
      if (/[A-Za-z_]/.test(c)) {
        const word = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(source.slice(i))[0], upper = word.toUpperCase();
        let next = i + word.length;
        while (/\s/.test(source[next] || '')) next++;
        const call = source[next] === '(';
        if (upper === 'TRUE' || upper === 'FALSE') {
          result += upper === 'TRUE' ? 'WAHR' : 'FALSCH';
          i = call && source.slice(next, next + 2) === '()' ? next + 2 : i + word.length;
          continue;
        }
        result += call ? (EXCEL_FN[upper] || (FN[upper] ? upper : word)) : word;
        i += word.length; continue;
      }
      result += c === ',' ? ';' : c;
      i++;
    }
    return '=' + result;
  }
  function importRows(rows, filename, formulas = []) {
    if (!rows.length) fail('Die Datei enthält keine Tabellenwerte');
    const name = filename.replace(/\.[^.]+$/, '') || filename;
    startImportedProject(name);
    S.cells = {};
    CC = {};
    let count = 0;
    rows.slice(0, ROWS).forEach((row, r) => row.slice(0, COLS).forEach((value, c) => {
      const text = String(value ?? '');
      if (text !== '') {
        S.cells[colL(c + 1) + (r + 1)] = text;
        count++;
      }
    }));
    const graphs = [], unsupported = [];
    formulas.forEach(({ ref, expression, sheetName }) => {
      try {
        const term = calcFormula(expression, sheetName);
        const graph = { nodes: [], edges: [] };
        build(graph, term);
        S.cells[ref] = term;
        graphs.push(graph);
      } catch (error) {
        unsupported.push(`${ref}: ${error.message}`);
      }
    });
    const t = cur();
    graphs.forEach((graph) => {
      const dy = t.nodes.length ? Math.max(...t.nodes.map((node) => node.y + sh(t, node))) + 40 : 0;
      graph.nodes.forEach((node) => { node.y += dy; });
      t.nodes.push(...graph.nodes); t.edges.push(...graph.edges);
    });
    if (t.nodes.length) { if (din()) dinFix(t); tidy(t); }
    $('fx').value = S.cells[SC] ?? '';
    draw(); fit(); save(); renderProjectsList();
    const truncated = rows.length > ROWS || rows.some((row) => row.length > COLS);
    const formulaStatus = formulas.length ? `; ${graphs.length}/${formulas.length} Formeln als Diagramm` : '';
    const errorStatus = unsupported.length ? `; nicht unterstützt: ${unsupported.slice(0, 5).join(', ')}` : '';
    say(`${count} Tabellenwerte in neuem Projekt importiert${formulaStatus}${errorStatus}${truncated ? ' (auf A–Z und 50 Zeilen begrenzt)' : ''}`);
  }
  async function readXlsx(file) {
    if (file.size > 50 * 1024 * 1024) fail('Die XLSX-Datei ist größer als 50 MB');
    const bytes = new Uint8Array(await file.arrayBuffer()), view = new DataView(bytes.buffer);
    let end = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
      if (view.getUint32(i, true) === 0x06054b50) { end = i; break; }
    }
    if (end < 0) fail('Ungültige oder beschädigte XLSX-Datei');
    const entries = new Map(), total = view.getUint16(end + 10, true), centralAt = view.getUint32(end + 16, true);
    if (total > 5000) fail('Die XLSX-Datei enthält zu viele Bestandteile');
    let offset = centralAt;
    for (let i = 0; i < total; i++) {
      if (view.getUint32(offset, true) !== 0x02014b50) fail('Ungültiges XLSX-Verzeichnis');
      const method = view.getUint16(offset + 10, true), compressedSize = view.getUint32(offset + 20, true), size = view.getUint32(offset + 24, true);
      const nameLength = view.getUint16(offset + 28, true), extraLength = view.getUint16(offset + 30, true), commentLength = view.getUint16(offset + 32, true);
      const localAt = view.getUint32(offset + 42, true);
      const name = new TextDecoder().decode(bytes.subarray(offset + 46, offset + 46 + nameLength));
      entries.set(name, { method, compressedSize, size, localAt });
      offset += 46 + nameLength + extraLength + commentLength;
    }
    const readEntry = async (name) => {
      const entry = entries.get(name);
      if (!entry) return null;
      if (entry.size > 50 * 1024 * 1024) fail('Ein Tabellenblatt ist größer als 50 MB');
      const at = entry.localAt;
      if (view.getUint32(at, true) !== 0x04034b50) fail('Ungültiger XLSX-Bestandteil');
      const dataAt = at + 30 + view.getUint16(at + 26, true) + view.getUint16(at + 28, true);
      const compressed = bytes.slice(dataAt, dataAt + entry.compressedSize);
      if (entry.method === 0) return new TextDecoder().decode(compressed);
      if (entry.method !== 8 || typeof DecompressionStream === 'undefined') fail('Dieser Browser kann die XLSX-Komprimierung nicht öffnen');
      const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      const output = new Uint8Array(await new Response(stream).arrayBuffer());
      if (output.length !== entry.size) fail('Beschädigter XLSX-Bestandteil');
      return new TextDecoder().decode(output);
    };
    const xml = (text) => {
      const doc = new DOMParser().parseFromString(text, 'application/xml');
      if (doc.querySelector('parsererror')) fail('Ungültige XML-Daten in der XLSX-Datei');
      return doc;
    };
    const workbookText = await readEntry('xl/workbook.xml');
    if (!workbookText) fail('Die Datei enthält keine XLSX-Arbeitsmappe');
    const workbook = xml(workbookText), sheet = workbook.getElementsByTagNameNS('*', 'sheet')[0];
    if (!sheet) fail('Die Arbeitsmappe enthält kein Tabellenblatt');
    const sheetName = sheet.getAttribute('name') || 'Tabelle1';
    const relationId = sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id') || sheet.getAttribute('r:id');
    const relText = await readEntry('xl/_rels/workbook.xml.rels');
    if (!relText) fail('Die Tabellenblatt-Verknüpfung fehlt');
    const rels = xml(relText), relation = [...rels.getElementsByTagNameNS('*', 'Relationship')].find((item) => item.getAttribute('Id') === relationId);
    if (!relation) fail('Das erste Tabellenblatt wurde nicht gefunden');
    const sheetPath = relation.getAttribute('Target').split('/').reduce((parts, part) => {
      if (part === '..') parts.pop(); else if (part && part !== '.') parts.push(part);
      return parts;
    }, relation.getAttribute('Target').startsWith('/') ? [] : ['xl']).join('/');
    const sheetText = await readEntry(sheetPath);
    if (!sheetText) fail('Der Inhalt des Tabellenblatts fehlt');
    const stringsText = await readEntry('xl/sharedStrings.xml');
    const shared = stringsText ? [...xml(stringsText).getElementsByTagNameNS('*', 'si')].map((item) => item.textContent || '') : [];
    const cells = [...xml(sheetText).getElementsByTagNameNS('*', 'c')], rows = [], formulas = [];
    cells.forEach((cell) => {
      const match = /^\$?([A-Z]+)\$?(\d+)$/i.exec(cell.getAttribute('r') || '');
      if (!match) return;
      const column = colN(match[1].toUpperCase()) - 1, row = Number(match[2]) - 1;
      if (column >= COLS || row >= ROWS) return;
      rows[row] ||= [];
      const type = cell.getAttribute('t'), value = cell.getElementsByTagNameNS('*', 'v')[0]?.textContent ?? '';
      const expression = cell.getElementsByTagNameNS('*', 'f')[0]?.textContent;
      if (expression) formulas.push({ ref: match[1].toUpperCase() + match[2], expression, sheetName });
      if (type === 'inlineStr') rows[row][column] = `"${(cell.getElementsByTagNameNS('*', 'is')[0]?.textContent || '').replace(/"/g, '""')}"`;
      else if (type === 's') rows[row][column] = `"${(shared[Number(value)] ?? '').replace(/"/g, '""')}"`;
      else if (type === 'str' || type === 'e') rows[row][column] = `"${value.replace(/"/g, '""')}"`;
      else rows[row][column] = value;
    });
    return { rows, formulas };
  }
  const pick = (a) => { SC = a; $('ref').value = a; $('fx').value = S.cells[a] ?? ''; refresh(); };
  $('grid').addEventListener('click', (e) => { const td = e.target.closest('td[data-a]'); if (td) pick(td.dataset.a); });
  $('fx').onchange = (e) => {
    push();
    const v = e.target.value;
    v === '' ? delete S.cells[SC] : (S.cells[SC] = v);
    refresh();
  };
  $('bCellClear').onclick = () => { push(); delete S.cells[SC]; $('fx').value = ''; refresh(); };
  $('bCellRef').onclick = () => { const R = VP.getBoundingClientRect(), [x, y] = toWorld(R.left + R.width / 2, R.top + R.height / 2); addNode({ t: 'cell' }, x - 88, y - 20); };
  $('bCellGraph').onclick = () => { const v = $('fx').value; v[0] === '=' ? convert(v) : say('Die Zelle enthält keine Formel (beginnt mit =)'); };

  /* ---------- Start ---------- */
  let startupMode = 'einfach';
  try {
    const th = localStorage.getItem('dfw.theme');
    document.documentElement.dataset.theme = ({ dark: 'dark-blue', light: 'light-blue' })[th] || th || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark-blue' : 'light-blue');
    startupMode = localStorage.getItem(MODE_LS) || startupMode;
    currentProjectId = localStorage.getItem(PROJECT_ID_LS) || currentProjectId;
    const raw = localStorage.getItem(LS);
    if (raw) load(JSON.parse(raw));
  } catch (e) { S = fresh(); }
  document.querySelectorAll('[data-theme-choice]').forEach((choice) => {
    choice.setAttribute('aria-pressed', String(choice.dataset.themeChoice === document.documentElement.dataset.theme));
  });
  try { renderProjectsList(); } catch (e) { say('Projektliste konnte nicht geladen werden: ' + e.message); }
  window.addEventListener('beforeunload', save);
  window.addEventListener('resize', () => { later(); if ($('msg').textContent) positionMessage(); });
  syncFns(); setMode(startupMode, false); draw();
  if (fitAfterAutoTidy) { fit(); fitAfterAutoTidy = false; }
  pick('A1');
})();
