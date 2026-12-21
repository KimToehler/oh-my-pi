Onara – Onboarding, mobiler Klick-Prototyp

Onara ist eine App für Ernährung und Training (Mahlzeitenpläne, Rezepte, Trainingspläne, KI-Coach). Entwirf ihr Onboarding als klickbaren Prototyp in einer Datei index.html: Telefonrahmen 412 × 915 px, zentriert im Browser, Sprache Deutsch, Hell- und Dunkelmodus (folgt prefers-color-scheme, dazu ein Umschalter außerhalb des Rahmens). Ein Screen-Wähler außerhalb des Rahmens springt zu jedem Screen und jedem unten genannten Zustand, auch per URL-Parameter ?screen=<id>.

Wer es nutzt: neue Nutzer:innen ab 16 Jahren, die Ernährung und Training zusammen planen. Der Hauptpfad des Prototyps ist deshalb der Schwerpunkt „Beides“ mit sechs Kapiteln; Ernährung oder Training allein bleiben wählbar, und keine Kachel ist vorausgewählt. Wer abbricht und wiederkommt, steigt dort wieder ein, wo Angaben fehlen (REQ-09). Recherchierte Personas gibt es noch nicht; triff keine Annahmen über die Zielgruppe, die über diesen Text hinausgehen.

Ton: warm und ruhig, durchgehend per Du. Texte, die du neu schreibst, folgen diesem Ton; die App-Texte in Anführungszeichen bleiben wörtlich (REQ-10).

Gestaltung (Onara „Richtung B“)
- Grund kühles Porzellan oklch(0.975 0.005 240), Karten oklch(0.995 0.002 240), Felder und Chips oklch(0.945 0.008 240), feine Linien oklch(0.900 0.008 240).
- Text oklch(0.205 0.012 240), Sekundärtext oklch(0.465 0.020 240), schwacher Text oklch(0.520 0.016 240).
- Primärfarbe Petrol oklch(0.477 0.081 200), Akzent Terrakotta oklch(0.492 0.097 42); im Dunkelmodus Grund oklch(0.170 0.005 240), Petrol oklch(0.820 0.126 200), Terrakotta oklch(0.837 0.095 42).
- Schrift Quicksand für UI, Newsreader für Display-Titel; Titel 34 px leicht, zweite Zeile kursiv mit einem Akzentwort. Icons Material Symbols Outlined.
- Radien 10 / 16 / 24 px, Pillen voll gerundet. Primärschaltfläche 48 px hoch, 16 px Schrift Gewicht 600, ohne Glow; deaktiviert auf Feldfarbe mit schwachem Text.
- Warm und ruhig, redaktionell, viel Weißraum. Auf Welcome und Einwilligung keine Funktionen nennen; keine Wellness-Wörter (Morgenroutine, Ritual, Achtsamkeit, Selbstfürsorge).
- Mindestens 44 px Touch-Ziele, sichtbarer Fokus, Kontrast nach WCAG AA, Inhalte innerhalb der sicheren Bereiche (unter der Statusleiste, über der Home-Leiste).

Ablauf in fester Reihenfolge
1. welcome: Kicker „Willkommen bei Onara“, Titel „Schön, dass du / da bist.“, Lede „Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.“, Wortmarke „Onara“ mit Widmung „Dein Tag, dein Rhythmus.“, Sprach-Chips „Deutsch“ und „English“ (aktive markiert), „Etwa zwei Minuten.“, Aktion „Loslegen“ mit Pfeil.
2. note: Kicker „Eine Notiz von Tim“, Titel „Onara ist noch / ganz frisch.“, vier Absätze:
   „Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein.“
   „Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss.“
   „Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser.“
   „Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich.“
   Signatur „— Tim“, Aktion „Verstanden“.
3. consent: Titel „Bevor wir / loslegen.“, Lede „Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen.“, Hinweis „Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen.“, drei Schalterzeilen, alle aus:
   „Gesundheitsdaten verarbeiten“ (Pflicht) – „Wir nutzen sie für persönliche Pläne — nicht für Werbung.“
   „Nutzungsbedingungen & Datenschutz“ (Pflicht) – „Du stimmst den AGB und der Datenschutzerklärung zu.“
   „Form-Check-Videos hochladen (optional)“ – „Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten.“
   Links „Nutzungsbedingungen lesen“ und „Datenschutzerklärung lesen“, Aktion „Einverstanden“.
4. Kapitel, je eines pro Screen: oben Zurück-Icon, Zähler „Kapitel N von M“ und Fortschrittsbalken; unten eine feste Aktionsleiste mit „Weiter“ über einer feinen Linie. Reihenfolge: interest → identity → measurements → nutrition (nur bei Ernährung oder Beides) → training (nur bei Training oder Beides) → finish. Die Intake-Einleitung „Erzähl uns / von dir.“ mit „Antworten kannst du jederzeit später anpassen.“ gehört zum ersten Kapitel.
   - interest „Was möchtest du mit Onara erreichen?“: Kacheln Ernährung („Mahlzeiten, Makros und Einkaufslisten — auf dich abgestimmt.“), Training („Workouts, Sätze und Form-Hinweise — passend zu deinem Ziel.“), Beides („Onara begleitet dich auf beiden Seiten und hält die Balance.“).
   - identity „Damit wir dich richtig ansprechen.“: Name, Geburtsdatum (Datumsauswahl), Stoffwechselprofil (Testosteron-dominantes Profil, Östrogen-dominantes Profil, Neutrale Schätzung, Keine Angabe) mit „Hilft uns, deinen Energiebedarf einzuschätzen.“
   - measurements „Hilft uns, deine Pläne zu skalieren.“: Größe (cm) und Gewicht (kg) nebeneinander, Körperfett % (optional) mit „Lass leer, wenn du es nicht weißt.“
   - nutrition „Damit deine Mahlzeiten zu dir passen.“: Aktivitätsniveau, Hauptziel, Mahlzeiten pro Tag (halbe Breite), Ernährungsweise, Ernährungsansätze als Chips, Einschränkungen als Chips, Tägliches Budget (EUR, optional) mit „Hilft uns, Vorschläge im Rahmen zu halten.“, Allergien (optional) mit „Was auch immer Onara wissen sollte.“
   - training „Damit deine Workouts zu dir passen.“: Trainingsziel, Erfahrung, Trainingstage pro Woche (halbe Breite), Trainingsort als vier Kacheln (Fitnessstudio, Zuhause, Draußen, Hybrid), Equipment als Chips, gesundheitliche Hinweise (optional).
   - finish: Titel „Bereit für deine / erste Woche.“, Aktion „Mit Onara starten“ mit Funkel-Icon, Fußnote „Du kannst alles jederzeit in deinem Profil anpassen.“

Anforderungen
REQ-01 Reihenfolge: Welcome → Notiz → Einwilligung → Kapitel. Zurück von der Einwilligung zeigt die Notiz, von der Notiz Welcome; in den Kapiteln führt Zurück zum vorigen Kapitel.
REQ-02 Sprachwahl: „Deutsch“ und „English“ heißen in beiden Sprachen gleich; die Wahl ändert nur die Sprache, Welcome bleibt stehen.
REQ-03 Einwilligung: „Einverstanden“ ist nur aktiv, solange beide Pflichtschalter an sind; erst danach erscheint das erste Kapitel. Zustand „Senden fehlgeschlagen“: Screen und Schalter bleiben unverändert, die Aktion bleibt aktiv.
REQ-04 Schwerpunkt: anfangs keine Kachel gewählt; die Wahl bestimmt sofort, welche Kapitel folgen, und ändert sofort den Zähler (Ernährung oder Training: M = 5, Beides: M = 6).
REQ-05 Grenzen und Fehlermeldungen am Feld: Name Pflicht, höchstens 255 Zeichen („Name ist erforderlich“); Geburtsdatum Pflicht ohne Vorbelegung („Bitte gib dein Geburtsdatum ein.“); unter 16 Jahren „Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen.“; Größe 100–250 cm, Vorgabe 175 („Größe muss mindestens 100 cm betragen“ / „Größe darf höchstens 250 cm betragen“); Gewicht 30–300 kg, Vorgabe 75; Körperfett 5–50 %; Mahlzeiten 1–8, Vorgabe 3; Budget 1–200 EUR; Allergien bis 1000 Zeichen; gesundheitliche Hinweise bis 2000 Zeichen; Trainingstage 1–7, Vorgabe 4. Ein ungültiges Kapitel lässt „Weiter“ auf dem Kapitel stehen.
REQ-06 Trainingsort: die Wahl ersetzt die Equipment-Auswahl durch die Vorgabe des Orts (Zuhause: Kurzhantel, Widerstandsband, Yogamatte, Klimmzugstange; Draußen: nichts), derselbe Ort erneut gewählt ändert nichts.
REQ-07 Automatisches Speichern: gültige Kapitel speichern sich still; es gibt keinen Speichern-Knopf pro Kapitel.
REQ-08 Abschluss: „Mit Onara starten“ ist nur aktiv, wenn alle gezeigten Kapitel gültig sind. Beim Abschließen zeigt die Aktion „Profil wird gespeichert…“, Eingaben und Zurück sind gesperrt. Fehler: Hinweis „Fehler beim Speichern des Profils“, das Abschlusskapitel bleibt, die Aktion wird wieder aktiv. Erfolg: Übergang zur Startseite mit „Profil erfolgreich gespeichert!“.
REQ-09 Wiedereinstieg: wer abgebrochen hat, landet auf dem ersten Kapitel mit fehlenden Pflichtangaben, gespeicherte Werte sind sichtbar (Beispiel: Schwerpunkt Training, Name, Geburtsdatum und Größe 180 gespeichert → Messungen, „Kapitel 3 von 5“).
REQ-10 Die Texte in Anführungszeichen sind die echten App-Texte und werden wörtlich übernommen; Einwilligungstexte und medizinischer Hinweis sind geprüft und dürfen nicht umformuliert werden.

Zustände für den Screen-Wähler: alle Screens im Normalzustand; Einwilligung mit nur einem Pflichtschalter (Aktion aus) und „Senden fehlgeschlagen“; identity mit leerem Namen, fehlendem Geburtsdatum und unter 16; measurements mit Größe 99; interest ohne Wahl und mit Beides; finish beim Speichern und nach Fehler; Wiedereinstieg auf measurements.
