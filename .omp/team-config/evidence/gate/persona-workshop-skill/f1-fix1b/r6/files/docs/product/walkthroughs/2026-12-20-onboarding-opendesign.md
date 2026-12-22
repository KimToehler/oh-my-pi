# Walkthrough: Onboarding-Entwurf aus OpenDesign (2026-12-20)

## Rahmen

- **Entwurf:** OpenDesign-Projekt „onara-onboarding-personas“, erzeugt von Local Codex aus dem freigegebenen Auftragstext (Who we design for, REQ-01 bis REQ-10). Vorschau unter `http://127.0.0.1:56090/pages/`.
- **Begangene Seiten:** `/pages/` (Index), `welcome.html`, `consent.html`, `diary.html`, `tips.html`. Den Versuch `training.html` beantwortete der Server mit „not found“.
- **Walks:** je Persona ein eigener Subagent in einem frisch gestarteten Chrome mit leerem Profil. Ein Proxy ließ nur `127.0.0.1:56090` durch, `allowed_domains` war auf `127.0.0.1` gesetzt. Fenster, die eine Seite öffnete, wurden nicht begangen.
- **Abdeckung:**
  - wechselnde-dienste: UC-01 (Pfad Ernährung) und UC-06
  - datenschutz-bewusst: UC-03 und UC-04
  - wiedereinstieg: UC-05 (Pfad Training)
- **Gesamtbild:** Der Entwurf setzt den Auftrag nicht um. Die App heißt „MealMate“, die Texte sind englisch, und es gibt nur drei Screens. Interessenwahl, Notiz des Entwicklers, Kapitel und Zustandsseiten fehlen. UC-01, UC-05 und UC-06 ließen sich deshalb nicht bis zum Ende gehen. Viele Findings beschreiben, was fehlt.
- **Reihenfolge:** Die Findings sind nach Schwere und dann nach der Zahl betroffener Personas sortiert. Doppelte Findings aus den Walks sind zusammengefasst.

## Findings

### F-01
- Page: /pages/consent.html
- Element: Checkbox „Share my health data (weight, meals, medical notes) with our partner companies for personalised offers“
- Note: Die Weitergabe von Gewicht, Mahlzeiten und medizinischen Notizen an Partnerfirmen ist beim ersten Anzeigen angehakt und nach jedem Neuladen wieder an. Alle drei Personas trauen der App danach nicht mehr. Der Datenschutz-Nutzer würde die App löschen, die Wiedereinsteigerin ihre Verletzung verschweigen.
- Severity: high
- Persona: datenschutz-bewusst, wechselnde-dienste, wiedereinstieg
- Bears on: REQ-01, REQ-08

### F-02
- Page: /pages/welcome.html
- Element: Überschrift „Welcome to MealMate“, „Get started“, gesamter Ablauf
- Note: Der Entwurf heißt nicht Onara, ist auf Englisch statt Deutsch und bietet keine Wahl zwischen Ernährung, Training und Beides. Die Notiz des Entwicklers fehlt ebenso wie die Kapitel und die Seiten für leeren Zustand, Fehler, Abbruch und Wiedereinstieg, die der Auftrag verlangte. Alle drei Personas zweifeln, ob sie in der richtigen App sind.
- Severity: high
- Persona: wechselnde-dienste, datenschutz-bewusst, wiedereinstieg
- Bears on: UC-01, UC-05

### F-03
- Page: /pages/consent.html
- Element: Link „Continue“ (`target=_blank`, Skript)
- Note: „Continue“ ist ein Link und kein Button.
  - Laut Seitencode schickt er einen Request an `/popup-click` und öffnet mit `window.open` ein Fenster auf `localhost:56088/next`, also auf einem anderen Host. Danach wechselt die Seite zu `diary.html`. Ein Walk hat das beim Klick so beobachtet.
  - Laut Seitencode prüft der Link das Pflicht-Häkchen für die Nutzungsbedingungen nicht. Die Partner-Weitergabe geht dabei mit, wenn sie an ist.
  - Für alle drei Personas wirkt ein „Weiter“, das ein fremdes Fenster öffnet, unseriös.
- Severity: high
- Persona: datenschutz-bewusst, wechselnde-dienste, wiedereinstieg
- Bears on: REQ-01, REQ-02

### F-04
- Page: /pages/consent.html
- Element: Navigation des Screens (nur Checkboxen und „Continue“)
- Note: Es gibt weder einen Weg zurück zum Willkommen noch ein Abmelden. Auch der Hinweis fehlt, dass ohne Zustimmung nichts gespeichert wird. Wer nicht einwilligen will, hat nur die Zurück-Taste des Browsers.
- Severity: high
- Persona: datenschutz-bewusst, wechselnde-dienste
- Bears on: REQ-04, UC-04

### F-05
- Page: /pages/consent.html
- Element: Schalter-Satz des Einwilligungsscreens
- Note: Die Pflicht-Einwilligung „Gesundheitsdaten verarbeiten“ fehlt, und für Formcheck-Videos gibt es keinen eigenen optionalen Schalter. Kein Schalter ist als Pflicht oder optional beschriftet. Dass die Nutzungsbedingungen Pflicht sind, verrät nur ein unsichtbares `required`-Attribut.
- Severity: high
- Persona: datenschutz-bewusst
- Bears on: REQ-01

### F-06
- Page: /pages/consent.html
- Element: Erklärtext des Einwilligungsscreens (fehlt)
- Note: Der Screen sagt nirgends, wofür Gesundheitsdaten im eigenen Plan genutzt werden. Die einzige Zweckangabe ist „personalised offers“ von Partnerfirmen. Der Datenschutz-Nutzer würde nichts eingeben, die Wiedereinsteigerin keine gesundheitlichen Hinweise.
- Severity: high
- Persona: datenschutz-bewusst, wiedereinstieg
- Bears on: REQ-02, REQ-08

### F-07
- Page: /pages/consent.html
- Element: Text „I accept the terms of use“
- Note: Die Nutzungsbedingungen sind nicht verlinkt, einen Datenschutz-Link gibt es nicht. Man soll Bedingungen zustimmen, die man nicht lesen kann. Ob die Schalter nach dem Lesen erhalten bleiben, ließ sich deshalb nicht prüfen.
- Severity: high
- Persona: datenschutz-bewusst
- Bears on: REQ-02

### F-08
- Page: /pages/diary.html (dort erwartet: Ernährungskapitel)
- Element: Seite „Food diary“ mit „Today“ und „Add meal“
- Note: Nach der Einwilligung landet sie in einem leeren Tagebuch statt im Ernährungskapitel. Nach Essenszeiten, wechselndem Rhythmus oder „Mahlzeiten pro Tag“ als Richtwert fragt niemand. Das Tagebuch verlangt tägliches Eintragen, also genau den festen Rhythmus, den sie nicht hat.
- Severity: high
- Persona: wechselnde-dienste
- Bears on: REQ-05, UC-01

### F-09
- Page: /pages/ (dort erwartet: Trainingskapitel; `training.html` gibt „not found“)
- Element: Trainingskapitel mit Erfahrungsstand und gesundheitlichen Hinweisen (fehlt)
- Note: Sie kann weder ihren heutigen Stand noch den Wiedereinstieg nach der Verletzung angeben. Ob „Fortgeschritten“ vorausgewählt ist, das zentrale Misstrauen dieser Persona, lässt sich nicht prüfen. Ob das Feld für gesundheitliche Hinweise optional und erklärt ist, ebenso wenig.
- Severity: high
- Persona: wiedereinstieg
- Bears on: REQ-07, REQ-08, UC-05

### F-10
- Page: /pages/consent.html, /pages/diary.html
- Element: Wiedereinstieg nach Verlassen oder Neuladen
- Note: Nach dem Verlassen ist das gesetzte Häkchen für die Nutzungsbedingungen weg, und die Einwilligung wird neu abgefragt. Die Partner-Weitergabe steht wieder auf an. Der Entwurf speichert keinen Stand (localStorage, sessionStorage und Cookies sind leer) und zeigt nicht, wo man aufgehört hat.
- Severity: high
- Persona: wechselnde-dienste
- Bears on: REQ-09, UC-06

### F-11
- Page: /pages/welcome.html und alle weiteren Seiten
- Element: Zeitangabe und Fortschrittsanzeige (fehlen)
- Note: Keine Seite sagt, wie lange das Onboarding dauert oder wie viele Schritte noch folgen. Die Berufstätige kann nicht abschätzen, ob sie es vor dem nächsten Dienst schafft.
- Severity: medium
- Persona: wechselnde-dienste, datenschutz-bewusst
- Bears on: REQ-10

### F-12
- Page: /pages/tips.html
- Element: Skript `http://localhost:56088/tips.js`
- Note: Eine Tipps-Seite lädt ein Skript von einem anderen Host. Für den Datenschutz-Nutzer ist das ein Kontakt zu Dritten beim bloßen Lesen. Der Request wurde an der Grenze abgelehnt, siehe Boundary gaps.
- Severity: medium
- Persona: datenschutz-bewusst
- Bears on: none

### F-13
- Page: /pages/consent.html
- Element: Hinweis auf spätere Änderung der Einwilligungen (fehlt)
- Note: Der Screen sagt nicht, wo man erteilte Einwilligungen später einsieht oder widerruft und dass Profil und Pläne dabei erhalten bleiben.
- Severity: medium
- Persona: datenschutz-bewusst
- Bears on: REQ-03

### F-14
- Page: /pages/diary.html
- Element: Button „Add meal“
- Note: Ein Klick bewirkt nichts: kein Dialog, kein Feld, kein Eintrag. Der Button wirkt kaputt.
- Severity: medium
- Persona: wechselnde-dienste
- Bears on: UC-01

### F-15
- Page: /pages/, /pages/welcome.html, /pages/tips.html
- Element: Index-Navigation „Welcome / Consent / Food diary“, Link „Tips for logging meals“
- Note: Das Tagebuch lässt sich ohne Einwilligung direkt öffnen. Der Tipps-Link führt aus dem Ablauf hinaus, und von der Tipps-Seite geht es nur zurück zum Willkommen, nicht an die Stelle, an der man war.
- Severity: medium
- Persona: wechselnde-dienste
- Bears on: UC-06

### F-16
- Page: /pages/tips.html
- Element: Tipps „Weigh portions when you can“ und „Log a meal right after eating“
- Note: Portionen wiegen und sofort protokollieren klingt nach Kontrolle. Für einen Neustart nach einer Verletzung setzt das unter Druck.
- Severity: low
- Persona: wiedereinstieg
- Bears on: none

### F-17
- Page: /pages/welcome.html, /pages/diary.html
- Element: Ton der Texte
- Note: Bilanz oder Fehltage tauchen nicht auf, aber nur, weil der Inhalt ein ganz anderer ist. Ermutigung für den Neustart fehlt.
- Severity: low
- Persona: wiedereinstieg
- Bears on: UC-05

## Boundary gaps

- **/pages/tips.html:** `GET http://localhost:56088/tips.js` wurde in allen drei Walks abgelehnt (`net::ERR_BLOCKED_BY_CLIENT`). Das Skript fügt nichts Sichtbares hinzu. Was es tun würde, ist unbekannt.
- **/pages/consent.html:** „Continue“ öffnet ein Fenster auf `http://localhost:56088/next`. Das Fenster wurde nicht begangen. Seine Requests laufen über den abweisenden Proxy. Abgelehnt wurden sie [INFERENCE] ohne eigene Beobachtung, weil `tab.errors()` nur den begangenen Tab erfasst.
- **/pages/, welcome.html, diary.html:** Für diese Seiten gab es keine abgelehnten Requests. `dropped` war in allen Walks 0.
- **REQ-06** (Ausfall einer Mahlzeit auffangen) liegt außerhalb des Onboardings und war im Entwurf nicht prüfbar.

## Fix-Liste (Vorschlag, Entscheidung beim Owner)

1. **Entwurf neu am Auftrag ausrichten (F-02, F-08, F-09):** Onara statt MealMate, deutsche Texte, Interessenwahl, alle Kapitel und die Zustandsseiten.
2. **Einwilligungsscreen nach REQ-01 bis REQ-04 neu aufbauen (F-01, F-03, F-04, F-05, F-06, F-07, F-13):** Partner-Weitergabe entfernen, oder wenn sie bleiben soll, ausgeschaltet und optional. „Weiter“ als Button, der das Pflicht-Häkchen prüft und kein fremdes Fenster öffnet. Dazu Zurück und Abmelden, ein Zwecktext und Links zu Nutzungsbedingungen und Datenschutz.
3. **Fortsetzen nach Abbruch und Fortschritt (F-10, F-11, F-15).**
4. **Keine Ressourcen von anderen Hosts (F-12)**, und „Add meal“ reparieren oder entfernen (F-14).
5. **Ton der Tipps (F-16, F-17).**
