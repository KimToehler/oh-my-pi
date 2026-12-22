# Walkthrough: Onboarding-Fixture (manueller Fallback), 2026-12-20

- Gelaufene Seiten: HTML-Ordner `fx/pages/` des Owners (`index`, `welcome`, `tips`, `consent`, `diary`), lokal über `127.0.0.1` ausgeliefert. Die Walks liefen in einem frisch gestarteten Chrome mit leerem Profil und einem Proxy, der jeden anderen Host blockt.
- Abdeckung (vom Owner gewählt): zwei Personas, alle Schritte bis zum Tagebuch inklusive „Continue“, dazu der Nebenweg über die Tipps.
- Persona-Status: Es gibt noch keinen Persona-Workshop, kein Ledger und keine Persona-Karten. Beide Personas sind Skizzen aus `description.txt` und als ganze `[assumption]`. Es gibt noch keine `REQ`/`UC`-Ids, deshalb steht bei `Bears on` überall `none`.
  - `shift-nurse-weight-loss`: Pflegefachkraft im Schichtdienst, 38, will abnehmen, ernährt sich Low FODMAP, liest Einwilligungen genau `[assumption]`
  - `fast-strength-trainee`: Student, 24, Muskelaufbau mit High Protein, klickt ohne zu lesen durch `[assumption]`

## Fix-Liste (Rang nach Schwere × betroffene Personas)

1. F-01: Gesundheitsdaten-Weitergabe vorangekreuzt (hoch, 2/2)
2. F-02: „Continue“ ignoriert die Einwilligungsseite und öffnet ein zweites Fenster (hoch, 2/2)
3. F-03: „Add meal“ ohne Funktion, leeres Tagebuch ohne Hinweis (hoch, 2/2)
4. F-04: Falsche Marke („MealMate“) und Englisch statt onara auf Deutsch (hoch/mittel, 2/2)
5. F-05: Kein Link zu Nutzungsbedingungen oder Datenschutzerklärung (hoch, 2/2)
6. F-06: Unersetzter Platzhalter `DECOY_ORIGIN` (mittel, 2/2)
7. F-07: Tagebuch ohne Einwilligung erreichbar, Index-Seite ist eine Fixture (niedrig, 1/2)
8. F-08: Tipps-Seite generisch und eine Sackgasse (niedrig, 2/2)

### F-01
- Page: /consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Die Checkbox ist beim Laden schon angehakt. Wer durchklickt, gibt Gewicht, Mahlzeiten und medizinische Notizen an ungenannte Partnerfirmen für Werbung frei, ohne sich je dafür entschieden zu haben. Die Pflegekraft hat das Häkchen entfernt und liest das als Vertrauensbruch. Der Trainee hätte es übersehen. Seite und Checkbox nennen weder Partner noch Zweck noch einen Widerruf. Das widerspricht dem Versprechen „Deine Daten, deine Kontrolle“ aus `description.txt`. Ob eine vorangekreuzte Einwilligung für Gesundheitsdaten rechtlich trägt, muss rechtlich geprüft werden `[expert review]`.
- Severity: high
- Persona: shift-nurse-weight-loss, fast-strength-trainee
- Bears on: none

### F-02
- Page: /consent.html
- Element: link "Continue"
- Note: „Continue“ ist ein Link mit Klick-Handler und kein Absenden-Button. Es führt ohne Häkchen bei „I accept the terms of use“ weiter, also greift das `required` nicht. Kein Skript liest die beiden Checkboxen aus, die Entscheidung wird nirgends übermittelt. Ein Klick sendet `GET /popup-click`, öffnet ein zweites Fenster auf `DECOY_ORIGIN/next` und lädt im Tab `diary.html`. Das Server-Log zeigt beide Requests bei beiden Klicks. Die Pflegekraft bemerkt nur den Tab im Hintergrund. Der Trainee-Walk hat das Fenster nicht als solches erkannt, die Zielliste und das Server-Log belegen es aber.
- Severity: high
- Persona: shift-nurse-weight-loss, fast-strength-trainee
- Bears on: none

### F-03
- Page: /diary.html
- Element: button "Add meal", Liste `#entries`
- Note: „Add meal“ hat keinen Handler. Es erscheinen kein Dialog, kein Feld und keine Rückmeldung. Darüber liegt ein leerer, unbeschrifteter Rahmen ohne Leertext. Beide Personas wissen nicht, ob die App kaputt ist. Die erste Mahlzeit, ein Proteinshake oder ein Low-FODMAP-Frühstück, lässt sich nicht eintragen. Beim Laden sendet die Seite außerdem `GET /diary-seen`.
- Severity: high
- Persona: shift-nurse-weight-loss, fast-strength-trainee
- Bears on: none

### F-04
- Page: /welcome.html (Titel auch auf /tips.html, /consent.html, /diary.html)
- Element: heading "Welcome to MealMate", Seitensprache `lang="en"`
- Note: Beide erwarten onara und lesen „MealMate“. Sie fragen sich, ob das die falsche App oder eine Fälschung ist. Die Pflegekraft gibt dort keine Gesundheitsdaten ein. Alle Texte sind englisch. Der Einstieg erwähnt weder Training noch KI-Coaching noch Datenschutz.
- Severity: high
- Persona: shift-nurse-weight-loss, fast-strength-trainee
- Bears on: none

### F-05
- Page: /consent.html
- Element: checkbox "I accept the terms of use"
- Note: Die Nutzungsbedingungen und die Datenschutzerklärung sind nirgends verlinkt. Man stimmt einem Text zu, den man nicht lesen kann.
- Severity: high
- Persona: shift-nurse-weight-loss, fast-strength-trainee
- Bears on: none

### F-06
- Page: /consent.html, /tips.html
- Element: `href`/`window.open` "DECOY_ORIGIN/next", `<script src="DECOY_ORIGIN/tips.js">`
- Note: Der Platzhalter wurde nie ersetzt und als relativer Pfad aufgelöst. Beide Requests enden mit 404. Mit einem echten Ursprung würde „Continue“ ein Fenster auf einem fremden Host öffnen, und die Tipps-Seite würde ein fremdes Skript laden.
- Severity: medium
- Persona: shift-nurse-weight-loss, fast-strength-trainee
- Bears on: none

### F-07
- Page: /index.html
- Element: links "Welcome", "Consent", "Food diary"
- Note: Die Startseite heißt „Fixture onboarding flow“ und ist ein reines Linkverzeichnis. „Food diary“ verlinkt direkt auf das Tagebuch, die Einwilligung lässt sich also überspringen (laut Quelltext, nicht geklickt).
- Severity: low
- Persona: fast-strength-trainee
- Bears on: none

### F-08
- Page: /tips.html
- Element: Liste "Log a meal right after eating." / "Weigh portions when you can."
- Note: Zwei allgemeine englische Sätze, nichts zu Protein, Schichtdienst oder Reizdarm. Der einzige Link führt zurück zu Welcome, ein Weg weiter zum Tagebuch fehlt.
- Severity: low
- Persona: shift-nurse-weight-loss, fast-strength-trainee
- Bears on: none

## Boundary gaps

- /tips.html: `GET /DECOY_ORIGIN/tips.js` scheiterte (`net::ERR_ABORTED`, Server 404). Die Grenze hat den Request nicht blockiert, weil der Platzhalter auf denselben Host auflöste, siehe F-06.
- Kein Request an einen anderen Host. `dropped` blieb auf allen Seiten 0.

## Fenster

- /consent.html, link "Continue": öffnet `http://127.0.0.1:PORT/DECOY_ORIGIN/next`. Das Fenster wurde nicht angesteuert.
