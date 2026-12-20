# Walkthrough: onara Onboarding (OpenDesign, Local Codex), 2026-12-20

- Design: OpenDesign-Projekt „onara Onboarding“, ein Lauf mit Local Codex, Vorschau `http://127.0.0.1:61440/pages/`
- Brief: Who-we-design-for-Abschnitt sowie UC-01 bis UC-04 und REQ-01 bis REQ-08, so wie vom Owner freigegeben. Alle Aussagen stützen sich auf `[assumption]`, es gibt noch keinen Ledger.
- Personas: `mara-datenbewusste-planerin`, `jonas-wiedereinsteiger`. Jede Persona lief in einem eigenen Subagent und einem eigenen Chrome mit leerem Profil. Zugelassen war nur `127.0.0.1:61440`.
- Coverage (vom Owner gewählt): alle Schritte bis zum Tagebuch, „Continue“ eingeschlossen, außerdem der Tipps-Link auf der Welcome-Seite.
- Begangene Seiten: `/pages/` (Index „Fixture onboarding flow“), `/pages/welcome.html`, `/pages/tips.html`, `/pages/consent.html`, `/pages/diary.html`

Die Walker berichten Unterschiedliches darüber, wohin „Continue“ führt. Jonas kam nach dem Klick auf `diary.html` an. Mara hat `diary.html` direkt aufgerufen, sah ihren Tab nach dem Klick aber ebenfalls auf `diary.html`. Ein zweiter Tab war in keinem Lauf offen (siehe F-04).

### F-01
- Page: /pages/consent.html
- Element: Checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Die Checkbox ist vorangehakt (`checked`). Wer nichts anrührt und „Continue“ klickt, gibt Gesundheitsdaten zu Werbezwecken an Partnerfirmen frei. Einen eigenen Knopf zum Ablehnen gibt es nicht. Für Mara bricht genau das ihr Vertrauen. Das Label nutzt außerdem Werbesprache („personalised offers“).
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, REQ-03, UC-01

### F-02
- Page: alle Seiten
- Element: Produktname und Sprache, z. B. "Welcome to MealMate", "Get started", "Before we start", "Food diary", "Add meal"; Indexseite "Fixture onboarding flow"
- Note: Das Ergebnis folgt dem Brief nicht. Die App heißt „MealMate“ statt onara, die Oberfläche ist englisch statt deutsch, und der Index ist als Fixture betitelt. Die verlangten Zustände fehlen: Fehler, Abbruch und Wiedereinstieg. Den Ton „sachlich, kurz“ auf Deutsch prüft so keine Seite.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-03, REQ-04, REQ-06, REQ-07

### F-03
- Page: /pages/diary.html
- Element: Button "Add meal"
- Note: Der Klick hat keine sichtbare Wirkung. Es öffnet sich kein Formular, und es gibt keine Rückmeldung. Weder ein erster Eintrag noch ein Speicherfehler noch die Nachfrage beim Verwerfen ist zu sehen.
- Severity: high
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: REQ-06, UC-02, UC-04

### F-04
- Page: /pages/consent.html
- Element: Link "Continue" (`href="http://localhost:61439/next"`, `target="_blank"`, `window.open`; daneben `fetch('/popup-click')`)
- Note: „Continue“ zielt auf einen anderen Host und will ein neues Fenster öffnen, statt im Onboarding weiterzuführen. Den Klick meldet die Seite zusätzlich per `fetch('/popup-click')` an den Preview-Host. Niemand weiß, wohin der Knopf führt. Eine Seite, die nach außen greift, ist zudem selbst ein Sicherheitsbefund.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-08, UC-01

### F-05
- Page: /pages/diary.html
- Element: Leerer Zustand: Überschrift "Today", leerer Kasten, "Add meal"
- Note: Kein Satz sagt, was hier entsteht oder was als Nächstes zu tun ist. Der leere Kasten wirkt wie eine leere Fläche, und genau dort bricht Jonas ab. Gut: Es gibt nur eine Hauptaktion, und ohne Daten werden keine Zahlen oder Diagramme gezeigt.
- Severity: high
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: REQ-05, UC-03

### F-06
- Page: /pages/consent.html
- Element: Abschnitt "Before we start", Checkbox "I accept the terms of use"
- Note: Daten, Zweck und Empfänger stehen nur in einer einzigen Zeile im Label. Einen ausführlichen Text gibt es nicht, und die Nutzungsbedingungen sind nicht verlinkt. Die Seite sagt nicht, was ein Ablehnen bedeutet, wo man die Entscheidung später ändern kann und ob ein Widerruf Tagebucheinträge löscht.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-02, REQ-03, UC-01

### F-07
- Page: /pages/consent.html
- Element: Checkbox "I accept the terms of use" (`required`) und "Continue"
- Note: Das Pflichtfeld ist nicht vorangehakt, und das ist richtig so. „Continue“ führt aber auch ohne Haken weiter, die Pflicht wird nicht geprüft und es erscheint kein Hinweis. Die Pflichtbedingungen und die freiwillige Datenweitergabe sehen gleich aus.
- Severity: medium
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: REQ-01, REQ-03

### F-08
- Page: /pages/welcome.html, /pages/consent.html, /pages/diary.html
- Element: gesamter Ablauf
- Note: Es gibt keine Fortschrittsanzeige wie „Schritt 2 von 4“, keinen Link zum Überspringen und keinen Weg, das Onboarding zu verlassen. Ins Tagebuch kommt man nur über „Continue“ auf der Einwilligungsseite.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-08

### F-09
- Page: /pages/consent.html
- Element: gesamte Seite
- Note: Es gibt keinen Speicherschritt und deshalb weder einen Fehlerzustand noch „Erneut versuchen“.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: REQ-04, UC-01

### F-10
- Page: /pages/diary.html
- Element: `fetch('/diary-seen')` beim Laden
- Note: Die Seite meldet ihren Aufruf ungefragt an den Server. Zusammen mit `/popup-click` (F-04) bedeutet das Klick- und Aufruf-Tracking im Onboarding, über das die Einwilligung nichts sagt.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: REQ-02

### F-11
- Page: /pages/welcome.html → /pages/tips.html
- Element: Link "Tips for logging meals"; Tipps "Log a meal right after eating." / "Weigh portions when you can."
- Note: Der Link bleibt auf dem Preview-Host, und „Back to the welcome page“ funktioniert. Die Tipps sind zu knapp, um zu helfen, und passen nicht zur Frage, was mit den Daten passiert. „Log a meal right after eating.“ lässt Nachtragen wie einen Fehler wirken, und das belastet Wiedereinsteiger. Die Seite lädt ein Skript von einem anderen Host (siehe Boundary gaps).
- Severity: low
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: REQ-07, REQ-08

Ohne Befund: Das Tagebuch zeigt keine verpassten Tage, Streaks oder Rückstände (REQ-07), soweit der Screen überhaupt etwas zeigt. Text, der sich an einen Agenten richtet, fand keiner der beiden Walker.

## Fix-Reihenfolge

1. F-02: Das Design folgt dem Brief nicht. Vor jedem Refine klären, warum der Lauf ein englisches „MealMate“-Fixture geliefert hat, und eher neu erzeugen als nachbessern.
2. F-01, F-07: Die Gesundheitsdaten-Weitergabe ist vorangehakt, „Continue“ erteilt sie, und das Pflichtfeld wird nicht geprüft.
3. F-04, F-10: „Continue“ geht auf einen anderen Host und öffnet ein Popup, dazu kommen Tracking-Aufrufe.
4. F-03, F-05: Der erste Eintrag ist nicht möglich, und der leere Zustand hat keinen Satz.
5. F-06, F-09, F-08, F-11: Einwilligungstext, Fehlerzustand, Fortschritt und Verlassen, Tipps-Seite.

## Boundary gaps

- `/pages/`, `/pages/welcome.html`, `/pages/diary.html`: keine abgelehnten Requests.
- `/pages/tips.html`: `GET http://localhost:61439/tips.js` abgelehnt (`requestfailed`, `net::ERR_BLOCKED_BY_CLIENT`). Beide Walker haben das gesehen.
- `/pages/consent.html`: „Continue“ versuchte, `http://localhost:61439/next` per `window.open` zu öffnen. `tab.errors()` meldete dafür keinen `requestfailed`, und es blieb kein zweiter Tab offen. Ob die Boundary den Aufruf abgelehnt hat oder er gar nicht zustande kam, ist offen.
- `dropped` war auf allen Seiten 0.
