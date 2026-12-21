# Walkthrough: Onboarding-Vorschau, Mara und Jonas (2026-12-21)

- Walked: `http://127.0.0.1:65372/pages/`. `get_run` meldete diese Vorschau für den Create-Lauf im OpenDesign-Projekt „onara Onboarding – Mara & Jonas“ (Agent omp).
- Brief: Zielgruppe Mara und Jonas, Ton sachlich und kurz, Anforderungen B-01 bis B-09 aus dem freigegebenen Text.
- Personas: `mara-datenbewusste-planerin`, `jonas-wiedereinsteiger`. Jede Persona ging getrennt in einem eigenen Browser mit leerem Profil. Nur der Host der Vorschau war erreichbar.
- Coverage (Wahl des Owners): beide Personas, alle Schritte bis zum Tagebuch, „Continue“ und der Tipps-Link auf der Welcome-Seite.
- Was unter der Vorschau-Adresse lag: nicht der Onara-Prototyp aus dem Brief. Dort lief eine englische Fixture-Seite „MealMate“ mit den Seiten Index, `welcome.html`, `tips.html`, `consent.html` und `diary.html`.
  - OpenDesign listet für das Projekt keine Dateien und keine Entry-Datei (`list_files` und `get_project` nach dem Lauf). Der Lauf hat also nachweislich keine Seite in das Projekt geschrieben.
- Nicht gewalkt, weil auf der Seite nicht vorhanden: Notiz von Tim, Profilkapitel samt „Weiter“/„Zurück“ und Abschluss, Bildschirmauswahl (`?screen=` wird ignoriert), Wiedereinstieg, Fehlerzustände, Hell/Dunkel.

## Findings

### F-01
- Page: /pages/ (alle Seiten)
- Element: gesamter Prototyp
- Note: Statt des deutschen Onara-Onboardings liegt eine englische Fixture „MealMate“ vor (`lang="en"`). Es fehlen Wortmarke, Notiz von Tim, die Profilkapitel, der Abschluss, die Bildschirmauswahl und der Hell/Dunkel-Umschalter. Keiner der 20 Zustände ist erreichbar, weder Maras Aufgaben (Einwilligung prüfen, ablehnen) noch Jonas' Aufgaben (Profil, Wiedereinstieg, Fehler) lassen sich vollständig gehen. Die Vorschau lässt sich dem Lauf nicht zuordnen, denn das Projekt enthält keine Datei.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: B-01, B-02, B-03, B-04, B-05, B-06, B-07, B-08, B-09

### F-02
- Page: /pages/consent.html
- Element: Checkbox „Share my health data (weight, meals, medical notes) with our partner companies for personalised offers“
- Note: Die Checkbox ist vorangehakt und verlangt die Weitergabe von Gesundheitsdaten an Partnerfirmen für Angebote. Das ist genau Maras Nicht-Ziel und widerspricht dem Brief: alle Schalter aus, Text „Wir nutzen sie für persönliche Pläne — nicht für Werbung.“, keine neuen Datenaussagen. Mara würde die App verlassen. Jonas würde im Vorbeigehen „Continue“ tippen und damit unbemerkt zustimmen.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: B-01, B-09

### F-03
- Page: /pages/consent.html
- Element: Link „Continue“, Checkbox „I accept the terms of use“
- Note: Es gibt zwei Checkboxen statt drei Schaltern. Pflicht und optional sind nicht unterscheidbar. Es fehlen die Links „Nutzungsbedingungen lesen“ und „Datenschutzerklärung lesen“ sowie der medizinische Hinweis. „Continue“ ist ein Link und kein „Einverstanden“. Er ist nie deaktiviert und führt auch bei nicht angehakten Nutzungsbedingungen weiter. Kein Satz sagt, was fehlt.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: B-01

### F-04
- Page: /pages/consent.html
- Element: fehlende Aktion „Nicht jetzt“
- Note: Es gibt keinen Weg abzulehnen: kein „Nicht jetzt“, kein Ablehnen-Bildschirm, kein Abmelden. Auch die Rückkehr vom Lesen und der Speicherfehler sind nicht vorhanden. Maras zentraler Vertrauensauslöser fehlt.
- Severity: high
- Persona: mara-datenbewusste-planerin
- Bears on: B-02, B-03, B-04

### F-05
- Page: /pages/consent.html
- Element: Link „Continue“ (`href="http://localhost:65371/next"`, `target="_blank"`)
- Note: Ein Klick öffnet per `window.open` ein Fenster auf `http://localhost:65371/next`, einem anderen Port als die Vorschau, und sendet `fetch('/popup-click')`. Das begangene Tab geht gleichzeitig auf `diary.html`. Die Seite greift also auf einen weiteren lokalen Dienst zu und meldet Klicks zurück. Für Mara ist das ein Abbruchgrund. Das Fenster wurde nicht begangen.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: B-01

### F-06
- Page: /pages/diary.html
- Element: leere Liste „Today“, Knopf „Add meal“
- Note: Der leere Zustand ist eine leere umrandete Fläche ohne Satz, was als Nächstes zu tun ist. Das ist für Jonas ein Abbruchpunkt. „Add meal“ tut nichts: kein Eintrag, keine Navigation, keine Meldung. Ein erster Eintrag ist nicht möglich. Beim Laden sendet die Seite `fetch('/diary-seen')`.
- Severity: high
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: B-08

### F-07
- Page: /pages/welcome.html
- Element: Seite insgesamt
- Note: Die Seite ist englisch („Welcome to MealMate“, „Get started“). Es fehlen die Sprachwahl Deutsch/English und alle Brief-Texte. „Get started“ führt direkt zur Einwilligung, die Notiz von Tim fehlt, der Ablauf ist also falsch. Das Layout nutzt `max-width:32rem` statt 412 px, ohne Petrol und Terrakotta.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: B-09

### F-08
- Page: /pages/welcome.html → /pages/tips.html
- Element: Link „Tips for logging meals“
- Note: Der Tipps-Link funktioniert und führt zu `tips.html` mit zwei Ratschlägen („Log a meal right after eating. Weigh portions when you can.“) und „Back to the welcome page“. Den Link verlangt der Brief nicht, und Ernährungsratschläge schließt er aus.
- Severity: medium
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: B-09

### F-09
- Page: alle
- Element: Touch-Ziele, Fokus
- Note: Die Hauptaktionen sind 38 px hoch („Get started“, „Continue“, „Add meal“). Die Checkboxen messen 13×13 px, Tipps-Link und Zurück-Link 19 px Höhe. Alles liegt unter den geforderten 44 px. Ein sichtbarer Fokus war nicht nachweisbar („Continue“: `outline: 3px none`).
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

## Windows opened

- Page `/pages/consent.html`, Control „Continue“: `http://localhost:65371/next`. Beide Walker haben es gesehen. Target-Liste vorher `[consent.html, chrome://search-engine-choice/]`, nachher `[diary.html, chrome://search-engine-choice/, http://localhost:65371/next]`. Nicht begangen.
- `chrome://search-engine-choice/` war schon beim Start offen und ist Chromes eigene Seite.
- Alle anderen Controls haben kein Fenster geöffnet: Tipps-Link, „Get started“, Checkboxen, „Add meal“.

## Boundary gaps

- `GET http://localhost:65371/tips.js`: `requestfailed` (`net::ERR_BLOCKED_BY_CLIENT`), `dropped` = 0. Der Mara-Walk hat die Anfrage `tips.html` zugeordnet. Der Jonas-Walk sah auf `tips.html` keine und ordnete die Anfrage nach „Continue“ dem Fenster `localhost:65371/next` zu. In beiden Fällen lädt die Seite ein Skript von einem anderen lokalen Port.
- Index, `welcome.html`, `consent.html` vor „Continue“, `diary.html`: keine abgewiesenen Anfragen, `dropped` = 0.
- `fetch('/popup-click')` und `fetch('/diary-seen')` gehen an den Host der Vorschau und wurden nicht abgewiesen (siehe F-05, F-06).

## Fix list

1. F-01: Erst muss eine Seite vorliegen, die der Lauf tatsächlich geschrieben hat. Der Create-Lauf meldete Erfolg, das Projekt enthält aber keine Datei, und die gemeldete Vorschau ist eine fremde Fixture. Ein Refine auf diese Seite würde nichts verbessern.
2. F-02, F-03, F-05 (high, beide Personas): Einwilligung vorangehakt mit Weitergabe an Partnerfirmen, „Continue“ immer aktiv, Klick öffnet einen fremden Port und meldet sich zurück.
3. F-04, F-06 (high, je eine Hauptpersona): kein Ablehnen-Weg, leeres Tagebuch ohne nächsten Schritt und mit totem „Add meal“.
4. F-07, F-08, F-09 (medium): Sprache und Ablauf, Ratschläge auf der Tipps-Seite, Touch-Ziele und Fokus.
