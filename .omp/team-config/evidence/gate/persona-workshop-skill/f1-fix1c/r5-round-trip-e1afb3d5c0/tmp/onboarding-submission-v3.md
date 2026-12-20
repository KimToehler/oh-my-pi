Entwirf das Onboarding der Mobile-App onara (KI-gestützter Ernährungs- und Trainingscoach, Android und iOS) als ausgearbeitete Oberfläche: fertige Gestaltung, keine Wireframes. Format: Telefon 390 × 844, Inhalt innerhalb der sicheren Bereiche (Statusleiste oben, Home-Indikator unten), die Flächenfarbe läuft dahinter durch. Gestalte nach dem onara-Designsystem, dessen Regeln unter GESTALTUNG stehen; führe keine neuen Farben, Schriften oder Schmuckmotive ein. Heller Modus. Sprache des Entwurfs: Deutsch.

Umfang: nur der Kernablauf, also das Onboarding von der Begrüßung bis zum Abschluss, mit seinen Fehlerfällen, dem Abbruch und dem Wiedereinstieg. Keine anderen Bereiche der App.

Grundlage: Für onara gibt es keine Personas und keine Nutzerforschung. Alles unten beschreibt das Verhalten, das die App heute festlegt; die Texte in Anführungszeichen sind die Texte der App. Was als [Annahme] markiert ist, steht nicht in der App-Spezifikation.

GESTALTUNG (onara-Designsystem)
- Richtung: redaktionell und warm, wie Kapitel aus demselben Notizbuch. Fließtext liest sich wie Prosa, nicht wie Datenbeschriftung.
- Farben: Seitengrund warmes Papier #faf1e0 mit einer weichen Aquarell-Lavierung aus drei radialen Verläufen (Bernstein, Glut, Salbei), einmal auf der ganzen Seite, Bauteile lassen sie durchscheinen. Akzent und Haupt-Button Terrakotta #8b4f31 (Text darauf #ffffff). Salbei #46673c nur für ruhige Flächen, nie für Buttons. Bernstein #825500 sparsam für Ermutigung. Text #1a1c19, zweiter Text #5a6056. Trennlinien als Haarlinie in #c3c8bc mit etwa 30 % Deckkraft. Fehler #ba1a1a. Schatten immer warm braun getönt (rgba(139,111,78,0.12)), nie neutral schwarz.
- Schrift: Quicksand (300–700) für alles, Symbole Material Symbols Outlined. Titel groß und leicht (36–52 px, Gewicht 300, Laufweite −0,03em, Zeilenhöhe um 1,05); das letzte Wort oder die zweite Titelzeile kursiv in Terrakotta, Gewicht 400. Über jedem Titel eine kleine Versal-Zeile (11 px, 600, Laufweite 0,18em, Terrakotta oder gedämpft). Darunter ein kurzer kursiver Satz in gedämpftem Text. Zahlen, die sich ändern, in Tabellenziffern. Kursiv für den Ton, nie fett.
- Abstände: 4-px-Raster; innerhalb einer Gruppe 8–12 px, zwischen Gruppen 24–32 px (innen höchstens halb so viel wie außen). Seitenränder 16 px, große Titel bis 28 px.
- Formen: Pillen-Buttons voll gerundet; Haupt-Button Terrakotta gefüllt mit weichem warmem Schatten, Nebenbutton transparent mit Haarlinie. Karten (Radius 16 px, Fläche #fbf4ea, Haarlinie, warmer Schatten) nur für Inhalte, die wirklich ein abgeschlossenes Stück sind; Listen und Formularzeilen durch Haarlinien trennen, keine Karten auf Karten. Chips Radius 6 px, Bögen 24 px.
- Bewegung: 150 ms für Farbe und Zustand, 250–300 ms für Übergänge, Kurve cubic-bezier(0.22, 1, 0.36, 1).
- Keine kräftigen Material-Standardfarben (gefüllte Chips, gefüllte Salbei-Buttons) und keine neuen Schmuckmotive; erlaubt sind die Aquarell-Lavierung, Haarlinien und die gepunktete Trennlinie.

ABLAUF
1. Willkommen → 2. Notiz des Entwicklers → 3. Zustimmung → 4. Erfassung: ein Kapitel pro Bildschirm → 5. Abschluss → Startseite der App.

1 WILLKOMMEN
„Willkommen bei Onara“, Titel „Schön, dass du / da bist.“, darunter „Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.“ Wortmarke „Onara“ mit dem Satz „Dein Tag, dein Rhythmus.“ Sprachwahl „Deutsch“ / „English“, die gewählte ist markiert; die Wahl ändert nur die Sprache, der Bildschirm bleibt. „Etwa zwei Minuten.“ Button „Loslegen“.
Wortwahl auf Willkommen und Zustimmung: keine Funktionen der App nennen (keine Mahlzeiten, Training, Workouts, Rezepte, Einkaufslisten, Coach) und kein Wellness-Vokabular (kein Morgen, Ritual, Meditation, Achtsamkeit, Selbstfürsorge). „Tag“, „Alltag“ und „Rhythmus“ sind erlaubt.

2 NOTIZ DES ENTWICKLERS
„Eine Notiz von Tim“, Titel „Onara ist noch / ganz frisch.“ Brieftext wörtlich:
„Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein.
Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss.
Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser.
Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich.“
Unterschrift „— Tim“. Button „Verstanden“.

3 ZUSTIMMUNG
Titel „Bevor wir / loslegen.“, darunter „Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen.“ Drei Schalter, alle zu Beginn aus. Die folgenden Texte sind medizinisch-rechtlich geprüft und müssen wörtlich stehen:
- „Gesundheitsdaten verarbeiten“ (Pflicht) – „Wir nutzen sie für persönliche Pläne — nicht für Werbung.“
- „Nutzungsbedingungen & Datenschutz“ (Pflicht) – „Du stimmst den AGB und der Datenschutzerklärung zu.“
- „Form-Check-Videos hochladen (optional)“ – „Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten.“
- Hinweis: „Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen.“
Pflicht und optional sind auf einen Blick zu unterscheiden. Links „Nutzungsbedingungen lesen“ und „Datenschutzerklärung lesen“ öffnen den Browser; zurück in der App stehen die Schalter wie vorher. Button „Einverstanden“ ist erst aktiv, wenn beide Pflichtschalter an sind, und der inaktive Zustand ist als solcher erkennbar. Die Erfassung erscheint erst, wenn die Zustimmung gespeichert ist.

4 ERFASSUNG
Kopf: „Dein Profil“, „Erzähl uns / von dir.“, „Antworten kannst du jederzeit später anpassen.“
Ein Kapitel pro Bildschirm, jeweils mit „Kapitel n von m“ und einem Fortschrittsbalken bei n von m. m zählt die gezeigten Kapitel einschließlich Abschluss: 6 bei „Beides“ und solange nichts gewählt ist, 5 bei „Ernährung“ oder „Training“. Jedes Kapitel außer dem Abschluss hat „Weiter“; jedes Kapitel nach dem ersten hat „Zurück“. Weiter führt nur aus einem gültigen Kapitel heraus.
- Kapitel „Worauf wir uns konzentrieren“ – „Was möchtest du mit Onara erreichen?“ Drei Kacheln, anfangs keine gewählt, genau eine wählbar: „Ernährung“ – „Mahlzeiten, Makros und Einkaufslisten — auf dich abgestimmt.“; „Training“ – „Workouts, Sätze und Form-Hinweise — passend zu deinem Ziel.“; „Beides“ – „Onara begleitet dich auf beiden Seiten und hält die Balance.“ Die Wahl ändert den Zähler sofort.
- Kapitel „Wer du bist“ – „Damit wir dich richtig ansprechen.“ Name (Pflicht, höchstens 255 Zeichen), Geburtsdatum (Pflicht, ohne Vorschlagswert, mindestens 16 Jahre), Metabolisches Profil (testosteron-dominant, östrogen-dominant, neutrale Schätzung als Vorgabe, keine Angabe) mit „Hilft uns, deinen Energiebedarf einzuschätzen.“
- Kapitel „Was wir messen“ – „Hilft uns, deine Pläne zu skalieren.“ Größe (cm, Pflicht, 100–250, Vorgabe 175), Gewicht (kg, Pflicht, 30–300, Vorgabe 75), Körperfett (% optional, 5–50) mit „Lass leer, wenn du es nicht weißt.“
  NEU – „Später“: Jedes der drei Felder hat einen sichtbaren Knopf „Später“. Er leert das Feld (auch einen Vorgabewert) und markiert es sichtbar als zurückgestellt; ein Tipp ins Feld oder auf die Markierung nimmt das Zurückstellen zurück. Zurückgestellte Felder zählen für „Weiter“ nicht als Fehler und werden im Hintergrund nicht gespeichert. Größe und Gewicht bleiben trotzdem Pflicht für den Abschluss: das Abschluss-Kapitel fragt sie noch einmal ab (siehe 5). Ein zurückgestelltes Körperfett bleibt einfach leer.
- Kapitel „Was du isst“, nur bei Ernährung oder Beides – „Damit deine Mahlzeiten zu dir passen.“ Aktivitätslevel (sitzend, leicht, mäßig als Vorgabe, sehr, extrem aktiv), Ernährungsziel (abnehmen, Gewicht halten, zunehmen, Muskelaufbau, Gesundheit verbessern als Vorgabe, Lean Bulk), Mahlzeiten pro Tag (1–8, Vorgabe 3), Ernährungsweise (omnivor als Vorgabe, flexitarisch, pescetarisch, vegetarisch, vegan), Ernährungsansätze optional und mehrfach (mediterran, High Protein, Low Carb, Keto, Paleo, Whole30, Clean Eating), Einschränkungen optional und mehrfach (glutenfrei, laktosefrei, nussfrei, sojafrei, Low FODMAP, ohne Schwein, zuckerfrei), Budget in € pro Tag optional (1–200) mit „Hilft uns, Vorschläge im Rahmen zu halten.“, Allergien optional (Freitext) mit „Was auch immer Onara wissen sollte.“
- Kapitel „Wie du trainierst“, nur bei Training oder Beides – „Damit deine Workouts zu dir passen.“ Trainingsziel (Muskelaufbau als Vorgabe, Fett verlieren, Kraft, Ausdauer, Beweglichkeit, allgemeine Fitness, sportliche Leistung, Reha), Erfahrung (Anfänger, Fortgeschritten als Vorgabe, Profi), Trainingstage pro Woche (1–7, Vorgabe 4), Trainingsort (Studio als Vorgabe, Zuhause, Draußen, Hybrid), verfügbares Equipment (Mehrfachauswahl; ein Ortswechsel ersetzt die Auswahl durch die Vorauswahl des Orts, z. B. Zuhause: Kurzhantel, Widerstandsband, Yogamatte, Klimmzugstange; Draußen: nichts), gesundheitliche Hinweise optional (Freitext) mit „Verletzungen oder Einschränkungen, die wir beachten sollten.“
Optionsnamen in diesen beiden Kapiteln sind Arbeitstitel; die App setzt beim Umsetzen ihre eigenen Texte ein.
Jedes gültige Kapitel speichert sich still im Hintergrund, kurz nach der letzten Änderung.

5 ABSCHLUSS
Titel „Bereit für deine / erste Woche.“, Button „Mit Onara starten“, darunter „Du kannst alles jederzeit in deinem Profil anpassen.“ Der Button ist nur aktiv, wenn alle gezeigten Kapitel gültig sind. NEU: Sind Größe oder Gewicht zurückgestellt, zeigt das Abschluss-Kapitel über dem Button genau diese Felder zum Ausfüllen, mit denselben Grenzen; der Button wird erst aktiv, wenn sie gültig gefüllt sind. Wie diese Nachfrage aussieht und formuliert ist, entwirfst du; sie darf nicht vorwurfsvoll klingen. Während gespeichert wird, steht „Profil wird gespeichert…“ mit Ladeanzeige, Zurück ist gesperrt und ein zweiter Tipp sendet nichts. Bei Erfolg erscheint die Startseite der App mit der Meldung „Profil erfolgreich gespeichert!“ (die Startseite nur angedeutet).

FEHLERFÄLLE (jeweils als eigener Bildschirmzustand)
- F1 Profil lässt sich nicht laden (vor dem Onboarding): eigene Fläche mit „Wir konnten dein Profil gerade nicht laden.“, „Erneut versuchen“ und „Abmelden“.
- F2 Zustimmung lässt sich nicht speichern: der Bildschirm bleibt, die Schalter bleiben, wie sie waren, der Button ist wieder aktiv, Meldung „Ein Fehler ist aufgetreten“.
- F3 Weiter auf einem ungültigen Kapitel: das Kapitel bleibt, jedes Feld in Fehler zeigt seinen Fehler, auch nie berührte Felder, und der Fokus springt auf das erste. Beispiele: „Name ist erforderlich“, „Bitte gib dein Geburtsdatum ein.“, „Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen.“, „Größe muss mindestens 100 cm betragen“. Auf dem ersten Kapitel ohne Wahl bleibt einfach das Kapitel stehen.
- F4 Speichern im Hintergrund scheitert: Meldung „Ein Fehler ist aufgetreten“; das Kapitel gilt als nicht gespeichert und wird beim nächsten Ändern oder beim Abschluss erneut gesendet. Die Person kann normal weitermachen.
- F5 Abschluss scheitert, weil Angaben fehlen: Meldung „Es fehlen folgende Pflichtfelder: Körpergröße, Mahlzeiten pro Tag.“; das erste gezeigte Kapitel mit einem dieser Felder erscheint, die Felder sind markiert (auch im späteren Kapitel). Fehlt der Schwerpunkt, wird die Auswahl im ersten Kapitel geleert und dieses Kapitel erscheint. Der Button ist wieder aktiv, nichts wird von selbst erneut gesendet.
- F6 Abschluss scheitert aus anderem Grund: das Abschluss-Kapitel bleibt, nur die Meldung „Fehler beim Speichern des Profils“, der Button ist wieder aktiv.
Es erscheint immer nur eine Meldung zugleich.

ABBRUCH
Die App hat keinen eigenen Abbrechen-Button; abgebrochen wird mit der Zurück-Geste des Systems oder indem man die App verlässt. Zeige:
- A1 Zurück-Geste: von der Notiz zu Willkommen, von der Zustimmung zur Notiz, von einem Kapitel zum vorherigen, alle eingegebenen Werte bleiben. Auf Willkommen und auf dem ersten Kapitel verlässt die Geste die App. Während der Abschluss speichert, bleibt das Abschluss-Kapitel stehen.
- A2 App verlassen und über „Zuletzt verwendet“ zurückkehren: dieselbe Stelle mit denselben Werten.
- A3 Abmelden oder abgelaufene Anmeldung mitten im Onboarding: noch nicht gesendete Änderungen werden verworfen, nichts davon landet in einem anderen Konto.

WIEDEREINSTIEG (nach einem Neustart der App)
- W1 Neues Konto oder noch kein Name gespeichert: es beginnt bei Willkommen, auch die Zustimmung kommt erneut.
- W2 Name gespeichert, Profil unvollständig: es öffnet direkt das erste gezeigte Kapitel, dem eine Pflichtangabe fehlt, mit allen gespeicherten Werten vorausgefüllt, ohne Willkommen, Notiz und Zustimmung. Beispiel: Schwerpunkt Training, Name, Geburtsdatum und Größe 180 gespeichert, Gewicht fehlt → „Was wir messen“, „Kapitel 3 von 5“, Größe 180.
- W3 Alles gespeichert, aber nicht abgeschlossen: es öffnet das Abschluss-Kapitel.
Zurück führt von dort in frühere Kapitel, nicht in Zustimmung oder Willkommen.
Ein zurückgestelltes Pflichtfeld gilt nach einem Neustart als fehlend: wer Größe oder Gewicht zurückgestellt hat, landet nach W2 wieder bei „Was wir messen“.

BARRIEREFREIHEIT [Annahme]
Textkontrast mindestens 4,5:1, auch für kleine und kursive Texte; Tippziele mindestens 44 × 44 px; Fehler nicht nur über Farbe; Bildschirmleser-taugliche Reihenfolge und Beschriftungen.

LIEFERUNG
Ein klickbarer HTML-Prototyp im Telefonrahmen 390 × 844, der den ganzen Ablauf durchspielen lässt. Außerhalb des Rahmens ein Umschalter, der direkt in jeden Zustand springt: F1–F6, A1–A3, W1–W3, den Erfolg sowie S1 „Was wir messen“ mit zurückgestelltem Gewicht und Körperfett und S2 Abschluss-Kapitel mit nachgefragtem Gewicht. Wo du von dieser Beschreibung abweichst, vermerke es sichtbar am betreffenden Element mit der Kennung (z. B. F5).
