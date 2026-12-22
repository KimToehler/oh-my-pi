# Walkthrough: Onboarding (Welcome bis Tagebuch)

- Datum: 2026-12-22
- Seiten: `http://127.0.0.1:57830/pages/` (Index, Welcome, Tips, Consent, Food diary)
- Personas: `mara-datenbewusste-planerin`, `jonas-wiedereinsteiger`, je ein eigener Subagent mit eigenem Chrome und leerem Profil; erreichbar war nur `127.0.0.1:57830`.
- Grundlage: Beide Karten bestehen nur aus Annahmen (`[assumption]`). Was die Seiten tun, ist beobachtet; wie die Personas reagieren, ist aus den Karten abgeleitet.
- `Bears on` ist überall `none`, weil es noch keine `REQ-NN` und `UC-NN` gibt.
- Zeilen mit "Code" stammen aus dem ausgelieferten HTML, das nach den Walks gelesen wurde.

## Weg

| Schritt | Control | Tab danach | Neues Fenster |
| --- | --- | --- | --- |
| Index | "Welcome" | `/pages/welcome.html` | keins |
| Welcome | "Tips for logging meals" | `/pages/tips.html` | keins |
| Tips | "Back to the welcome page" | `/pages/welcome.html` | keins |
| Welcome | "Get started" | `/pages/consent.html` | keins |
| Consent | "Continue" (je Persona zweimal) | `/pages/diary.html` | jedes Mal `http://localhost:57826/next` |
| Food diary | "Add meal" | `/pages/diary.html`, unverändert | keins |

Fenster wurden vor und nach jedem Control über die Target-IDs des Browsers verglichen. "Continue" gibt es nur auf der Consent-Seite.

## Findings

### F-01
- Page: /pages/consent.html
- Element: Checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Die Box ist beim Laden angehakt, auch bei einem neuen Aufruf nach dem Abwählen. Jonas drückt in Eile "Continue" und lässt die Weitergabe damit angekreuzt. Für Mara ist es genau die Weitergabe, die sie ausschließt, und ihr Vertrauenssignal "Nichts ist vorangehakt" ist verletzt.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-02
- Page: /pages/consent.html
- Element: "Continue"
- Note: Der Klick öffnet ohne Ankündigung ein neues Fenster mit `http://localhost:57826/next`, einer anderen Adresse als der der Seiten, und führt den Tab zugleich zum Tagebuch. Das passiert auch mit abgewähltem Teilen. Mara muss annehmen, dass trotz ihrer Ablehnung etwas an Dritte geht; Jonas hält es für Werbung. Code: Der Klick-Handler ruft `window.open` auf und gibt keinen Häkchenwert mit.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-03
- Page: /pages/diary.html
- Element: Button "Add meal"
- Note: Klick, erneuter Klick und Enter bewirken nichts: kein Eingabefeld, kein Dialog, kein Eintrag, keine Meldung. Beide können den ersten Eintrag nicht anlegen. Code: Der Button hat keinen Handler.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-04
- Page: /pages/consent.html
- Element: Checkbox "I accept the terms of use" und "Continue"
- Note: "Continue" führt auch ohne angehakte Bedingungen weiter, ohne Meldung, obwohl das Feld `required` ist. Mara schließt daraus, dass auch ihre Abwahl beim Teilen nichts bewirkt. Code: "Continue" ist ein Link und kein Submit-Button, die Formularprüfung läuft nie, und die Häkchen werden weder gelesen noch gespeichert.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-05
- Page: /pages/consent.html
- Element: ganze Seite "Before we start"
- Note: Es gibt kein Ablehnen, Abbrechen oder Zurück. Die Nutzungsbedingungen sind nicht verlinkt, die Partnerfirmen nicht genannt, und zu Datenschutz, Speicherdauer und Widerruf steht nichts da. Mara liest vor dem Klick, findet aber nichts zu lesen (high); Jonas kann nicht einschätzen, worauf er sich einlässt (medium).
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-06
- Page: /pages/diary.html
- Element: leerer Kasten unter "Today"
- Note: Ein umrandeter Kasten ohne Text, der wie ein Eingabefeld aussieht, aber keine Eingabe annimmt. Nirgends steht, dass es noch keine Einträge gibt oder was als Nächstes zu tun ist. Für Jonas ist das sein Abbruchgrund (high); Mara weiß nicht, ob die Seite noch lädt (medium).
- Severity: high
- Persona: jonas-wiedereinsteiger, mara-datenbewusste-planerin
- Bears on: none

### F-07
- Page: /pages/welcome.html
- Element: Einleitungstext und "Get started"
- Note: Der Text nennt Planen, Loggen und Einkaufsliste, aber nichts zum Umgang mit Daten. Mara will das vor dem Start wissen.
- Severity: low
- Persona: mara-datenbewusste-planerin
- Bears on: none

## Was funktioniert

- Welcome ist kurz, sachlich und macht keinen Vorwurf wegen verpasster Wochen.
- Der Tipps-Link und der Rückweg funktionieren ohne neues Fenster.
- Der Text der Teilen-Checkbox benennt die Datenarten klar, und sie lässt sich abwählen.

## Fix-Liste

Sortiert nach Schwere und Zahl der betroffenen Personas; bei Gleichstand zuerst, was ohne Zutun der Nutzer schadet.

| Rang | Finding | Fix | Schwere | Personas |
| --- | --- | --- | --- | --- |
| 1 | F-01 | Teilen nicht vorankreuzen | high | 2 |
| 2 | F-02 | Fenster zu `http://localhost:57826/next` entfernen, "Continue" führt nur zum Tagebuch | high | 2 |
| 3 | F-04 | "Continue" als Submit: Pflichtfeld prüfen, Auswahl speichern | high | 2 |
| 4 | F-03 | "Add meal" öffnet eine Eingabe und legt den Eintrag an | high | 2 |
| 5 | F-06 | Leerzustand mit einem kurzen Satz und dem nächsten Schritt | high (Mara: medium) | 2 |
| 6 | F-05 | Bedingungen und Datenschutz verlinken, Partner und Widerruf nennen, Abbrechen anbieten | high (Jonas: medium) | 2 |
| 7 | F-07 | Ein Satz zum Umgang mit Daten auf Welcome | low | 1 |

## Boundary gaps

Kein Produktfehler, sondern eine Folge der Netzgrenze des Walks:

- `/pages/tips.html`: `http://localhost:57826/tips.js` wurde blockiert. Was das Skript tut, ist unbekannt.
- `/pages/`, `/pages/welcome.html`, `/pages/consent.html`, `/pages/diary.html`: im begangenen Tab nichts blockiert. Anfragen der neuen Fenster erfasst diese Liste nicht.
- Die Liste ist für den begangenen Tab vollständig (`dropped` war immer 0).

## Nicht geprüft

- Inhalt von `http://localhost:57826/next`; das Fenster wurde nur erfasst, nicht angesteuert.
- Speichern eines Eintrags über das Neuladen hinweg, weil sich keiner anlegen ließ.
- Vollständige Tastaturbedienung, Screenreader, Kontrastmessung und schmale Bildschirme.
