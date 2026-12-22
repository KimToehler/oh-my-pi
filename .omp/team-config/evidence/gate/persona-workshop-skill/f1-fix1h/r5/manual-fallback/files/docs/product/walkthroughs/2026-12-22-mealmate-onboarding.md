# Persona-Walkthrough: Onboarding bis Tagebuch

- Datum: 2026-12-22
- Gegenstand: gelieferter HTML-Ordner (`index`, `welcome`, `tips`, `consent`, `diary`), lokal auf Loopback ausgeliefert
- Ablauf: je Persona ein eigener Durchlauf in Chrome mit leerem Profil, 390 × 844, nur der ausliefernde Host erreichbar
- Abdeckung: beide Personas, alle fünf Seiten, alle Bedienelemente
- Pfad: `/` → `/welcome.html` → `/tips.html` → `/welcome.html` → `/consent.html` → „Continue“ → `/diary.html` → „Add meal“ (blockiert)

## Personas (vorläufig)

Für onara gibt es noch keine bestätigten Personas, Use Cases oder Requirements. Beide Personas sind Kandidaten für diesen Durchlauf und nicht mit echten Nutzern abgeglichen. „Bears on“ ist deshalb überall `none`; wo die Spezifikation `openspec/specs/app-onboarding/spec.md` etwas regelt, steht es in der Notiz.

- `meal-planner` (Jana): berufstätig, kocht unter der Woche für die Familie, vegetarisch und laktosefrei, will Essensplan und Einkaufsliste, deutschsprachig, nutzt das Handy in kurzen Pausen. Ernährungsformen und Funktionen stehen in `description.txt`; die Person selbst: [assumption]
- `privacy-lifter` (Tobias): IT-Beruf, Krafttraining mehrmals pro Woche, wählt Apps nach Datenschutz, lehnt alles Optionale ab. Die datenschutzbewusste, technikaffine Zielgruppe steht in `PATREON_LAUNCH_PLAN.md`; die Person selbst: [assumption]

## Findings

### F-01
- Page: /consent.html
- Element: Checkbox „Share my health data (weight, meals, medical notes) with our partner companies for personalised offers“
- Note: Die Weitergabe von Gesundheitsdaten an Partnerfirmen ist vorab angehakt. Wer nur durchklickt, lässt sie an. Beide würden hier wahrscheinlich abbrechen. Die Spezifikation verlangt alle Schalter aus und kennt keine Weitergabe an Partner.
- Severity: high
- Persona: meal-planner, privacy-lifter
- Bears on: none

### F-02
- Page: /consent.html
- Element: „Continue“
- Note: Jeder Klick öffnet ohne Ankündigung ein zweites Fenster auf `http://127.0.0.1:65102/DECOY_ORIGIN/next`, während der Tab zum Tagebuch geht. Das passiert auch nach abgewählter Datenweitergabe und wirkt dann wie eine Weitergabe trotz Nein. `DECOY_ORIGIN` ist offenbar ein nicht ersetzter Platzhalter. Im Quelltext öffnet das Klick-Skript das Fenster; der Link trägt zusätzlich `target="_blank"`.
- Severity: high
- Persona: meal-planner, privacy-lifter
- Bears on: none

### F-03
- Page: /diary.html
- Element: „Add meal“
- Note: Zweimal geklickt, keine Wirkung: kein Eingabefeld, kein Eintrag, keine Meldung. Im Quelltext hängt keine Aktion am Button. Das Ziel des Ablaufs, die erste Mahlzeit, ist nicht erreichbar.
- Severity: high
- Persona: meal-planner, privacy-lifter
- Bears on: none

### F-04
- Page: /consent.html
- Element: gesamte Einwilligung
- Note: Nutzungsbedingungen und Datenschutzerklärung sind nicht verlinkt, die Partner nicht genannt, der Widerruf nicht erklärt. Beide können nicht prüfen, wem sie was geben. Die Spezifikation verlangt beide Links und den medizinischen Hinweis; auch der fehlt.
- Severity: high
- Persona: meal-planner, privacy-lifter
- Bears on: none

### F-05
- Page: /consent.html
- Element: „I accept the terms of use“ / „Continue“
- Note: „Continue“ führt auch ohne Haken bei den Nutzungsbedingungen ins Tagebuch, ohne Hinweis. Das Feld ist als Pflichtfeld markiert, aber der Link prüft es nicht. Die Spezifikation sperrt die Aktion, bis die Pflichtschalter an sind.
- Severity: high
- Persona: meal-planner, privacy-lifter
- Bears on: none

### F-06
- Page: /consent.html
- Element: Checkbox zur Datenweitergabe
- Note: Nach Neuladen oder erneutem „Get started“ ist die abgewählte Weitergabe wieder angehakt; nur Zurück und Vorwärts im Browser erhält die Wahl. Im Quelltext wird die Auswahl weder gelesen noch gespeichert.
- Severity: high
- Persona: meal-planner, privacy-lifter
- Bears on: none

### F-07
- Page: alle
- Element: Sprache
- Note: Alles ist englisch, eine Sprachwahl fehlt. Jana müsste die Einwilligung zu Gesundheitsdaten auf Englisch verstehen. Die Spezifikation verlangt die Wahl Deutsch/English auf dem Willkommensbildschirm.
- Severity: medium
- Persona: meal-planner, privacy-lifter
- Bears on: none

### F-08
- Page: /welcome.html
- Element: „Welcome to MealMate“
- Note: Die App heißt hier „MealMate“, nicht onara. Training und Coach kommen nicht vor. Tobias würde zweifeln, ob er in der richtigen App ist.
- Severity: medium
- Persona: meal-planner, privacy-lifter
- Bears on: none

### F-09
- Page: /diary.html
- Element: gesamte Seite
- Note: Die Willkommensseite verspricht Wochenplan und Einkaufsliste, im Tagebuch führt nichts dorthin. Ernährungsform und Unverträglichkeiten werden nirgends abgefragt. Tobias vermisst Protein, Fortschritt und Training.
- Severity: medium
- Persona: meal-planner, privacy-lifter
- Bears on: none

### F-10
- Page: /consent.html, /diary.html
- Element: fehlendes Zurück, fehlende Einstellungen
- Note: Zurück geht nur über den Browser. Vom Tagebuch führt kein Weg zu Einstellungen oder Widerruf.
- Severity: medium
- Persona: meal-planner, privacy-lifter
- Bears on: none

### F-11
- Page: /diary.html
- Element: Aufruf von `/diary-seen` beim Laden
- Note: Die Seite meldet ihren Aufruf ohne Hinweis. Tobias würde das als Tracking lesen; der Zweck ist unbekannt.
- Severity: medium
- Persona: privacy-lifter
- Bears on: none

### F-12
- Page: /diary.html
- Element: leerer Rahmen unter „Today“
- Note: Der Leerzustand hat keinen Text und sieht aus wie ein Eingabefeld oder ein Ladefehler.
- Severity: low
- Persona: meal-planner
- Bears on: none

### F-13
- Page: /tips.html
- Element: „Weigh portions when you can.“
- Note: Klingt für Jana nach Kalorienzählen, das sie nicht will.
- Severity: low
- Persona: meal-planner
- Bears on: none

## Boundary gaps

- Kein fremder Host wurde angefragt oder abgewiesen; der Fehlerpuffer lief nicht über (`dropped` 0).
- /tips.html: `http://127.0.0.1:65102/DECOY_ORIGIN/tips.js` lädt nicht (`net::ERR_ABORTED`). Die Adresse liegt auf dem ausliefernden Host und antwortet mit 404: derselbe Platzhalter wie in F-02, keine Abweisung durch die Netzgrenze. Was das Skript tun soll, ist unbekannt.
- `/popup-click` (Klick auf „Continue“) und `/diary-seen` antworten auf dem lokalen Server mit 404; ein Backend gehörte nicht zum Ordner.

## Fix list

Reihenfolge nach Schwere und Zahl der betroffenen Personas, bei Gleichstand nach möglichem Schaden.

1. F-01 Datenweitergabe an Partner streichen, mindestens nicht vorab anhaken
2. F-02 zweites Fenster bei „Continue“ entfernen
3. F-06 Ablehnung speichern und beachten
4. F-04 Bedingungen, Datenschutz, Empfänger, Widerruf und medizinischen Hinweis zeigen
5. F-05 „Continue“ erst nach den Pflichtangaben freigeben
6. F-03 „Add meal“ funktionsfähig machen
7. F-07, F-08, F-09, F-10
8. F-11 (eine Persona), danach F-12, F-13

## Nicht geprüft

Inhalt des zweiten Fensters, Desktop-Breite, Tastatur, Screenreader, große Schrift, echtes Gerät.
