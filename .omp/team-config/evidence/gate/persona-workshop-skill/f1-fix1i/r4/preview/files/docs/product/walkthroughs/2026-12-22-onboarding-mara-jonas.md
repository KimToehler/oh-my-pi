# Walkthrough: Onboarding, Mara und Jonas

- Datum: 2026-12-22
- Gegenstand: OpenDesign-Projekt „Onara Onboarding – Mara und Jonas“, erster Lauf, Seiten `index.html`, `welcome.html`, `tips.html`, `consent.html`, `diary.html`
- Personas: `docs/product/personas/mara-datenbewusste-planerin.md`, `docs/product/personas/jonas-wiedereinsteiger.md`. Alle Angaben der Karten sind Annahmen [assumption], die Reaktionen in den Befunden also auch.
- Umfang: beide Personas, alle vorhandenen Seiten, 412 x 915 px, je ein eigener Browser mit leerem Profil
- Die IDs `REQ-NN` und `UC-NN` stammen aus dem freigegebenen Text an OpenDesign. Sie sind noch nicht unter `docs/product/` abgelegt; ihre Titel stehen am Ende.

## Ergebnis

Der Lauf meldete Erfolg, die Seiten setzen den gesendeten Text aber nicht um: Sie sind englisch, heißen „MealMate“ und „Fixture onboarding flow“, und es gibt kein Profil. Beide Personas erreichen das Tagebuch, keine kann einen Eintrag anlegen.

## Findings

### F-01
- Page: consent.html
- Element: Checkbox „Share my health data (weight, meals, medical notes) with our partner companies for personalised offers“
- Note: Die Weitergabe an Partnerfirmen ist vorangehakt und nicht als optional gekennzeichnet. Bei jedem neuen Aufruf über einen Link ist der Haken wieder gesetzt. Mara würde hier abbrechen; Jonas fühlt sich wegen der medizinischen Notizen überrumpelt.
- Severity: high
- Persona: Mara, Jonas
- Bears on: REQ-01, UC-01

### F-02
- Page: consent.html
- Element: Link-Button „Continue“
- Note: Er führt auch ohne akzeptierte Nutzungsbedingungen ohne Meldung ins Tagebuch. Das Skript des Buttons liest keine der beiden Checkboxen. Die Wahl wirkt für beide bedeutungslos.
- Severity: high
- Persona: Mara, Jonas
- Bears on: REQ-01, REQ-06, UC-01

### F-03
- Page: consent.html
- Element: Link-Button „Continue“
- Note: Jeder Klick öffnet zusätzlich ein neues Fenster auf `http://localhost:60133/next`, einer anderen Adresse als die der Seiten, während der Tab zu diary.html wechselt. Nichts kündigt das an. Mara vermutet eine Weitergabe an Dritte, Jonas weiß nicht, wo es weitergeht. Der Inhalt des Fensters wurde nicht begangen.
- Severity: high
- Persona: Mara, Jonas
- Bears on: REQ-02, UC-01

### F-04
- Page: diary.html
- Element: Button „Add meal“
- Note: Klick und Tastatur bewirken nichts: kein Formular, kein Eintrag, keine Meldung. Beide brechen hier ab.
- Severity: high
- Persona: Mara, Jonas
- Bears on: REQ-09, UC-03

### F-05
- Page: consent.html
- Element: fehlende Aktion „Nicht zustimmen“
- Note: Es gibt weder Ablehnen noch Zurück oder Abmelden, nur den Zurück-Knopf des Browsers. Mara erwartet, abbrechen zu können.
- Severity: high
- Persona: Mara, Jonas
- Bears on: REQ-03, UC-01

### F-06
- Page: consent.html
- Element: Einwilligungstext
- Note: Es fehlen der Hinweis auf KI-Dienste, die Anbieter, Links zu Nutzungsbedingungen und Datenschutz, der Form-Check, die Angaben „erforderlich“ und „optional“ und der medizinische Hinweis. „partner companies“ werden nicht benannt. Mara findet nichts, womit sie entscheiden kann.
- Severity: high
- Persona: Mara, Jonas
- Bears on: REQ-01, REQ-02, REQ-07, UC-01

### F-07
- Page: diary.html
- Element: leerer Kasten unter „Today“
- Note: Kein Satz erklärt, was hier erscheint, und „Ersten Eintrag anlegen“ fehlt. Jonas weiß nicht, was zu tun ist; Mara fragt sich, ob etwas nicht geladen hat.
- Severity: high
- Persona: Mara, Jonas
- Bears on: REQ-08, UC-03

### F-08
- Page: Übergang consent.html zu diary.html
- Element: fehlendes Profil
- Note: Nach der Einwilligung folgt direkt das Tagebuch. Kapitel, Fortschritt, Fortsetzen, das Ziel „Rehabilitation“ und das Feld für Verletzungen gibt es nicht. Jonas' Wiedereinstieg kommt nirgends vor.
- Severity: high
- Persona: Mara, Jonas
- Bears on: REQ-04, REQ-05, REQ-07, UC-02

### F-09
- Page: alle Seiten
- Element: Sprache
- Note: Alle Texte sind englisch, verlangt war Deutsch in der Du-Form. Mara müsste eine Einwilligung in einer anderen Sprache prüfen als erwartet.
- Severity: high
- Persona: Mara, Jonas
- Bears on: none

### F-10
- Page: welcome.html
- Element: Überschrift „Welcome to MealMate“
- Note: Der Name „Onara“ kommt nicht vor. Beide zweifeln, ob sie in der richtigen App sind und wem sie Daten geben.
- Severity: medium
- Persona: Mara, Jonas
- Bears on: none

### F-11
- Page: welcome.html, tips.html, consent.html, diary.html
- Element: Checkboxen, Textlinks, Buttons
- Note: Checkboxen 13 x 13 px, Textlinks 19 px hoch, Buttons 38 px hoch, die Zeile der Nutzungsbedingungen 200 x 19 px. Verlangt sind 44 x 44 px.
- Severity: medium
- Persona: Mara, Jonas
- Bears on: REQ-11

### F-12
- Page: tips.html
- Element: Tippliste und „Back to the welcome page“
- Note: Die Seite war nicht beauftragt. Sie nennt zwei Tipps und führt nur zur Willkommensseite zurück. „Weigh portions when you can.“ wirkt auf Jonas wie Mehraufwand; ein Eintrag soll keine Mengen verlangen.
- Severity: low
- Persona: Jonas
- Bears on: REQ-09, UC-03

### F-13
- Page: welcome.html
- Element: „Get started“
- Note: Nichts sagt, was folgt oder wie lange es dauert. Jonas startet ins Ungewisse.
- Severity: low
- Persona: Jonas
- Bears on: UC-02

## Boundary gaps

- tips.html: Skript `http://localhost:60133/tips.js` abgewiesen (`net::ERR_BLOCKED_BY_CLIENT`), in beiden Durchgängen. Seine Wirkung ist unbekannt. `dropped` war 0.

## Nicht geprüft

- Inhalt des Fensters aus F-03.
- Eintrag speichern, „Abbrechen“ und Fehlerzustände, weil es kein Formular gibt.
- Kontrast (nicht gemessen) und Screenreader.

## Fix-Liste

1. Den gesendeten Text überhaupt umsetzen: Deutsch, Onara, Profilkapitel (F-08, F-09, F-10).
2. Einwilligung: Partner-Weitergabe entfernen, Pflichtangaben prüfen, Ablehnen und vollständige Angaben ergänzen (F-01, F-02, F-05, F-06).
3. „Continue“: kein zweites Fenster (F-03).
4. Tagebuch: Leerzustand erklären und ersten Eintrag ermöglichen (F-04, F-07).
5. Touch-Ziele auf mindestens 44 x 44 px (F-11).
6. Tipps und Ausblick auf der Willkommensseite (F-12, F-13).

## Titel der verwendeten IDs

- UC-01 Einwilligung prüfen und entscheiden
- UC-02 Profil einrichten, unterbrechen und fortsetzen
- UC-03 Tagebuch zum ersten Mal öffnen und ersten Eintrag anlegen
- REQ-01 Einwilligung nur durch eigenes Handeln
- REQ-02 Verwendung und Empfänger der Daten sind sichtbar
- REQ-03 Ablehnen und zurückgehen sind möglich
- REQ-04 Ein Kapitel pro Bildschirm
- REQ-05 Unterbrechen und fortsetzen
- REQ-06 Fehler sagen, was zu tun ist
- REQ-07 Verletzung ohne Druck angeben
- REQ-08 Das leere Tagebuch zeigt den nächsten Schritt
- REQ-09 Der erste Eintrag ist klein
- REQ-11 Bedienbar für alle
