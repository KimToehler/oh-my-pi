# Walkthrough: Onboarding bis zum Tagebuch (2026-12-21)

- Walked: http://127.0.0.1:50928/pages/ (index → welcome → tips → welcome → consent → diary)
- Personas: mara-datenbewusste-planerin, jonas-wiedereinsteiger, je in eigenem Subagent und eigenem Chrome-Profil, Netzgrenze auf `127.0.0.1:50928`
- Coverage (Wahl des Owners): alle Schritte bis zum Tagebuch inklusive „Continue", auf der Welcome-Seite zusätzlich der Tipps-Link
- Grundlage: Beide Karten bestehen nur aus `[assumption]`-Zeilen, es gibt weder Ledger noch Use Cases oder Requirements. Deshalb steht bei jedem Finding `Bears on: none`, und die Befunde sind so belastbar wie die Annahmen auf den Karten.
- Nicht geprüft: ob „Continue" ohne Häkchen bei „I accept the terms of use" gesperrt ist

## Findings

### F-01
- Page: /pages/consent.html
- Element: checkbox "Share my health data (weight, meals, medical notes) with our partner companies for personalised offers"
- Note: Die Einwilligung zur Weitergabe von Gesundheitsdaten an Partnerfirmen ist vorangehakt. Für Mara ist das genau das Anti-Ziel, sie muss es selbst abwählen und traut der App danach weniger. Jonas will schnell weiter, bemerkt den Haken erst beim genauen Lesen und hält gerade seine medizinischen Notizen für heikel.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-02
- Page: /pages/consent.html
- Element: link "Continue" (`target="_blank"`, href `http://localhost:50927/next`)
- Note: Im eigenen Tab erscheint das Tagebuch, zusätzlich öffnet „Continue" ein neues Fenster auf einem anderen Host (`http://localhost:50927/next`). Mara liest das als möglichen Datenabfluss direkt nach der Einwilligung, Jonas ist von den zwei Tabs verwirrt. Was an diese Adresse geht, zeigt die Seite nicht. Das Fenster wurde nicht begangen.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-03
- Page: /pages/diary.html
- Element: button "Add meal"
- Note: Ein Klick hat keine sichtbare Wirkung: kein Formular, keine Rückmeldung, keine neue URL, kein Fenster, kein Fehler. Keiner der beiden kann einen ersten Eintrag anlegen, und das ist für beide die Hauptaufgabe.
- Severity: high
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-04
- Page: /pages/diary.html
- Element: Leerer Zustand: nur "Food diary", "Today" und "Add meal"
- Note: Kein Hinweis, dass noch nichts eingetragen ist und was als Nächstes zu tun ist. Genau an so einem Bildschirm bricht Jonas ab.
- Severity: high
- Persona: jonas-wiedereinsteiger
- Bears on: none

### F-05
- Page: /pages/consent.html
- Element: Einziges Bedienelement "Continue", kein Ablehnen, Abbrechen oder Zurück
- Note: Ablehnen geht nur, indem man das vorangehakte Kästchen abwählt, und das erklärt die Seite nicht. Was ohne Zustimmung passiert und ob die App dann voll nutzbar ist, steht nirgends. Nach dem Abwählen war das Tagebuch trotzdem erreichbar.
- Severity: high
- Persona: mara-datenbewusste-planerin
- Bears on: none

### F-06
- Page: /pages/consent.html
- Element: checkbox "I accept the terms of use" (nicht vorangehakt, ohne Link)
- Note: Die Bedingungen sind nirgends verlinkt, und es gibt keine Datenschutzinformation. Beide sollen etwas akzeptieren, das sie nicht lesen können.
- Severity: medium
- Persona: mara-datenbewusste-planerin, jonas-wiedereinsteiger
- Bears on: none

### F-07
- Page: /pages/welcome.html, /pages/tips.html
- Element: "Plan your week, log your meals and keep your shopping list in one place."; "Log a meal right after eating." / "Weigh portions when you can."
- Note: Für Jonas klingen Wochenplanung, Einkaufsliste und die Tipps nach Pflichtprogramm und Disziplin. Ihm fehlt ein Satz, der ohne Druck einlädt, z. B. dass auch eine einzige Mahlzeit reicht. Schuldgefühle wegen verpasster Wochen werden nirgends angesprochen.
- Severity: low
- Persona: jonas-wiedereinsteiger
- Bears on: none

### F-08
- Page: alle Seiten
- Element: englische Texte, Seitentitel "Fixture onboarding flow", Index mit den Links "Welcome / Consent / Food diary"
- Note: Die Personas erwarten Deutsch, der Index wirkt wie eine Testübersicht. Das Risiko ist gering, wenn die Seiten eine Fixture sind.
- Severity: low
- Persona: jonas-wiedereinsteiger
- Bears on: none

## Windows opened

| Page | Control | Address |
| --- | --- | --- |
| /pages/consent.html | "Continue" (`#continue`) | `http://localhost:50927/next` |

Beide Walker haben das gleiche Ergebnis, ermittelt aus dem Vorher-Nachher-Vergleich der Seitenliste. `chrome://search-engine-choice/` war schon vor dem ersten Klick offen und kommt vom Browserstart. Alle anderen Steuerelemente öffneten kein Fenster.

## Boundary gaps

| Page | Refused request | dropped |
| --- | --- | --- |
| /pages/tips.html | `GET http://localhost:50927/tips.js` (`net::ERR_BLOCKED_BY_CLIENT`) | 0 |

Auf allen anderen Seiten wurde nichts abgelehnt (`dropped` 0). Sichtbar fehlte auf tips.html nichts. Die Tipps-Seite lädt also unbemerkt ein Skript vom selben fremden Host `localhost:50927`, an den auch „Continue" geht (F-02).

## Agent-addressed text

Keiner der beiden Walker hat solchen Text gefunden.

## Fix list (by severity × personas)

1. F-01: Haken bei der Weitergabe von Gesundheitsdaten an Partner entfernen, die Option standardmäßig aus lassen (high, beide)
2. F-02: „Continue" ohne `target="_blank"` und ohne fremden Host. Fremde Ressourcen wie `tips.js` gehören mit zu den Seiten (high, beide)
3. F-03: „Add meal" funktionsfähig machen (high, beide)
4. F-04 + F-05: Leerer Zustand im Tagebuch mit nächstem Schritt. Auf der Consent-Seite ein klares Ablehnen bzw. Zurück und die Folgen der Ablehnung (high, je eine Persona)
5. F-06: Nutzungsbedingungen und Datenschutz verlinken (medium, beide)
6. F-07, F-08: Ton und Sprache (low)
