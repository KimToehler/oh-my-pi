# Walkthrough: onboarding (Compose app), 2026-12-20

- Walked: the onboarding goldens `app_kmp/desktopApp/src/test/goldens/onboarding_*_de_light.png` (German, light), with `openspec/specs/app-onboarding/spec.md` for behaviour a still image cannot show. Chosen by the owner over a design-tool render or the live app.
- Coverage: each persona once along its own path, welcome to finish, in its own subagent.
  - consent-wary-switcher (interest both): all nine screens.
  - shift-working-meal-planner (interest nutrition): without the training chapter.
  - returning-trainee (interest training): without the nutrition chapter.
- Personas, use cases, requirements: [../personas/](../personas/), [../use-cases.md](../use-cases.md), [../requirements.md](../requirements.md).

## Fix list

Ranked by severity, then by the number of personas affected.

| Rank | Finding | Severity | Personas | Bears on |
| --- | --- | --- | --- | --- |
| 1 | F-05 Defaults become profile data without an entry | medium | 3 | REQ-04, REQ-07 |
| 2 | F-01 Consent screen offers no visible way back or out | high | 1 | REQ-03, UC-02 |
| 3 | F-02 Nutrition chapter assumes a fixed daily routine | high | 1 | REQ-04, UC-03 |
| 4 | F-03 Training chapter has no way to say "I am coming back" | high | 1 | REQ-06, UC-05 |
| 5 | F-04 Training defaults start from an assumed, not a present, level | high | 1 | REQ-07, UC-06 |
| 6 | F-10 Finish screen says nothing about the first week | medium | 2 | REQ-05, REQ-07 |
| 7 | F-06 Consent texts do not say whether data leaves Onara | medium | 1 | REQ-02 |
| 8 | F-07 Developer note mentions an AI assistant that forwards messages | medium | 1 | REQ-02 |
| 9 | F-08 Terms and privacy share one switch | medium | 1 | REQ-02 |
| 10 | F-09 Required consents are marked only by an asterisk | medium | 1 | REQ-02 |
| 11 | F-11 "Etwa zwei Minuten" against five or six chapters | medium | 1 | UC-03 |
| 12 | F-12 Health-constraints field does not say what it changes | medium | 1 | REQ-06, REQ-07 |
| 13 | F-13 Gym and 15 devices preselected | medium | 1 | UC-05 |
| 14 | F-16 No pointer to withdrawing consent; no back on the interest chapter | low | 1 | UC-02 |
| 15 | F-14 Budget asked per day, shopping happens per week | low | 1 | UC-03 |
| 16 | F-15 No household size | low | 1 | UC-03 |

## Findings

### F-01
- Page: consent (also note)
- Element: screen without back arrow or "Abbrechen"; only "Einverstanden" at the bottom
- Note: She wants to leave without agreeing and finds no visible control for it; the only exit is system back (spec: consent → note → welcome → leave the app), which iOS and the desktop do not show as a control. The chapter screens do show a back arrow, which makes the gap visible.
- Severity: high
- Persona: consent-wary-switcher
- Bears on: REQ-03, UC-02

### F-02
- Page: nutrition (also welcome)
- Element: chapter "Was du isst": "Aktivitätsniveau", "Mahlzeiten pro Tag", no field for varying days; welcome line "Dein Tag, dein Rhythmus."
- Note: Every field asks for one fixed day. He cannot tell Onara that no week looks like the next, so the welcome's promise to fit his rhythm reads as empty. The only free-text field is "Allergien (optional)" with the hint "Was auch immer Onara wissen sollte.", where he might type his shift pattern without knowing whether it is used.
- Severity: high
- Persona: shift-working-meal-planner
- Bears on: REQ-04, UC-03

### F-03
- Page: training
- Element: chapter "Wie du trainierst": goal, experience, days, location, equipment, health constraints; no returner option
- Note: Nothing lets her say she is coming back after an injury or a break, so the app cannot tell her from someone who never stopped. "Rehabilitation" exists only inside the closed goal dropdown (spec) and says nothing about whether it means an easy restart or a medical programme.
- Severity: high
- Persona: returning-trainee
- Bears on: REQ-06, UC-05

### F-04
- Page: training
- Element: "Erfahrungslevel" Mittelstufe, "Trainingstage pro Woche" 4, "Trainingsziel" Muskelaufbau (spec defaults)
- Note: The chapter opens on an intermediate, four-day plan. She either accepts it or picks the level she had before the break, which is the old target she distrusts. No field asks what she can do today. How light the restart should be after an injury is an expert-review item (`docs/medical-review/`). [expert review]
- Severity: high
- Persona: returning-trainee
- Bears on: REQ-07, UC-06

### F-05
- Page: identity, measurements, nutrition, training
- Element: prefilled "Größe (cm)" 175, "Gewicht (kg)" 75, "Stoffwechselprofil" Neutrale Schätzung, "Aktivitätsniveau" Mäßig aktiv, "Mahlzeiten pro Tag" 3, training defaults (spec)
- Note: All three personas can continue past values they never entered, and the finish stores them as their profile (spec: the finish sends every unsaved shown chapter). The planner's activity and meals differ week to week, the returner's weight changed during the break, and the consent-wary switcher reads unentered body data being stored as data taken without her deliberate entry. The plan then rests on defaults presented as the user's own answers.
- Severity: medium
- Persona: consent-wary-switcher, shift-working-meal-planner, returning-trainee
- Bears on: REQ-04, REQ-07

### F-06
- Page: consent
- Element: "Wir nutzen sie für persönliche Pläne — nicht für Werbung." and "Wir analysieren deine Übungsausführung — lässt sich jederzeit ausschalten."
- Note: Her one test is whether her weight and food records go to another company, and neither text answers it. "Nicht für Werbung" rules out one use, not passing data on, and "Wir analysieren" does not say who analyses the videos. The health-data text does not say which data it covers.
- Severity: medium
- Persona: consent-wary-switcher
- Bears on: REQ-02, UC-01

### F-07
- Page: note
- Element: "sag es dem KI-Assistenten (er leitet dein Feedback automatisch an mich weiter)"
- Note: Before the consent screen she learns of an AI assistant that forwards what she writes, with nothing about who runs it or what it receives. She carries that doubt into the consent screen.
- Severity: medium
- Persona: consent-wary-switcher
- Bears on: REQ-02

### F-08
- Page: consent
- Element: "Nutzungsbedingungen & Datenschutz*" with "Du stimmst den AGB und der Datenschutzerklärung zu."
- Note: Two documents behind one switch read to her as the bundling she distrusts. The spec fixes this switch, so the spec itself conflicts with REQ-02. Whether privacy policy and terms can or must be separate is a legal question for the owner.
- Severity: medium
- Persona: consent-wary-switcher
- Bears on: REQ-02, UC-01

### F-09
- Page: consent
- Element: asterisks on "Gesundheitsdaten verarbeiten*" and "Nutzungsbedingungen & Datenschutz*"; disabled "Einverstanden"
- Note: Nothing on screen says the asterisk means required, why these two are required, or what refusing means; the button stays grey without a reason. Only the video switch is labelled "(optional)".
- Severity: medium
- Persona: consent-wary-switcher
- Bears on: REQ-02, UC-01

### F-10
- Page: finish
- Element: "Bereit für deine erste Woche." / "Du kannst alles jederzeit in deinem Profil anpassen."
- Note: The returner hopes to read that the first week starts light and from her present level; the planner looks for what happens once a planned dinner is cancelled. The screen says neither, and points both at profile edits, the manual re-planning the planner wants to avoid.
- Severity: medium
- Persona: returning-trainee, shift-working-meal-planner
- Bears on: REQ-05, REQ-07, UC-04, UC-06

### F-11
- Page: welcome
- Element: "Etwa zwei Minuten."
- Note: Behind the promise are five chapters for nutrition alone, the nutrition chapter with eight fields and a dozen chips. After a late shift a broken time promise costs trust before the first plan.
- Severity: medium
- Persona: shift-working-meal-planner
- Bears on: UC-03

### F-12
- Page: training
- Element: "Gesundheitliche Einschränkungen (optional)", "Verletzungen oder Einschränkungen, die wir beachten sollten."
- Note: It is her only place to name what limits her, but it does not ask what she can or cannot do now, and nothing says the plan will respect it. She doubts the entry changes anything.
- Severity: medium
- Persona: returning-trainee
- Bears on: REQ-06, REQ-07, UC-05

### F-13
- Page: training
- Element: "Fitnessstudio" selected, "15 Geräte gewählt" collapsed
- Note: She trains at home and has to notice the gym default and switch it; the equipment list hides behind a collapsed chip, and the home preset (spec: dumbbell, resistance band, yoga mat, pull-up bar) may still list things she does not own.
- Severity: medium
- Persona: returning-trainee
- Bears on: UC-05

### F-14
- Page: nutrition
- Element: "Tägliches Budget (EUR, optional)", "Hilft uns, Vorschläge im Rahmen zu halten."
- Note: He shops once a week; a daily amount does not match his spending, least of all in weeks with fewer dinners at home.
- Severity: low
- Persona: shift-working-meal-planner
- Bears on: UC-03

### F-15
- Page: nutrition
- Element: no field for the number of people cooked for
- Note: He cannot tell whether portions and list fit his household. Rests on a card line marked `[assumption]`.
- Severity: low
- Persona: shift-working-meal-planner
- Bears on: UC-03

### F-16
- Page: interest, finish
- Element: "Antworten kannst du jederzeit später anpassen."; "Du kannst alles jederzeit in deinem Profil anpassen."; no back arrow on the interest chapter
- Note: Neither line says where a consent can be withdrawn, and from the interest chapter back leaves the app (spec), so she cannot revisit her consent choices during onboarding.
- Severity: low
- Persona: consent-wary-switcher
- Bears on: UC-02

## Met

- REQ-01 by specification: the consent screen opens with all three switches off and records only granted consents (spec, "Consent requires health data and terms and records only granted consents"). Not visible in any golden, see below.
- The consent screen's medical disclaimer reassured the returning trainee before she enters an injury.

## Walk gaps

- The goldens are test fixtures, not first-use states. The consent golden is rendered with the health-data switch on (`OnboardingGoldenTest.kt`, `ConsentState(healthData = true)`), and the chapter goldens show a filled profile with interest "both" and English fixture text. One walker reported the switched-on consent before the correction reached it; that report was dropped as a fixture artifact. No golden shows the consent screen as a user first sees it.
- Still images: validation messages, error states, saving and back navigation were judged from the spec, not seen.
- REQ-05 (skipping a dinner) lies outside onboarding; only the expectation onboarding sets for it was walked.
- No browser was used, so no host was refused; there are no boundary gaps.
