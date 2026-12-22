Design the onboarding of the mobile app Onara (AI nutrition and training coach, German-speaking market, privacy-first) as a clickable HTML prototype.

# Deliverable
- One HTML page per screen, plus `index.html` that links every screen and every state listed below, in flow order. Phone width 390 px; the page centres the phone frame on wider windows.
- Clickable: the primary action goes to the next screen, back controls go back, switches and chips toggle, dropdowns open, and the consent action is enabled only while both required consents are on.
- Self-contained: no request to any other host. No CDN, no web fonts or images from other hosts, no analytics; inline CSS and JS, or local files in the project. Fonts: local stacks only (Quicksand/Newsreader if installed, else system sans-serif and Georgia).
- All user-facing copy in German.

# Screens, in order (the app's current flow; redesign what the requirements below call for)
1. Welcome: language choice Deutsch/English, short lede, a time estimate that is true for the flow you design.
2. Developer note: a short personal letter from the developer, Tim: the app is new, bugs are possible, feedback is welcome via the in-app AI concierge or the contact page.
3. Consent: processing of health data (required), terms of use and privacy policy (required), upload of form-check videos for AI exercise analysis (optional); links to the terms and to the privacy policy; the medical disclaimer "Onara ersetzt keine medizinische Beratung. Bei Beschwerden bitte ärztlichen oder therapeutischen Rat einholen." verbatim.
4. Interest: Ernährung, Training or Beides; it decides which of chapters 7 and 8 show.
5. Identity: name (required), date of birth (required, no default; minimum age 16, message "Du musst mindestens 16 Jahre alt sein, um Onara zu nutzen."), metabolic profile (testosterone-dominant, estrogen-dominant, neutral estimate, prefer not to say).
6. Measurements: height in cm (100-250), weight in kg (30-300), body fat in percent (optional, 5-50).
7. Nutrition (interest Ernährung or Beides): activity level, goal, meals per day (1-8), base diet (omnivore, flexitarian, pescetarian, vegetarian, vegan), optional approaches (mediterranean, high protein, low carb, keto, paleo, whole30, clean eating), optional restrictions (gluten-free, dairy-free, nut-free, soy-free, low FODMAP, pork-free, sugar-free), optional budget in EUR, optional allergies (free text).
8. Training (interest Training or Beides): goal (build muscle, lose fat, strength, endurance, flexibility, general fitness, athletic performance, rehabilitation), experience (beginner, intermediate, advanced), days per week (1-7), location (gym, home, outdoor, hybrid) with an equipment selection, optional health constraints (free text).
9. Finish: completes the profile and starts the app.
Chapters 4-9 show a chapter counter ("Kapitel n von m", m depending on the interest) and a back control.

# States to show (each reachable from index.html)
- Consent screen as first opened, with a required consent missing, and after a failed save (an error notice, switches unchanged).
- Identity with a missing date of birth and with a date of birth under 16.
- The persona states in "States to cover" below where they fall inside onboarding (empty, error, cancel, re-entry).

# Visual direction (the app's design system is not available to this project; follow these rules)
- Cool porcelain ground (very light blue-grey, oklch(0.975 0.005 240)), petrol primary for progress and selection, terracotta accent (oklch(0.576 0.102 42)) for the primary pill button and one italic accent word per title.
- Editorial typography: titles large and light in Quicksand, second title line italic serif (Newsreader) with the accent word; short italic-muted lede under the title.
- Ruled lists with hairline dividers instead of stacked cards; warm brown-tinted shadows, never black; no Material default tints.
- One chapter per screen, full-width primary pill in a bottom action band separated by a hairline.

# Who we design for

## Consent-wary switcher
- Context: left a nutrition app because sharing was on by default; wants nutrition and training; chose Onara for privacy.
- Top tasks: decide on each consent separately (UC-01); back out of the consent screen without agreeing (UC-02).
- States to cover: empty (consent screen with nothing switched on), error (consent request fails: switches stay as set), cancel (backs out of the consent screen without agreeing), re-entry (returns later and finds the switches as left).
- Trust triggers: optional consents off, one switch per purpose, plain statement of where data goes.
- Distrust triggers: anything switched on by default, bundled consents, no way back.
- Copy tone: factual, no pressure to agree.
- Anti-goals: sharing with partners, bundled consent.

## Shift-working meal planner
- Context: work hours change at short notice; shops for the week from one list; cooks for a household.
- Top tasks: set up nutrition despite an irregular week (UC-03); skip or move a dinner and keep the list right (UC-04).
- States to cover: empty (first week, no plan yet), error (plan or list update fails after a skip), cancel (starts moving a dinner and drops it), re-entry (comes back mid-week after two dinners dropped out).
- Trust triggers: after a change the app shows what changed in the list and what is spare.
- Distrust triggers: lists that keep food for meals that will not be cooked; fixed daily patterns.
- Copy tone: practical, no blame for skipped meals.
- Anti-goals: rebuilding the week by hand.

## Returning trainee
- Context: back after an injury or several weeks off; second start feels harder than the first; trains at home.
- Top tasks: say during setup that she is returning and what limits her (UC-05); start with an easy first week (UC-06).
- States to cover: empty (first plan after the break, no sessions yet), error (plan generation fails), cancel (leaves setup at the training chapter), re-entry (comes back after missing the first sessions).
- Trust triggers: starts from her present level, shows no old targets.
- Distrust triggers: records or counts of missed sessions, targets from before the break.
- Copy tone: encouraging, never counting what she missed.
- Anti-goals: guilt about missed sessions.

# Requirements

REQ-05 concerns the app after onboarding: in onboarding, show only what sets the expectation for it.

## REQ-01 Optional consents start off
- Persona: consent-wary-switcher
- Use case: UC-01
- Evidence: L-03, L-04, L-06
- Statement: Every consent the app can work without (today: the form-check video upload) is off when the consent screen opens and is turned on only by the user's own tap. No control on the screen is on by default.

## REQ-02 One consent per purpose, purpose stated
- Persona: consent-wary-switcher
- Use case: UC-01
- Evidence: L-04, L-06
- Statement: Each consent is its own control. Each names the data it covers, what it is used for, and whether that data goes to anyone outside Onara. A required consent says that it is required and why. Separate purposes are never bundled into one switch.

## REQ-03 The consent screen can be left
- Persona: consent-wary-switcher
- Use case: UC-02
- Evidence: L-06
- Statement: The consent screen shows a visible way back to the previous screen and a way to stop without agreeing. Leaving sends no consent. Coming back shows the switches as the user left them.

## REQ-04 The nutrition intake does not assume a fixed routine
- Persona: shift-working-meal-planner
- Use case: UC-03
- Evidence: L-05
- Statement: The nutrition chapter lets the user say that their days vary, for example because work hours change, instead of forcing one fixed daily pattern. The answer is optional and the chapter can be finished without it.

## REQ-05 A dropped dinner updates the shopping list
- Persona: shift-working-meal-planner
- Use case: UC-04
- Evidence: L-01, L-02, L-05
- Statement: When the user skips or moves a planned meal, the shopping list updates in the same step. The app names the already-bought ingredients that are now spare and offers meals on the remaining days that use them. The user never has to rebuild the week by hand.

## REQ-06 Returners can say so in the intake
- Persona: returning-trainee
- Use case: UC-05
- Evidence: L-07
- Statement: The training chapter lets the user state that they are coming back after an injury or a break of several weeks, separately from the experience level, and note what limits them now. The answer is optional.

## REQ-07 The restart begins at current capacity, with no record of misses
- Persona: returning-trainee
- Use case: UC-06
- Evidence: L-07 [expert review]
- Statement: For a returner the first plan starts from the capacity they report now, not from earlier targets, with an easier opening week. The app shows no list or count of sessions missed before the restart. How light the opening week after an injury is goes to `docs/medical-review/` for expert review.
