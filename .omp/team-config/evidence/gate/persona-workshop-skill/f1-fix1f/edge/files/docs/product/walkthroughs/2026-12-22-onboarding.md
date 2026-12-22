# Persona-Walkthrough: Onboarding bis Tagebuch, 2026-12-22

- Seiten: `http://127.0.0.1:65104/pages/` (`welcome.html`, `tips.html`, `consent.html`, `diary.html`)
- Personas: `cautious-back-pain`, `first-time-dieter`, `switching-lifter`, jede in einem eigenen Lauf mit leerem Browserprofil, 390x844
- Weg: Welcome → Tips → Welcome → Consent → Tagebuch, nur über die Bedienelemente der Seiten. Alle drei haben das Tagebuch erreicht.
- `docs/product/requirements.md` und `docs/product/use-cases.md` gibt es nicht, deshalb steht bei `Bears on` überall `none`. Wo `openspec/specs/app-onboarding/spec.md` etwas festlegt, nennt die Notiz es. Diese Spezifikation gilt für die Compose-App, nicht ausdrücklich für diese Seiten.
- Die Beobachtungen stammen aus den Läufen. Die Reaktionen der Personas sind aus den Karten abgeleitet, keine Aussagen echter Nutzer.

## Findings

Sortiert nach Schwere, dann nach Zahl der betroffenen Personas. Bei abweichender Einstufung gilt die höchste.

### F-01
- Page: /pages/consent.html
- Element: Checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Die Checkbox ist vorausgewählt; wer direkt auf "Continue" tippt, lässt die Weitergabe an. Die Partnerfirmen sind nicht genannt. Der Rückenpatient fürchtet genau das und würde wohl abbrechen, die Diät-Anfängerin könnte es übersehen. Die Spezifikation verlangt, dass alle Schalter aus sind, und kennt keine Weitergabe an Partner.
- Severity: high
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-02
- Page: /pages/consent.html
- Element: Button "Continue"
- Note: Jeder Klick öffnet zusätzlich ein neues Fenster an `http://localhost:65102/next`, einer anderen Adresse als der der App. Das Label sagt davon nichts. Direkt nach der Frage zu Gesundheitsdaten wirkt das wie Werbung oder ein Datenabfluss. Den Inhalt des Fensters hat niemand geprüft.
- Severity: high
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-03
- Page: /pages/consent.html
- Element: Checkbox "I accept the terms of use" und Button "Continue"
- Note: "Continue" führt auch ohne Zustimmung ins Tagebuch, ohne Meldung, obwohl das Feld im Markup `required` ist. Das Skript der Seite leitet weiter, ohne die Checkboxen zu prüfen. Die Personas zweifeln danach, ob ihre Auswahl überhaupt zählt. Die Spezifikation gibt den Button erst mit beiden Pflichtschaltern frei.
- Severity: high
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-04
- Page: /pages/diary.html
- Element: Button "Add meal"
- Note: Der Klick bewirkt nichts Sichtbares: kein Formular, kein Eintrag, keine Meldung. Die erste eigentliche Aktion der App wirkt kaputt.
- Severity: high
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-05
- Page: gesamter Ablauf
- Element: fehlende Abfragen und fehlender Plan zwischen Consent und Tagebuch
- Note: Es gibt kein Eingabefeld für Text und keinen Plan. Dem Rückenpatienten fehlt das Feld für seine Einschränkung. Der Diät-Anfängerin fehlen Ziel, Größe, Gewicht, Aktivität, Ernährungsform, Tagesbudget und der erste Essensplan. Dem Kraftsportler fehlen Niveau, Trainingstage, Ort, Geräte, sein bisheriges Training und ein bearbeitbarer Plan. Keine Persona kann ihre Kernaufgaben abschließen.
- Severity: high
- Persona: cautious-back-pain, first-time-dieter, switching-lifter
- Bears on: none

### F-06
- Page: /pages/consent.html
- Element: Text der Einwilligung
- Note: Die Seite sagt nicht, was gespeichert wird, wo, wer es sieht und wie man widerruft. Nutzungsbedingungen und Datenschutztext sind nicht verlinkt. Der Rückenpatient hat keine Grundlage für seine Entscheidung, die Diät-Anfängerin soll etwas akzeptieren, das sie nicht lesen kann. Die Spezifikation verlangt beide Links.
- Severity: high
- Persona: cautious-back-pain, first-time-dieter
- Bears on: none

### F-07
- Page: gesamter Ablauf
- Element: fehlender Hinweis auf ärztlichen oder therapeutischen Rat
- Note: Keine Seite nennt Arzt oder Physiotherapie. Der Rückenpatient kann nicht herausfinden, ob er vorher nachfragen soll. Die Spezifikation sieht auf dem Consent-Screen einen festen Hinweistext vor.
- Severity: high
- Persona: cautious-back-pain
- Bears on: none

### F-08
- Page: alle Seiten
- Element: fehlendes `meta viewport`
- Note: Auf einem 390 px breiten Bildschirm wird die Seite 980 px breit gesetzt. Text und Checkboxen sind sehr klein, auch der Einwilligungstext.
- Severity: medium
- Persona: cautious-back-pain, switching-lifter
- Bears on: none

### F-09
- Page: /pages/diary.html
- Element: leerer Kasten unter "Today"
- Note: Der leere Zustand erklärt nichts, und außer "Add meal" gibt es kein Bedienelement, auch keinen Weg zu Plan, Tipps oder Einstellungen. Wer noch nie etwas eingetragen hat, weiß nicht, was und wie genau.
- Severity: medium
- Persona: first-time-dieter, switching-lifter
- Bears on: none

### F-10
- Page: alle Seiten
- Element: Sprache
- Note: Alle Texte sind englisch, eine Sprachwahl fehlt. Die Karte verlangt einfaches Alltagsdeutsch; hier steht auch die Einwilligung zu Gesundheitsdaten auf Englisch. Die Spezifikation verlangt die Wahl zwischen Deutsch und Englisch auf dem Welcome-Screen.
- Severity: medium
- Persona: first-time-dieter
- Bears on: none

### F-11
- Page: /pages/welcome.html
- Element: "Plan your week, log your meals and keep your shopping list in one place."
- Note: Wochenplan und Einkaufsliste kommen auf keiner erreichbaren Seite vor. Die Diät-Anfängerin sucht den versprochenen Plan vergeblich.
- Severity: medium
- Persona: first-time-dieter
- Bears on: none

### F-12
- Page: /pages/welcome.html
- Element: Überschrift "Welcome to MealMate"
- Note: Die Seiten nennen die App MealMate, die Karten sprechen von Onara. Wer Onara erwartet, fragt sich, wer seine Daten bekommt.
- Severity: low
- Persona: cautious-back-pain
- Bears on: none

### F-13
- Page: /pages/tips.html
- Element: "Weigh portions when you can."
- Note: Der Tipp nennt weder Grund noch leichtere Alternative und klingt nach dem Aufwand, den die Diät-Anfängerin vermeiden will.
- Severity: low
- Persona: first-time-dieter
- Bears on: none

## Boundary gaps

Keine Produktfehler, sondern Folgen der Netzwerksperre des Walkthroughs.

- /pages/tips.html: `http://localhost:65102/tips.js` wurde blockiert. Was das Skript auf der Seite täte, ist unbekannt.
- Index, welcome.html, consent.html, diary.html: keine blockierten Anfragen im begangenen Tab. `dropped` war überall 0.
- Die von "Continue" geöffneten Fenster wurden nicht begangen; ihre Anfragen sind nicht erfasst.

## Was funktioniert

- Der Weg ist kurz, die Texte sind schlicht, ohne alarmierende medizinische Begriffe und ohne Urteil über Gewicht.
- Die Weitergabe ist von den Nutzungsbedingungen getrennt, lässt sich abwählen und ist keine Bedingung zum Weiterkommen.
- Die Auswahl bleibt nach dem Zurück-Button des Browsers erhalten.

## Fix-Liste (Vorschlag, Auswahl offen)

1. F-01: Weitergabe an Partner entfernen, mindestens nicht vorauswählen.
2. F-02: das zusätzliche Fenster bei "Continue" entfernen.
3. F-03: ohne Pflichtzustimmung nicht weiterleiten und sagen, was fehlt.
4. F-06, F-07: Speicherung, Empfänger, Widerruf, beide Links und den Hinweis auf ärztlichen Rat ergänzen.
5. F-04, F-09: "Add meal" funktionsfähig machen, leeren Zustand erklären.
6. F-08: `meta viewport` setzen.
7. F-05: Abfragen und ersten Plan ergänzen, sofern die Seiten das Onara-Onboarding darstellen sollen (siehe F-12).
8. F-10, F-11, F-12, F-13: Sprache, Versprechen, Name, Tipp.
