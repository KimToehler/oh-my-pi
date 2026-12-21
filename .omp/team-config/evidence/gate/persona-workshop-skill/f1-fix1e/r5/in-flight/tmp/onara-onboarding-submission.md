Erstelle einen klickbaren Mobile-Prototyp (HTML/CSS/JS, eine Einstiegsdatei index.html) des Onboardings der App „Onara“: eine App für persönliche Ernährungs- und Trainingspläne mit KI-Coach. Zielgröße 412 × 915 px (Android/iOS-Phone), Hell- und Dunkelmodus (prefers-color-scheme plus Umschalter im Prototyp). UI-Sprache Deutsch, Sprachwahl Deutsch/English auf dem Willkommensbildschirm.

## Für wen
Zielgruppe (Vorgabe der Produktverantwortung): neue Nutzer:innen, die Ernährung und Training zusammen planen. Der Hauptweg des Prototyps ist deshalb der Schwerpunkt „Beides“ mit allen sechs Kapiteln; die Wege nur Ernährung oder nur Training bleiben erreichbar.
Es gibt noch keine recherchierten Personas. Erfinde keine weiteren Nutzerprofile und begründe keine Gestaltungsentscheidung mit angenommenen Nutzermerkmalen. Gesicherte Rahmenbedingungen: Nutzer:innen sind mindestens 16 Jahre alt; die App verarbeitet Gesundheitsdaten nur mit ausdrücklicher Zustimmung.

## Gestaltung (Richtung B der App)
- Grund: kühles Porzellan, hell oklch(0.975 0.005 240) / dunkel oklch(0.170 0.005 240); Flächen/Felder hell oklch(0.945 0.008 240) / dunkel oklch(0.245 0.007 240); Haarlinien hell oklch(0.900 0.008 240) / dunkel oklch(0.300 0.007 240).
- Text: hell oklch(0.205 0.012 240) / dunkel oklch(0.945 0.005 240); gedämpft hell oklch(0.520 0.016 240) / dunkel oklch(0.700 0.012 240).
- Primär Petrol: hell oklch(0.477 0.081 200) / dunkel oklch(0.820 0.126 200). Akzent Terrakotta: hell oklch(0.492 0.097 42) / dunkel oklch(0.837 0.095 42).
- Schrift: Quicksand für UI, Newsreader (Serif) für redaktionelle Akzente; Material Symbols Outlined für Icons. Keine Fonts aus dem Netz nachladen, die nicht verfügbar sind: System-Fallbacks angeben.
- Radien 6/10/16/24 px, Karten 16 px. Abstände in 4-px-Schritten.
- Titel: 34 px, leicht (300), zweite Zeile kursiv als Akzent; darunter ein Lede 16 px gedämpft. Kleine Überzeile 13 px gedämpft.
- Primärbutton 48 px hoch, volle Breite, 16 px Gewicht 600, in einer fixierten Aktionsleiste am unteren Rand über einer feinen Haarlinie; deaktiviert auf Feldfläche mit gedämpftem Text.
- Chips 36 px auf Feldfläche, ohne Rand, gefülltes Häkchen bei Auswahl. Auswahl-Kacheln auf Kartenfläche mit Haarlinienrand, Icon in gefüllter Scheibe, Titel 16 px, Beschreibung 14 px, Häkchen bei Auswahl.
- Ton: warm und ruhig, per Du. Für neue Texte (Demo-Hinweise, Platzhalter) gilt derselbe Ton; die unten zitierten App-Texte bleiben wörtlich. Keine Wellness-Vokabeln (Ritual, Achtsamkeit, Selbstfürsorge, Morgenroutine). Willkommen und Zustimmung nennen keine einzelnen Funktionen.
- Barrierefreiheit: Kontrast mindestens WCAG AA, Touch-Ziele mindestens 44 px, sichtbarer Fokus, Fehlermeldungen als Text am Feld (nicht nur Farbe), Bewegung respektiert prefers-reduced-motion.

## Ablauf und Bildschirme
1. Willkommen – Überzeile „Willkommen bei Onara“, Titel „Schön, dass du / da bist.“, Lede „Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.“, Wortmarke „Onara“ mit Widmung „Dein Tag, dein Rhythmus.“, Sprachwahl Deutsch/English, „Etwa zwei Minuten.“, Button „Loslegen“ (Pfeil-Icon).
2. Notiz vom Entwickler – Überzeile „Eine Notiz von Tim“, Titel „Onara ist noch / ganz frisch.“, vier Absätze:
   „Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein.“
   „Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss.“
   „Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser.“
   „Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich.“
   Signatur „— Tim“, Button „Verstanden“.
3. Zustimmung – Überzeile „Deine Zustimmung“, Titel „Bevor wir / loslegen.“, Lede „Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen.“, Hinweis mit Info-Icon, wörtlich: „Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen.“ Drei Schalterzeilen, alle aus:
   „Gesundheitsdaten verarbeiten *“ – „Wir nutzen sie für persönliche Pläne — nicht für Werbung.“
   „Nutzungsbedingungen & Datenschutz *“ – „Du stimmst den AGB und der Datenschutzerklärung zu.“
   „Form-Check-Videos hochladen (optional)“ – „Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten.“
   Links „Nutzungsbedingungen lesen“ und „Datenschutzerklärung lesen“. Button „Einverstanden“.
4. Erfassung in Kapiteln, ein Kapitel pro Bildschirm, mit Zurück-Icon (außer im ersten Kapitel), Zähler „Kapitel n von m“ und Fortschrittsbalken, Button „Weiter“:
   - Schwerpunkt: Kacheln Ernährung („Mahlzeiten, Makros und Einkaufslisten — auf dich abgestimmt.“), Training („Workouts, Sätze und Form-Hinweise — passend zu deinem Ziel.“), Beides („Onara begleitet dich auf beiden Seiten und hält die Balance.“); darunter „Antworten kannst du jederzeit später anpassen.“
   - Wer du bist: Name, Geburtstag (Datumsauswahl), Metabolisches Profil (testosterondominant, östrogendominant, neutrale Schätzung, keine Angabe) mit Hilfe „Hilft uns, deinen Energiebedarf einzuschätzen.“
   - Was wir messen: Körpergröße cm und Gewicht kg nebeneinander, Körperfett % optional („Lass leer, wenn du es nicht weißt.“).
   - Was du isst (nur bei Ernährung/Beides): Aktivitätslevel, Ernährungsziel, Mahlzeiten pro Tag (halbe Breite), Grundkost, Ernährungsansatz als Chips (optional), Einschränkungen als Chips (optional), Budget €/Tag (optional, „Hilft uns, Vorschläge im Rahmen zu halten.“), Allergien (optional, „Was auch immer Onara wissen sollte.“).
   - Wie du trainierst (nur bei Training/Beides): Trainingsziel, Erfahrungslevel, Trainingstage pro Woche (halbe Breite), Trainingsort als 2×2-Kacheln (Fitnessstudio, Zuhause, Draußen, Hybrid), Equipment als Chips, Gesundheitliche Hinweise (optional, „Verletzungen oder Einschränkungen, die wir beachten sollten.“).
   - Los geht's: Titel „Bereit für deine / erste Woche.“, Button „Mit Onara starten“ (Icon auto_awesome), Fußnote „Du kannst alles jederzeit in deinem Profil anpassen.“
5. Ziel nach Abschluss: ein schlichter Platzhalter „Heute“ mit Hinweis „Profil erfolgreich gespeichert!“.

## Anforderungen (Quelle: Spezifikation app-onboarding der App)
- ON-01 Reihenfolge: Willkommen → Notiz → Zustimmung → Kapitel. Zurück führt von der Zustimmung zur Notiz, von der Notiz zum Willkommen. Nach erteilter Zustimmung gibt es keinen Weg zurück zur Zustimmung.
- ON-02 Sprachwahl: Deutsch/English markiert die aktive Sprache; die Wahl ändert nur die Sprache, der Bildschirm bleibt.
- ON-03 Zustimmung: „Einverstanden“ ist nur aktiv, solange beide Pflichtschalter an sind. Schlägt das Speichern fehl, bleibt der Bildschirm mit unveränderten Schaltern und einer Fehlermeldung.
- ON-04 Schwerpunkt bestimmt Kapitel: Wer, Messen und Los geht's immer; Essen nur bei Ernährung/Beides, Training nur bei Training/Beides. Zähler und Fortschritt zählen nur die gezeigten Kapitel (Beides: 6, sonst 5; ohne Auswahl 6) und ändern sich sofort bei Wechsel.
- ON-05 Weiter nur aus gültigem Kapitel: Bei ungültigem Kapitel bleibt es stehen, alle Feldfehler erscheinen (auch an unberührten Feldern) und der Fokus springt ins erste fehlerhafte Feld. Schwerpunkt ist gültig, sobald einer gewählt ist.
- ON-06 Grenzen: Name Pflicht, max. 255 Zeichen („Name ist erforderlich“); Geburtstag Pflicht ohne Vorbelegung („Bitte gib dein Geburtsdatum ein.“); unter 16 Jahren: „Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen.“; Größe 100–250 (Vorgabe 175), Gewicht 30–300 (Vorgabe 75), Körperfett 5–50; Mahlzeiten 1–8 (Vorgabe 3); Budget 1–200; Allergien max. 1000, Gesundheitliche Hinweise max. 2000 Zeichen; Trainingstage 1–7 (Vorgabe 4).
- ON-07 Trainingsort setzt Equipment-Voreinstellung: Fitnessstudio = typische Studio-Ausstattung vorausgewählt; Zuhause = genau Kurzhanteln, Widerstandsband, Yogamatte, Klimmzugstange; Draußen = nichts. Erneute Wahl desselben Orts ändert nichts.
- ON-08 Automatisches Speichern: Gültige Kapitel speichern sich still im Hintergrund. Zeige dafür keinen Spinner und keine Erfolgsmeldung im Kapitel.
- ON-09 Abschluss: „Mit Onara starten“ ist nur aktiv, wenn alle gezeigten Kapitel gültig sind. Während des Speicherns zeigt der Button „Profil wird gespeichert…“, Zurück ist gesperrt und Eingaben sind deaktiviert.
- ON-10 Fehlende Angaben beim Abschluss: Meldung „Es fehlen folgende Pflichtfelder: Körpergröße, Mahlzeiten pro Tag.“ (Feldnamen je nach Fall), Sprung zum ersten Kapitel mit fehlendem Feld, betroffene Felder markiert. Anderer Fehler: auf „Los geht's“ nur die Meldung „Fehler beim Speichern des Profils“, Button wieder aktiv.
- ON-11 Wiedereinstieg: Ein angefangenes Profil öffnet direkt im ersten Kapitel mit fehlender Pflichtangabe, gespeicherte Werte sind vorausgefüllt; mit vollständigem Profil öffnet „Los geht's“.
- ON-12 Sichere Bereiche: Fläche läuft hinter Status- und Navigationsleiste; Inhalt und Aktionsleiste bleiben innerhalb der sicheren Bereiche.

## Zustände, die der Prototyp zeigen muss
Erreichbar über ein kleines, abschaltbares Demo-Menü (nicht Teil der App-UI): Neues Konto (Willkommen); Zustimmung mit nur einem Pflichtschalter (Button aus); Zustimmung fehlgeschlagen; Weiter auf ungültigem Kapitel (Wer du bist mit leerem Namen und leerem Geburtstag); unter 16; Schwerpunkt Beides (6 Kapitel, Startzustand des Demo-Menüs) und Ernährung (5 Kapitel); Abschluss lädt; Abschluss mit fehlenden Angaben; Abschluss mit Serverfehler; Wiedereinstieg im Kapitel „Was wir messen“ mit Größe 180; Abschluss erfolgreich. Jeder Zustand in Hell und Dunkel.
