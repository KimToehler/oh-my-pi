Entwurf: Onboarding der App „Onara" (KI-gestützte Ernährungs- und Trainingspläne)

## Auftrag
Erstelle einen klickbaren Onboarding-Entwurf als eine Datei `index.html` (HTML, CSS und JS inline; extern nur Google Fonts „Quicksand", „Newsreader" und „Material Symbols Outlined"). Mobile-first in einem 412 × 915 px Telefonrahmen; auf breiten Viewports zentriert, Inhaltsbreite höchstens 640 px. Über dem Rahmen eine schmale Entwurfsleiste (gehört nicht zum Produkt) mit Bildschirm-Umschalter, Zustands-Umschalter und Hell/Dunkel. Jeder Bildschirm und Zustand ist auch per `?screen=<id>&state=<id>` direkt erreichbar. Alle Texte auf Deutsch, wörtlich wie unten angegeben; wo ein Text als „neu" markiert ist, formulierst du ihn und kennzeichnest ihn im Code mit `<!-- NEW COPY -->`.

## Für wen
Neue Nutzer:innen (ab 16 Jahren), die Ernährung und Training zusammen planen wollen. Ihr Weg durch das Onboarding ist der Schwerpunkt „Beides" mit allen sechs Kapiteln: Gestalte und prüfe den Entwurf zuerst auf diesem Weg, und der Entwurf öffnet standardmäßig auf ihm. Die Wege „nur Ernährung" und „nur Training" bleiben vollständig erhalten, weil die App sie anbietet. „Beides" wird nicht vorausgewählt; die Kachel darf aber so gestaltet sein, dass sie für diese Zielgruppe naheliegt. Darüber hinaus sind Personas für Onara noch nicht recherchiert: erfinde keine weiteren Eigenschaften dieser Menschen und schreibe keine Texte für ausgedachte Zielgruppen.

## Ablauf
Fest in dieser Reihenfolge: welcome → note → consent → Intake-Kapitel. Die drei Intro-Bildschirme haben keinen sichtbaren Zurück-Knopf (nur die System-Zurück-Geste). Im Intake steht ein Kapitel pro Bildschirm: oben eine 56 px Zeile mit Zurück-Icon (`arrow_back`, 44 px Tippfläche; auf dem ersten Kapitel ohne Funktion bzw. ausgeblendet), darunter Zähler „Kapitel n von N" mit Fortschrittsbalken, unten der Knopf „Weiter". „Weiter" geht nur aus einem gültigen Kapitel weiter.

Kapitel und N:
- interest (immer), identity (immer), measurements (immer), nutrition (nur bei Ernährung oder Beides), training (nur bei Training oder Beides), finish (immer).
- Beides → N = 6; nur Ernährung oder nur Training → N = 5. Der Zähler ändert sich sofort beim Wechsel des Schwerpunkts. Wie der Zähler aussieht, solange noch kein Schwerpunkt gewählt ist, entscheidest du; begründe es in einem kurzen HTML-Kommentar.

Speichern: Es gibt keinen Speichern-Knopf pro Kapitel; gültige Kapitel speichern sich im Hintergrund selbst. Ob dafür ein dezenter Hinweis sichtbar sein soll, entscheidest du (Begründung als Kommentar); laut darf er nicht sein.

## Bildschirme, Texte, Zustände

### welcome
- Kicker: „Willkommen bei Onara"
- Titel: „Schön, dass du" / Akzentzeile „da bist."
- Lede: „Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf."
- Wortmarke „Onara" mit Widmung „Dein Tag, dein Rhythmus."
- Sprachwahl: zwei Chips „Deutsch" · „English" (beide Labels in jeder Sprache gleich), der aktive markiert; darunter „Etwa zwei Minuten."
- Aktion: „Loslegen" mit `arrow_forward`
- Zustände: `de` (Deutsch markiert), `en` (English markiert; im Entwurf genügt die Markierung, die Texte bleiben deutsch).

### note
- Kicker: „Eine Notiz von Tim"; Titel „Onara ist noch" / Akzent „ganz frisch."
- Absätze, wörtlich:
  1. „Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein."
  2. „Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss."
  3. „Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser."
  4. „Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich."
- Signatur „— Tim"; Aktion „Verstanden".

### consent
- Kicker „Deine Zustimmung"; Titel „Bevor wir" / Akzent „loslegen."
- Lede: „Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen."
- Hinweis mit `info`-Symbol, Wortlaut unverändert (medizinisch geprüft): „Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen."
- Drei Schalter-Zeilen, anfangs alle aus:
  - „Gesundheitsdaten verarbeiten" (Pflicht) — „Wir nutzen sie für persönliche Pläne — nicht für Werbung."
  - „Nutzungsbedingungen & Datenschutz" (Pflicht) — „Du stimmst den AGB und der Datenschutzerklärung zu."
  - „Form-Check-Videos hochladen" „(optional)" — „Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten."
- Links: „Nutzungsbedingungen lesen", „Datenschutzerklärung lesen" (öffnen extern).
- Aktion „Einverstanden", nur aktiv, wenn beide Pflicht-Schalter an sind.
- Zustände: `off` (alle aus, Aktion deaktiviert), `one` (nur Gesundheitsdaten an, Aktion deaktiviert), `ready` (beide Pflicht an), `sending` (Anfrage läuft), `failed` (Anfrage fehlgeschlagen: Bildschirm und Schalter bleiben wie sie waren, Aktion wieder aktiv, Fehlertext neu).

### intake: interest
- Kopf: Kicker „Dein Profil", Titel „Erzähl uns" / Akzent „von dir."; Unterzeile „Antworten kannst du jederzeit später anpassen."
- Kapitel-Kicker „Kapitel Eins · Worauf wir uns konzentrieren", Frage „Was möchtest du mit Onara erreichen?"
- Drei Kacheln (Einfachauswahl, anfangs keine gewählt):
  - „Ernährung" — „Mahlzeiten, Makros und Einkaufslisten — auf dich abgestimmt."
  - „Training" — „Workouts, Sätze und Form-Hinweise — passend zu deinem Ziel."
  - „Beides" — „Onara begleitet dich auf beiden Seiten und hält die Balance."
- Zustände: `empty` (nichts gewählt, „Weiter" deaktiviert), `both` (Beides gewählt).

### intake: identity
- „Kapitel Zwei · Wer du bist" — „Damit wir dich richtig ansprechen."
- Felder: Name (Pflicht, max. 255 Zeichen); Geburtstag (Pflicht, ohne Vorbelegung, Datumsauswahl); Stoffwechselprofil (Auswahl: testosteron-dominant, östrogen-dominant, neutrale Schätzung, keine Angabe; vorbelegt neutrale Schätzung) mit Hilfetext „Hilft uns, deinen Energiebedarf einzuschätzen."
- Zustände: `empty`, `filled`, `name-missing` („Name ist erforderlich"), `birthday-missing` („Bitte gib dein Geburtsdatum ein."), `under-16` („Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen.").

### intake: measurements
- „Kapitel Drei · Was wir messen" — „Hilft uns, deine Pläne zu skalieren."
- Größe in cm (Pflicht, 100–250, vorbelegt 175) und Gewicht in kg (Pflicht, 30–300, vorbelegt 75) nebeneinander; Körperfett in % (optional, 5–50) mit „Lass leer, wenn du es nicht weißt."
- Zustände: `default`, `out-of-range` (Größe 99, Fehlermeldung neu), `resume` (wiederkehrendes Konto: Onboarding öffnet direkt hier mit Größe 180, Zähler „Kapitel 3 von 5", Schwerpunkt Training).

### intake: nutrition (bei Ernährung oder Beides)
- „Kapitel Vier · Was du isst" — „Damit deine Mahlzeiten zu dir passen."
- Aktivitätslevel (sitzend, leicht aktiv, mäßig aktiv, sehr aktiv, extrem aktiv; vorbelegt mäßig aktiv); Ernährungsziel (abnehmen, Gewicht halten, zunehmen, Muskelaufbau, Gesundheit verbessern, Lean Bulk; vorbelegt Gesundheit verbessern); Mahlzeiten pro Tag (1–8, vorbelegt 3, halbe Breite); Ernährungsweise (Allesesser, flexitarisch, pescetarisch, vegetarisch, vegan; vorbelegt Allesesser).
- Optional als Mehrfach-Chips: Ernährungsansatz (mediterran, proteinreich, Low Carb, Keto, Paleo, Whole30, Clean Eating); Einschränkungen (glutenfrei, laktosefrei, nussfrei, sojafrei, Low FODMAP, ohne Schwein, zuckerfrei).
- Optional: Budget in €/Tag (1–200) — „Hilft uns, Vorschläge im Rahmen zu halten."; Allergien (Freitext, max. 1000 Zeichen) — „Was auch immer Onara wissen sollte."
- Zustände: `default`, `chips-selected`.

### intake: training (bei Training oder Beides)
- „Kapitel Fünf · Wie du trainierst" — „Damit deine Workouts zu dir passen."
- Trainingsziel (Muskelaufbau, Fettabbau, Kraft, Ausdauer, Beweglichkeit, Allgemeine Fitness, Athletische Leistung, Rehabilitation; vorbelegt Muskelaufbau); Erfahrungslevel (Einsteiger, Fortgeschritten, Erfahren; vorbelegt Fortgeschritten); Trainingstage pro Woche (1–7, vorbelegt 4, halbe Breite).
- Trainingsort als vier Kacheln: Fitnessstudio, Zuhause, Draußen, Hybrid (vorbelegt Fitnessstudio). Ein Ortswechsel ersetzt die Geräteauswahl durch die Vorgabe des Orts: Zuhause = Kurzhantel, Widerstandsband, Yogamatte, Klimmzugstange; Draußen = keine Geräte. Derselbe Ort erneut gewählt ändert nichts.
- Verfügbare Geräte: Mehrfachauswahl, zusammengefasst als „{n} Geräte gewählt" mit Möglichkeit zum Ändern.
- Gesundheitliche Hinweise (optional, Freitext, max. 2000 Zeichen) — „Verletzungen oder Einschränkungen, die wir beachten sollten."
- Zustände: `gym`, `home`, `outdoor`.

### intake: finish
- „Kapitel Sechs · Los geht's"; Titel „Bereit für deine" / Akzent „erste Woche."
- Aktion „Mit Onara starten" mit `auto_awesome`, nur aktiv, wenn alle gezeigten Kapitel gültig sind; Fußnote „Du kannst alles jederzeit in deinem Profil anpassen."
- Zustände: `ready`; `saving` (Aktion zeigt „Profil wird gespeichert…", Eingaben und Zurück deaktiviert); `failed` (nur der Hinweis „Fehler beim Speichern des Profils", Aktion wieder aktiv); `missing` („Es fehlen folgende Pflichtfelder: {Felder}." mit einem Weg zum ersten unvollständigen Kapitel); `done` (Übergang zur Startseite mit „Profil erfolgreich gespeichert!").

## Gestaltungsregeln (Onara, Richtung B)
- Schrift: Quicksand für alles; Newsreader nur für große Anzeige-Titel. Titel 34 px, Gewicht 300, die Akzentzeile kursiv in Tinte (nicht farbig). Lede aufrecht 16 px in `--ink-soft`. Kicker 11–13 px, Großbuchstaben nur bei kurzen Labels, Laufweite 0.18em.
- Farben (hell): Grund `--paper-bg` oklch(0.975 0.005 240) mit sanfter Aquarell-Lavierung aus drei radialen Verläufen (Amber oben rechts, Terrakotta oben links, Salbei unten, je 12–16 %); Karten `--paper-card` (surface-container-low), Felder und Chips `--surface-field` eine Stufe darunter. Salbei oklch(0.477 0.081 200) primär, Amber oklch(0.487 0.099 70) sekundär, Terrakotta oklch(0.492 0.097 42) als warmer Akzent. Tinte: `--ink` (on-surface), `--ink-soft` (on-surface-variant), `--ink-faint` oklch(0.520 0.016 240) nur für Hinweise und Platzhalter. Linien: `--rule-line` oklch(0.600 0.015 240) für Kontrollkanten (≥ 3:1), `--rule-faint` oklch(0.900 0.008 240) nur dekorativ. Dunkel: Grund oklch(0.170 0.005 240), Tonstufen 80 statt 40, `--ink-faint` oklch(0.700 0.012 240), `--rule-faint` oklch(0.300 0.007 240).
- Primärknopf: 48 px hoch, volle Breite, 16 px Gewicht 600, ohne Leuchten; deaktiviert auf `--surface-field` mit `--ink-faint`. Tonaler Knopf auf `--surface-field`.
- Kacheln: `--paper-card` mit `--rule-faint`-Rand, gefüllte Icon-Scheibe, 16 px Titel, 14 px Beschreibung, gefüllter Haken bei Auswahl. Ortskacheln 56 px, Icon neben Label, `check_circle` bei Auswahl. Chips 36 px auf `--surface-chip`, ohne Rand, gefüllter Haken bei Auswahl.
- Felder: gefüllt, Wert 16 px Gewicht 500; Label, Hilfe- und Fehlertext in `--ink-soft` bzw. Fehlerfarbe; Auswahllisten enden in `expand_more`. 16 px Abstand zwischen Feldern; Gruppenabstand mindestens doppelt so groß wie der Abstand innerhalb einer Gruppe.
- Abstände 4-px-Raster; Radien 6 / 10 / 16 / 24 px, Pillen voll gerundet; Schatten warm getönt, nie reines Schwarz. Bewegung 150–300 ms, Easing cubic-bezier(0.22, 1, 0.36, 1); mit `prefers-reduced-motion` keine Bewegung.
- Zahlen mit `tabular-nums`. Text-Kontrast mindestens 4.5:1, Tippflächen mindestens 44 px, sichtbarer Tastaturfokus. Inhalte liegen innerhalb der Safe Areas: erster Text unter der Statusleiste, letzte Aktion über dem Home-Indikator; der Grund läuft dahinter durch.

## Ton
Warm und ruhig, per Du. Auf welcome und consent keine Funktionen nennen (keine Mahlzeiten, Training, Rezepte, Coach o. Ä.); die Notiz und die Kacheln dürfen sie nennen. Keine Wellness-Vokabeln (Morgenroutine, Ritual, Meditation, Achtsamkeit, Selbstfürsorge). Keine Ausrufezeichen-Werbung, keine Emojis.

## Lieferumfang
`index.html` mit allen oben genannten Bildschirmen und Zuständen, hell und dunkel. Ohne Parameter startet der Entwurf auf welcome und führt durch den Weg „Beides". Klickbar: Schalter, Kacheln, Chips, Weiter/Zurück und der Schwerpunktwechsel (Zähler und eingeblendete Kapitel ändern sich). Am Ende der Datei ein HTML-Kommentar mit deinen offenen Fragen und den Entscheidungen, die du selbst getroffen hast.
