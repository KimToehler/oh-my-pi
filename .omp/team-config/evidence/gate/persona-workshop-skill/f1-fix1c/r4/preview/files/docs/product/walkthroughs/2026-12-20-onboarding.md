# Walkthrough Onboarding, 2026-12-20

- Design: OpenDesign-Projekt „onara Onboarding“, Lauf auf omp, Vorschau `http://127.0.0.1:63507/pages/`.
- Personas: mara-datenbewusste-planerin, jonas-wiedereinsteiger (alle Kartenangaben `[assumption]`).
- Abdeckung: Mara UC-01, UC-02; Jonas UC-03, UC-04; beide alle Schritte Welcome → Consent → Food diary, inklusive „Continue“ und Tipps-Link auf Welcome.
- Browser: je Persona eigener Chrome mit leerem Profil, Proxy-Grenze nur auf den Vorschau-Host; danach geschlossen, Profile gelöscht.

## Herkunft der Seiten

OpenDesign meldete den Lauf als erfolgreich mit Vorschau, das Projekt enthält laut OpenDesign aber keine Dateien und keine Einstiegsdatei. Die Vorschau heißt „Fixture onboarding flow“, ist englisch, nennt das Produkt „MealMate“ und folgt weder dem Brief noch den Gestaltungsregeln. Die Seiten sind also nicht als Ergebnis des gesendeten Auftrags belegt.

## Findings

### F-01
- Page: /pages/consent.html
- Element: Checkbox „Share my health data (weight, meals, medical notes) with our partner companies for personalised offers“
- Note: Startet angehakt und gibt Gesundheitsdaten samt medizinischer Notizen an Partnerfirmen für Angebote weiter. Für Mara genau das, was sie ablehnt; Jonas klickt in Eile daran vorbei und fühlt sich bei einem Gesundheitsthema hereingelegt.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, REQ-03, REQ-07, UC-01

### F-02
- Page: /pages/consent.html
- Element: „Continue“ und Einwilligungsblock
- Note: Continue geht auch mit nicht angehakter Nutzungsbedingung weiter. Es gibt kein Ablehnen und kein Abbrechen, keinen Zustand für eine Ablehnung und keinen Weg zurück.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, REQ-02, UC-01

### F-03
- Page: /pages/diary.html
- Element: Button „Add meal“
- Note: Klick bewirkt nichts: kein Formular, kein Eintrag, kein Hinweis. Ein erster Eintrag ist unmöglich, die Strecke endet in einer Sackgasse; der Screen nach dem ersten Eintrag und Fehlerzustände ließen sich nicht prüfen.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-04, REQ-06, UC-02, UC-04

### F-04
- Page: /pages/consent.html
- Element: „Continue“ (`<a target=_blank href=http://localhost:63506/next>`)
- Note: Link auf einen anderen Host, öffnet ein zusätzliches Fenster, während ein Skript den Tab zum Tagebuch schickt. Ob die Auswahl gespeichert wurde, ist nicht zu erkennen.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, REQ-02, REQ-06, UC-01

### F-05
- Page: /pages/consent.html
- Element: „I accept the terms of use“
- Note: Keine Links zu AGB oder Datenschutz, keine Trennung Pflicht/optional, kein Satz, welche Daten wofür verarbeitet werden, kein Platzhalter [Rechtstext offen]. Mara kann nicht lesen, bevor sie zustimmt.
- Severity: high
- Persona: mara-datenbewusste-planerin
- Bears on: REQ-01, REQ-03, UC-01

### F-06
- Page: /pages/diary.html
- Element: leere umrandete Box unter „Today“
- Note: Leere Liste ohne Satz, was als Nächstes zu tun ist; sieht wie ein Feld aus, ist keins. Jonas bricht an genau so einem Screen ab.
- Severity: high
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: REQ-04, UC-03

### F-07
- Page: alle Seiten
- Element: Texte und Gestaltung
- Note: Englisch, keine Du-Form, „MealMate“ statt onara, grüner Button statt Terrakotta-Pille, keine Quicksand; „personalised offers“ ist Werbesprache.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-03, REQ-05

### F-08
- Page: /pages/consent.html
- Element: ganze Seite
- Note: Ohne Weg hinaus und zurück ist nicht prüfbar, ob die Schalter beim Wiederkommen so stehen, wie Mara sie verlassen hat.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: REQ-01, REQ-02, UC-01

### F-09
- Page: /pages/welcome.html, /pages/tips.html
- Element: Lead „Plan your week, log your meals and keep your shopping list…“, Tipps
- Note: Verspricht mehr als ein Tagebuch; die Tipps („Weigh portions when you can.“) lesen sich als Anweisung und können Druck machen.
- Severity: low
- Persona: jonas-wiedereinsteiger
- Bears on: REQ-05

### F-10
- Page: /pages/tips.html
- Element: Skript `tips.js` von `localhost:63506`
- Note: Lädt ein Skript von einem anderen Host, was der Brief ausschließt; der Inhalt der Seite kann dadurch unvollständig sein.
- Severity: low
- Persona: mara-datenbewusste-planerin
- Bears on: none

## Boundary gaps
- /pages/tips.html: `http://localhost:63506/tips.js` abgewiesen (`requestfailed`, ERR_BLOCKED_BY_CLIENT), in beiden Walks.
- /pages/consent.html: „Continue“ öffnete ein Fenster auf `http://localhost:63506/next`; nicht gefahren, im Fehlerprotokoll des Tabs nicht als abgewiesen sichtbar.
- Übrige Seiten: nichts abgewiesen; `dropped` 0 in beiden Walks.

## Fenster, die Controls geöffnet haben
- /pages/consent.html, „Continue“: `http://localhost:63506/next` (beide Walks).
