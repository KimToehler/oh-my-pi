Design the onboarding of Onara, a nutrition and training app, as a clickable HTML prototype for a phone. Build the pages in this run. Do not answer with a plan or with questions: decide open points yourself and list them in notes.md. Work only inside this project; do not read other projects or files elsewhere on this machine.

# Deliverables

- index.html (entry), styles.css, app.js: the whole onboarding, walkable from the welcome screen to the finish with working inputs, continue and back.
- states.html: a plain review page that links to every state listed under "States". Each state opens index.html with a URL hash. No review controls inside the app screens themselves.
- notes.md: for each REQ id that bears on the onboarding, the screen and element that meets it; every text you changed or added; open assumptions.
- Keep the files separate rather than one long file. No network requests: no CDN, web fonts or remote images. Icons as inline SVG. The prototype sends and stores nothing outside the browser.

# Frame

- Main viewport 412 x 915 px, usable at 360 px without horizontal scrolling. On wider windows one centred column, at most 480 px.
- All app texts in German, informal "du". The welcome screen shows the existing language choice Deutsch / English with Deutsch marked; only German is worked out.
- Light and dark, following prefers-color-scheme.
- Text contrast at least 4.5:1, control edges at least 3:1, touch targets at least 44 px, visible keyboard focus, a real label on every field, errors tied to their field, prefers-reduced-motion respected. Never signal a state by colour alone.

# What exists today

This is the current flow. Keep its order and its fields unless a requirement calls for a change, and list each change in notes.md.

1. Welcome: "Schön, dass du da bist.", language choice, action "Loslegen".
2. A note from the developer, Tim: the app is young, feedback is welcome. Action "Verstanden".
3. Consent: three switches, all off. "Gesundheitsdaten verarbeiten" (required), "Nutzungsbedingungen & Datenschutz" (required), "Form-Check-Videos hochladen" (optional). Links to the terms and the privacy policy. Action "Einverstanden", enabled once both required switches are on. Keep this sentence word for word: "Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen."
4. Intake, one chapter per screen, with "Kapitel n von m" and a segmented progress bar. Chapters the chosen interest hides are not counted; before a choice m is 6.
   - Worauf wir uns konzentrieren: Ernährung, Training or Beides. Nothing preselected.
   - Wer du bist: name, date of birth (minimum age 16), metabolic profile (Testosteron-dominantes Profil, Östrogen-dominantes Profil, Neutrale Schätzung, Keine Angabe; default Neutrale Schätzung; it helps estimate the energy need).
   - Was wir messen: height 100 to 250 cm, weight 30 to 300 kg, body fat 5 to 50 percent (optional). Today height and weight are prefilled with 175 and 75, which conflicts with REQ-08.
   - Was du isst (Ernährung, Beides): activity level, goal, meals per day 1 to 8 (default 3), base diet, dietary approach (optional), restrictions (optional), daily budget in EUR (optional), allergies as free text (optional).
   - Wie du trainierst (Training, Beides): training goal, experience (Einsteiger, Mittelstufe, Fortgeschritten; default Mittelstufe), training days per week 1 to 7 (default 4), place (Fitnessstudio, Zuhause, Draußen, Hybrid), equipment, health constraints as free text (optional). No experience answer fits someone returning after a break, which conflicts with REQ-09.
   - Finish: "Bereit für deine erste Woche.", action "Mit Onara starten".

Valid chapters save themselves while the user goes on. Answers can be changed later in the profile.

# Facts for the consent screen

From Onara's privacy policy of 22 April 2026. Use only these facts, and mark the resulting sentences in notes.md as "to be checked against the privacy policy".

- Processors work on Onara's behalf under data processing agreements: hosting in France and the Netherlands (Scaleway), and AI services in Germany and the USA (OpenHippo, OpenAI, Google, Anthropic).
- The AI services receive body measurements, nutrition goals, health constraints, allergies and training preferences without name, e-mail address or postal address.
- Form-check videos go to Google's Gemini model and can make a person identifiable. That is why they have a consent of their own. They are deleted after 30 days.
- Onara asks for no consent to pass health data on for others' own purposes.

# Look

Calm and editorial, with much free space. Cool porcelain ground, petrol for progress, terracotta for the main action and for selection. Not a card for everything: hairlines separate the consent rows, fields are filled with a bottom edge.

- Type: Quicksand for the interface, Newsreader italic only for the accent in large titles ("Bevor wir / loslegen."). Use them when installed; otherwise system sans-serif, and Georgia italic for the accent. Large titles 34 px weight 300, chapter titles 28 px weight 300, body 16 px, helper text 14 px, field labels 12 px.
- Colours, light / dark:
  - ground oklch(0.975 0.005 240) / oklch(0.170 0.005 240)
  - card oklch(0.995 0.002 240) / oklch(0.215 0.006 240)
  - field and chip oklch(0.945 0.008 240) / oklch(0.245 0.007 240)
  - text oklch(0.205 0.012 240) / oklch(0.945 0.005 240)
  - secondary text oklch(0.465 0.020 240) / oklch(0.790 0.014 240)
  - hairline, decorative only oklch(0.900 0.008 240) / oklch(0.300 0.007 240)
  - control edge oklch(0.600 0.015 240) / oklch(0.560 0.012 240)
  - petrol oklch(0.477 0.081 200) / oklch(0.820 0.126 200)
  - terracotta oklch(0.492 0.097 42) / oklch(0.837 0.095 42); text on it #ffffff / oklch(0.317 0.085 42)
  - selected surface oklch(0.918 0.045 42) / oklch(0.404 0.092 42); text on it oklch(0.317 0.085 42) / oklch(0.918 0.045 42)
  - error #ba1a1a / #ffb4ab
- Spacing on a 4 px grid, 24 px side margin. Radii 10, 16 and 24 px; main action a 48 px high pill in a fixed area at the bottom.
- Motion 150 to 300 ms, quiet.

# States

- Empty: first visit, all consent switches off, no interest chosen, optional fields blank.
- Consent: one required consent missing; saving the consent failed; back from the privacy policy with the switches unchanged; leaving without having agreed.
- Intake: invalid field in each chapter that can have one; saving a chapter failed; nutrition only, training only and both.
- Cancel: leaving in the middle of the nutrition questions and of the training questions.
- Re-entry: back after an interruption, at the first open question with the earlier answers kept.
- Returning after a break: experience answer and injury note filled in.
- Finish: ready, saving, saving failed, a required answer missing.

# Limits

- No praise or blame, no streaks, no countdowns, no pressure to agree, no invented numbers, reviews, seals or medical claims.
- REQ-04 to REQ-09, REQ-13 and REQ-14 must be met on the onboarding screens. The other requirements describe the app after it: design no screens for them, but let no onboarding text contradict them.
- [assumption] marks what no source supports, [expert review] what a qualified person still has to judge. List the wording for REQ-14 in notes.md as awaiting that review. Neither mark appears on a screen.
- The ids L-NN point to a research ledger that is not part of this text. The files named below are not available to you; everything you need is here.

The three parts below are copied unchanged from the product documents.

---

# Who we design for

Market: Germany, German-speaking, 16 and older (owner, 2026-12-22). The evidence behind these personas comes from a synthetic forum fixture, not from real users. Ids point to `research/ledger.md`, `use-cases.md` and `requirements.md`.

## Irregular-evenings cook
- Context: plans dinners for the week, but evenings get cancelled or the work schedule changes (L-01).
- Top tasks: set up the app with irregular evenings (UC-01); drop or move one dinner (UC-02); shop from a list that matches the changed plan (UC-03).
- States to cover: empty (no plan yet, no meals per day chosen), error (a plan change or a list update could not be saved), cancel (leaves the nutrition questions half-answered), re-entry (opens the plan after a dinner that did not happen). [assumption]
- Trust triggers: a plan change shows up in the shopping list (L-03); answers can be changed later [assumption].
- Distrust triggers: a list that no longer matches the plan (L-01); a promise that replanning saves food (L-02).
- Copy tone: practical, says what changed, treats a cancelled dinner as normal. [assumption]
- Anti-goals: working out by hand what to do with the excess (L-01).

## Health-data-cautious user
- Context: distrusts health apps that decide on data sharing for them (L-04), and decides on the consent screen whether to stay [assumption].
- Top tasks: decide on consent during onboarding (UC-04); give body and health data knowing what it is for (UC-05); withdraw a consent later (UC-09).
- States to cover: empty (all consent switches off, optional fields blank), error (the consent could not be saved), cancel (goes back or leaves without agreeing), re-entry (returns from the privacy policy with the switches unchanged). [assumption]
- Trust triggers: sharing starts switched off (L-06); passing data on is a choice of its own (L-04); recipients are named on the screen [assumption].
- Distrust triggers: sharing on by default (L-05); consent bundled with something else (L-04); reassurance in place of facts [assumption].
- Copy tone: factual and complete. [assumption]
- Anti-goals: having sharing decided on their behalf (L-04, L-05).

## Returning after a break
- Context: comes back to training from an injury or a long pause and finds the return hard (L-07).
- Top tasks: set up the app from the present state (UC-06); train an easy first week (UC-07); carry on after another pause (UC-08).
- States to cover: empty (no training yet, no history to show), error (the injury note could not be saved or read), cancel (leaves the training questions unsure of the right level), re-entry (opens the app after a further pause). [assumption]
- Trust triggers: the plan takes up what they said about their present state (L-07); the app says what it cannot judge about an injury [assumption].
- Distrust triggers: goals from before the break and a tally of what was missed (L-07); a preselected level that is not theirs [assumption].
- Copy tone: calm and forward-looking, does not hold the pause against them (L-07).
- Anti-goals: being measured by the time before the break (L-07).

---

# Use cases

UC-01, UC-04, UC-05 and UC-06 are the ones the onboarding walkthrough covers.

## UC-01 Set up the app with irregular evenings
- Persona: irregular-evenings-cook
- Evidence: [assumption]

## UC-02 Drop or move one dinner
- Persona: irregular-evenings-cook
- Evidence: L-01

## UC-03 Shop from a list that matches the changed plan
- Persona: irregular-evenings-cook
- Evidence: L-01, L-03

## UC-04 Decide on consent during onboarding
- Persona: health-data-cautious
- Evidence: L-04, L-05, L-06

## UC-05 Give body and health data knowing what it is for
- Persona: health-data-cautious
- Evidence: [assumption]

## UC-06 Set up the app from the present state
- Persona: returning-after-break
- Evidence: L-07

## UC-07 Train an easy first week
- Persona: returning-after-break
- Evidence: L-07

## UC-08 Carry on after another pause
- Persona: returning-after-break
- Evidence: L-07

## UC-09 Withdraw a consent later
- Persona: health-data-cautious
- Evidence: [assumption]

---

# Requirements

REQ-04 to REQ-09, REQ-13 and REQ-14 bear on the onboarding; the others on the app after it.

## REQ-01 The plan survives one cancelled meal
- Persona: irregular-evenings-cook
- Use case: UC-02
- Evidence: L-01
- Statement: The user can drop or move a single meal without regenerating the plan. The remaining days stay usable, and the app names what has become excess.

## REQ-02 The shopping list follows the plan
- Persona: irregular-evenings-cook
- Use case: UC-03
- Evidence: L-01, L-03
- Statement: When a meal of the plan is dropped or moved, the shopping list made from that plan is brought up to date and shows what changed. The user does not have to compare an old list with a new one.

## REQ-03 No promise that replanning saves food
- Persona: irregular-evenings-cook
- Use case: UC-02
- Evidence: L-02
- Statement: No text claims or implies that changing the plan reduces food waste. A text may say that the shopping list was updated.

## REQ-04 Nutrition questions allow an irregular week
- Persona: irregular-evenings-cook
- Use case: UC-01
- Evidence: [assumption]
- Statement: The nutrition questions ask for a usual day, not for a commitment, and say at the question that a single day may differ and that the answer can be changed later.

## REQ-05 Passing on health data is a choice of its own
- Persona: health-data-cautious
- Use case: UC-04
- Evidence: L-04, L-05, L-06
- Statement: Every consent switch starts off and is turned on only by the user's own action. Consent to passing health data to third parties is never bundled with the processing the app needs to work or with accepting the terms. If the app asks for no such consent, the consent screen says that health data is not passed on for others' own purposes, provided that is true.

## REQ-06 The consent screen names the recipients
- Persona: health-data-cautious
- Use case: UC-04
- Evidence: [assumption]
- Statement: The consent screen says in one or two sentences which kinds of recipients process health data on the app's behalf, external AI services included, and links to the full list. The sentence agrees with the privacy policy.

## REQ-07 The consent screen allows reading, declining and leaving
- Persona: health-data-cautious
- Use case: UC-04
- Evidence: [assumption]
- Statement: The user can open the terms and the privacy policy and come back with the switches unchanged, and can go back or leave without having agreed. While a required consent is missing, the screen says which one and what happens without it. Optional consents are recognisable as optional.

## REQ-08 Sensitive questions explain themselves
- Persona: health-data-cautious
- Use case: UC-05
- Evidence: [assumption]
- Statement: Each question on body, metabolic profile, allergies or health constraints says at the field what the answer is used for and whether it is optional. An optional answer can be left empty without a warning, and a value the user has not entered is not shown as if it were theirs.

## REQ-09 The intake starts from the present state
- Persona: returning-after-break
- Use case: UC-06
- Evidence: L-07
- Statement: The training questions ask for the present ability, not for the best or the former one, and have an answer that fits someone who trained before and is returning. A preselected experience level or number of days is recognisable as a suggestion.

## REQ-10 No tally of the pause
- Persona: returning-after-break
- Use case: UC-08
- Evidence: L-07
- Statement: After a pause the app opens with the next step from the present state. It shows no count of missed days or sessions and no goals from before the pause as if they still applied, and it offers to set the goals anew.

## REQ-11 A light first week on offer
- Persona: returning-after-break
- Use case: UC-07
- Evidence: L-07
- Statement: Someone who says they are returning is offered a light first week and can accept or decline it. How light it is for which injury needs a qualified review before it is built, see `docs/medical-review/training.md`. [expert review]

## REQ-12 A consent can be withdrawn
- Persona: health-data-cautious
- Use case: UC-09
- Evidence: [assumption]
- Statement: Each consent can be found and withdrawn in the app after the onboarding. Before the withdrawal takes effect, the app says which features stop and what happens to the data already stored.

## REQ-13 Interruptions and errors cost no answers
- Use case: UC-01, UC-05, UC-06
- Evidence: [assumption]
- Statement: Someone who leaves the onboarding and comes back continues at the first open question with the earlier answers kept. A failed save says what failed and how to go on, and an invalid field says what is expected, without clearing any entry.

## REQ-14 The injury note says what it does
- Persona: returning-after-break
- Use case: UC-06
- Evidence: [assumption]
- Statement: The user can describe an injury in their own words during the intake. The field says that the plan takes the note into account, that the app may ask further questions, and that this is no medical clearance. The wording needs a qualified review, see `docs/medical-review/training.md`. [expert review]
