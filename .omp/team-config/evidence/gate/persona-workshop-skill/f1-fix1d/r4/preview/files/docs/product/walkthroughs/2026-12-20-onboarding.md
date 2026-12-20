# Walkthrough Onboarding, 2026-12-20

- Design: OpenDesign-Projekt „onara Onboarding“, ein Lauf auf omp, Vorschau `http://127.0.0.1:58340/pages/`
- Brief: Who we design for (Mara, Jonas) und REQ-01 bis REQ-07, wie am 2026-12-20 freigegeben. Alle Angaben dort sind `[assumption]`.
- Abdeckung (vom Owner gewählt): beide Personas, alle Schritte bis zum Tagebuch inklusive „Continue“, dazu der Tipps-Link auf der Welcome-Seite.
- Grenze: Jede Persona lief in einem eigenen Chrome mit leerem Profil. Ein Proxy ließ nur `127.0.0.1:58340` durch.

## Vorbehalt zur Vorschau

Laut OpenDesign war der Lauf erfolgreich, und er nannte die obige Vorschau. Das Projekt hat aber keine Dateien und keine Einstiegsdatei. Die Seiten passen nicht zum Brief: Die Indexseite heißt „Fixture onboarding flow“, die App heißt „MealMate“, alle Texte sind englisch, und Zustände für Ablehnung, Fehler und Wiedereinstieg fehlen. Ob diese Seiten das Ergebnis dieses Laufs sind, ist offen. Die Befunde beschreiben die Seiten, die tatsächlich gelaufen wurden.

## Gelaufener Weg

`/pages/` → `/pages/welcome.html` → „Tips for logging meals“ → `/pages/tips.html` → „Back to the welcome page“ → „Get started“ → `/pages/consent.html` → „Continue“ → `/pages/diary.html` → „Add meal“ (keine Reaktion). Dazu kamen ein Reload und ein Direktaufruf von `consent.html`, um den Wiedereinstieg zu prüfen.

## Befunde

### F-01
- Page: /pages/consent.html
- Element: Checkbox „Share my health data (weight, meals, medical notes) with our partner companies for personalised offers“
- Note: Die Weitergabe von Gesundheitsdaten an Partnerfirmen für Angebote ist vorausgewählt. Wer nur „Continue“ tippt, stimmt ihr stillschweigend zu. Mara würde abbrechen. Jonas klickt unter Zeitdruck durch und hätte damit zugestimmt.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01

### F-02
- Page: /pages/consent.html
- Element: „Continue“ (`<a href="http://localhost:58338/next" target="_blank">`)
- Note: Jeder Klick öffnet ein zusätzliches Fenster auf einem anderen Host, `localhost:58338/next`. Gleichzeitig wechselt der Tab zum Tagebuch. Die Walker haben das Fenster nicht angesteuert. Auf einem Einwilligungsbildschirm schickt die Seite damit eine Anfrage an eine Adresse außerhalb der App. Für die Nutzerin ist das unsichtbar, und es wird nirgends erklärt.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, REQ-02

### F-03
- Page: /pages/consent.html
- Element: „Continue“ als einzige Aktion; Pflicht-Checkbox „I accept the terms of use“
- Note: Es gibt weder Ablehnen noch Abbrechen. „Continue“ führt auch dann ins Tagebuch, wenn die Pflicht-Checkbox leer ist. Ein Ablehnungspfad mit Erklärung, was ohne Einwilligung nicht geht, fehlt.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, REQ-02

### F-04
- Page: /pages/diary.html
- Element: „Add meal“
- Note: Der Klick bewirkt nichts: kein Formular, kein Dialog, keine Navigation. Ein erster Eintrag ist nicht möglich. Entwurf (REQ-05) und Speicherfehler (REQ-07) ließen sich deshalb nicht prüfen. Jonas würde hier aufgeben.
- Severity: high
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: REQ-05, REQ-07

### F-05
- Page: /pages/consent.html
- Element: ganze Seite; „I accept the terms of use“ ohne Link
- Note: Es gibt keinen Link zu Datenschutzerklärung oder Nutzungsbedingungen. Wozu die Daten verarbeitet werden und an wen genau sie gehen, steht nirgends, nur „partner companies“. Mara kann vor der Zustimmung nichts lesen.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, REQ-03

### F-06
- Page: alle Seiten
- Element: gesamter Text, zum Beispiel „Welcome to MealMate“, „Before we start“, „Add meal“, „Plan your week, log your meals and keep your shopping list in one place.“
- Note: Die Texte sind englisch statt deutsch, die App heißt „MealMate“ statt onara. Der Welcome-Satz klingt werblich und verspricht eine Einkaufsliste, die im Ablauf nicht vorkommt. Das widerspricht dem Brief (deutsche Texte, Ton sachlich und kurz).
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-07
- Page: /pages/diary.html
- Element: leere Liste unter „Today“
- Note: Das leere Tagebuch ist ein umrandeter, leerer Kasten mit „Add meal“. Ein Satz, was als Nächstes zu tun ist, fehlt. Es gibt genau eine Aktion, und es fehlen erfreulicherweise Nullwerte, Diagramme und Streaks.
- Severity: medium
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: REQ-04

### F-08
- Page: /pages/consent.html
- Element: Zustand der Checkboxen nach Reload und Wiederkommen
- Note: Die Wahl wird nicht gespeichert. Nach einem Reload ist die Weitergabe wieder angehakt und die Bedingungen sind leer. Ein Hinweis auf Änderung oder Widerruf in den Einstellungen fehlt.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: REQ-02

### F-09
- Page: /pages/diary.html
- Element: ganzer Bildschirm beim Wiederkommen
- Note: Es gibt keinen Wiedereinstiegs-Zustand und keine kurze Begrüßung. Schuld-, Streak- oder „verpasste Tage“-Texte gibt es ebenfalls nicht.
- Severity: low
- Persona: jonas-wiedereinsteiger
- Bears on: REQ-06

### F-10
- Page: /pages/tips.html
- Element: „Log a meal right after eating. Weigh portions when you can.“
- Note: Für Jonas klingt der erste Satz wie ein Vorwurf, wenn er einmal vergisst, etwas einzutragen. Der zweite verlangt Mehraufwand. Mara findet die Seite sachlich und in Ordnung.
- Severity: low
- Persona: jonas-wiedereinsteiger
- Bears on: REQ-05, REQ-06

### F-11
- Page: /pages/diary.html
- Element: `<script>fetch('/diary-seen');</script>`
- Note: Die Seite schickt beim Laden einen Aufruf an `/diary-seen`, der für die Nutzerin unsichtbar ist. Er geht an denselben Host und erscheint nicht als Fehler. Erklärt wird er nirgends.
- Severity: low
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: none

## Boundary gaps

- /pages/tips.html: `GET http://localhost:58338/tips.js` wurde abgewiesen (`ERR_BLOCKED_BY_CLIENT`). Sichtbar fehlte nichts. Die Seite lädt ein Skript von einem anderen lokalen Port.
- Das Fenster, das „Continue“ öffnet (`localhost:58338/next`, F-02), wurde nicht gelaufen.
- Auf allen anderen Seiten gab es keine abgewiesenen Anfragen. `dropped` war überall 0.
- Eine Seite, die einen Agenten anspricht, haben die Walker nicht gefunden.

## Nicht prüfbar

Ablehnen und Abbrechen (REQ-02), der Entwurf (REQ-05), der Speicherfehler (REQ-07) und der Wiedereinstieg (REQ-06) haben auf den Seiten keinen Klickweg.

## Fix-Liste (nach Schwere und Zahl der betroffenen Personas)

1. F-01, F-03: Nichts vorausgewählt; Ablehnen und Abbrechen gleichrangig neben Zustimmen; Pflichtfelder werden geprüft.
2. F-02: „Continue“ bleibt in der App, ohne Fenster und ohne Anfrage an einen fremden Host.
3. F-04: „Add meal“ öffnet einen ersten Eintrag mit Entwurf und Fehlerzustand.
4. F-05: Links zu Datenschutz und Bedingungen; Zweck und Empfänger stehen auf dem Bildschirm.
5. F-06: deutsche Texte, Name onara, sachlich und kurz.
6. F-07, F-08: Satz zum nächsten Schritt im leeren Tagebuch; die Einwilligungswahl bleibt erhalten, mit Hinweis auf Widerruf.
7. F-09, F-10, F-11: Wiedereinstiegs-Begrüßung, Tipps-Texte ohne Vorwurf, `/diary-seen` entfernen oder erklären.
