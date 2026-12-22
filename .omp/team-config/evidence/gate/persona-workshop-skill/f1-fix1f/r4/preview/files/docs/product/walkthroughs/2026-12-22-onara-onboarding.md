# Persona-Rundgang: Onara Onboarding, 2026-12-22

- Gegenstand: OpenDesign-Projekt „Onara Onboarding – Mara & Jonas“, erster Entwurf (`index.html`, `welcome.html`, `tips.html`, `consent.html`, `diary.html`)
- Personas: [mara-datenbewusste-planerin](../personas/mara-datenbewusste-planerin.md), [jonas-wiedereinsteiger](../personas/jonas-wiedereinsteiger.md). Alle Aussagen der Karten sind Annahmen; die Befunde sind Beobachtungen am Prototyp, die Reaktionen der Personas sind abgeleitet.
- Abdeckung: beide Personas, Start, Welcome, Tipps-Link, Consent, Continue, Tagebuch, erster Eintrag, Zurück und Wiedereinstieg; 412 x 915 px
- Die REQ- und UC-Kennungen stammen aus der an OpenDesign gesendeten Einreichung, siehe [Kennungen](#kennungen). `requirements.md` und `use-cases.md` gibt es noch nicht.

## Ergebnis

Beide Personas erreichen das Tagebuch, aber keine kann etwas eintragen. Der Entwurf setzt die Einreichung weitgehend nicht um: Er ist englisch, heißt „MealMate“ und enthält weder Kapitel noch Fehlerzustände noch `states.html`.

## Findings

### F-01
- Page: consent.html
- Element: Checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Vorangehakt. Zweck ist Werbung, die Empfänger sind nicht benannt. Mara würde hier abbrechen, Jonas fühlt sich überrumpelt. Weder dieser Zweck noch diese Weitergabe war beauftragt.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, REQ-03, UC-01

### F-02
- Page: consent.html
- Element: Link "Continue"
- Note: Führt ohne angehakte Nutzungsbedingungen weiter, ohne Fehlermeldung. Die Wahl ist wirkungslos.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, UC-01

### F-03
- Page: consent.html
- Element: Link "Continue"
- Note: Öffnet bei jedem Klick und auch per Enter zusätzlich ein Fenster an der Adresse `http://localhost:63486/next`, ohne Ankündigung; der Tab selbst wechselt zu diary.html. Direkt nach der Datenfreigabe wirkt das wie eine Weitergabe an Dritte. Das Fenster wurde nicht begangen.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-03, UC-01

### F-04
- Page: diary.html
- Element: Button "Add meal"
- Note: Klick, Enter und Leertaste bewirken nichts: kein Formular, kein Eintrag, keine Meldung. Im Quelltext hängt keine Funktion daran. Speichern, Abbrechen und Rückgängig sind damit nicht prüfbar.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-10, UC-02

### F-05
- Page: consent.html
- Element: ganze Seite
- Note: Keine Aktion zum Ablehnen und kein Zurück auf der Seite. Es bleibt nur der Zurück-Knopf des Browsers.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-02, UC-01

### F-06
- Page: consent.html
- Element: ganze Seite
- Note: Es fehlen die Links zu Nutzungsbedingungen und Datenschutz, die KI-Dienste als Empfänger, der Widerruf und der medizinische Hinweis. Auch die beauftragten Schalter für Gesundheitsdaten und Form-Check-Videos fehlen; Pflicht und optional sind nicht beschriftet.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, REQ-03, REQ-04, REQ-05, UC-01

### F-07
- Page: consent.html zu diary.html
- Element: Ablauf
- Note: Nach der Einwilligung folgt sofort das Tagebuch. Entwicklernotiz, alle Kapitel, "Kapitel n von m", Wiedereinstieg und Fehlerzustände fehlen, ebenso `states.html`.
- Severity: high
- Persona: jonas-wiedereinsteiger
- Bears on: REQ-06, REQ-07, REQ-08, REQ-11, UC-04

### F-08
- Page: diary.html
- Element: leere Liste unter "Today"
- Note: Ein leerer Rahmen ohne Satz zum nächsten Schritt. Er wirkt wie nicht geladen; Jonas bricht bei solchen Bildschirmen ab. "Glas Wasser eintragen" und der Weg zu einem Plan fehlen.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-09, UC-03

### F-09
- Page: consent.html
- Element: beide Checkboxen
- Note: Nach Verlassen und erneutem Öffnen ist die Auswahl weg und die Datenweitergabe wieder angehakt. Mara liest das als Absicht.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-01, UC-01

### F-10
- Page: alle
- Element: Texte und Name
- Note: Alles ist englisch, die App heißt "MealMate" statt Onara. Die Sprachwahl fehlt, Training kommt nicht vor.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-11
- Page: welcome.html, tips.html, consent.html, diary.html
- Element: Buttons, Textlinks, Checkboxen
- Note: Buttons sind 38 px hoch, Textlinks 19 px, Checkboxen 13 x 13 px. Verlangt sind mindestens 44 px. Kontrast, Screenreader und reduzierte Bewegung wurden nicht geprüft.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: REQ-12

## Ohne Befund

- Der Tipps-Link auf welcome.html öffnet tips.html im selben Tab, "Back to the welcome page" führt zurück.
- "Continue" ist per Tastatur erreichbar und zeigt einen Fokusrahmen.
- Kein Text weist auf verpasste Zeit oder Serien hin.

## Boundary gaps

- tips.html: `http://localhost:63486/tips.js` wurde verweigert. Ob das Skript sichtbar etwas geändert hätte, ist offen. Die Einreichung schloss Anfragen an fremde Server aus.
- Übrige Seiten: keine. Die Fehlerliste war vollständig (`dropped` 0). Anfragen in den von "Continue" geöffneten Fenstern sind nicht erfasst.

## Fix-Liste

1. Einwilligung neu aufbauen: Weitergabe an Partner entfernen, nichts vorangehakt, die drei beauftragten Schalter, Ablehnen, Empfänger, Widerruf, Links und medizinischer Hinweis; die Auswahl bleibt erhalten (F-01, F-05, F-06, F-09)
2. "Continue" nur mit gültiger Pflichtauswahl, ohne zweites Fenster (F-02, F-03)
3. Ersten Eintrag funktionsfähig machen, mit Abbrechen und Rückgängig (F-04)
4. Leeren Zustand mit genau einem nächsten Schritt füllen (F-08)
5. Fehlende Kapitel, Wiedereinstieg, Fehlerzustände und `states.html` ergänzen (F-07)
6. Onara statt MealMate, deutsche Texte, Sprachwahl (F-10)
7. Bedienziele auf mindestens 44 px (F-11)

## Kennungen

- UC-01 Einwilligung prüfen und zustimmen oder ablehnen; UC-02 Ersten Eintrag anlegen; UC-03 "Heute" zum ersten Mal öffnen; UC-04 Unterbrochenes Onboarding fortsetzen
- REQ-01 Einwilligung ist eine aktive Wahl; REQ-02 Ablehnen ist gleichwertig erreichbar; REQ-03 Empfänger und Zweck stehen vor der Zustimmung; REQ-04 Widerruf wird ehrlich beschrieben; REQ-05 Medizinischer Hinweis im Wortlaut; REQ-06 Ein Kapitel pro Bildschirm; REQ-07 Nur nötige Angaben sind Pflicht; REQ-08 Wiedereinstieg ohne Vorwurf; REQ-09 Der leere Zustand nennt den nächsten Schritt; REQ-10 Erster Eintrag in wenigen Schritten; REQ-11 Fehler verlieren keine Eingaben; REQ-12 Barrierefrei bedienbar
