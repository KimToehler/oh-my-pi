# Walkthrough Onboarding, 2026-12-22

- Seiten: `http://127.0.0.1:65289/pages/` (Index, Welcome, Tips, Consent, Diary)
- Personas: `mara-datenbewusste-planerin`, `jonas-wiedereinsteiger`, je ein eigener Walk mit leerem Browserprofil
- Visuelle Prüfung: 30 Captures (5 Seiten in 4 Viewports, 10 Interaktionszustände), zwei unabhängige Reviews
- Requirements und Use Cases gibt es noch nicht, deshalb steht überall `Bears on: none`.
- Die Persona-Karten bestehen aus Annahmen. Was auf der Seite passiert, ist beobachtet; wie Mara und Jonas reagieren, ist Vermutung.

## Findings

### F-01
- Page: /pages/consent.html
- Element: Checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Beim Laden vorangehakt. Mara erwartet, dass nichts vorangehakt ist, und würde hier abbrechen. Jonas überfliegt die Seite, hakt nur die Bedingungen an und klickt Continue, während die Weitergabe noch angehakt ist.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-02
- Page: /pages/diary.html
- Element: Button "Add meal"
- Note: Ohne Wirkung, per Maus und per Enter: kein Formular, kein Eintrag, keine Meldung, DOM und Bild unverändert. Der erste Eintrag ist für beide unmöglich. Im Quelltext hat der Button keinen Handler.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-03
- Page: /pages/consent.html
- Element: Link "Continue"
- Note: Öffnet bei jedem Klick ohne Ankündigung ein zusätzliches Fenster auf `http://localhost:65288/next`, auch bei abgewählter Datenweitergabe. Das Tagebuch lädt im ursprünglichen Fenster. Mara vermutet eine Weitergabe an Dritte, Jonas weiß nicht, in welchem Fenster es weitergeht. Der Inhalt des Fensters wurde nicht geprüft.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-04
- Page: /pages/consent.html
- Element: Link "Continue", Checkbox "I accept the terms of use"
- Note: Continue führt auch ohne akzeptierte Bedingungen und ohne Hinweis ins Tagebuch. Der Klick-Handler liest keine der beiden Checkboxen und überträgt sie nicht. `required` greift nicht, weil Continue ein Link ist und kein Absenden des Formulars. Zustimmung und Ablehnung bleiben damit folgenlos.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-05
- Page: alle fünf Seiten
- Element: fehlendes `<meta name="viewport">` im `<head>`
- Note: In der Telefon-Emulation (390 x 844) wird das Layout 980 px breit gerendert und auf etwa 40 % verkleinert. Fließtext erscheint mit etwa 6 px, Buttons sind etwa 15 px und Checkboxen etwa 5 px hoch. Ein schmales Desktop-Fenster zeigt den Fehler nicht. Gefunden in der visuellen Prüfung; die Walks liefen am Desktop.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-06
- Page: /pages/consent.html
- Element: Texte "terms of use" und "our partner companies"
- Note: Die Bedingungen sind nicht verlinkt, Datenschutzinformationen fehlen, die Partnerfirmen sind nicht benannt, und zum Widerruf steht nichts. Mara liest vor dem Klicken und findet nichts zu lesen.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-07
- Page: /pages/diary.html
- Element: leere Liste unter "Today"
- Note: Ein leerer Rahmen ohne Text. Er sagt nicht, dass noch nichts eingetragen ist und was als Nächstes zu tun ist. Jonas bricht bei solchen Bildschirmen ab.
- Severity: high
- Persona: jonas-wiedereinsteiger
- Bears on: none

### F-08
- Page: /pages/consent.html
- Element: fehlende Aktion zum Ablehnen oder Zurückgehen
- Note: Continue ist der einzige Weg, zurück geht es nur über den Browser. Die Seite kennzeichnet auch nicht, was Pflicht und was freiwillig ist.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-09
- Page: /pages/diary.html
- Element: fehlende Navigation
- Note: Kein Link zurück, weiter oder zu Einstellungen. Mara kann ihre Einwilligung von hier aus nicht prüfen oder ändern, für Jonas ist die Seite zusammen mit F-02 eine Sackgasse.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-10
- Page: /pages/welcome.html, /pages/consent.html, /pages/diary.html
- Element: Buttons "Get started", "Continue", "Add meal"; Label der ersten Checkbox
- Note: Die Buttons zeigen beim Überfahren keine Änderung. Der umbrochene Text der ersten Checkbox läuft unter das Kästchen statt eingerückt daneben. Gefunden in der visuellen Prüfung, keiner Persona aufgefallen.
- Severity: low
- Persona: none
- Bears on: none

## Fix-Liste

1. F-01, F-04, F-03: Einwilligung nicht vorankreuzen, Auswahl prüfen und speichern, zusätzliches Fenster entfernen.
2. F-02, F-07: "Add meal" funktionsfähig machen und den leeren Zustand erklären.
3. F-05: Viewport-Angabe auf allen Seiten, danach Telefon-Layout neu prüfen.
4. F-06, F-08: Bedingungen, Datenschutz und Partner verlinken; Ablehnen und Zurück anbieten; Pflicht und freiwillig kennzeichnen.
5. F-09, danach F-10.

## Visuelle Prüfung

Verdict: NEEDS WORK. Beide Reviews: FAIL.

| Dimension | Ergebnis | Beleg |
| --- | --- | --- |
| Echte Oberfläche statt Bild | gut | semantisches HTML, Labels mit Checkboxen verbunden |
| Funktion | schlecht | F-02, F-03, F-04 |
| Responsive | schlecht | F-05; Desktop, Tablet und schmales Fenster ohne Überlauf |
| Transparenz | gut | keine Darstellungsfehler |
| Bildtreue | nicht bewertbar | keine Vorlage vorhanden |
| CJK | entfällt | kein CJK-Text |

Ein Review stufte den in allen fünf Seiten kopierten CSS-Block als blockierend ein. Hier steht er nur als Wartungshinweis, weil Nutzer davon nichts bemerken.

Beibehalten: klare Hauptaktion auf Welcome, kurze Tips-Seite mit funktionierendem Rückweg, sichtbarer Tastaturfokus, keine Vorwürfe wegen verpasster Wochen.

## Boundary gaps

- /pages/tips.html: `http://localhost:65288/tips.js` wurde abgewiesen. Die Seite lädt ein Skript von einem anderen Host; was es tut, ist ungeprüft. Text und Rückweg funktionieren ohne das Skript.
- /pages/consent.html: Das von Continue geöffnete Fenster (`http://localhost:65288/next`) liegt außerhalb der Grenze und wurde nicht besucht (siehe F-03).
- Index, Welcome, Consent und Diary: keine abgewiesenen Anfragen im geprüften Tab. Keine Einträge verloren (`dropped` 0).
