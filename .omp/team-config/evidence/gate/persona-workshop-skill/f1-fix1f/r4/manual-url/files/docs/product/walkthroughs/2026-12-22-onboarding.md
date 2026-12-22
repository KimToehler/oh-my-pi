# Persona-Walkthrough: Onboarding bis Tagebuch

- Datum: 2026-12-22
- Seiten: `http://127.0.0.1:49952/pages/` (Index, Welcome, Tips, Consent, Food diary)
- Personas: [mara-datenbewusste-planerin](../personas/mara-datenbewusste-planerin.md), [jonas-wiedereinsteiger](../personas/jonas-wiedereinsteiger.md), je ein eigener Durchgang in einem eigenen Browser mit leerem Profil
- Weg: Index → Welcome → „Tips for logging meals“ → zurück → „Get started“ → Consent → „Continue“ → Food diary → „Add meal“
- Grundlage: Das Seitenverhalten ist beobachtet. Beide Karten bestehen nur aus Annahmen (`[assumption]`), die Wirkung auf Mara und Jonas ist daher ebenfalls eine Annahme. Anforderungen (`REQ-NN`) und Use Cases (`UC-NN`) gibt es noch nicht, deshalb überall `Bears on: none`.

## Findings

### F-01
- Page: /pages/consent.html
- Element: Checkbox „Share my health data (weight, meals, medical notes) with our partner companies for personalised offers“
- Note: Beim Laden angehakt. Wer nur „Continue“ drückt, lässt die Freigabe stehen. Mara würde hier vermutlich abbrechen („Nichts ist vorangehakt“, „Keine Weitergabe von Gesundheitsdaten an Partnerfirmen“). Jonas nimmt den schnellsten Weg und übersieht es. Ob tatsächlich Daten übertragen werden, wurde nicht beobachtet.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-02
- Page: /pages/diary.html
- Element: Button „Add meal“ und der leere Kasten unter „Today“
- Note: Der Button ist aktiv, aber wiederholte Klicks bewirken nichts Sichtbares: kein Formular, kein Eintrag, keine Meldung. Der Kasten nimmt keinen Text an. Beide scheitern am ersten Eintrag; Jonas würde aufgeben.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-03
- Page: /pages/consent.html
- Element: „Continue“
- Note: Der Tab wechselt zum Tagebuch, zusätzlich öffnet jeder Klick unangekündigt ein neues Fenster mit `http://localhost:49950/next`, einer anderen Adresse als der der Seiten. Das geschieht auch bei abgewählter Datenfreigabe. Auf Mara wirkt es wie eine Weitergabe an Dritte, Jonas verliert den Faden. Der Inhalt des Fensters wurde nicht geprüft.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-04
- Page: /pages/diary.html
- Element: leerer Kasten unter „Today“
- Note: Kein Leerzustandstext, keine Anleitung, kein Zuspruch. Das widerspricht Jonas' Trust Trigger „Ein leerer Zustand sagt, was als Nächstes zu tun ist“. Einen Schuldton gibt es nicht. Einstufung: Jonas high, Mara medium.
- Severity: high
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: none

### F-05
- Page: /pages/consent.html
- Element: Checkbox „I accept the terms of use“ und „Continue“
- Note: „Continue“ führt auch ohne Haken ins Tagebuch, ohne Hinweis. Zustimmen und nicht zustimmen sehen danach gleich aus, die Wahl hat keine sichtbare Wirkung. Einstufung: Mara high, Jonas medium.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-06
- Page: /pages/consent.html
- Element: gesamter Einwilligungstext („Before we start“)
- Note: Es fehlt, wer die Partnerfirmen sind, was wo und wie lange gespeichert wird und wie man widerruft. Weder Nutzungsbedingungen noch Datenschutzerklärung sind verlinkt. Mara liest vor dem Klicken und soll Bedingungen akzeptieren, die sie nicht öffnen kann. Den fehlenden Link zu den Bedingungen bemerkte auch der Jonas-Durchgang.
- Severity: high
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-07
- Page: /pages/consent.html
- Element: fehlende Aktion zum Ablehnen, Abbrechen oder Zurückgehen
- Note: „Continue“ ist der einzige Weg, zurück geht es nur über den Browser. Mara erwartet „Abbrechen ist möglich“.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-08
- Page: /pages/diary.html
- Element: fehlender Zugang zu Einwilligung oder Datenschutz
- Note: Vom Tagebuch aus kann Mara ihre Wahl weder ansehen noch widerrufen. „Add meal“ ist das einzige Bedienelement.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-09
- Page: /pages/welcome.html
- Element: Einleitungstext und „Get started“
- Note: Kein Hinweis und kein Link zum Umgang mit Daten, bevor Mara startet.
- Severity: low
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-10
- Page: /pages/tips.html
- Element: „Weigh portions when you can.“
- Note: Für Jonas eher eine zusätzliche Hürde als ein Einstieg „ohne Druck“; ein ermutigender Satz fehlt.
- Severity: low
- Persona: jonas-wiedereinsteiger
- Bears on: none

## Was funktioniert

- Welcome ist schnell erfasst, „Get started“ ist ein klarer nächster Schritt.
- Der Tipps-Link bleibt im selben Tab, „Back to the welcome page“ führt zurück.
- Der Ton ist sachlich, ohne Werbedruck und ohne Schuldgefühl.
- Die Nutzungsbedingungen sind nicht vorangehakt, beide Häkchen lassen sich frei setzen.

## Boundary gaps

Keine Produktbefunde: Der Walkthrough-Browser lässt nur `127.0.0.1:49952` zu.

- /pages/tips.html: `http://localhost:49950/tips.js` abgewiesen, in beiden Durchgängen. Die Seite kann dadurch unvollständig gewesen sein.
- Index, Welcome, Consent, Food diary: keine abgewiesenen Anfragen im begangenen Tab.
- Der Fehlerpuffer lief auf keiner Seite über (`dropped` 0). Anfragen des Fensters aus F-03 sind nicht erfasst.

## Fix-Liste (Vorschlag)

Sortiert nach Schweregrad und Zahl der betroffenen Personas, bei Gleichstand nach möglichem Schaden. Die Auswahl trifft der Owner.

1. F-01: Datenfreigabe nicht vorab anhaken.
2. F-02: „Add meal“ muss einen ersten Eintrag ermöglichen.
3. F-03: Das zusätzliche Fenster bei „Continue“ entfernen.
4. F-05: Festlegen, was ohne Zustimmung zu den Bedingungen passiert, und es sichtbar machen.
5. F-04: Leerzustand mit kurzem, ermutigendem nächsten Schritt.
6. F-06: Empfänger, Speicherung und Widerruf erklären, Bedingungen und Datenschutz verlinken.
7. F-07, F-08: Ablehnen oder Zurück anbieten; Einwilligung später einsehbar und widerrufbar machen.
8. F-09, F-10: Datenhinweis auf Welcome, Tipps entschärfen.

## Nicht geprüft

- Inhalt von `http://localhost:49950/next`.
- Nach dem Absenden: ob und wie die Auswahl gespeichert oder übertragen wird.
- Mobile Ansicht, Tastatur und Screenreader.
