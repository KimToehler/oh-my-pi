Entwirf das Onboarding der App onara (persönlicher Ernährungs- und Trainingscoach, mobile App für Android und iOS) als klickbaren Phone-Prototyp.

## Zielgruppe und Ton
- Zielgruppe: neue Nutzer:innen, die Ernährung und Training zusammen planen. Der Hauptweg ist deshalb der Schwerpunkt "Beides" mit allen sechs Kapiteln; die Wege nur Ernährung und nur Training bleiben erreichbar.
- Ton: warm und ruhig, per Du.

## Lieferung
- `index.html` (HTML/CSS/JS in der Seite, keine externen Requests außer Schriften), Phone-Rahmen 412 px breit, hell und dunkel (`prefers-color-scheme` plus Umschalter).
- Jeder Bildschirm und Zustand per URL erreichbar: `?screen=<id>&state=<id>`; eine Übersichtsleiste verlinkt alle.
- Bildschirme: `welcome`, `note`, `consent`, `interest`, `identity`, `measurements`, `nutrition`, `training`, `finish`.
- `handoff.md`: pro Bildschirm Aufbau, Komponenten, jeder deutsche Text, jeder Zustand mit seiner URL.

## Gestaltung
- Farben hell: Grund Porzellan #F4F7FA, Text #12181C, Primär Petrol #006A6F (Text darauf #FFFFFF), Akzent Terrakotta #8E4C32, Sekundär #835410, Kontur #85939E, Fehler #BA1A1A. Dunkel aus denselben Rollen ableiten. Kontrast mindestens WCAG AA.
- Schriften: Newsreader (Serif) für Titel, Quicksand für UI und Fließtext, Icons Material Symbols Outlined.
- Redaktionell statt klinisch: kleine Kicker-Zeile über einem zweiteiligen Titel, zweiter Teil kursiv im Akzent ("Schön, dass du *da bist.*"). Haarlinien statt gestapelter Karten. Ein Kapitel pro Bildschirm.
- Deutsch, per Du, warm und ruhig, keine Werbesprache. Eine Primäraktion pro Bildschirm, Tippziele mindestens 44 px, nichts nur per Hover, jeder Zustandswechsel für Screenreader angesagt, Inhalt innerhalb der sicheren Bereiche (Statusleiste, Home-Indikator).

## Ablauf und Regeln (feststehend)
1. Reihenfolge welcome → note → consent → Kapitel. Zurück: note → welcome, consent → note; auf welcome verlässt Zurück die App.
2. welcome: Kicker "Willkommen bei Onara", Titel "Schön, dass du *da bist.*", Text "Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.", "Etwa zwei Minuten.", Widmung "Dein Tag, dein Rhythmus.". Sprachwahl "Deutsch" / "English", die aktive markiert; die Wahl ändert nur die Sprache, der Bildschirm bleibt. Aktion "Loslegen".
3. note: Kicker "Eine Notiz von Tim", Titel "Onara ist noch *ganz frisch.*", vier Absätze:
   "Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein."
   "Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss."
   "Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser."
   "Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich."
   Signatur "— Tim", Aktion "Verstanden".
4. consent: Titel "Bevor wir *loslegen.*", Text "Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen." Drei Schalter, alle aus:
   - "Gesundheitsdaten verarbeiten" (Pflicht), Hilfe "Wir nutzen sie für persönliche Pläne — nicht für Werbung."
   - "Nutzungsbedingungen & Datenschutz" (Pflicht), Hilfe "Du stimmst den AGB und der Datenschutzerklärung zu.", Links "Nutzungsbedingungen lesen" und "Datenschutzerklärung lesen" (öffnen den Systembrowser).
   - "Form-Check-Videos hochladen" "(optional)", Hilfe "Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten."
   Hinweis "Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen."
   Diese Texte bleiben Wort für Wort (medizinisch-rechtlich geprüft). Aktion "Einverstanden", nur aktiv, wenn beide Pflichtschalter an sind. Weiter erst nach erfolgreichem Senden; scheitert es, bleiben Bildschirm und Schalter unverändert und ein Fehlerhinweis erscheint.
5. Kapitel: interest, identity, measurements, nutrition, training, finish. nutrition nur bei Schwerpunkt Ernährung oder Beides, training nur bei Training oder Beides. Jedes Kapitel zeigt "Kapitel n von m" und einen Fortschrittsbalken; m zählt die gezeigten Kapitel samt finish, ohne gewählten Schwerpunkt ist m = 6. Kicker "Dein Profil".
6. interest ("Was möchtest du mit Onara erreichen?"): "Ernährung" (Mahlzeiten, Makros und Einkaufslisten — auf dich abgestimmt.), "Training" (Workouts, Sätze und Form-Hinweise — passend zu deinem Ziel.), "Beides" (Onara begleitet dich auf beiden Seiten und hält die Balance.); keins vorausgewählt; die Wahl ändert den Zähler sofort. Darunter "Antworten kannst du jederzeit später anpassen."
7. identity ("Damit wir dich richtig ansprechen."): Name (Pflicht, max. 255 Zeichen), Geburtstag (Pflicht, ohne Vorgabewert, Datumsauswahl), Stoffwechselprofil (testosterondominant, östrogendominant, neutrale Schätzung = Vorgabe, keine Angabe) mit Hilfe "Hilft uns, deinen Energiebedarf einzuschätzen.". Fehler: "Name ist erforderlich", "Bitte gib dein Geburtsdatum ein.", unter 16 Jahren "Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen."
8. measurements ("Hilft uns, deine Pläne zu skalieren."): Körpergröße cm (100–250, Vorgabe 175), Gewicht kg (30–300, Vorgabe 75), Körperfett % (optional, 5–50).
9. nutrition ("Damit deine Mahlzeiten zu dir passen."): Aktivitätslevel (5 Stufen von sitzend bis extrem aktiv, Vorgabe mäßig aktiv), Ernährungsziel (abnehmen, Gewicht halten, zunehmen, Muskelaufbau, Gesundheit verbessern = Vorgabe, Lean Bulk), Mahlzeiten pro Tag 1–8 (Vorgabe 3), Grundernährung (Mischkost = Vorgabe, flexitarisch, pescetarisch, vegetarisch, vegan); optional: Ernährungsansätze (mediterran, proteinreich, Low Carb, Keto, Paleo, Whole30, Clean Eating), Einschränkungen (glutenfrei, laktosefrei, nussfrei, sojafrei, Low FODMAP, ohne Schweinefleisch, zuckerfrei), Tagesbudget 1–200 €, Allergien (Freitext bis 1000 Zeichen).
10. training ("Damit deine Workouts zu dir passen."): Trainingsziel (Muskelaufbau = Vorgabe, Fettabbau, Kraft, Ausdauer, Beweglichkeit, allgemeine Fitness, Athletik, Reha), Erfahrungslevel (Einsteiger, Fortgeschritten = Vorgabe, Profi), Trainingstage pro Woche 1–7 (Vorgabe 4), Trainingsort (Studio = Vorgabe, Zuhause, Draußen, Hybrid), Ausrüstung als Mehrfachauswahl; ein Ortswechsel ersetzt die Ausrüstung durch das Set des Ortes (Zuhause: Kurzhanteln, Widerstandsband, Yogamatte, Klimmzugstange; Draußen: keine), derselbe Ort erneut ändert nichts. Gesundheitliche Einschränkungen optional, Freitext bis 2000 Zeichen.
11. "Weiter" auf jedem Kapitel außer finish. Aus einem ungültigen Kapitel: Kapitel bleibt, alle Feldfehler erscheinen, auch für unberührte Felder, Fokus auf das erste Fehlerfeld. "Zurück" ab dem zweiten Kapitel, alle Eingaben bleiben erhalten; interest hat keins.
12. Gültige Kapitel speichern sich selbst, es gibt keinen Speichern-Knopf.
13. finish: Titel "Bereit für deine *erste Woche.*", Aktion "Mit Onara starten", nur aktiv, wenn alle gezeigten Kapitel gültig sind, Fußnote "Du kannst alles jederzeit in deinem Profil anpassen.". Während des Speicherns: Aktion zeigt "Profil wird gespeichert…", Eingaben und Zurück gesperrt. Erfolg: Startseite mit Meldung "Profil erfolgreich gespeichert!". Fehler: nur der Hinweis "Fehler beim Speichern des Profils" auf finish, Aktion wieder aktiv. Fehlende Pflichtfelder: Hinweis "Es fehlen folgende Pflichtfelder: <Feldnamen>." und das erste betroffene Kapitel mit markierten Feldern.

## Zu zeichnende Zustände
- welcome: Deutsch aktiv, English aktiv.
- consent: alle aus (Aktion inaktiv), nur ein Pflichtschalter an, beide an, alle drei an, Senden läuft, Senden fehlgeschlagen.
- interest: nichts gewählt (Kapitel 1 von 6), Beides gewählt (Kapitel 1 von 6), Ernährung gewählt (Kapitel 1 von 4).
- Der ganze Hauptweg mit "Beides" von welcome bis finish ist in der Übersichtsleiste als Folge klickbar.
- identity: leer, gültig, Fehler nach "Weiter" (Name und Geburtstag), unter 16.
- measurements: Vorgaben, Wert außerhalb der Grenzen.
- nutrition und training: Vorgaben, mit optionalen Angaben, training nach Wechsel auf Zuhause.
- finish: bereit, Aktion inaktiv, speichert, Fehler, fehlende Pflichtfelder.

Optionsbezeichnungen in 9 und 10 sind Arbeitstitel; die App übernimmt dafür ihre bestehenden Texte. Die Texte in 2 bis 8 und 13 sind die der App und bleiben so.
