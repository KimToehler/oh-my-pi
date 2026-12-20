# Onara onboarding: persona-driven design (mobile)

## What to make
A clickable, static HTML prototype of the onboarding of Onara, an AI nutrition and training coach app. Mobile first, 390 px wide viewport. One HTML file per screen, plus `index.html` that lists every page in flow order. Copy in German (the primary market); the language choice on the welcome screen does not need to switch the prototype.

Screens, in flow order (today's content; improve it where the personas and requirements below call for it):
1. Welcome: language choice (Deutsch / English), an estimate of about two minutes, a start button.
2. Note from the developer: the app is new and still in development; feedback goes to the developer through the AI concierge or the contact page.
3. Consent: required "process health data" (with a note that the app does not replace medical advice), required "terms and privacy policy", optional "upload form-check videos" for exercise technique analysis; links to the terms and the privacy policy; a continue button.
4. Interest: focus on nutrition, training, or both; this choice decides whether the nutrition chapter, the training chapter or both follow.
5. Identity: name, birthday.
6. Measurements: height, weight.
7. Nutrition: nutrition goal, meals per day, diet.
8. Training: training goal, experience level, activity level, training days per week, training location.
9. Finish: the profile is complete; continue to the dashboard.

REQ-02 and REQ-04 below concern use after onboarding. Design only what onboarding contributes to them (for example, how the training chapter lets someone say they are returning after a break); do not design the shopping list or the return flow.

Every state listed under "States to cover" below that happens inside onboarding gets its own page, linked from `index.html` with the state named (for example `consent-cancel.html`).

## Design direction
Onara's existing direction: cool porcelain ground, petrol primary, terracotta accent, one chapter per screen, an editorial header on each screen (small kicker, a two-line title whose second line is accented, a one-sentence lede).

## Technical constraints
- Self-contained static HTML and CSS. No request to any other host: no web fonts, CDNs, analytics, remote images or scripts.
- Navigation through plain relative links between the pages; no form submits anywhere.

# Who we design for

Personas: [docs/product/personas/](personas/). Requirements: [requirements.md](requirements.md). The research behind them is synthetic fixture material so far ([research/notes.md](research/notes.md)).

## Shift-working meal planner
- Context: plans the week's dinners and shops from the plan; working hours change at short notice, so planned dinners drop out (L-05).
- Top tasks: set up meals without fixed times (UC-01, REQ-01); drop or move a dinner and keep the shopping list right (UC-02, REQ-02).
- States to cover: empty (onboarding done, no plan yet), error (the shopping list fails to update after a change), cancel (leaves onboarding mid-chapter and expects the answers kept), re-entry (opens the app mid-week after a dinner was cancelled).
- Trust triggers: the shopping list follows every plan change (L-01).
- Distrust triggers: items for a dropped meal still on the list; ingredients already bought left without a use (L-05).
- Copy tone: practical and short, no reproach for a meal that did not happen [assumption].
- Anti-goals: re-planning the week by hand after each change (L-05).

## Returning after injury
- Context: trained before, stopped for weeks after an injury or a break, finds the restart harder than the first start (L-06).
- Top tasks: set up training after an injury or a break (UC-03, REQ-03); come back after weeks away (UC-04, REQ-04).
- States to cover: empty (no training history in the app), error (the first plan cannot be generated for the stated injury), cancel (stops halfway through describing the injury), re-entry (returns after weeks without a session).
- Trust triggers: the plan acknowledges the break and begins with an easy week (L-06).
- Distrust triggers: old targets shown as due, a tally of missed sessions (L-06).
- Copy tone: encouraging, without counting what was missed (L-06).
- Anti-goals: lists of missed sessions; plans pitched at earlier performance (L-06).

## Privacy-guarded tracker
- Context: has left a nutrition app over data sharing; reads consent screens closely (L-07, [assumption]).
- Top tasks: give only the consents the service needs (UC-05, REQ-05, REQ-07); learn what a required consent covers before agreeing (UC-06, REQ-06).
- States to cover: empty (consent screen before any choice), error (saving the consents fails; nothing may count as agreed), cancel (leaves the consent screen without agreeing), re-entry (returns later to change an optional consent in settings).
- Trust triggers: optional consents start off; each permission asked on its own (L-04, L-07).
- Distrust triggers: a sharing consent preset to on; optional and required consents bundled (L-03, L-07).
- Copy tone: factual about data use, no persuasion [assumption].
- Anti-goals: bundled permissions (L-07).

# Requirements

Use cases: [use-cases.md](use-cases.md). Evidence ids: [research/ledger.md](research/ledger.md).

## REQ-01 Meal setup without fixed meal times
- Persona: shift-worker-meal-planner
- Use case: UC-01
- Evidence: L-05
- Statement: The nutrition chapter of onboarding asks how many meals a day the user eats without asking for fixed meal times or fixed cooking days, and tells the user that planned meals can be moved or dropped later.

## REQ-02 Shopping list follows plan changes
- Persona: shift-worker-meal-planner
- Use case: UC-02
- Evidence: L-01, L-02, L-05
- Statement: When the user moves or drops a planned meal, the shopping list changes in the same step: items only that meal needed are removed or marked, and ingredients already bought that no planned meal uses any more are shown together with a way to use them.

## REQ-03 Training setup records a break or an injury
- Persona: returning-after-injury
- Use case: UC-03
- Evidence: L-06, [expert review]
- Statement: The training chapter of onboarding lets the user state that they are returning after a break or an injury, and the first plan then starts at an entry level set from their current condition, not from earlier performance. Which load is safe after an injury is decided by the reviewed health rules (`docs/medical-review/`), never by onboarding copy.

## REQ-04 Return without old targets and misses
- Persona: returning-after-injury
- Use case: UC-04
- Evidence: L-06
- Statement: A user who comes back after weeks without training is offered a fresh start from their current condition. Missed sessions are not presented as a list of failures, and earlier targets are not shown as still due.

## REQ-05 Optional consents start off and stand alone
- Persona: privacy-guarded-tracker
- Use case: UC-05
- Evidence: L-03, L-04, L-07; withdrawal later in settings: [assumption]
- Statement: Every consent the service does not need starts off, is asked as its own control with its own one-line explanation, and is never bundled with a required consent. Continuing depends only on the required consents. An optional consent can be turned off again later in settings.

## REQ-06 Required consents say what they cover
- Persona: privacy-guarded-tracker
- Use case: UC-06
- Evidence: [assumption]
- Statement: Each required consent names which data is processed and for which purpose, states whether any of it leaves the service, and links to the matching section of the privacy policy. Reading it does not lose the user's place in onboarding.

## REQ-07 The consent screen can be left without agreeing
- Persona: privacy-guarded-tracker
- Use case: UC-05
- Evidence: [assumption]
- Statement: The user can leave the consent screen without agreeing, by going back or exiting, and later resume at the same step. No health data is stored before the required consents are given.
