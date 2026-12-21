Build a clickable HTML prototype of Onara's current onboarding flow, as it is specified today, so that three personas can walk it. Onara is a nutrition and training coach app (Angular web app and Compose Multiplatform mobile app), bilingual English/German. Render the English version on a phone frame of 390x844.

Purpose: the prototype is walked by personas to find where today's onboarding fails them. Render the flow exactly as described below. Do NOT change the flow, copy, defaults or controls to satisfy the requirements further down: they are what the walk checks against, and gaps between them and today's flow are exactly what the walk has to find.

Output constraints:
- One self-contained index.html (inline CSS and JS). No external hosts at all: no web fonts, CDNs, images or scripts from other servers; use system fonts (serif for display titles, sans for body).
- Every screen reachable by clicking through; state (switch positions, selections, field values) kept while moving back and forth.
- Terms and privacy links open simple in-prototype placeholder pages titled "Terms of use" and "Privacy policy" with a back link (in the real app they open app.onara.eu/terms and app.onara.eu/privacy in the system browser).
- Simulate Android system back with a small "System back" button under the phone frame; the screens themselves get only the controls listed below.

Visual rules (Onara design system, "editorial" direction): warm paper background (#fbf7f0-ish) with a soft watercolor radial wash; kicker line in small caps, large display title with one italic terracotta (#c17b5a) accent word, one short italic muted lede; sage (#46673c) as primary, terracotta pill as primary action; hairline rules between list items instead of stacked cards; warm brown-tinted shadows; no Material default tints.

Flow (render all of it):

1. Welcome screen. Kicker "Welcome to Onara". Title "Glad you made it." (accent: "made it."). Lede "Let's set up your profile — Onara builds everything around you afterwards." Dedication "Your day, your rhythm." Language choice "Deutsch" / "English" (English marked; choosing one only switches the marked language, stays on this screen). Note "About two minutes." Primary action "Get started".

2. Developer note. Kicker "A note from Tim". Title "Onara is still quite fresh." Body: "Hey! Thanks for giving Onara a try. I wanted to take a moment to be upfront with you." / "Onara is new and under active development. Things won't be perfect from day one — you may run into bugs, rough edges, or features that aren't quite there yet." / "I'd really appreciate your patience, and even more, your honest feedback. Whenever you find something that feels off — a bug, a missing feature, an inconsistency, anything — please let me know." / "Every message genuinely reaches me." Signature "— Tim". Primary action "Got it".

3. Consent screen. Kicker "Your consent". Title "Before we begin." Lede "We process health data so your plans really fit you." Info note: "Onara is not a substitute for medical advice. If you have any concerns please consult a doctor or therapist." Three switches, ALL OFF initially:
   - "Process health data" * (required) — helper "We use it for personal plans — not for ads."
   - "Terms & Privacy" * (required) — helper "You agree to the Terms and Privacy Policy."
   - "Upload form-check videos" (optional) — helper "We analyze your exercise execution — you can turn it off any time."
   Links "Read terms" and "Read privacy policy". Primary action "Agree", disabled until both required switches are on. No on-screen back control (only system back returns to the developer note).

4. Intake, one chapter per screen, each with "Chapter n of m" and a progress bar (m counts shown chapters including finish; 6 while no interest is selected), a "Continue" action (moves on only when the chapter is valid, otherwise shows every field error) and a back control to the previous chapter. Header for the intake: kicker "Your profile", title "Tell us about you.", lede "You can change any answer later."
   a. Interest — "What would you like to achieve with Onara?" Options: Nutrition, Training, Both (none selected initially). Nutrition hides the training chapter, Training hides the nutrition chapter.
   b. Identity — Name (required), Birthday (required, empty; users under 16 cannot finish), Metabolic profile: testosterone-dominant, estrogen-dominant, neutral estimate (default), prefer not to say.
   c. Measurements — Height cm (required, 100–250, default 175), Weight kg (required, 30–300, default 75), Body fat % (optional, 5–50).
   d. Nutrition — Activity level: sedentary, lightly, moderately (default), very, extremely active; Goal: lose weight, maintain weight, gain weight, muscle gain, improve health (default), lean bulking; Meals per day 1–8 (default 3); Base diet: omnivore (default), flexitarian, pescetarian, vegetarian, vegan; Dietary approaches (optional, multi): mediterranean, high protein, low carb, keto, paleo, whole30, clean eating; Restrictions (optional, multi): gluten-free, dairy-free, nut-free, soy-free, low FODMAP, pork-free, sugar-free; Daily budget EUR 1–200 (optional); Allergies free text (optional).
   e. Training — Goal: build muscle (default), lose fat, strength, endurance, flexibility, general fitness, athletic performance, rehabilitation; Experience: beginner, intermediate (default), advanced; Days per week 1–7 (default 4); Location: gym (default, gym equipment preset), home (preset dumbbell, resistance band, yoga mat, pull-up bar), outdoor (no equipment), hybrid; Equipment multi-select; Health constraints free text (optional) with helper text explaining it is used to adapt the plan.
   f. Finish — summary line and primary action "Finish" (enabled only when every shown chapter is valid); on success show a simple "Profile saved successfully!" home placeholder.

The walk checks the prototype against the following personas and requirements.

# Who we design for

## Shift worker planning the week's meals
- Context: rotating shifts, roster changes midweek, plans a week of dinners and shops from one list.
- Top tasks: set up a nutrition profile without a fixed daily routine (UC-01); cancel or shift a dinner and keep the list right (UC-02).
- States to cover: empty (first week, no plan yet), error (plan or list update fails after a change), cancel (drops a dinner the evening it was planned), re-entry (opens the app after an evening shift with the week already out of step).
- Trust triggers: the list follows the plan by itself; spare ingredients are named with a place to use them.
- Distrust triggers: a plan that only works if every meal happens on schedule; copy that assumes the same day every day.
- Copy tone: matter-of-fact; a skipped meal is normal.
- Anti-goals: rebuilding the week by hand; a plan that breaks after one change.

## Privacy-first early adopter
- Context: chose Onara for its privacy promise; decides on trust at the consent screen, before entering data.
- Top tasks: see what each consent covers and grant only the required ones (UC-03); leave the consent screen without agreeing (UC-04).
- States to cover: empty (consent screen with every switch off), error (saving consents fails), cancel (goes back without agreeing), re-entry (returns later and finds no consent stored).
- Trust triggers: every optional permission asked on its own and off until switched on; terms and privacy policy one tap away; plain statement of what data is used for what.
- Distrust triggers: any switch already on; bundled consent; reassurance without specifics.
- Copy tone: direct and specific about data.
- Anti-goals: permissions granted for them; refusing an option blocking the rest.

## Returning from injury
- Context: stopped training for weeks because of an injury; the comeback feels tougher than the first start.
- Top tasks: set up a training profile with the injury and a lower starting point (UC-05); come back after weeks away (UC-06).
- States to cover: empty (no training history yet in Onara), error (profile save fails mid-chapter), cancel (stops the training chapter halfway), re-entry (opens the app after a gap of several weeks).
- Trust triggers: a first week that asks less, with the reason; the break treated as over.
- Distrust triggers: earlier targets or missed sessions shown on return; defaults that assume regular training.
- Copy tone: encouraging without pressure, no blame.
- Anti-goals: being measured against the level before the injury.

# Requirements

## REQ-01 Optional consents start off and are asked one by one
- Persona: privacy-first-early-adopter
- Use case: UC-03
- Evidence: L-02, L-03, L-05
- Statement: Every consent not needed to use Onara (today: uploading form-check videos) starts switched off and is granted only by the user's own action, each with its own switch that says what it covers. Required consents (processing health data; terms and privacy policy) are marked as required and say in one plain sentence why Onara needs them. No consent passes data to a third party unless it is asked as its own question and switched on by the user. Terms and privacy policy can be read from the consent screen before agreeing, and the user can withdraw an optional consent later in settings [assumption].

## REQ-02 A way back from the consent screen
- Persona: privacy-first-early-adopter
- Use case: UC-04
- Evidence: [assumption]
- Statement: The consent screen offers a visible Back to the previous intro screen. Leaving it without agreeing stores no consent, and a user who comes back later lands on the consent screen with every switch still off.

## REQ-03 The nutrition intake does not presume a fixed daily routine
- Persona: shift-worker-weekly-planner
- Use case: UC-01
- Evidence: L-04, [assumption]
- Statement: The nutrition chapter lets the user say that their days differ (for example rotating shifts) instead of only one fixed number of meals per day, and no onboarding copy promises a plan that depends on a fixed daily schedule. A user who says their days differ is told that single meals can be moved or skipped later and the plan adapts.

## REQ-04 A changed plan updates the shopping list
- Persona: shift-worker-weekly-planner
- Use case: UC-02
- Evidence: L-01, L-04
- Statement: When the user cancels or moves a planned meal, the remaining days stay as planned, the shopping list removes or keeps that meal's ingredients to match, and items already bought for it are shown as spare, with meals later in the week that could use them. The user does not have to re-plan anything by hand.

## REQ-05 The training intake starts from the user's present level
- Persona: returning-after-injury
- Use case: UC-05
- Evidence: L-06
- Statement: The training chapter lets the user record a recent injury or break (health constraints) and set experience and days per week for where they are now. Its defaults do not presume someone training regularly at an intermediate level (today the defaults are intermediate and 4 days per week [assumption: from `openspec/specs/app-onboarding/spec.md`]). The chapter says what the health information is used for and that it is no substitute for medical advice. Which exercises suit a given injury is `[expert review]` (`docs/medical-review/`).

## REQ-06 Re-entry after a break starts fresh
- Persona: returning-after-injury
- Use case: UC-06
- Evidence: L-06
- Statement: A user who returns after weeks without activity is offered a fresh start: no list of missed sessions or meals, first-week targets below the earlier ones until the user confirms otherwise, and a short prompt to update their profile (constraints, days per week). How fast targets rise again is `[expert review]` (`docs/medical-review/`).
