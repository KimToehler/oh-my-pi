Entwirf den Kernablauf des Onboardings der Mobile-App „Onara“ (Ernährung und Training, deutschsprachige Oberfläche) als ausgearbeitete, klickbare Oberfläche im Hochformat 412 × 915 px, hell und dunkel umschaltbar. Nur dieser Ablauf: Willkommen, Notiz, Zustimmung, Profil-Kapitel, Abschluss – mit Fehlerfällen, Abbruch und Wiedereinstieg. Keine weiteren App-Bereiche.

## Gestaltungsrichtung
- Kühler Porzellan-Grund, Petrol als Primärfarbe, Terrakotta als einziger starker Akzent.
- Titel: großer, leichter Display-Titel in zwei Zeilen, die zweite Zeile kursiv als Akzent; darüber eine kleine Überzeile (Kicker), darunter ein kurzer Lede-Absatz.
- Unten auf jedem Screen ein fester Aktionsbereich mit feiner Trennlinie und einer vollbreiten Primärschaltfläche (48 px hoch).
- Inhalte liegen innerhalb der Safe-Area: der erste Text unter der Statusleiste, die letzte Aktion über Navigationsleiste bzw. Home-Indikator.
- Tonalität: individuell, Tagesrhythmus erlaubt („Tag“, „Alltag“, „Rhythmus“). Verboten: „Morgen“, „Ritual“, „Meditation“, „Achtsamkeit“, „Selbstfürsorge“, Wellness-Vokabular. Willkommens- und Zustimmungs-Screen nennen keine Funktionen (keine Mahlzeiten, Workouts, Rezepte, Coach).

## Ablauf und Screens
Texte in „…“ wörtlich übernehmen; Feld- und Optionsnamen ohne Anführungszeichen sind Arbeitstitel.
1. Willkommen — Kicker „Willkommen bei Onara“; Titel „Schön, dass du“ / „da bist.“; Lede „Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.“; mittig Wortmarke „Onara“ mit Widmung „Dein Tag, dein Rhythmus.“; Sprachwahl „Deutsch“ / „English“ (gewählte markiert; Wahl ändert nur die Sprache); „Etwa zwei Minuten.“; Schaltfläche „Loslegen“ mit Pfeil.
2. Notiz vom Entwickler — Kicker „Eine Notiz von Tim“; Titel „Onara ist noch“ / „ganz frisch.“; vier Absätze:
   „Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein.“
   „Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss.“
   „Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser.“
   „Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich.“
   Signatur „— Tim“; Schaltfläche „Verstanden“.
3. Zustimmung — Kicker „Deine Zustimmung“; Titel „Bevor wir“ / „loslegen.“; Lede „Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen.“; Hinweis mit Info-Symbol „Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen.“; drei Schalter-Zeilen, alle aus:
   „Gesundheitsdaten verarbeiten“ (Pflicht) — „Wir nutzen sie für persönliche Pläne — nicht für Werbung.“
   „Nutzungsbedingungen & Datenschutz“ (Pflicht) — „Du stimmst den AGB und der Datenschutzerklärung zu.“
   „Form-Check-Videos hochladen (optional)“ — „Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten.“
   Links „Nutzungsbedingungen lesen“ und „Datenschutzerklärung lesen“; Schaltfläche „Einverstanden“, deaktiviert, bis beide Pflichtschalter an sind.
4. Profil-Kapitel, ein Kapitel pro Screen, oben Zurück-Symbol (nicht auf dem ersten Kapitel), „Kapitel n von m“ und Fortschrittsbalken; unten „Weiter“.
   - Kapitel Eins · Worauf wir uns konzentrieren — „Was möchtest du mit Onara erreichen?“; drei Kacheln: „Ernährung“ („Mahlzeiten, Makros und Einkaufslisten — auf dich abgestimmt.“), „Training“ („Workouts, Sätze und Form-Hinweise — passend zu deinem Ziel.“), „Beides“ („Onara begleitet dich auf beiden Seiten und hält die Balance.“); keine vorausgewählt; darunter „Antworten kannst du jederzeit später anpassen.“
   - Kapitel Zwei · Wer du bist — „Damit wir dich richtig ansprechen.“; Name (Pflicht), Geburtstag (Pflicht, leer, Datumsauswahl), „Stoffwechselprofil“ („Testosteron-dominantes Profil“, „Östrogen-dominantes Profil“, „Neutrale Schätzung“ [Standard], „Keine Angabe“) mit Hilfetext „Hilft uns, deinen Energiebedarf einzuschätzen.“
   - Kapitel Drei · Was wir messen — „Hilft uns, deine Pläne zu skalieren.“; Größe cm (100–250, Standard 175) und Gewicht kg (30–300, Standard 75) nebeneinander; Körperfett % optional (5–50) mit „Lass leer, wenn du es nicht weißt.“
   - Kapitel Vier · Was du isst (nur bei Ernährung oder Beides) — „Damit deine Mahlzeiten zu dir passen.“; Aktivitätslevel (5 Stufen, Standard mäßig aktiv), Hauptziel (Standard Gesundheit verbessern), Mahlzeiten pro Tag 1–8 (Standard 3, halbe Breite), Grundkost (Standard Allesesser), Ernährungsansatz und Einschränkungen optional als Chips, Budget €/Tag optional (1–200), Allergien optional (Freitext).
   - Kapitel Fünf · Wie du trainierst (nur bei Training oder Beides) — „Damit deine Workouts zu dir passen.“; „Trainingsziel“ (Standard „Muskelaufbau“), „Erfahrungslevel“ („Einsteiger“, „Mittelstufe“ [Standard], „Fortgeschritten“), Tage pro Woche 1–7 (Standard 4, halbe Breite), „Trainingsort“ als 2×2-Kacheln („Fitnessstudio“ [Standard], „Zuhause“, „Draußen“, „Hybrid“; die Wahl setzt die Equipment-Vorauswahl), verfügbares Equipment als Chips, gesundheitliche Hinweise optional (Freitext) mit „Verletzungen oder Einschränkungen, die wir beachten sollten.“
   - Kapitel Sechs · Los geht's — Titel „Bereit für deine“ / „erste Woche.“; Schaltfläche „Mit Onara starten“ mit Funkel-Symbol, aktiv nur, wenn alle gezeigten Kapitel gültig sind; Fußnote „Du kannst alles jederzeit in deinem Profil anpassen.“

## Regeln des Ablaufs
- Kapitelzählung: m zählt nur die gezeigten Kapitel inklusive Abschluss (Beides: 6, nur Ernährung oder nur Training: 5); ohne gewähltes Interesse gilt 6. Wechsel des Interesses ändert die Zählung sofort.
- „Weiter“ verlässt nur ein gültiges Kapitel; sonst bleibt das Kapitel, alle Feldfehler erscheinen (auch für noch nicht bearbeitete Felder) und der Fokus springt zum ersten Fehler. Kapitel Eins ist gültig, sobald ein Interesse gewählt ist.
- Zurück zeigt das vorige Kapitel mit allen Eingaben. Von der Zustimmung geht Zurück zur Notiz, von der Notiz zum Willkommen.
- Eingaben speichern sich still im Hintergrund; es gibt keinen Speichern-Knopf pro Kapitel.

## Fehlerfälle (jeweils als eigene Ansicht)
- Zustimmung: nur ein Pflichtschalter an, Schaltfläche deaktiviert. Senden der Zustimmung schlägt fehl: Screen bleibt mit allen Schaltern wie gesetzt, Schaltfläche wieder aktiv; gestalte dafür einen dezenten Hinweis (Text frei, Arbeitstitel).
- Kapitel Zwei: leerer Name („Name ist erforderlich“), fehlender Geburtstag (Fehlertext: Bitte Geburtsdatum eingeben), unter 16 („Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen.“).
- Kapitel Drei: Größe außerhalb des Bereichs.
- Abschluss läuft: Schaltfläche zeigt „Profil wird gespeichert…“, Zurück und Eingaben deaktiviert.
- Abschluss scheitert: Hinweis „Fehler beim Speichern des Profils“, Abschluss-Kapitel bleibt, Schaltfläche wieder aktiv, nichts wird von selbst erneut gesendet.
- Pflichtfelder fehlen: Hinweis „Es fehlen folgende Pflichtfelder: {Felder}.“ (Beispiel mit Größe und Mahlzeiten pro Tag); das erste betroffene Kapitel öffnet sich mit markierten Feldern.
- Erfolg: Übergang zur Startseite mit „Profil erfolgreich gespeichert!“ (Startseite nur als Andeutung).

## Abbruch
- Es gibt keinen Abbrechen- oder „Später“-Knopf; abbrechen heißt, die App zu verlassen.
- System-Zurück auf dem Willkommens-Screen und auf dem ersten Kapitel verlässt die App.
- Während der Abschluss läuft, bleibt System-Zurück auf dem Abschluss-Kapitel.
- Zeige den Abbruch mitten im Profil (z. B. in Kapitel Drei) als Schritt im Ablauf: App wird verlassen, bisherige Eingaben sind gespeichert.

## Wiedereinstieg
- Ohne Profil oder ohne Namen startet das Onboarding beim Willkommens-Screen.
- Sonst öffnet es das erste Kapitel, dem eine Pflichtangabe fehlt, mit allen gespeicherten Werten vorausgefüllt (Beispiel: Name, Geburtstag, Interesse Training und Größe 180 gespeichert, Gewicht fehlt → Kapitel Drei, „Kapitel 3 von 5“, Größe 180).
- Ist alles ausgefüllt, aber nicht abgeschlossen, öffnet es das Abschluss-Kapitel.

Liefere eine Übersichtsseite, von der aus jeder Screen, jeder Fehlerfall, der Abbruch und der Wiedereinstieg direkt erreichbar sind, und mache den Ablauf von „Loslegen“ bis „Mit Onara starten“ durchklickbar.
