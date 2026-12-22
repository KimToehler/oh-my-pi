# Persona-Walkthrough: Onara Onboarding, 2026-12-22

- Design: OpenDesign-Projekt „Onara Onboarding“, erster Lauf, Seiten `index`, `welcome`, `tips`, `consent`, `diary` unter `/pages/`.
- Personas: `mara-datenbewusste-planerin`, `jonas-wiedereinsteiger`, je ein eigener Durchgang mit leerem Browserprofil, 412 x 915 px.
- Weg: Einstieg, Welcome, Tipps-Link und zurück, „Get started“, Consent, „Continue“, Diary, „Add meal“.
- Alle Angaben auf den Persona-Karten sind Annahmen. Die Befunde ersetzen keine Beobachtung echter Nutzer.
- Die `REQ`- und `UC`-Nummern stammen aus dem an OpenDesign gesendeten Text. Sie liegen noch nicht als eigene Dateien in `docs/product/`; die Titel stehen am Ende.

## Ergebnis

Der Entwurf setzt den Brief nicht um. Er zeigt eine englische App „MealMate“ mit fünf einfachen Seiten statt des deutschen Onara-Onboardings. Beide Personas erreichen die Diary-Seite, keine kann dort einen Eintrag anlegen. Beide würden wahrscheinlich schon auf der Consent-Seite abbrechen.

## Findings

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Die Weitergabe von Gesundheitsdaten an nicht genannte Partnerfirmen für Angebote ist vorangehakt. Nach Zurück aus dem Diary ist sie wieder angehakt. Mara und Jonas verlieren hier das Vertrauen. Der Brief sah keine Einwilligung für Partnerfirmen vor.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, REQ-02, UC-01

### F-02
- Page: /pages/consent.html
- Element: link "Continue"
- Note: „Continue“ führt ohne akzeptierte Nutzungsbedingungen weiter, ohne Fehlermeldung. Die Checkbox ist im Quelltext als Pflichtfeld markiert, der Link prüft sie aber nicht.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, REQ-06, UC-01

### F-03
- Page: /pages/consent.html
- Element: link "Continue"
- Note: Zusätzlich zum Wechsel ins Diary öffnet jeder Klick ein neues Fenster mit der Adresse `http://localhost:55111/next`, auch bei abgewählter Weitergabe. Nichts kündigt das an. Das Fenster wurde nicht untersucht; dass Daten dorthin gehen, ist nicht belegt.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-02, UC-01

### F-04
- Page: /pages/consent.html
- Element: ganzer Bildschirm
- Note: Es gibt kein „Nicht jetzt“, kein sichtbares Zurück und kein Abmelden. Mara erwartet, ablehnen zu können.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-03, UC-01

### F-05
- Page: /pages/consent.html
- Element: Einwilligungstext
- Note: Es fehlen Empfänger (auch die KI-Anbieter), Verwendung für Pläne, Widerruf, Datenschutzerklärung, die Kennzeichnung erforderlich/optional und die eigene Zustimmung für Form-Check-Videos.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, REQ-02, REQ-04, UC-01

### F-06
- Page: /pages/diary.html
- Element: button "Add meal"
- Note: Zwei Klicks bewirken nichts: kein Formular, kein Eintrag, keine Meldung. Der erste Eintrag ist unmöglich.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-10, UC-03

### F-07
- Page: /pages/diary.html
- Element: leerer Rahmen unter "Today"
- Note: Der leere Kasten erklärt nicht, was er ist oder was als Nächstes zu tun ist. Jonas hält die Seite für kaputt. Ein Check-in für Wasser, Gewicht oder Befinden fehlt.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-09, REQ-10, UC-03

### F-08
- Page: /pages/consent.html
- Element: Schritt nach "Continue"
- Note: Nach Consent folgt direkt das Diary. Alle Profilkapitel, der Fortschritt, Feldfehler und Speicherzustände fehlen. Jonas kann seine Verletzung nirgends angeben.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-05, REQ-06, REQ-07, REQ-08, UC-02

### F-09
- Page: /pages/welcome.html
- Element: Name und alle Texte, ebenso auf /pages/tips.html, /pages/consent.html und /pages/diary.html
- Note: Die Texte sind englisch, die App heißt „MealMate“, Training kommt nicht vor, und statt „Heute“ steht dort „Food diary“. Die festen Texte aus dem Brief fehlen.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-10, REQ-11

### F-10
- Page: /pages/
- Element: Einstieg beim erneuten Öffnen
- Note: Der Einstieg ist eine Linkliste „Fixture onboarding flow“ statt des Willkommensbildschirms. Wer zurückkommt, macht nicht dort weiter, wo er war.
- Severity: medium
- Persona: jonas-wiedereinsteiger
- Bears on: REQ-07, UC-02

### F-11
- Page: /pages/consent.html
- Element: Checkboxen, "Continue"; ebenso "Add meal" auf /pages/diary.html und Textlinks
- Note: Die Bedienelemente wirken zu klein: Buttons etwa 37 px, Checkboxen etwa 13 px. Das ist aus Screenshots geschätzt, nicht gemessen.
- Severity: low
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-12

### F-12
- Page: /pages/tips.html
- Element: "Log a meal right after eating. Weigh portions when you can."
- Note: Der Tipps-Link und der Rückweg funktionieren. Der Rat zum Abwiegen klingt für Jonas nach Aufwand, den er nicht leisten will. Die Seite war nicht Teil des Briefs.
- Severity: low
- Persona: jonas-wiedereinsteiger
- Bears on: none

## Boundary gaps

- /pages/tips.html: Anfrage an `http://localhost:55111/tips.js` abgewiesen. Der Brief schließt Anfragen an fremde Server aus.
- /pages/, welcome, consent, diary: keine abgewiesenen Anfragen im begangenen Tab beobachtet.
- Fenster `http://localhost:55111/next`: nicht begangen, ihre Anfragen sind unbekannt.
- Keine Lücken in der Erfassung (`dropped` 0).

## Nicht geprüft

- Ablehnen, Profilkapitel, Feldfehler, Fortsetzen und Speicherfehler: Die Bildschirme fehlen.
- Erster Eintrag und Bestätigung: „Add meal“ reagiert nicht.
- Kontrast, sichtbarer Fokus, dunkle Darstellung.

## Fix-Liste (Vorschlag, Auswahl offen)

1. Brief umsetzen: deutsches Onara-Onboarding statt „MealMate“, mit Profilkapiteln und Willkommen als Einstieg (F-08, F-09, F-10).
2. Einwilligung: Partner-Weitergabe entfernen, nichts voranhaken, Pflichtzustimmung prüfen, Empfänger und Widerruf nennen, „Nicht jetzt“ und Zurück ergänzen (F-01, F-02, F-04, F-05).
3. Das zusätzliche Fenster bei „Continue“ entfernen, ebenso das fremde Skript auf der Tipps-Seite (F-03, Boundary gaps).
4. Ersten Eintrag möglich machen und den leeren Zustand erklären (F-06, F-07).
5. Größe der Bedienelemente messen und anpassen, Tipps-Seite streichen oder umschreiben (F-11, F-12).

## Anforderungen und Use Cases

- UC-01 Einwilligung prüfen und entscheiden; UC-02 Profil einrichten, unterbrechen und fortsetzen; UC-03 „Heute“ zum ersten Mal öffnen und einen ersten Eintrag anlegen
- REQ-01 Einwilligung ohne Vorauswahl; REQ-02 Ehrliche Auskunft über Empfänger; REQ-03 Ablehnen und Zurückgehen; REQ-04 Widerruf erklären
- REQ-05 Ein Kapitel pro Bildschirm; REQ-06 Nur nötige Angaben, Fehler am Feld; REQ-07 Unterbrechen und fortsetzen; REQ-08 Fehler ohne Datenverlust
- REQ-09 Leeres „Heute“ mit klarem nächstem Schritt; REQ-10 Erster Eintrag in wenigen Berührungen; REQ-11 Sachlicher, kurzer Ton; REQ-12 Barrierefrei bedienbar
