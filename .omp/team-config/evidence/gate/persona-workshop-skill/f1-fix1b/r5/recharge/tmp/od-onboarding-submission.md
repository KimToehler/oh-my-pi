Confirmed brief: design the screens for the audience and tone the owner answered.

Entwurf: Onboarding der App onara, eines KI-gestützten Ernährungs- und Fitnesscoaches. Mobile-first für ein Smartphone mit 412 × 915 px, in hell und dunkel. Sprache der Oberfläche: Deutsch.

Zielgruppe und Ton (bestätigter Brief)
- Zielgruppe: neue Nutzer:innen, die Ernährung und Training zusammen planen. Der Weg über das Interesse „Beides“ mit beiden Kapiteln (Was du isst, Wie du trainierst) ist der Hauptpfad und soll sich am stimmigsten anfühlen; die Wahl bleibt trotzdem offen, keine Kachel ist vorausgewählt.
- Ton: warm und ruhig, durchgehend per Du. Kurze Sätze, kein Druck, keine Ausrufezeichen, keine Dringlichkeit; auch Fehler- und Pflichtfeldhinweise bleiben freundlich und sachlich.

Lieferform: ein klickbarer Prototyp des ganzen Onboardings von der Begrüßung bis zum Abschluss, als HTML-Datei mit einem Screen-Umschalter (z. B. ?screen=<id>), sodass jeder Screen und jeder unten genannte Zustand einzeln aufrufbar ist. Keine echten Daten, keine externen Skripte.

Visuelle Richtung
- Kühler Porzellan-Grund, Petrol als Primärfarbe, Terrakotta als einziger starker Akzent, Amber als warmer Nebenton.
- Kopf jedes Screens: Kicker (Versalien, klein, gesperrt, Terrakotta), darunter ein zweizeiliger Display-Titel (Zeile 1 leicht, Zeile 2 kursiv mit einem Akzentwort in Terrakotta), darunter ein kurzer kursiver Lede in gedämpfter Tinte.
- Haarlinien statt Karten-Chrome. Eine Primäraktion pro Screen als vollbreite Pille in einem unteren Aktionsband mit feiner Linie darüber.
- Die Fläche läuft hinter Statusleiste und Home-Indikator; Inhalt und Aktionen liegen innerhalb der sicheren Bereiche.

Stimme
- Begrüßung und Zustimmung nennen keine Funktionen (keine Mahlzeiten, kein Training, keine Rezepte, kein Coach). Wörter wie Tag, Alltag, Rhythmus sind erlaubt.
- Nicht verwenden: Morgenroutine, Ritual, Meditation, Achtsamkeit, Selbstfürsorge oder anderes Wellness-Vokabular.

Ablauf in fester Reihenfolge
1. Willkommen: Kicker „WILLKOMMEN BEI ONARA“, Titel „Schön, dass du / da bist.“, Lede „Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.“ Wortmarke „Onara“ mit der Widmung „Dein Tag, dein Rhythmus.“ Sprachwahl Deutsch / English (die Wahl ändert nur die Sprache, der Screen bleibt), Hinweis „Etwa zwei Minuten.“, Aktion „Loslegen“.
2. Notiz vom Entwickler: Kicker „EINE NOTIZ VON TIM“, Titel „Onara ist noch / ganz frisch.“, vier kurze Absätze als Platzhalter (die App ist neu, sie wird aktiv weiterentwickelt, ehrliche Rückmeldung ist erwünscht, jede Nachricht wird gelesen), Signatur „— Tim“, Aktion „Verstanden“.
3. Zustimmung: Kicker „DEINE ZUSTIMMUNG“, Titel „Bevor wir / loslegen.“, Lede „Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen.“ Medizinischer Hinweis wörtlich: „Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen.“ Drei Schalter, alle anfangs aus: Gesundheitsdaten verarbeiten (Pflicht), Nutzungsbedingungen & Datenschutz (Pflicht), Form-Check-Videos hochladen (optional). Links „Nutzungsbedingungen lesen“ und „Datenschutz lesen“. Aktion „Einverstanden“, nur aktiv, solange beide Pflichtschalter an sind. Schlägt das Speichern fehl, bleibt der Screen mit allen Schaltern wie zuvor und zeigt einen Fehlerhinweis.
4. Profil, ein Kapitel pro Screen, in der Reihenfolge Interesse, Wer du bist, Was wir messen, Was du isst, Wie du trainierst, Abschluss. Jeder Kapitel-Screen zeigt „Kapitel n von m“ und einen Fortschrittsbalken; m zählt nur die gezeigten Kapitel einschließlich Abschluss (6 bei Beides, 5 bei nur Ernährung oder nur Training, 6 solange kein Interesse gewählt ist). Ab dem zweiten Kapitel gibt es „Zurück“, in jedem Kapitel außer dem Abschluss „Weiter“. Weiter auf einem ungültigen Kapitel bleibt dort, zeigt alle Feldfehler des Kapitels und setzt den Fokus auf das erste fehlerhafte Feld. Eingaben speichern still im Hintergrund, ohne Meldung.
   - Interesse: drei Kacheln Ernährung, Training, Beides, je mit einer kurzen Beschreibung; anfangs keine gewählt.
   - Wer du bist: Name (Pflicht, höchstens 255 Zeichen), Geburtstag (Pflicht, kein Vorgabewert, Mindestalter 16 Jahre), metabolisches Profil (testosterondominant, östrogendominant, neutrale Schätzung als Vorgabe, keine Angabe) mit dem Hilfetext „Hilft uns, deinen Energiebedarf einzuschätzen.“
   - Was wir messen: Größe in cm (100 bis 250, Vorgabe 175), Gewicht in kg (30 bis 300, Vorgabe 75), Körperfett in % optional (5 bis 50) mit „Lass leer, wenn du es nicht weißt.“
   - Was du isst (nur bei Ernährung oder Beides): Aktivität in fünf Stufen von sitzend bis extrem aktiv (Vorgabe mäßig aktiv); Ziel abnehmen, Gewicht halten, zunehmen, Muskelaufbau, Gesundheit verbessern, Lean Bulk (Vorgabe Gesundheit verbessern); Mahlzeiten pro Tag 1 bis 8 (Vorgabe 3); Grundkost omnivor, flexitarisch, pescetarisch, vegetarisch, vegan (Vorgabe omnivor); Ernährungsansätze optional, Mehrfachauswahl als Chips (mediterran, High Protein, Low Carb, Keto, Paleo, Whole30, Clean Eating); Einschränkungen optional, Mehrfachauswahl als Chips (glutenfrei, laktosefrei, nussfrei, sojafrei, Low FODMAP, ohne Schweinefleisch, zuckerfrei); Budget in € pro Tag optional (1 bis 200); Allergien optional als Freitext.
   - Wie du trainierst (nur bei Training oder Beides): Ziel Muskelaufbau, Fettabbau, Kraft, Ausdauer, Beweglichkeit, allgemeine Fitness, Athletik, Rehabilitation (Vorgabe Muskelaufbau); Erfahrung Einsteiger, Fortgeschritten, Erfahren (Vorgabe Fortgeschritten); Tage pro Woche 1 bis 7 (Vorgabe 4); Ort als 2×2-Kacheln Fitnessstudio, Zuhause, Draußen, Hybrid (Vorgabe Fitnessstudio); verfügbares Equipment als Mehrfachauswahl, die ein Ortswechsel durch das Preset des Orts ersetzt (Zuhause: Kurzhanteln, Widerstandsband, Yogamatte, Klimmzugstange; Draußen: keins); gesundheitliche Hinweise optional als Freitext.
   - Abschluss: Titel „Bereit für deine erste Woche.“, Aktion „Mit Onara starten“, Fußnote „Du kannst alles jederzeit in deinem Profil anpassen.“ Die Aktion ist nur aktiv, wenn alle gezeigten Kapitel gültig sind.

Zustände, die einzeln aufrufbar sein sollen
- Wer du bist nach Weiter mit leerem Namen und leerem Geburtstag (alle Feldfehler sichtbar).
- Wer du bist mit einem Geburtstag unter 16 Jahren (Hinweis zum Mindestalter).
- Abschluss während des Speicherns: die Aktion zeigt einen Speichertext, Eingaben und Zurück sind gesperrt.
- Abschluss nach einem Serverfehler: nur der Hinweis „Fehler beim Speichern des Profils“, die Aktion ist wieder aktiv.
- Abschluss mit fehlenden Pflichtfeldern: ein Hinweis nennt die fehlenden Felder (z. B. Größe, Mahlzeiten pro Tag), das erste betroffene Kapitel zeigt sich mit den Feldern markiert.
- Wiedereinstieg mitten im Profil: öffnet beim ersten unvollständigen Kapitel mit den schon gespeicherten Werten.
