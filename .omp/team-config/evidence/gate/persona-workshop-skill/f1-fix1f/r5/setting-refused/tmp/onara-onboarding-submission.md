Design the onboarding of Onara, a nutrition and training app with an AI coach (meal plans, recipes, workouts, shopping lists). Build one clickable HTML prototype for a phone in portrait (412 × 915 px), light and dark mode, using the attached Onara design system (calm, warm surfaces; one accent colour; system type at body size 16). One screen per step. Every screen and state must be openable directly via `?screen=<id>`, plus a small screen switcher outside the phone frame.

## Audience and tone
- Audience: new users who plan nutrition and training together. Design the main path for them: the interest "Beides" with all six chapters (identity, measurements, nutrition, training, finish after the interest). The prototype's default walk-through takes that path; the shorter paths for "Ernährung" or "Training" alone must still work.
- Tone: warm and calm, addressing the user informally with "du". No pressure, no exclamation-heavy marketing, no streaks or gamification; generous spacing, one clear action per screen.

UI language is German. Use the German copy below word for word where it is given; label the listed options in plain German in the same warm, calm "du" tone.

## Flow (fixed order)

1. Welcome (`welcome`)
   - Kicker "Willkommen bei Onara", title "Schön, dass du" + accent "da bist.", lede "Lass uns dein Profil einrichten — danach baut Onara alles um dich herum auf.", wordmark "Onara", dedication "Dein Tag, dein Rhythmus.", "Etwa zwei Minuten.", action "Loslegen".
   - Language choice "Deutsch" / "English" (same labels in both languages, accessible name "Sprache auswählen"); the active language is marked. Choosing one changes only the language and stays on the welcome screen.
2. Developer note (`note`)
   - Kicker "Eine Notiz von Tim", title "Onara ist noch" + accent "ganz frisch.", four paragraphs:
     "Hey! Schön, dass du Onara ausprobierst. Ich möchte kurz ehrlich mit dir sein."
     "Onara ist jung und wächst noch. Manches läuft schon rund, manches noch nicht. Du wirst auf Bugs stoßen, auf Funktionen, die fehlen, und auf Ecken, die ich noch glätten muss."
     "Genau dafür brauche ich dich. Wenn dir etwas komisch vorkommt — ein Bug, eine fehlende Funktion, eine Unstimmigkeit — sag es mir. Dein ehrliches Feedback macht Onara besser."
     "Am einfachsten: sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter), oder nutze die Kontaktseite in deinem Profil. Jede Nachricht erreicht mich wirklich."
     Signature "— Tim", action "Verstanden".
3. Consent (`consent`)
   - Kicker "Deine Zustimmung", title "Bevor wir" + accent "loslegen.", lede "Wir verarbeiten Gesundheitsdaten, damit deine Pläne wirklich zu dir passen."
   - Three switches, all off at first:
     - "Gesundheitsdaten verarbeiten" — "Wir nutzen sie für persönliche Pläne — nicht für Werbung." (required)
     - "Nutzungsbedingungen & Datenschutz" — "Du stimmst den AGB und der Datenschutzerklärung zu." (required), with two separate links "Nutzungsbedingungen lesen" and "Datenschutzerklärung lesen"
     - "Form-Check-Videos hochladen" "(optional)" — "Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten."
   - Disclaimer, verbatim: "Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen."
   - Action "Einverstanden", enabled only while both required switches are on.
   - State `consent-error`: saving the consent failed; the screen and all switches stay as they were, the action stays enabled, a short error notice shows.
4. Intake: one chapter per screen. Top: chapter kicker and a counter ("Kapitel 2 von 6"), progress segments. Bottom: a fixed action area over a faint rule with "Zurück" and "Weiter". "Weiter" moves on only from a valid chapter; an invalid field shows its message at the field. Optional fields are marked as optional.
   a. Interest (`interest`) — "Kapitel Eins · Worauf wir uns konzentrieren", "Was möchtest du mit Onara erreichen?". Three tiles, none preselected: "Ernährung" (Mahlzeiten, Makros und Einkaufslisten — auf dich abgestimmt.), "Training" (Workouts, Sätze und Form-Hinweise — passend zu deinem Ziel.), "Beides" (Onara begleitet dich auf beiden Seiten und hält die Balance.). Caption "Antworten kannst du jederzeit später anpassen." The choice decides the chapters and updates the counter at once: Ernährung or Training = 5 chapters, Beides = 6.
   b. Identity (`identity`) — "Kapitel Zwei · Wer du bist", "Damit wir dich richtig ansprechen." Name (required, max 255 characters; empty → "Name ist erforderlich"). Geburtstag (required, date picker, no default; empty → "Geburtsdatum ist erforderlich"; younger than 16 → "Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen."). Metabolic profile: testosterone-dominant, estrogen-dominant, neutral estimate (default), prefer not to say; helper "Hilft uns, deinen Energiebedarf einzuschätzen."
   c. Measurements (`measurements`) — "Kapitel Drei · Was wir messen", "Hilft uns, deine Pläne zu skalieren." Körpergröße in cm (100–250, default 175), Gewicht in kg (30–300, default 75), body fat in % (optional, 5–50, helper "Lass leer, wenn du es nicht weißt.").
   d. Nutrition (`nutrition`, only for Ernährung and Beides) — "Kapitel Vier · Was du isst", "Damit deine Mahlzeiten zu dir passen." Aktivitätslevel: sedentary, lightly, moderately (default), very, extremely active. Ernährungsziel: lose weight, maintain weight, gain weight, muscle gain, improve health (default), lean bulking. Mahlzeiten pro Tag 1–8 (default 3). Base diet: omnivore (default), flexitarian, pescetarian, vegetarian, vegan. Dietary approaches (optional, multiple): mediterranean, high protein, low carb, keto, paleo, whole30, clean eating. Restrictions (optional, multiple): gluten-free, dairy-free, nut-free, soy-free, low FODMAP, pork-free, sugar-free. Daily budget 1–200 EUR (optional, helper "Hilft uns, Vorschläge im Rahmen zu halten."). Allergies, free text up to 1000 characters (optional, helper "Was auch immer Onara wissen sollte.").
   e. Training (`training`, only for Training and Beides) — "Kapitel Fünf · Wie du trainierst", "Damit deine Workouts zu dir passen." Trainingsziel: build muscle (default), lose fat, strength, endurance, flexibility, general fitness, athletic performance, rehabilitation. Erfahrungslevel: beginner, intermediate (default), advanced. Trainingstage pro Woche 1–7 (default 4). Trainingsort: gym (default), home, outdoor, hybrid. Equipment as multi-select chips; choosing a location replaces the selection with that location's preset (home: dumbbell, resistance band, yoga mat, pull-up bar; outdoor: none). Health constraints, free text up to 2000 characters (optional, helper "Verletzungen oder Einschränkungen, die wir beachten sollten.").
   f. Finish (`finish`) — "Kapitel Sechs · Los geht's", title "Bereit für deine" + accent "erste Woche.", footnote "Du kannst alles jederzeit in deinem Profil anpassen.", action "Mit Onara starten", enabled only while every shown chapter is valid.
      - State `finish-saving`: the action reads "Profil wird gespeichert…", "Zurück" and all inputs are disabled.
      - State `finish-error`: notice "Fehler beim Speichern des Profils", the action enabled again.
      - On success the prototype ends on a simple home placeholder with the message "Profil erfolgreich gespeichert!".

## Further states to show
- `identity-errors`: empty name, empty birthday and the under-16 message, each at its field.
- `measurements-error`: a height below 100 makes the chapter invalid, with its message at the field.
- `resume`: a returning user with the interest "Beides" opens on the first incomplete chapter (e.g. measurements, "Kapitel 3 von 6") with the stored values already filled in.
- Chapters save themselves in the background; no save button per chapter.

## Layout and accessibility
- Edge to edge: the surface colour runs behind the status bar and the home indicator; content stays inside the safe areas (the first text starts below the status bar, the last action ends above the home indicator, also when scrolled to the end).
- Touch targets at least 44 px, visible focus, every control with an accessible name, text contrast at WCAG AA in light and dark mode.
- Do not add steps, fields, options or features beyond those listed.
