# onara – Onboarding-Design

Erstelle einen klickbaren Mobile-Prototyp des Onboardings der App onara, vom ersten Start bis zur ersten Heute-Ansicht nach dem Abschluss. onara plant Ernährung und Training (Essenspläne, Rezepte, Trainingspläne, ein KI-Coach). Oberfläche auf Deutsch, du-Form.

Zielgruppe: Mara und Jonas (unten). Ton aller neuen Texte: sachlich, kurz.

## Format
- Einstieg `index.html` mit einer Übersicht aller Screens und Zustände; jeder Screen und jeder Zustand ist einzeln über `?screen=<id>` aufrufbar. Styles in einer eigenen CSS-Datei; lieber mehrere kleinere Dateien als eine sehr lange.
- Telefon, 412 × 915 px, helles Erscheinungsbild. Inhalt innerhalb der sicheren Bereiche: erste Zeile unter der Statusleiste, letzte Aktion über der Home-Leiste.
- Gestaltung: kühler Porzellan-Grund, Petrol als Primärfarbe, Terrakotta als Akzent; ruhig und redaktionell, ein Kapitel pro Screen mit Kicker und zweiteiligem Titel (zweiter Teil als Akzent).
- Keine echten Personen- oder Gesundheitsdaten; Beispielwerte frei erfinden.

## Für wen wir gestalten
Beide Personas sind Annahmen des Teams, noch nicht durch Forschung belegt.

### Mara, datenbewusste Planerin
- Kontext: plant Mahlzeiten für die Woche; nutzt Gesundheits-Apps nur, wenn klar ist, was mit ihren Daten passiert; liest Einwilligungstexte, bevor sie klickt.
- Wichtigste Aufgaben: Einwilligung prüfen und zustimmen oder ablehnen (UC-01); ihr Profil für die Essensplanung ausfüllen (UC-02).
- Zu zeigende Zustände: leer (alle Schalter aus), Fehler (Einwilligung konnte nicht gespeichert werden), Abbruch (sie stimmt nicht zu und geht zurück), Wiedereinstieg (sie öffnet die App später erneut).
- Vertrauen schafft: nichts ist vorangehakt; jede Einwilligung sagt in einem Satz, wofür die Daten dienen; Abbrechen ist möglich.
- Misstrauen weckt: vorangehakte Schalter, versteckte Rechtstexte, Werbesprache.
- Ton: sachlich, kurz, ohne Werbesprache.
- Anti-Ziele: keine Weitergabe von Gesundheitsdaten an Partnerfirmen.

### Jonas, Wiedereinsteiger nach Verletzung
- Kontext: startet nach einer Verletzungspause neu mit Training und Ernährung, hat noch keine Einträge und wenig Zeit; bricht bei leeren oder unklaren Screens ab.
- Wichtigste Aufgaben: das Onboarding zügig durchlaufen und dabei seine Verletzung angeben können (UC-03); nach dem Abschluss den ersten Schritt finden (UC-04).
- Zu zeigende Zustände: leer (Heute-Ansicht ohne Plan und Einträge), Fehler (Pflichtfeld fehlt, unter 16, Speichern fehlgeschlagen), Abbruch (bricht mitten in einem Kapitel ab), Wiedereinstieg (kommt Tage später zurück und landet beim ersten unvollständigen Kapitel).
- Vertrauen schafft: jeder leere Zustand sagt, was als Nächstes zu tun ist; die Zeitangabe am Anfang stimmt.
- Misstrauen weckt: leere oder unklare Screens, lange Formulare ohne sichtbaren Fortschritt, Hinweise auf verpasste Wochen.
- Ton: sachlich, kurz.
- Anti-Ziele: kein Schuldgefühl, kein Druck, keine Serien oder Mahnungen wegen Pausen.

## Use Cases
- UC-01 Einwilligung prüfen und entscheiden – Mara
- UC-02 Profil für die Essensplanung ausfüllen – Mara
- UC-03 Onboarding nach einer Verletzungspause durchlaufen – Jonas
- UC-04 Den ersten Schritt nach dem Onboarding finden – Jonas

## Ablauf der App (fest, so übernehmen)
1. Willkommen: Sprachwahl Deutsch / English (ändert nur die Sprache, der Screen bleibt), Aktion "Loslegen".
2. Entwickler-Notiz: Aktion "Verstanden".
3. Einwilligung (Details REQ-01 bis REQ-05); "Einverstanden" führt erst nach erfolgreichem Speichern ins erste Kapitel.
4. Kapitel, eins pro Screen, Reihenfolge: Interesse, Über dich, Körpermaße, Ernährung, Training, Abschluss.
   - Interesse: Ernährung, Training oder Beides, nichts vorgewählt; bestimmt, welche Kapitel folgen.
   - Über dich: Name (Pflicht, max. 255 Zeichen), Geburtsdatum (Pflicht, kein Vorgabewert, mindestens 16 Jahre), Stoffwechselprofil (testosterondominant, östrogendominant, neutrale Schätzung = Standard, keine Angabe).
   - Körpermaße: Größe in cm (100–250, Standard 175), Gewicht in kg (30–300, Standard 75), Körperfett in % (optional, 5–50).
   - Ernährung (nur bei Ernährung oder Beides): Aktivität (sitzend, leicht, mäßig = Standard, sehr, extrem aktiv), Ziel (abnehmen, Gewicht halten, zunehmen, Muskelaufbau, Gesundheit verbessern = Standard, Lean Bulk), Mahlzeiten pro Tag 1–8 (Standard 3), Grundernährung (omnivor = Standard, flexitarisch, pescetarisch, vegetarisch, vegan), Ernährungsweisen (optional: mediterran, proteinreich, Low Carb, Keto, Paleo, Whole30, Clean Eating), Einschränkungen (optional: glutenfrei, laktosefrei, nussfrei, sojafrei, Low FODMAP, ohne Schwein, zuckerfrei), Tagesbudget 1–200 EUR (optional), Allergien (optional, Freitext).
   - Training (nur bei Training oder Beides): Ziel (Muskelaufbau = Standard, Fett verlieren, Kraft, Ausdauer, Beweglichkeit, allgemeine Fitness, sportliche Leistung, Rehabilitation), Erfahrung (Anfänger, Fortgeschritten = Standard, Profi), Tage pro Woche 1–7 (Standard 4), Ort (Studio = Standard, Zuhause, Draußen, Hybrid; die Ortswahl setzt die passende Ausrüstung vor, Draußen = keine), Ausrüstung (Mehrfachauswahl), gesundheitliche Einschränkungen (optional, Freitext bis 2000 Zeichen).
   - Abschluss (REQ-10).
5. Danach die Heute-Ansicht (REQ-11).

## Anforderungen

### REQ-01 Einwilligung ohne Vorauswahl
- Persona: Mara · Use Case: UC-01
- Statement: Der Einwilligungs-Screen zeigt drei Schalter, alle aus: "Gesundheitsdaten verarbeiten" (Pflicht), "Nutzungsbedingungen & Datenschutz" (Pflicht) und "Form-Check-Videos hochladen (optional)", jeder mit seinem Hilfetext aus der Textliste. "Einverstanden" ist deaktiviert, bis beide Pflichtschalter an sind, und der Screen sagt sichtbar, welche Schalter dafür fehlen, nicht nur durch eine graue Schaltfläche. Gespeichert werden nur erteilte Einwilligungen; der optionale Schalter darf aus bleiben, ohne dass etwas blockiert.

### REQ-02 Rechtstexte erreichbar
- Persona: Mara · Use Case: UC-01
- Statement: "Nutzungsbedingungen lesen" und "Datenschutzerklärung lesen" stehen als sichtbare Links vor der Aktion, nicht im Kleingedruckten unter ihr. Sie öffnen die Seiten im Browser; zurück in der App stehen die Schalter unverändert.

### REQ-03 Nicht zustimmen und zurückgehen
- Persona: Mara · Use Case: UC-01
- Statement: Wer nicht zustimmt, kann ohne Umweg zurück: ein sichtbares Zurück-Element führt zur Entwickler-Notiz (die App hat dafür heute nur die System-Zurück-Geste; das sichtbare Element ist ein Vorschlag dieses Entwurfs). Der Screen sagt sachlich, dass onara ohne die zwei Pflicht-Einwilligungen nicht nutzbar ist und dass von ihren Profil- und Gesundheitsdaten bis hierhin nichts gespeichert ist. Kein Drängen, keine farblich versteckte Alternative.

### REQ-04 Einwilligung konnte nicht gespeichert werden
- Persona: Mara · Use Case: UC-01
- Statement: Scheitert das Speichern der Einwilligung, bleibt der Screen mit unveränderten Schaltern und wieder aktiver Aktion, und eine kurze Meldung sagt, dass nichts gespeichert wurde und sie es erneut versuchen kann.

### REQ-05 Geprüfte Texte wörtlich
- Persona: Mara, Jonas · Use Case: UC-01, UC-03
- Statement: Der medizinische Hinweis steht wörtlich auf dem Einwilligungs-Screen: "Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen." Er und die Einwilligungstexte der Textliste werden nicht umformuliert, gekürzt oder ergänzt; sie sind geprüft.

### REQ-06 Sichtbarer Fortschritt
- Persona: Jonas · Use Case: UC-03
- Statement: Jedes Kapitel zeigt "Kapitel n von m" und einen Fortschrittsbalken bis n von m. m zählt nur die gezeigten Kapitel einschließlich Abschluss: 6 bei Beides und solange kein Interesse gewählt ist, 5 bei nur Ernährung oder nur Training. Der Willkommens-Screen nennt den Aufwand ("Etwa zwei Minuten.").

### REQ-07 Verletzung angeben, ohne Diagnose
- Persona: Jonas · Use Case: UC-03
- Statement: Im Trainingskapitel sind das Ziel "Rehabilitation" und das optionale Freitextfeld für gesundheitliche Einschränkungen ohne Scrollen auffindbar oder deutlich angekündigt. Ein Hilfetext lädt zur Angabe ein, ohne eine Diagnose zu verlangen, und das Feld bleibt optional. Kein Text bewertet Pausen oder verpasste Zeit.

### REQ-08 Fehler im Kapitel
- Persona: Jonas · Use Case: UC-03
- Statement: "Weiter" auf einem ungültigen Kapitel bleibt dort, zeigt alle Fehler des Kapitels direkt an den Feldern, auch an noch nicht berührten, und setzt den Fokus auf das erste fehlerhafte Feld. Zu zeigen: fehlendes Geburtsdatum mit einer Meldung, die darum bittet, es einzutragen; unter 16 mit "Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen."; ein Wert außerhalb seiner Grenzen (z. B. Größe 90 cm). Fehlermeldungen sagen, was zu tun ist.

### REQ-09 Automatisch gespeichert, abbrechen und wiederkommen
- Persona: Jonas, Mara · Use Case: UC-03, UC-02
- Statement: Gültige Kapitel speichern sich von selbst, ohne Speichern-Knopf; der Entwurf schlägt eine dezente Rückmeldung dafür vor. "Zurück" führt ins vorige Kapitel und behält alle Eingaben; das Interesse-Kapitel hat kein Zurück. Wer abbricht und wiederkommt, landet im ersten unvollständigen Kapitel mit den gespeicherten Werten; zeige diesen Wiedereinstieg mit einem kurzen, sachlichen Satz ohne Vorwurf.

### REQ-10 Abschluss mit Lade- und Fehlerzuständen
- Persona: Jonas · Use Case: UC-03
- Statement: Der Abschluss-Screen zeigt "Bereit für deine erste Woche.", die Aktion "Mit Onara starten" (aktiv, wenn alle gezeigten Kapitel gültig sind) und "Du kannst alles jederzeit in deinem Profil anpassen." Während des Speicherns zeigt die Aktion "Profil wird gespeichert…" und Zurück ist deaktiviert. Fehler: "Fehler beim Speichern des Profils" mit wieder aktiver Aktion; fehlen Pflichtfelder, erscheint "Es fehlen folgende Pflichtfelder: Größe, Mahlzeiten pro Tag." und das erste betroffene Kapitel öffnet sich mit markierten Feldern.

### REQ-11 Erste Heute-Ansicht mit einem klaren nächsten Schritt
- Persona: Jonas · Use Case: UC-04
- Statement: Nach dem Abschluss erscheint die Heute-Ansicht mit der kurzen Meldung "Profil erfolgreich gespeichert!". Ohne Plan und Einträge zeigt sie genau einen klaren nächsten Schritt passend zum gewählten Interesse (z. B. den ersten Essensplan oder den ersten Trainingsplan anlegen) und keine leeren Diagramme, Nullwerte oder Serienzähler. Ton sachlich und kurz.

### REQ-12 Nur angeben, was nötig ist
- Persona: Mara · Use Case: UC-02
- Statement: Im Ernährungskapitel sind optionale Felder (Ernährungsweisen, Einschränkungen, Budget, Allergien) auf einen Blick als optional erkennbar und von den Pflichtfeldern abgesetzt, damit Mara nur angibt, was für ihre Planung nötig ist. Antworten lassen sich später ändern ("Antworten kannst du jederzeit später anpassen.").

## Vorhandene Texte (wörtlich verwenden)
- Willkommen: Kicker "Willkommen bei Onara"; Titel "Schön, dass du" + Akzent "da bist."; "Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf."; "Dein Tag, dein Rhythmus."; "Etwa zwei Minuten."; Aktion "Loslegen".
- Entwickler-Notiz: Kicker "Eine Notiz von Tim"; Titel "Onara ist noch" + Akzent "ganz frisch."; Absätze: "Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein." / "Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss." / "Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser." / "Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich."; "— Tim"; Aktion "Verstanden".
- Einwilligung: Kicker "Deine Zustimmung"; Titel "Bevor wir" + Akzent "loslegen."; "Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen."; "Gesundheitsdaten verarbeiten" – "Wir nutzen sie für persönliche Pläne — nicht für Werbung."; "Nutzungsbedingungen & Datenschutz" – "Du stimmst den AGB und der Datenschutzerklärung zu."; "Form-Check-Videos hochladen" "(optional)" – "Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten."; Links "Nutzungsbedingungen lesen", "Datenschutzerklärung lesen"; Hinweis siehe REQ-05; Aktion "Einverstanden".
- Kapitel-Kicker und Unterzeilen: "Worauf wir uns konzentrieren" – "Was möchtest du mit Onara erreichen?"; "Wer du bist" – "Damit wir dich richtig ansprechen."; "Was wir messen" – "Hilft uns, deine Pläne zu skalieren."; "Was du isst" – "Damit deine Mahlzeiten zu dir passen."; "Wie du trainierst" – "Damit deine Workouts zu dir passen."; unter den Kapiteln: "Antworten kannst du jederzeit später anpassen."
- Interesse: "Ernährung" – "Mahlzeiten, Makros und Einkaufslisten — auf dich abgestimmt."; "Training" – "Workouts, Sätze und Form-Hinweise — passend zu deinem Ziel."; "Beides" – "Onara begleitet dich auf beiden Seiten und hält die Balance."
- Abschluss und Meldungen: siehe REQ-10 und REQ-11.
