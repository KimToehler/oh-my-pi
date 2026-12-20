Entwirf das Onboarding der App „Onara" als klickbaren HTML-Prototyp (Einstieg: index.html).

Onara ist ein KI-gestützter Ernährungs- und Fitnesscoach: Ernährungspläne, Rezepte, Einkaufslisten, Trainingspläne, Workout-Tracking, KI-Coach. Das Onboarding läuft nach der Anmeldung einmal pro Konto und endet auf der Startseite der App. Oberfläche auf Deutsch, Du-Form.

Zielgruppe: neue Nutzer:innen, die Ernährung und Training zusammen planen. Der Hauptpfad des Prototyps ist deshalb der Schwerpunkt „Beides" mit allen sechs Kapiteln; die Pfade „Ernährung" und „Training" bleiben wählbar. Belegte Personas, Use Cases oder Anforderungen gibt es für Onara noch nicht; darüber hinaus stützt sich dieser Auftrag nur auf den Ablauf, die Felder, die Regeln und die Texte, die die App heute hat. Übernimm die Texte unten wörtlich.

## Ablauf

1. Willkommen → 2. Notiz vom Entwickler → 3. Zustimmung → 4. Profil-Intake, ein Bildschirm pro Kapitel, oben „Kapitel n von m".
Kapitel: Schwerpunkt → Wer du bist → Was wir messen → Was du isst (nur bei Ernährung oder Beides) → Wie du trainierst (nur bei Training oder Beides) → Los geht's.
m ist die Zahl der gezeigten Kapitel: 6 bei „Beides", 5 bei „Ernährung" oder „Training"; solange noch kein Schwerpunkt gewählt ist, 6.
Intro-Bildschirme (1–3) haben keinen Zurück-Button. Im Intake gibt es „Zurück" und „Weiter"; im ersten Kapitel kein „Zurück".

## 1 · Willkommen
- Kicker: WILLKOMMEN BEI ONARA
- Titel: „Schön, dass du" / Akzentzeile „da bist."
- Lede: „Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf."
- Mitte: große kursive Wortmarke „Onara" vor einer weichen Aquarell-Wolke (Terrakotta/Amber, radialer Verlauf, unscharf), darunter eine feine Terrakotta-Linie und „Dein Tag, dein Rhythmus."
- Unten: Sprachwahl Deutsch · English (zwei Chips), „Etwa zwei Minuten.", Button „Loslegen".

## 2 · Notiz vom Entwickler
- Kicker: EINE NOTIZ VON TIM
- Titel: „Onara ist noch" / Akzentzeile „ganz frisch."
- Brieftext, vier Absätze:
  „Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein."
  „Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss."
  „Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser."
  „Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich."
- Signatur rechtsbündig kursiv „— Tim", dahinter eine kleine, blasse Aquarell-Wolke.
- Button „Verstanden".

## 3 · Zustimmung
- Kicker: DEINE ZUSTIMMUNG
- Titel: „Bevor wir" / Akzentzeile „loslegen."
- Lede: „Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen."
- Hinweis (Info-Symbol + kursiver Text, keine Karte): „Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen."
- Drei Schalterzeilen, durch Haarlinien getrennt, alle anfangs aus:
  - „Gesundheitsdaten verarbeiten" * (Pflicht) — „Wir nutzen sie für persönliche Pläne — nicht für Werbung."
  - „Nutzungsbedingungen & Datenschutz" * (Pflicht) — „Du stimmst den AGB und der Datenschutzerklärung zu."
  - „Form-Check-Videos hochladen (optional)" — „Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten."
- Links: „Nutzungsbedingungen lesen", „Datenschutzerklärung lesen".
- Button „Einverstanden": deaktiviert, bis beide Pflichtschalter an sind, und während die Zustimmung gesendet wird. Kein zusätzlicher Hinweistext; der deaktivierte Button zeigt die Bedingung.

## 4 · Profil-Intake
Kopf über den Kapiteln: Kicker DEIN PROFIL, Titel „Erzähl uns" / Akzentzeile „von dir.", Lede „Antworten kannst du jederzeit später anpassen."

Kapitel „Worauf wir uns konzentrieren" — „Was möchtest du mit Onara erreichen?"
Drei Kacheln, eine wählbar (Pflicht):
- Ernährung — „Mahlzeiten, Makros und Einkaufslisten — auf dich abgestimmt."
- Training — „Workouts, Sätze und Form-Hinweise — passend zu deinem Ziel."
- Beides — „Onara begleitet dich auf beiden Seiten und hält die Balance."
Gewählt: Terrakotta-Rand, leichte Terrakotta-Tönung, Häkchen.

Kapitel „Wer du bist" — „Damit wir dich richtig ansprechen."
- Name (Pflicht, max. 255 Zeichen)
- Geburtstag (Pflicht, Mindestalter 16; Fehler: „Bitte gib dein Geburtsdatum ein." bzw. ein Hinweis aufs Mindestalter)
- Metabolisches Profil: Testosteron-dominantes Profil · Östrogen-dominantes Profil · Neutrale Schätzung · Keine Angabe — Hilfetext „Hilft uns, deinen Energiebedarf einzuschätzen."

Kapitel „Was wir messen" — „Hilft uns, deine Pläne zu skalieren."
- Körpergröße in cm (Pflicht, 100–250)
- Gewicht in kg (Pflicht, 30–300)
- Körperfett in % (optional, 5–50) — „Lass leer, wenn du es nicht weißt."

Kapitel „Was du isst" — „Damit deine Mahlzeiten zu dir passen."
- Aktivitätslevel (Pflicht), Option mit Beschreibung: Sitzend (Schreibtischjob, kaum Bewegung) · Leicht aktiv (Leichte Bewegung 1–3 Tage/Woche) · Mäßig aktiv (Moderates Training 3–5 Tage/Woche) · Sehr aktiv (Hartes Training 6–7 Tage/Woche) · Extrem aktiv (Körperliche Arbeit + tägliches Training)
- Ernährungsziel (Pflicht): Abnehmen · Gewicht halten · Zunehmen · Muskelaufbau · Gesundheit verbessern · Magerer Aufbau
- Mahlzeiten pro Tag (Pflicht, 1–8)
- Grundkost (Pflicht, eine): Mischkost · Flexitarisch · Pescetarisch · Vegetarisch · Vegan
- Ernährungsansatz (optional, mehrere, Chips): Mediterran · Proteinreich · Low Carb · Keto · Paleo · Whole30 · Clean Eating
- Einschränkungen (optional, mehrere, Chips): Glutenfrei · Laktosefrei · Nussfrei · Sojafrei · Low FODMAP · Schweinefleischfrei · Zuckerfrei
- Budget in €/Tag (optional, 1–200) — „Hilft uns, Vorschläge im Rahmen zu halten."
- Allergien (optional, Freitext, max. 1000 Zeichen) — „Was auch immer Onara wissen sollte."

Kapitel „Wie du trainierst" — „Damit deine Workouts zu dir passen."
- Trainingsziel (Pflicht): Muskelaufbau · Fettabbau · Kraft · Ausdauer · Beweglichkeit · Allgemeine Fitness · Athletische Leistung · Rehabilitation
- Erfahrungslevel (Pflicht): Einsteiger · Mittelstufe · Fortgeschritten
- Trainingstage pro Woche (Pflicht, 1–7)
- Trainingsort (Pflicht), vier Kacheln im 2×2-Raster: Fitnessstudio · Zuhause · Draußen · Hybrid
- Verfügbares Equipment (Mehrfachauswahl aus 31 Geräten, z. B. Langhantel, Kurzhantel, Hantelbank, Klimmzugstange, Kabelzugmaschine, Kettlebell, Widerstandsband, Yogamatte, Laufband, Rudergerät). Die Wahl des Ortes belegt die Auswahl vor: Fitnessstudio 15 Studiogeräte, Zuhause Kurzhantel · Widerstandsband · Yogamatte · Klimmzugstange, Draußen nichts, Hybrid beides. Die Vorbelegung bleibt änderbar.
- Gesundheitliche Hinweise (optional, Freitext, max. 2000 Zeichen) — „Verletzungen oder Einschränkungen, die wir beachten sollten."

Kapitel „Los geht's"
- Titel „Bereit für deine" / Akzentzeile „erste Woche."
- Button „Mit Onara starten"
- Fußnote „Du kannst alles jederzeit in deinem Profil anpassen."

## Verhalten und Zustände (alle im Prototyp über einen Zustandsumschalter erreichbar)
- Leer: erster Besuch, nichts ausgefüllt.
- „Weiter" auf einem unvollständigen Kapitel bleibt auf dem Kapitel und zeigt die Fehler inline an den betroffenen Feldern.
- Schwerpunkt wechseln: die Kapitel Ernährung/Training erscheinen oder verschwinden, „m" ändert sich, eingegebene Werte bleiben erhalten.
- Jedes gültige Kapitel speichert still im Hintergrund; kein Speichern-Button, keine Erfolgsmeldung.
- Abschluss läuft: „Profil wird gespeichert…" mit kleinem Spinner, Eingaben gesperrt.
- Abschluss abgelehnt, weil Angaben fehlen: Hinweis, Sprung ins erste Kapitel mit fehlenden Angaben, die fehlenden Felder sind markiert.
- Zustimmung senden schlägt fehl: zeige, wie das aussieht.
- Wiedereinstieg: Wer das Onboarding nach der Zustimmung abbricht und später zurückkommt, landet ohne Intro direkt im ersten Kapitel, dem noch Pflichtangaben fehlen; ist alles da, auf „Los geht's".

## Tonalität
- Willkommen und Zustimmung nennen keine Funktionen (keine Mahlzeiten, Trainings, Rezepte, Coach o. Ä.). Funktionen erst in der Notiz und in den Kapiteln.
- Erlaubt: Tag, Alltag, Rhythmus. Verboten: Morgen, Morgenroutine, Ritual, Meditation, Achtsamkeit, Selbstfürsorge, Wellness-Vokabular.
- Warm und ruhig, per Du: nichts drängt, keine Euphorie, keine Dringlichkeit; das gilt auch für Gestaltung und Bewegung. Die wörtlichen Texte oben bleiben, wie sie sind. Redaktionell, nicht klinisch. Pro Titel genau ein kursives Akzentwort/-zeile in Terrakotta, eine kurze kursive Lede, Gedankenstriche für Tonbrüche.

## Gestaltung (Onara-Designsystem „Morning Ritual"; kein Designsystem angehängt, daher hier die Regeln)
- Schrift: Quicksand (300–700) für alles; Icons Material Symbols Outlined. Zahlen mit tabular-nums.
- Farben: Salbei #8baf7e (primär), Amber #e8a847 (sekundär), Terrakotta #c17b5a (Akzent, Haupt-Button-Füllung). Tokens hell: tertiary #8b4f31, secondary #825500, primary #46673c, Hintergrund #fff8f0, Papier #faf1e0, Text #1a1c19, Text gedämpft #5a6056, Outline-variant #c3c8bc, Fehler #ba1a1a.
- Seitenhintergrund: warme Aquarell-Waschung (drei radiale Verläufe Amber/Glut/Salbei über Papier), einmal auf der Seite; Komponenten malen nicht flächig darüber.
- Schatten warm braun (rgba(139,111,78,0.12)), nie kaltes Schwarz. Keine Material-3-Standardtönungen, keine gefüllten Chips im MD3-Stil.
- Listen mit Haarlinien statt Karten auf Karten; Karten nur für echte Artefakte (hier: die Auswahlkacheln als Papierkacheln mit Haarlinienrand).
- Titelmuster: Kicker 11 px, 600, Laufweite 0.18em, Großbuchstaben, Terrakotta → Titel 36–38 px, Gewicht 300, Laufweite −0.03em, Zeilenhöhe 1.06; zweite Zeile kursiv, Gewicht 400, Terrakotta → Lede kursiv, gedämpft.
- Haupt-Button: volle Breite, Pille, Terrakotta-Füllung, 16 px / 600, mit warmem Schatten, in einem unteren Aktionsband mit Haarlinie darüber.
- Abstände im 4-px-Raster; Abstand innerhalb einer Gruppe höchstens halb so groß wie zwischen Gruppen. Radien: Chips 6 px, Karten 16 px, Pillen voll. Bewegung: 300 ms, cubic-bezier(0.22, 1, 0.36, 1).
- Dunkelmodus: Hintergrund #121411, Aquarell als Mondlicht-Palette (Tiefblau, Abendglut, Waldgrün), Schatten rgba(0,0,0,0.25).

## Lieferumfang
- Mobil 390 × 844 als Hauptformat; auf Desktop eine zentrierte Spalte von höchstens 640 px.
- Hell und dunkel.
- Alle Bildschirme durchklickbar mit echter Validierung, dazu der Zustandsumschalter für die Zustände oben.
