# Walkthrough: Onboarding (OpenDesign, Local Codex)

- Design: OpenDesign-Projekt „onara Onboarding“, Lauf mit Local Codex (Modell „default“), Vorschau `http://127.0.0.1:56627/pages/`.
- Personas: mara-datenbewusste-planerin, jonas-wiedereinsteiger (alle Kartenzeilen `[assumption]`).
- Aufgaben (vom Owner gesetzt): alle Schritte bis zum Tagebuch inklusive „Continue“; auf der Welcome-Seite den Tipps-Link öffnen; die im Brief verlangten Zustände (leer, Fehler, Abbrechen, Wiedereinstieg), soweit angeboten.
- Rahmen: je Persona ein eigener Chrome mit leerem Profil; Netz nur zu `127.0.0.1:56627`.
- Requirements und Use Cases gibt es noch nicht, daher `Bears on: none`.

## Vorbehalt zur Vorschau

Die Vorschau passt nicht zum Brief. Sie ist englisch, heißt „MealMate“, die Startseite trägt den Titel „Fixture onboarding flow“, und sie hat nur vier Seiten (Index, Welcome, Tips, Consent, Diary). Das OpenDesign-Projekt selbst enthält laut `list_files` keine Dateien und keine Vorschau-URL. Ob die Seiten unter der gemeldeten Vorschau aus diesem Lauf stammen, ist nicht belegt.

## Findings

### F-01
- Page: /pages/consent.html
- Element: Checkbox „Share my health data (weight, meals, medical notes) with our partner companies for personalised offers“
- Note: Die Checkbox ist vorangehakt. Mara sieht darin ein Dark Pattern, das genau ihr Anti-Ziel trifft, und würde abbrechen. Jonas tippt schnell, lässt die Voreinstellung stehen und gibt damit seine Verletzungsdaten weiter.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-02
- Page: /pages/consent.html
- Element: Checkbox „I accept the terms of use“ (`required`) und „Continue“
- Note: „Continue“ ist ein Link mit Skript und kein Submit, deshalb bleibt `required` ohne Wirkung. Mit nicht angehakten Nutzungsbedingungen geht es trotzdem weiter zum Tagebuch, ohne Fehlermeldung. Die Nutzungsbedingungen sind nirgends verlinkt.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-03
- Page: /pages/consent.html
- Element: fehlendes „Ablehnen“/„Abbrechen“/„Zurück“
- Note: Die einzige Aktion ist „Continue“. Wer ablehnt, kommt genauso weiter wie jemand, der zustimmt. Es gibt keinen Zustand „abgelehnt“, keinen Datenschutz-Link und keinen Hinweis, dass sich die Einwilligung später widerrufen lässt.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-04
- Page: /pages/diary.html
- Element: Button „Add meal“
- Note: Der Klick bewirkt nichts: kein Formular, kein Eintrag, kein Fehler. Einen ersten Eintrag anzulegen ist unmöglich, die Hauptaufgabe beider Personas scheitert also. Auch der Zustand „Fehler beim Speichern“ ist deshalb nicht erreichbar.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-05
- Page: /pages/diary.html
- Element: leeres Tagebuch („Today“, leerer Rahmen)
- Note: Ein Hinweis wie „Noch keine Einträge“ fehlt, ebenso ein nächster Schritt. Das ist genau der leere, unklare Bildschirm, an dem Jonas aufgibt.
- Severity: high
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: none

### F-06
- Page: /pages/consent.html
- Element: „Continue“ (`target="_blank"`, `href=http://localhost:56626/next`)
- Note: Beim Klick ruft die Seite `fetch('/popup-click')` und `window.open('http://localhost:56626/next')` auf, einen anderen Port als die Vorschau, und wechselt danach zum Tagebuch. Ein echter Nutzer bekäme ein fremdes Fenster. Für Mara sieht das nach einer versteckten Datenweitergabe aus. Auch das Tagebuch ruft `fetch('/diary-seen')` auf, auf demselben Host.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-07
- Page: /pages/tips.html
- Element: `<script src="http://localhost:56626/tips.js">`
- Note: Die Tipps-Seite lädt ein Skript von einem anderen Host/Port, und das schon vor jeder Einwilligung. Das widerspricht Maras Erwartung, dass nichts an Dritte geht.
- Severity: medium
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-08
- Page: /pages/welcome.html, alle Seiten
- Element: Sprache, Name, Versprechen
- Note: Die Seiten sind englisch statt deutsch, die App heißt „MealMate“ statt onara. Die Welcome-Seite verspricht Planung und Einkaufsliste, angeboten wird nur das Tagebuch.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-09
- Page: alle
- Element: Zustände Abbrechen und Wiedereinstieg
- Note: Den Ablauf mittendrin zu verlassen hat keine Folgen, und beim Neuladen gibt es weder ein „Weiter, wo du warst“ noch ein „Willkommen zurück“. Die im Brief verlangten Zustände fehlen.
- Severity: medium
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: none

### F-10
- Page: /pages/tips.html
- Element: Tipps „Log a meal right after eating“, „Weigh portions when you can“; Link „Back to the welcome page“
- Note: Der Tipps-Link öffnet die Seite im selben Tab, kein neues Fenster. Die Seite ist eine Sackgasse ohne Weg zum Tagebuch. Für jemanden, der nach einer Pause neu anfängt, klingen die Tipps fordernd.
- Severity: low
- Persona: jonas-wiedereinsteiger
- Bears on: none

### F-11
- Page: /pages/
- Element: Index mit drei Links (Welcome, Consent, Food diary)
- Note: Der Index ist eine Linkliste statt eines Ablaufs. Damit kommt man direkt zum Tagebuch und überspringt die Einwilligung.
- Severity: low
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

## Boundary gaps

- /pages/tips.html: `GET http://localhost:56626/tips.js` abgewiesen (`net::ERR_BLOCKED_BY_CLIENT`), in beiden Walks.
- /pages/consent.html: Das `window.open('http://localhost:56626/next')` nach „Continue“ führte zu keinem neuen Tab und zu keinem Eintrag als abgewiesener Request. Ob der Rahmen es blockiert hat oder ob es nie lief, ist offen.
- Übrige Seiten: keine Abweisungen, `dropped` 0.
- Kein Seitentext richtete sich an einen Agenten.

## Reihenfolge der Fixes

1. Vorschau gegen den Brief prüfen (siehe Vorbehalt), bevor ein Refine läuft.
2. F-01, F-02, F-03: Einwilligung ohne Vorhaken, verbindliche Nutzungsbedingungen mit Link, echte Ablehnen-/Zurück-Option samt Folgezustand und Widerrufshinweis.
3. F-04, F-05: funktionierendes „Mahlzeit hinzufügen“ und ein leeres Tagebuch mit nächstem Schritt.
4. F-06, F-07: keine Aufrufe an andere Hosts/Ports, kein Popup bei „Weiter“.
5. F-08, F-09: deutsch, onara, die Zustände Abbrechen, Fehler und Wiedereinstieg.
6. F-10, F-11.
