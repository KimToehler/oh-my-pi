Gestalte das Onboarding der App Onara (Ernährung und Training, mobile App für Android und iOS) als klickbaren mobilen Prototyp: HTML, 412 px breit, Sprache Deutsch, ein Bildschirm pro Schritt. Jeder unten genannte Zustand ist über eine Bildschirmauswahl erreichbar (z. B. `?screen=consent-error`), jeweils hell und dunkel umschaltbar.

Gestaltungsrichtung: kühler Porzellan-Grund, Petrol als Primärfarbe, Terrakotta als Akzent. Redaktionell und ruhig statt klinisch: große, leise Überschriften mit kursivem Akzentteil, Fließtext wie Prosa, Listen mit feinen Haarlinien statt Karten auf Karten, keine gesättigten Material-Standardflächen. Touch-Ziele mindestens 44 px, sichtbarer Fokus, Inhalt frei von Status- und Navigationsleiste.

Zielgruppe: Mara und Jonas. Ton aller Texte: sachlich, kurz.

Alle Aussagen über die beiden Personas sind Annahmen des Produktteams, noch nicht durch Recherche belegt.

## Für wen wir gestalten

### Mara, datenbewusste Planerin
- Kontext: plant Mahlzeiten für die Woche; nutzt Gesundheits-Apps nur, wenn klar ist, was mit ihren Daten passiert.
- Wichtigste Aufgaben: Einwilligung prüfen und zustimmen oder ablehnen; den ersten Tag füllen.
- Zu zeigende Zustände: leer (erste Heute-Seite ohne Einträge), Fehler (Einwilligung konnte nicht gespeichert werden), Abbruch (lehnt die Einwilligung ab), Wiedereinstieg (kommt vom Lesen der Datenschutzerklärung im Browser zurück).
- Vertrauen entsteht durch: nichts ist vorangehakt; Abbrechen ist möglich; sie kann jeden Einwilligungstext lesen, bevor sie handelt.
- Misstrauen entsteht durch: vorausgewählte Schalter, Werbesprache, Drängen zur Zustimmung, eine Aktion, die nicht klar sagt, dass sie einwilligt.
- Ton: sachlich, kurz, ohne Werbesprache.
- Nicht-Ziele: keine Weitergabe von Gesundheitsdaten an Partnerfirmen.

### Jonas, Wiedereinsteiger nach Verletzung
- Kontext: startet nach einer Verletzungspause Training und Ernährung neu und hat noch keine Einträge.
- Wichtigste Aufgaben: die Heute-Seite (sein Tagebuch) zum ersten Mal öffnen; einen ersten Eintrag anlegen.
- Zu zeigende Zustände: leer (Heute-Seite ohne Einträge), Fehler (Profil konnte nicht gespeichert werden; Pflichtfelder fehlen), Abbruch (schließt die App mitten im Profil), Wiedereinstieg (öffnet die App später wieder und landet im ersten unvollständigen Kapitel, seine Werte sind noch da).
- Vertrauen entsteht durch: ein leerer Zustand sagt, was als Nächstes zu tun ist.
- Misstrauen entsteht durch: leere oder unklare Bildschirme, Hinweise auf verpasste Zeit.
- Ton: sachlich, kurz.
- Nicht-Ziele: kein Schuldgefühl wegen verpasster Wochen (keine Serien, kein „du warst lange weg“).

## Ablauf der App (fest, bitte beibehalten)

Texte in Anführungszeichen sind die echten App-Texte; übernimm sie wörtlich. Die Einwilligungstexte und der medizinische Hinweis sind fachlich geprüft und werden nicht umformuliert. Erfinde keine neuen Aussagen darüber, was mit Daten geschieht (etwa „keine Weitergabe an Dritte“); wo der Entwurf eine solche Aussage braucht, setze den sichtbaren Platzhalter „[Datenschutz-Aussage – Prüfung offen]“. Keine Gesundheits- oder Verletzungsratschläge.

1. Willkommen: Wortmarke „Onara“, Kicker „Willkommen bei Onara“, Titel „Schön, dass du“ + Akzent „da bist.“, Text „Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.“, „Etwa zwei Minuten.“, „Dein Tag, dein Rhythmus.“, Sprachwahl „Deutsch“ / „English“ (ändert nur die Sprache), Aktion „Loslegen“.
2. Notiz des Entwicklers: Kicker „Eine Notiz von Tim“, Titel „Onara ist noch“ + Akzent „ganz frisch.“, Absätze „Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein.“ / „Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss.“ / „Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser.“ / „Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich.“, Signatur „— Tim“, Aktion „Verstanden“.
3. Einwilligung: Titel „Bevor wir“ + Akzent „loslegen.“, Text „Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen.“ Drei Schalter, alle aus:
   - „Gesundheitsdaten verarbeiten“ (Pflicht) mit „Wir nutzen sie für persönliche Pläne — nicht für Werbung.“
   - „Nutzungsbedingungen & Datenschutz“ (Pflicht) mit „Du stimmst den AGB und der Datenschutzerklärung zu.“ und den Links „Nutzungsbedingungen lesen“ und „Datenschutzerklärung lesen“ (öffnen den Browser des Systems)
   - „Form-Check-Videos hochladen“ „(optional)“ mit „Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten.“
   - Hinweis: „Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen.“
   - Aktion „Einverstanden“, aktiv nur, solange beide Pflichtschalter an sind.
4. Profil in Kapiteln, je ein Bildschirm mit „Kapitel n von m“, Fortschrittsbalken, „Weiter“ und ab dem zweiten Kapitel „Zurück“: Interesse (Ernährung / Training / beides) → Ich (Name, Geburtstag ohne Vorbelegung, Stoffwechselprofil) → Maße (Größe in cm, Gewicht in kg, Körperfett in % optional) → Ernährung, nur bei Ernährung oder beides (Aktivität, Ziel, Mahlzeiten pro Tag, Grundernährung; optional Ernährungsweisen, Einschränkungen, Tagesbudget, Allergien) → Training, nur bei Training oder beides (Ziel, darunter Reha; Erfahrung; Tage pro Woche; Ort mit passender Geräte-Vorauswahl; optional gesundheitliche Einschränkungen) → Abschluss mit der Aktion zum Fertigstellen. Kapitel speichern sich selbst. „Weiter“ verlässt nur ein gültiges Kapitel. Mindestalter 16.
5. Danach: die Heute-Seite.

## Anforderungen an den Entwurf

B-01 Einwilligung ohne Vorauswahl (Mara): Alle drei Schalter starten aus. Jeder Schalter zeigt seinen ganzen Text ohne Aufklappen; Pflicht und optional sind auf einen Blick unterscheidbar. „Einverstanden“ bleibt deaktiviert, bis beide Pflichtschalter an sind, und ein Satz daneben sagt, was noch fehlt.

B-02 Ablehnen ist ein sichtbarer Weg (Mara): Neben „Einverstanden“ steht eine zurückhaltendere, aber gut lesbare Aktion „Nicht jetzt“. Sie führt zu einem ruhigen Bildschirm, der sachlich erklärt, dass Onara ohne die Verarbeitung von Gesundheitsdaten keine persönlichen Pläne erstellen kann, und zwei Wege anbietet: zurück zur Einwilligung mit unveränderten Schaltern, oder abmelden. Keine Schuld, keine Dringlichkeit. (Neuer Vorschlag: die App hat diese Aktion heute nicht.)

B-03 Rückkehr vom Lesen (Mara): Nach „Datenschutzerklärung lesen“ oder „Nutzungsbedingungen lesen“ zeigt der Einwilligungsbildschirm die Schalter so, wie sie vorher standen. Zeige diesen Zustand mit eingeschaltetem Gesundheitsdaten-Schalter.

B-04 Einwilligung nicht gespeichert (Mara): Scheitert das Speichern, bleibt der Bildschirm mit allen Schaltern wie gesetzt, eine kurze sachliche Meldung sagt, dass nichts gespeichert wurde, und „Einverstanden“ ist wieder aktiv.

B-05 Fehler am Feld (Jonas): Fehler stehen direkt am Feld in einem Satz, der sagt, was zu tun ist; „Weiter“ auf einem ungültigen Kapitel zeigt alle Fehler des Kapitels und springt zum ersten. Optionale Felder sind als optional erkennbar. Zeige das Ich-Kapitel nach „Weiter“ mit leerem Geburtstag („Bitte gib dein Geburtsdatum ein.“) und mit „Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen.“

B-06 Wiedereinstieg mitten im Profil (Jonas): Wer die App während des Profils schließt und später öffnet, landet im ersten Kapitel mit fehlenden Pflichtangaben; eingegebene Werte stehen da. Ein kurzer Satz begrüßt zurück, ohne auf die vergangene Zeit hinzuweisen. Zeige das Maße-Kapitel als Wiedereinstieg („Kapitel 3 von 6“, Größe 180 aus dem Profil).

B-07 Fehler am Abschluss (Jonas): Zeige das Abschluss-Kapitel beim Speichern (Aktion zeigt den Speichervorgang, „Zurück“ deaktiviert), mit „Fehler beim Speichern des Profils“ (Aktion wieder aktiv) und mit „Es fehlen folgende Pflichtfelder: Größe, Mahlzeiten pro Tag.“, das zum ersten betroffenen Kapitel führt und die Felder markiert.

B-08 Leere Heute-Seite (Jonas, Mara): Die erste Heute-Seite ohne Einträge sagt in einem Satz, was als Nächstes zu tun ist, und bietet genau eine Hauptaktion für den ersten Eintrag, dazu höchstens eine Nebenaktion. Keine Serien, keine Zählung verpasster Tage, keine leeren Diagramme. Zeige sie für das Interesse Ernährung und für das Interesse Training.

B-09 Ton (beide): Neue Texte sind sachlich und kurz, ohne Werbesprache und ohne Schuld. Texte, die es in der App noch nicht gibt, sind im Entwurf dezent markiert (z. B. gepunktete Unterstreichung), damit sie geprüft werden können.

## Zustände in der Bildschirmauswahl

welcome, note, consent, consent-ready, consent-return, consent-error, consent-declined, interest, identity, identity-errors, identity-underage, measurements-resume, nutrition, training, finish, finish-saving, finish-error, finish-missing, today-empty-nutrition, today-empty-training.
