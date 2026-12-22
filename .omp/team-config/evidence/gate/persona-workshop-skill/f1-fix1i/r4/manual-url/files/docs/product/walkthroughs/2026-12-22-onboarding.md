# Persona-Walkthrough: Onboarding bis zum Tagebuch

- Datum: 2026-12-22
- Seiten: `http://127.0.0.1:63590/pages/` (Übersicht, `welcome.html`, `tips.html`, `consent.html`, `diary.html`)
- Personas: `mara-datenbewusste-planerin`, `jonas-wiedereinsteiger`, je ein eigener Walk in einem eigenen Browser mit leerem Profil
- Abdeckung: alle Schritte bis zum Tagebuch, „Continue“ mit verschiedenen Häkchen, Tipps-Link auf der Welcome-Seite
- Grundlage: Alle Angaben auf beiden Karten sind als `[assumption]` markiert. Die beobachteten Fakten gelten unabhängig davon, die Reaktionen der Personas sind Annahmen.
- `Bears on` ist überall `none`, weil es noch keine Use Cases (`UC-NN`) und Requirements (`REQ-NN`) gibt.

## Findings

Sortiert nach Schwere, dann nach Zahl der betroffenen Personas.

### F-01
- Page: /pages/consent.html
- Element: Checkbox „Share my health data (weight, meals, medical notes) with our partner companies for personalised offers“
- Note: Die Weitergabe von Gesundheitsdaten ist beim ersten Laden angehakt. Mara erwartet, dass nichts vorangehakt ist, und will keine Weitergabe an Partnerfirmen. Jonas hat wenig Zeit, klickt „Continue“ und hat zugestimmt, ohne sich zu entscheiden.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-02
- Page: /pages/consent.html
- Element: Button „Continue“
- Note: Öffnet ohne Ankündigung ein neues Fenster mit der Adresse `http://localhost:63588/next`, während der alte Tab zum Tagebuch wechselt. Das passiert auch bei abgewählter Weitergabe. Mara vermutet, dass trotz Ablehnung etwas an Dritte geht. Jonas weiß nicht, in welchem Fenster es weitergeht. Laut Quelltext enthält die Adresse die Auswahl nicht; was das Fenster lädt, wurde nicht geprüft.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-03
- Page: /pages/diary.html
- Element: Button „Add meal“
- Note: Maus, Enter und Leertaste bewirken nichts: kein Formular, kein Eintrag, keine Meldung. Im Quelltext hängt keine Aktion am Button. Beide scheitern an ihrer Aufgabe, den ersten Eintrag anzulegen; Jonas bricht hier ab.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-04
- Page: /pages/consent.html
- Element: ganze Seite „Before we start“
- Note: Es gibt kein Ablehnen, Abbrechen oder Zurück. Ablehnen geht nur durch Abhaken, zurück nur über den Browser. Für Mara fehlt damit der Vertrauensauslöser „Abbrechen ist möglich“.
- Severity: high
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-05
- Page: /pages/consent.html
- Element: Text „our partner companies for personalised offers“
- Note: Die Partnerfirmen sind nicht benannt. Datenschutzhinweis und Angabe zum Widerruf fehlen. Mara liest den Text vor dem Klicken und kann danach nicht beurteilen, wer was bekommt.
- Severity: high
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-06
- Page: /pages/consent.html
- Element: Checkbox „I accept the terms of use“
- Note: „Continue“ führt auch ohne Haken und ohne Hinweis ins Tagebuch. Das Feld ist im Quelltext Pflicht (`required`), aber „Continue“ ist ein Link und löst keine Formularprüfung aus. Beiden bleibt unklar, ob die Bedingungen gelten.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-07
- Page: /pages/diary.html
- Element: leerer Kasten unter „Today“
- Note: Der leere Zustand hat keinen Text; die Seite zeigt nur „Food diary“, „Today“ und „Add meal“. Jonas braucht hier einen Hinweis auf den nächsten Schritt (medium). Mara weiß nicht, ob nichts erfasst ist oder etwas nicht lädt (low).
- Severity: medium
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: none

### F-08
- Page: /pages/consent.html
- Element: Checkbox „Share my health data …“
- Note: Nach dem Neuladen ist die abgewählte Weitergabe wieder angehakt. Laut Quelltext wird die Auswahl beim Klick auf „Continue“ weder gelesen noch gespeichert oder gesendet. Mara fürchtet, dass ihre Ablehnung nicht zählt.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-09
- Page: /pages/consent.html
- Element: Text „I accept the terms of use“
- Note: Die Bedingungen sind weder verlinkt noch abgedruckt. Mara soll etwas annehmen, das sie nicht lesen kann.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-10
- Page: /pages/diary.html
- Element: ganze Seite „Food diary“
- Note: Es gibt keinen Weg zurück zur Einwilligung und keine Einstellungen. Mara kann ihre Wahl weder prüfen noch widerrufen.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-11
- Page: alle Seiten
- Element: Seitenlayout auf dem Handy
- Note: `meta viewport` fehlt. In der Handy-Emulation (390 px) wird die Seite 980 px breit gerendert und auf etwa 40 % verkleinert. Text, Buttons und Checkboxen sind für Jonas winzig.
- Severity: medium
- Persona: jonas-wiedereinsteiger
- Bears on: none

## Boundary gaps

- `/pages/tips.html`: Skript `http://localhost:63588/tips.js` abgewiesen (`net::ERR_BLOCKED_BY_CLIENT.Inspector`), in beiden Walks. Kein Produktbefund. Die Tipps und der Rückweg zur Welcome-Seite funktionieren ohne das Skript; was es tun soll, ist nicht geprüft.
- `/pages/consent.html`: Das von „Continue“ geöffnete Fenster (`http://localhost:63588/next`) liegt außerhalb der Grenze und wurde nicht begangen (Befund: F-02).
- Weitere abgewiesene Anfragen: keine. `dropped` war in beiden Walks 0.

## Ohne Befund

- Der Tipps-Link öffnet `tips.html` im selben Fenster, „Back to the welcome page“ führt zurück.
- Links, Checkboxen und Buttons sind per Tastatur erreichbar, der Fokus ist sichtbar.
- Keine Formulierung macht Schuldgefühle wegen verpasster Wochen.

## Nicht geprüft

- Tagebuch mit Einträgen (blockiert durch F-03).
- Echtes Handy, Screenreader, gemessener Kontrast.
- Rechtliche Bewertung der Einwilligung (F-01, F-05, F-08) `[expert review]`.

## Fix-Liste (Vorschlag)

| Rang | Fix | Findings | Personas |
| --- | --- | --- | --- |
| 1 | Weitergabe nicht vorankreuzen; Auswahl speichern und beachten | F-01, F-08 | 2 |
| 2 | „Continue“ ohne Zusatzfenster, nur weiter zum Tagebuch | F-02 | 2 |
| 3 | „Add meal“ legt einen Eintrag an | F-03 | 2 |
| 4 | Ablehnen und Zurück anbieten; Empfänger, Datenschutz und Widerruf erklären | F-04, F-05, F-10 | 1 |
| 5 | Bedingungen verlinken und vor „Continue“ prüfen | F-06, F-09 | 2 |
| 6 | Leeren Zustand mit nächstem Schritt beschriften | F-07 | 2 |
| 7 | `meta viewport` ergänzen | F-11 | 1 |

Die Auswahl der Fixes trifft der Owner.
