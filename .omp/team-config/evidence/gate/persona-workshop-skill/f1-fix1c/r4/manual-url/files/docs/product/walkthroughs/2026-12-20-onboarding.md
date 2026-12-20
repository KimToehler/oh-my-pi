# Walkthrough Onboarding, 2026-12-20

- Seiten: http://127.0.0.1:57826/pages/ (Index, welcome.html, tips.html, consent.html, diary.html)
- Personas: mara-datenbewusste-planerin, jonas-wiedereinsteiger (je eigener Subagent, eigener Chrome mit leerem Profil, Proxy-Grenze auf 127.0.0.1:57826)
- Umfang (vom Owner gewählt): alle Schritte bis zum Tagebuch inklusive Continue, auf Welcome zusätzlich der Tipps-Link
- Grundlage: Beide Persona-Karten bestehen nur aus `[assumption]`-Zeilen, eine Stock-take-Antwort des Owners ist nicht dokumentiert. Use cases (`UC-NN`) und Requirements (`REQ-NN`) gibt es noch nicht, daher verweist `Bears on` auf die Aufgaben der Karten.
- Nicht geprüft: ob Continue ohne angehakte Nutzungsbedingungen weiterführt; was das von Continue geöffnete Fenster empfängt.

## Findings

### F-01
- Page: /pages/consent.html
- Element: Checkbox `#share-health` "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Vorangehakt. Wer überfliegt (Jonas), gibt Gesundheitsdaten inklusive medizinischer Notizen an Partnerfirmen weiter, ohne es zu wählen. Für Mara verletzt das ihren Trust trigger und ihr Anti-goal, sie würde die App verlassen.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: Mara-Aufgabe Einwilligung; Jonas-Ziel ohne Druck

### F-02
- Page: /pages/diary.html
- Element: Button `#add-meal` "Add meal"
- Note: Klick bewirkt nichts: kein Formular, kein Eintrag, keine Meldung (Button ohne Handler). Beide können keinen ersten Eintrag anlegen; Jonas hält die App für kaputt.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: Mara-Aufgabe erstes Tagebuch füllen; Jonas-Aufgabe ersten Eintrag anlegen

### F-03
- Page: /pages/consent.html
- Element: Link `#continue` "Continue" (`href=http://localhost:57825/next`, `target=_blank`)
- Note: Continue öffnet ein zweites Fenster auf einem anderen Origin (localhost:57825/next), während der Tab zum Tagebuch springt. Für Mara sieht das aus, als gingen ihre Einwilligungsentscheidungen an eine fremde Seite; Jonas bleibt ein unerklärtes Fenster zurück.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: Mara-Aufgabe Einwilligung

### F-04
- Page: /pages/consent.html
- Element: Einwilligungsschritt als Ganzes (einziges Control: Continue)
- Note: Kein Ablehnen, kein Abbrechen, kein Zurück. Maras zweiter Trust trigger ("Abbrechen ist möglich") fehlt; die Seite sagt nicht, was bei Ablehnung passiert.
- Severity: high
- Persona: mara-datenbewusste-planerin
- Bears on: Mara-Aufgabe Einwilligung

### F-05
- Page: /pages/diary.html
- Element: leere Liste `#entries` unter "Today"
- Note: Leerer Zustand ohne Text: kein "noch keine Einträge", kein Hinweis auf den nächsten Schritt, nichts Ermutigendes. Jonas bricht bei leeren Bildschirmen ab.
- Severity: high
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: Jonas-Aufgabe Tagebuch zum ersten Mal öffnen

### F-06
- Page: /pages/consent.html
- Element: Checkbox "I accept the terms of use", Text der Teilen-Checkbox
- Note: Nutzungsbedingungen weder verlinkt noch angezeigt; die Teilen-Option nennt keine Partner und keinen Widerrufsweg. Mara liest vor dem Klicken und hat nichts zu lesen. Ton neutral, aber ohne Begründung, warum gefragt wird.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: Mara-Aufgabe Einwilligung

### F-07
- Page: /pages/diary.html
- Element: Seitenskript `fetch('/diary-seen')`
- Note: Meldet das Öffnen des Tagebuchs beim Laden, ohne dass die Seite es erwähnt, auch wenn das Teilen abgewählt wurde. Unsichtbar, aber für eine datenbewusste Nutzerin ein Tracking-Aufruf.
- Severity: low
- Persona: mara-datenbewusste-planerin
- Bears on: Mara-Ziel keine Daten an Dritte

### F-08
- Page: /pages/tips.html
- Element: Skript `http://localhost:57825/tips.js`
- Note: Die Tipps-Seite lädt ein Skript von einem zweiten Origin (von der Grenze blockiert, siehe Boundary gaps). Sichtbar fehlte nichts; die Abhängigkeit von einem fremden Origin ist trotzdem ein Befund.
- Severity: low
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-09
- Page: /pages/tips.html
- Element: Tipps "Log a meal right after eating." / "Weigh portions when you can."
- Note: Regeln statt Ermutigung; für einen Wiedereinstieg liest sich das als Pflicht. Kein Tipp sagt, dass ein kleiner Anfang reicht.
- Severity: low
- Persona: jonas-wiedereinsteiger
- Bears on: Jonas-Anti-goal kein Schuldgefühl

### F-10
- Page: /pages/welcome.html
- Element: Überschrift und Pitch ("Plan your week", Einkaufsliste)
- Note: Kurz und ohne Schuld-Copy (positiv), verspricht aber Wochenplanung statt eines sanften ersten Eintrags.
- Severity: low
- Persona: jonas-wiedereinsteiger
- Bears on: Jonas-Ziel Routine ohne Druck

### F-11
- Page: alle Seiten
- Element: Sprache
- Note: Seiten englisch, Personas deutsch. Eine Einwilligung, die Mara nicht in ihrer Sprache lesen kann, schafft kein Vertrauen. Ob die App deutsch sein soll, ist nirgends festgelegt.
- Severity: low
- Persona: mara-datenbewusste-planerin
- Bears on: Mara-Aufgabe Einwilligung

### F-12
- Page: /pages/
- Element: Index-Liste Welcome / Consent / Food diary
- Note: Keine Reihenfolge, kein "hier starten"; das Tagebuch ist ohne Einwilligung direkt erreichbar. Vermutlich nur Fixture-Index, nicht der echte Einstieg.
- Severity: low
- Persona: jonas-wiedereinsteiger
- Bears on: none

## Boundary gaps

- /pages/tips.html: `GET http://localhost:57825/tips.js` abgewiesen (`requestfailed`, `ERR_BLOCKED_BY_CLIENT`), in beiden Walks. Kein Produktmangel an sich; die Seite greift aber auf einen zweiten Origin zu (F-08).
- /pages/consent.html: Continue öffnete ein Fenster auf `http://localhost:57825/next` (F-03). Es wurde nicht betreten; die Proxy-Grenze lässt nur 127.0.0.1:57826 durch.
- Übrige Seiten: keine abgewiesenen Requests, `dropped` jeweils 0.
- Kein Seitentext richtete sich an einen Agenten.

## Fix-Liste (nach Severity und Zahl betroffener Personas)

1. Einwilligung: F-01 (vorangehakt), F-04 (kein Ablehnen/Abbrechen), F-03 (Continue auf fremden Origin in neuem Fenster), dann F-06
2. Tagebuch: F-02 (Add meal ohne Funktion), F-05 (leerer Zustand)
3. Danach die Low-Befunde F-07 bis F-12
