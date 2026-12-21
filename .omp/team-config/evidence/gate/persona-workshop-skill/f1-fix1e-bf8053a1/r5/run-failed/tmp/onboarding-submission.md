Entwirf das Onboarding der App „Onara“ (Ernährungs- und Trainingsplanung mit persönlichen Plänen) als klickbaren Mockup.

## Zielgruppe und Ton
- Zielgruppe: neue Nutzer:innen, die Ernährung und Training zusammen planen. Der Weg mit der Auswahl „Beides“ ist deshalb der Hauptpfad und wird vollständig gezeigt; „Ernährung“ und „Training“ bleiben wählbar, nichts ist vorausgewählt.
- Ton: warm und ruhig, per Du.

## Ergebnis
- Eine Einstiegsdatei `index.html` mit allen Bildschirmen und Zuständen, erreichbar über einen sichtbaren Zustandsumschalter (und `?screen=<id>`).
- Mobil zuerst (390 × 844 px), zusätzlich eine Desktop-Ansicht (1280 px, Inhaltsspalte max. 640 px, zentriert).
- Hell und dunkel.
- Texte auf Deutsch (Du-Form); ein Sprachwechsel Deutsch/English ist auf dem Willkommensbildschirm wählbar.

## Ablauf (heute so gebaut, Struktur darf verbessert werden, Funktionen bleiben)
1. Willkommen – Kicker „Willkommen bei Onara“, Titel „Schön, dass du / da bist.“, Lede „Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.“, Wortmarke „Onara“ mit Widmung „Dein Tag, dein Rhythmus.“, Sprachwahl Deutsch · English, „Etwa zwei Minuten.“, Hauptaktion „Loslegen“.
2. Notiz des Entwicklers – Kicker „Eine Notiz von Tim“, Titel „Onara ist noch / ganz frisch.“, vier Absätze: (1) „Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein.“ (2) „Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss.“ (3) „Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser.“ (4) „Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich.“ Signatur „— Tim“, Aktion „Verstanden“.
3. Zustimmung – Kicker „Deine Zustimmung“, Titel „Bevor wir / loslegen.“, Lede „Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen.“ Hinweis: „Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen.“ Drei Schalter, keiner vorab eingeschaltet:
   - „Gesundheitsdaten verarbeiten“ (Pflicht) – „Wir nutzen sie für persönliche Pläne — nicht für Werbung.“
   - „Nutzungsbedingungen & Datenschutz“ (Pflicht) – „Du stimmst den AGB und der Datenschutzerklärung zu.“
   - „Form-Check-Videos hochladen (optional)“ – „Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten.“
   Links „Nutzungsbedingungen lesen“ und „Datenschutzerklärung lesen“. Aktion „Einverstanden“, gesperrt, bis beide Pflichtschalter an sind; Pflicht und optional müssen ohne Farbe allein unterscheidbar sein.
4. Profil (Kicker „Dein Profil“, Titel „Erzähl uns / von dir.“, Lede „Antworten kannst du jederzeit später anpassen.“) in Kapiteln:
   - Kapitel Eins · Worauf wir uns konzentrieren – „Was möchtest du mit Onara erreichen?“ Drei Kacheln, Einfachauswahl: Ernährung („Mahlzeiten, Makros und Einkaufslisten — auf dich abgestimmt.“), Training („Workouts, Sätze und Form-Hinweise — passend zu deinem Ziel.“), Beides („Onara begleitet dich auf beiden Seiten und hält die Balance.“).
   - Kapitel Zwei · Wer du bist – Name, Geburtstag (Mindestalter 16), Metabolisches Profil (Auswahl; Hilfe „Hilft uns, deinen Energiebedarf einzuschätzen.“).
   - Kapitel Drei · Was wir messen – Körpergröße (cm), Gewicht (kg), Körperfett in % (optional; „Lass leer, wenn du es nicht weißt.“).
   - Kapitel Vier · Was du isst (nur bei Ernährung oder Beides) – Aktivitätslevel (Auswahl mit Beschreibung je Option), Ernährungsziel, Mahlzeiten pro Tag, Grundkost, Ernährungsansatz (optional, Mehrfachauswahl als Chips), Einschränkungen (optional, Chips), Budget €/Tag (optional), Allergien (optional, Freitext).
   - Kapitel Fünf · Wie du trainierst (nur bei Training oder Beides) – Trainingsziel, Erfahrungslevel, Trainingstage pro Woche, Trainingsort (vier Kacheln: Fitnessstudio, Zuhause, Hybrid, Draußen), verfügbares Equipment (Mehrfachauswahl), gesundheitliche Hinweise (optional; „Verletzungen oder Einschränkungen, die wir beachten sollten.“).
   - Kapitel Sechs · Los geht's – Titel „Bereit für deine / erste Woche.“, Aktion „Mit Onara starten“, Fußnote „Du kannst alles jederzeit in deinem Profil anpassen.“
   Ob die Kapitel auf einer langen Seite oder als einzelne Schritte mit Fortschritt erscheinen, entscheidest du; begründe die Wahl im Mockup in einer kurzen Notiz.

## Zustände, die der Mockup zeigen muss
- Zustimmung: alles aus (Aktion gesperrt), nur ein Pflichtschalter an, beide Pflichtschalter an.
- Kapitel Eins ohne Auswahl, und das Profil für jede der drei Auswahlen (Kapitel Vier/Fünf erscheinen und verschwinden; bereits eingegebene Werte bleiben beim Wechsel erhalten).
- Leere Felder mit Platzhaltern; ausgefülltes Profil.
- Feldfehler: Pflichtfeld leer; Geburtstag unter 16 („Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen.“); Zahl außerhalb des Bereichs.
- Startaktion gesperrt, solange ein Pflichtkapitel unvollständig ist, mit erkennbarem Hinweis, welches Kapitel fehlt.
- Speichern läuft: „Profil wird gespeichert…“.
- Speichern scheitert, weil der Server fehlende Angaben meldet: Meldung und Sprung zum ersten unvollständigen Kapitel.
- Wiedereinstieg: wer abbricht und zurückkommt, landet bei der Zustimmung, falls die noch fehlt, sonst beim ersten unvollständigen Kapitel; die bisherigen Antworten sind erhalten (Antworten werden je Kapitel still im Hintergrund gespeichert).

## Gestaltungsregeln (Onara-Designsystem)
- Richtung: editorial, warm, ruhig – wie ein Kapitel aus demselben Notizbuch. Papierhintergrund `#faf1e0` mit weicher Aquarell-Waschung aus radialen Verläufen (Bernstein, Terrakotta, Salbei); Komponenten lassen die Waschung durchscheinen statt flächig zu füllen.
- Schrift: Quicksand (300–700) für alles. Titel groß und leicht (ca. 34–38 px, Gewicht 300, Laufweite −0,03 em), zweite Titelzeile kursiv mit genau einem Akzentwort; kurze kursive Lede in gedämpfter Tinte; Kicker klein, Versalien, weit gesperrt.
- Farben: Salbei `#8baf7e` (primär), Bernstein `#e8a847` (sekundär), Terrakotta `#c17b5a` (Akzent, Füllung der Hauptaktion; Text-Terrakotta `#8b4f31`). Tinte `#1a1c19`, weiche Tinte `#5a6056`. Fehler `#ba1a1a`. Dunkelmodus: Hintergrund `#121411`, „mondbeschienene“ Waschung (tiefes Blau, Glut, Waldgrün).
- Haarlinien (`~30 %` von `#c3c8bc`) trennen Zeilen statt Karten auf Karten; Karten nur für echte Einheiten (Auswahlkacheln). Schatten warm-braun (`rgba(139,111,78,0.12)`), nie schwarz. Keine gesättigten Material-Standardflächen.
- Hauptaktion: vollbreite Terrakotta-Pille unten in einem Aktionsband mit Haarlinie darüber.
- Barrierefreiheit: Text mindestens 4,5:1 Kontrast, Bedienelemente mindestens 3:1, Berührflächen mindestens 44 px, sichtbarer Tastaturfokus, Auswahlzustand nie nur über Farbe.

## Sprachregeln
- Willkommen und Zustimmung nennen keine Funktionen (keine Mahlzeiten, Training, Rezepte, Einkaufslisten, Coach); erst die Notiz und die Kacheln in Kapitel Eins dürfen Funktionen nennen.
- Verboten: „Morgen“, „Morning Routine“, „Ritual“, „Meditation“, „Achtsamkeit“, „Selbstfürsorge“, Wellness-Vokabular.
- Warm und ruhig, per Du; kein Druck, keine Werbesprache, kein Schuldgefühl; kurze Sätze.
- Übernimm die oben zitierten Texte wörtlich; neue Texte, die du brauchst (z. B. Hinweise zu fehlenden Kapiteln), markiere im Mockup als Vorschlag.
