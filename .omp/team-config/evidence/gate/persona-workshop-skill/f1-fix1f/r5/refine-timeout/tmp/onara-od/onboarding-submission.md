Entwirf das Onboarding der App Onara (Ernährungs- und Trainingspläne, KI-gestützt) als klickbaren Mobile-Prototyp, 390 × 844 px, eine HTML-Seite mit allen Screens und einem Zustandsumschalter. UI-Sprache Deutsch; Texte unten wörtlich übernehmen.

## Für wen und in welchem Ton
- Zielgruppe (Vorgabe des Onara-Teams, nicht aus Nutzerforschung): neue Nutzer:innen, die Ernährung und Training zusammen planen. Hauptpfad des Prototyps ist deshalb das Interesse „Beides“ mit sechs Kapiteln (Kapitel 1 von 6 bis 6 von 6); „Ernährung“ und „Training“ bleiben wählbar und zeigen ihre kürzeren Pfade.
- Ton: warm und ruhig, durchgehend per Du. Kein Druck, keine Dringlichkeit, keine Ausrufezeichen-Häufung; eigene Hilfetexte im Stil der zitierten Texte.

## Designrichtung „A · Morning Ritual“ (der Name erscheint nie in der UI)
- Editorial, warm, ruhig: Seitenhintergrund ist eine warme Aquarell-Wäsche (drei weiche radiale Verläufe Amber/Terrakotta/Salbei über Papierton #faf1e0), keine flächigen Füllungen, keine Karten auf Karten; Listen trennen mit Haarlinien.
- Farben: Salbei #46673c (primary), Amber #825500 (secondary), Terrakotta #8b4f31 (tertiary, Akzent und Füllung der Haupt-CTA), Creme #fff8f0, Tinte #1a1c19, gedämpfte Tinte #5a6056. Schatten warm braun rgba(139,111,78,0.12), nie neutral schwarz. Keine Material-3-Standardtönungen.
- Schrift: Quicksand (300–700). Muster: Kicker 11 px, 600, Versalien, 0.18em Laufweite, Terrakotta → Display-Titel 36 px, Gewicht 300, -0.03em, Zeilenhöhe 1.06, zweite Zeile kursiv Terrakotta Gewicht 400 mit einem Akzentwort → kursiver gedämpfter Lede. Zahlen tabular-nums.
- 4-px-Raster; innerhalb einer Gruppe höchstens halb so viel Abstand wie zwischen Gruppen. Radien: Chips 6, Karten 16, Pills voll rund. Haupt-CTA: volle Breite, Terrakotta-Pill, 16 px/600, in einem Aktionsband mit Haarlinie darüber.
- Ton: keine Wellness-Vokabeln (Morgen, Ritual, Achtsamkeit, Selbstfürsorge). Willkommen und Zustimmung nennen keine Funktionen.

## Ablauf
Vier Intro-Screens, dann die Erfassung mit einem Kapitel pro Screen.

1. Willkommen — Kicker „Willkommen bei Onara“, Titel „Schön, dass du / *da bist.*“, Lede „Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.“ In der Mitte großes kursives Wortzeichen „Onara“ vor weicher Terrakotta/Amber-Aquarellwolke, Haarlinie, Widmung „Dein Tag, dein Rhythmus.“ Unten Sprachwahl „Deutsch“ · „English“ (gewählte markiert), „Etwa zwei Minuten.“, CTA „Loslegen“.
2. Notiz des Entwicklers — Kicker „Eine Notiz von Tim“, Titel „Onara ist noch / *ganz frisch.*“, vier Absätze:
   „Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein.“
   „Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss.“
   „Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser.“
   „Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich.“
   Signatur „— Tim“ rechts, kursiv. CTA „Verstanden“.
3. Zustimmung — Kicker „Deine Zustimmung“, Titel „Bevor wir / *loslegen.*“, Lede „Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen.“ Hinweis kursiv mit Info-Glyphe, ohne Karte: „Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen.“ Drei Haarlinien-Zeilen mit Schalter rechts, alle anfangs aus:
   - „Gesundheitsdaten verarbeiten“ * (Pflicht) — „Wir nutzen sie für persönliche Pläne — nicht für Werbung.“
   - „Nutzungsbedingungen & Datenschutz“ * (Pflicht) — „Du stimmst den AGB und der Datenschutzerklärung zu.“
   - „Form-Check-Videos hochladen (optional)“ — „Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten.“
   Links „Nutzungsbedingungen lesen“, „Datenschutzerklärung lesen“. CTA „Einverstanden“, deaktiviert, bis beide Pflichtschalter an sind.
4. Erfassung — ein Kapitel pro Screen, oben „Kapitel n von m“ mit Fortschrittsbalken (m zählt nur die gezeigten Kapitel inkl. Abschluss; ohne gewähltes Interesse m = 6). „Weiter“ unten; „Zurück“ ab dem zweiten Kapitel; das erste Kapitel hat kein Zurück. Jedes Kapitel: Kicker, kursive Zusammenfassung, Felder.
   - Kapitel Eins · Worauf wir uns konzentrieren — „Was möchtest du mit Onara erreichen?“ Drei Papierkacheln, keine vorgewählt: Ernährung „Mahlzeiten, Makros und Einkaufslisten — auf dich abgestimmt.“; Training „Workouts, Sätze und Form-Hinweise — passend zu deinem Ziel.“; Beides „Onara begleitet dich auf beiden Seiten und hält die Balance.“ Gewählt: Terrakotta-Rand, 10 % Terrakotta-Tönung, Häkchen.
   - Kapitel Zwei · Wer du bist — „Damit wir dich richtig ansprechen.“ Name (Pflicht), Geburtstag (Pflicht, leer, Datumsauswahl), Metabolisches Profil (testosterondominant, östrogendominant, neutrale Schätzung [Standard], keine Angabe) mit Hilfetext „Hilft uns, deinen Energiebedarf einzuschätzen.“
   - Kapitel Drei · Was wir messen — „Hilft uns, deine Pläne zu skalieren.“ Größe cm (100–250, 175), Gewicht kg (30–300, 75), Körperfett % optional (5–50) „Lass leer, wenn du es nicht weißt.“
   - Kapitel Vier · Was du isst (nur Ernährung/Beides) — „Damit deine Mahlzeiten zu dir passen.“ Aktivität (fünf Stufen mit Beschreibung, Standard mäßig aktiv), Hauptziel, Mahlzeiten pro Tag (1–8, 3), Grundkost (Allesesser, flexitarisch, pescetarisch, vegetarisch, vegan), Ernährungsansatz und Einschränkungen als Mehrfach-Chips (optional), Budget €/Tag optional „Hilft uns, Vorschläge im Rahmen zu halten.“, Allergien optional „Was auch immer Onara wissen sollte.“
   - Kapitel Fünf · Wie du trainierst (nur Training/Beides) — „Damit deine Workouts zu dir passen.“ Trainingsziel, Erfahrung, Tage pro Woche (1–7, 4), Ort als 2×2-Kacheln (Studio, Zuhause, Draußen, Hybrid; Ortwechsel ersetzt die Geräteauswahl durch ein Preset), Geräteauswahl, Gesundheitliche Hinweise optional „Verletzungen oder Einschränkungen, die wir beachten sollten.“
   - Kapitel Sechs · Los geht's — Titel „Bereit für deine / *erste Woche.*“, CTA „Mit Onara starten“ (aktiv nur, wenn alle gezeigten Kapitel gültig sind), Fußnote „Du kannst alles jederzeit in deinem Profil anpassen.“

## Zustände, die der Umschalter zeigen muss
- Zustimmung: CTA deaktiviert (ein Pflichtschalter aus) und aktiv; Anfrage fehlgeschlagen: Screen bleibt mit unveränderten Schaltern und Hinweis.
- Weiter auf ungültigem Kapitel: alle Feldfehler sichtbar, Fokus auf dem ersten. Texte: „Name ist erforderlich“, „Bitte gib dein Geburtsdatum ein.“, „Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen.“, Wert außerhalb der Grenzen am Feld.
- Kapitel Eins ohne Wahl: Weiter bleibt auf dem Kapitel.
- Speichern geschieht still im Hintergrund, ohne Toast.
- Abschluss läuft: CTA zeigt „Profil wird gespeichert…“ mit kleinem Terrakotta-Spinner, Eingaben und Zurück deaktiviert.
- Abschluss fehlgeschlagen: nur der Hinweis „Fehler beim Speichern des Profils“, CTA wieder aktiv.
- Fehlende Pflichtfelder vom Server: Hinweis „Es fehlen folgende Pflichtfelder: Größe, Mahlzeiten pro Tag.“, das erste betroffene Kapitel öffnet sich mit markiertem Feld.
- Rückkehr mitten in der Erfassung: öffnet beim ersten unvollständigen Kapitel mit gespeicherten Werten.
- Erfolg: Übergang zur Startseite mit „Profil erfolgreich gespeichert!“.
- Inhalte bleiben innerhalb der Safe Areas (Statusleiste oben, Home-Indikator unten); der Hintergrund läuft dahinter durch.

## Barrierefreiheit
Textkontrast mindestens 4,5:1, UI-Elemente 3:1; Tippziele mindestens 44 px; Schalter und Kacheln mit sichtbarem Fokus; Zustand nie nur über Farbe.
