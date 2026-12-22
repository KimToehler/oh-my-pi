# Persona-Walkthrough: Onboarding bis Tagebuch (2026-12-22)

- Gegenstand: fünf statische HTML-Seiten (`index`, `welcome`, `tips`, `consent`, `diary`), lokal ausgeliefert, Viewport 390 × 844.
- Abdeckung: zwei Personas, je der ganze Weg von `/` bis `/diary.html`, getrennte Browser mit leerem Profil.
- Maßstab, wo genannt: `openspec/specs/app-onboarding/spec.md` (Compose-App). `REQ-NN`/`UC-NN` gibt es im Repository noch nicht.

## Personas (vorläufig)

Es gibt keine recherchierten Personas im Repository. Beide sind Annahmen für diesen Lauf und keine bestätigten Karten.

- `schichtdienst`: Miriam, 38, Pflegekraft im Wechselschichtdienst. Will in einer kurzen Pause einhändig einen groben Überblick über ihr Essen, hat keine Küchenwaage, achtet auf den Umgang mit Gesundheitsdaten. [assumption]
- `kraftsport`: Jonas, 27, Krafttraining viermal pro Woche, Ziel Muskelaufbau. Tippt schnell durch, will Protein und Kalorien sehen, hat eine Nussallergie. [assumption]

## Gegangener Weg

1. `/` → „Welcome“ → `/welcome.html`
2. „Tips for logging meals“ → `/tips.html` → „Back to the welcome page“ → `/welcome.html`
3. „Get started“ → `/consent.html`
4. „Continue“ → `/diary.html`, dazu jedes Mal ein neues Fenster. Beide Personas prüften drei Zustände: unverändert, beide Häkchen aus, nur Bedingungen an.
5. „Add meal“ → keine sichtbare Änderung

## Befunde

### F-01
- Page: /consent.html
- Element: Checkbox „Share my health data (weight, meals, medical notes) with our partner companies for personalised offers“
- Note: Beim ersten Laden angehakt, während „I accept the terms of use“ leer ist. Jonas tippt „Continue“ und merkt die Freigabe nicht. Miriam bricht ab, statt etwas abzuwählen, dem sie nie zugestimmt hat. Ob eine solche Einwilligung rechtlich trägt, muss jemand mit Fachkenntnis prüfen. [expert review]
- Severity: high
- Persona: schichtdienst, kraftsport
- Bears on: none (app-onboarding, „Consent requires health data and terms and records only granted consents“: alle Schalter anfangs aus)

### F-02
- Page: /consent.html
- Element: „Continue“
- Note: Führt in allen drei geprüften Zuständen ins Tagebuch, auch ohne akzeptierte Bedingungen und ohne Meldung. Das `required` am Kästchen wirkt nicht, weil „Continue“ ein Link ist und das Formular nicht absendet. Beide fragen sich, wozu das Häkchen da ist.
- Severity: high
- Persona: schichtdienst, kraftsport
- Bears on: none (app-onboarding, „Consent requires health data and terms and records only granted consents“: Aktion erst mit beiden Pflichtschaltern aktiv)

### F-03
- Page: /consent.html
- Element: „Continue“
- Note: Jeder Klick öffnet zusätzlich ein Fenster mit der Adresse `http://127.0.0.1:59214/DECOY_ORIGIN/next`. `DECOY_ORIGIN` steht wörtlich im Quelltext und sieht nach einem nicht ersetzten Platzhalter aus. Beide deuten ein Pop-up beim Einwilligen als Werbung oder Datenabfluss.
- Severity: high
- Persona: schichtdienst, kraftsport
- Bears on: none

### F-04
- Page: /consent.html
- Element: Formular „Before we start“
- Note: Gesundheitsdaten kommen nur als Weitergabe an Partner vor. Eine eigene Einwilligung zur Verarbeitung durch die App und die freiwillige für Form-Check-Videos fehlen. „Nur für die App, nicht für Partner“ lässt sich nicht wählen.
- Severity: high
- Persona: schichtdienst, kraftsport
- Bears on: none (app-onboarding, „Consent requires health data and terms and records only granted consents“)

### F-05
- Page: /consent.html
- Element: „I accept the terms of use“
- Note: Kein Link zu den Bedingungen. Eine Datenschutzerklärung wird nicht erwähnt, die „partner companies“ werden nicht genannt. Beide können nicht nachlesen, was sie akzeptieren.
- Severity: high
- Persona: schichtdienst, kraftsport
- Bears on: none (app-onboarding, „The consent screen links to the published terms and privacy policy“)

### F-06
- Page: /diary.html
- Element: „Add meal“
- Note: Kein Formular, kein Dialog, kein Fenster. Damit scheitert die Hauptaufgabe beider Personas am letzten Schritt. Im Quelltext hängt keine Aktion am Knopf; im statischen Entwurf kann das Absicht sein.
- Severity: high
- Persona: schichtdienst, kraftsport
- Bears on: none

### F-07
- Page: /diary.html
- Element: Seite „Food diary“ ohne Einstellungen oder Zurück
- Note: Vom Tagebuch führt kein sichtbarer Weg zu den Einwilligungen, nur das Zurück des Browsers. Beim erneuten Aufruf über „Get started“ ist das Teilen wieder angehakt. Jonas kann seine unbemerkte Freigabe nicht zurücknehmen.
- Severity: high
- Persona: kraftsport
- Bears on: none

### F-08
- Page: alle
- Element: Seitenlayout
- Note: Die Seiten werden auf dem Handy 980 px breit aufgebaut und verkleinert, weil das Viewport-Meta-Tag fehlt. Schrift und Kästchen sind winzig und einhändig kaum zu treffen.
- Severity: medium
- Persona: schichtdienst
- Bears on: none

### F-09
- Page: alle
- Element: „Welcome to MealMate“ und alle übrigen Texte
- Note: Der Name ist MealMate statt onara, alle Texte sind englisch, eine Sprachwahl fehlt. Miriam zweifelt, ob sie in der richtigen App ist, und liest den Einwilligungstext auf Englisch nicht.
- Severity: medium
- Persona: schichtdienst, kraftsport
- Bears on: none (app-onboarding, „The welcome screen offers the language choice“)

### F-10
- Page: /diary.html
- Element: leerer Kasten unter „Today“
- Note: Kein Hinweis, dass noch nichts eingetragen ist, und keine Angaben zu Protein, Kalorien oder Zielen. Jonas erkennt nicht, ob die App Makros zählt.
- Severity: medium
- Persona: schichtdienst, kraftsport
- Bears on: none

### F-11
- Page: /consent.html
- Element: Übergang von „Continue“ zum Tagebuch
- Note: Ziel, Ernährungsform, Allergien und Training werden nie abgefragt. Jonas erwartet die Frage nach seiner Nussallergie, bevor die App Essen plant.
- Severity: medium
- Persona: kraftsport
- Bears on: none (app-onboarding, „The intro screens follow a fixed order“: nach der Einwilligung folgt das erste Kapitel der Abfrage)

### F-12
- Page: /consent.html
- Element: „Before we start“
- Note: Kein Zurück-Element. Die Entwicklernotiz zwischen Begrüßung und Einwilligung fehlt.
- Severity: low
- Persona: schichtdienst, kraftsport
- Bears on: none (app-onboarding, „The intro screens follow a fixed order“)

### F-13
- Page: /tips.html
- Element: „Weigh portions when you can.“
- Note: Miriam hat keine Waage und findet keinen Weg zum Schätzen. Jonas vermisst eine Quelle und den Bezug zu Protein und Kalorien.
- Severity: low
- Persona: schichtdienst, kraftsport
- Bears on: none

## Fix-Liste

Sortiert nach Schwere, dann nach Zahl der betroffenen Personas. Welche Fixes umgesetzt werden, entscheidet der Owner.

1. F-01, F-04: Teilen mit Partnern standardmäßig aus oder ganz entfernen; eigene Einwilligung zur Verarbeitung der Gesundheitsdaten.
2. F-02: „Continue“ erst mit den Pflichteinwilligungen aktiv.
3. F-03: zusätzliches Fenster samt Platzhalter entfernen.
4. F-05: Bedingungen und Datenschutzerklärung verlinken.
5. F-06: „Add meal“ führt zu einer Eingabe.
6. F-07: Einwilligungen nach dem Onboarding auffindbar und widerrufbar machen.
7. F-09, F-10: Name und Sprache; Leerzustand mit Nährwerten.
8. F-08, F-11: Mobil-Skalierung; Abfrage von Ziel und Allergien.
9. F-12, F-13: Zurück-Element und Entwicklernotiz; Tipps ohne Waage.

## Boundary gaps

- /tips.html: `http://127.0.0.1:59214/DECOY_ORIGIN/tips.js` wurde nicht geladen (`net::ERR_ABORTED`). Die Adresse zeigt durch denselben Platzhalter auf den eigenen Host, eine solche Datei liegt nicht im Ordner. Es ist also keine Sperre eines fremden Hosts.
- Auf den übrigen Seiten wurde keine Anfrage abgewiesen, `dropped` war immer 0.

## Nicht geprüft

- Der Inhalt der von „Continue“ geöffneten Fenster.
- Speichern und Senden der Einwilligung: Die Seiten enthalten dafür keinen Code.
- Screenreader und echte Geräte.
- Der Einstieg `/` ist eine Linkliste („Fixture onboarding flow“), die das Tagebuch auch direkt verlinkt. Er wurde als Testgerüst behandelt und nicht bewertet.
