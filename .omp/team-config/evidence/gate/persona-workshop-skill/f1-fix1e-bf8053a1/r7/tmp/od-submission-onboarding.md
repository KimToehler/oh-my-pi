Design the first-run onboarding flow of Onara, a mobile app for meal plans and training plans with an AI coach.

Screens, in this order, each its own static HTML page linked to the next with working Back and Continue links:
1. Welcome, with a language choice (Deutsch / English).
2. Developer note (a short note from the developer, "Got it").
3. Consent: health-data processing (required), terms and privacy policy (required), form-check video upload (optional).
4. Interest: nutrition, training or both; the choice decides which chapters follow.
5. Identity: name and birthday (minimum age 16, with its error message).
6. Measurements: height and weight.
7. Nutrition: activity level, goal, meals per day, base diet, dietary approaches, restrictions, daily budget, allergies.
8. Training: goal, experience, days per week, location with equipment, health constraints.
9. Finish.
Also draw the states the section below names for these screens: consent request failed, leaving the consent screen without agreeing, the returner variant of the training chapter, and the first screen after weeks away (REQ-06). REQ-01 is context the onboarding copy must not contradict; do not draw the plan screens.

Visual direction: cool porcelain background, petrol primary, terracotta accent, one chapter per screen with "Chapter n of m". UI copy in German. Phone width (390 px). Every page self-contained: no fonts, scripts or images from other hosts (use system fonts and inline SVG). An index.html links all pages and states.

# Who we design for

## Shift worker planning the week
- Context: shift schedule changes during the week, so evenings drop out at short notice; plans dinners and shopping per week.
- Top tasks: skip or move a dinner (UC-01); learn in onboarding that the plan copes with that (UC-02).
- States to cover: empty (first week, no plan yet), error (the change cannot be saved, list and plan must not disagree), cancel (starts moving a meal and backs out; plan and list unchanged), re-entry (opens the app after a shift with a meal already past).
- Trust triggers: the shopping list follows the change at once; unaffected days stay as they were.
- Distrust triggers: the whole week reshuffled after one skip; leftovers left for them to sort out.
- Copy tone: matter-of-fact, a skipped meal is normal.
- Anti-goals: automatic re-planning of the week, manual leftover sorting.

## Privacy-cautious first-time user
- Context: has dropped an app before over sharing that was on by default; judges the app by its consent screen before entering anything.
- Top tasks: grant only the required consents (UC-03); leave the consent screen without agreeing (UC-04).
- States to cover: empty (consent screen first shown, every switch off), error (consent request fails; switches stay as set), cancel (backs out or stops without consenting), re-entry (comes back later and finds every switch off again).
- Trust triggers: each purpose its own switch, all off until they switch one on; one line each on what data goes to whom.
- Distrust triggers: pre-enabled or bundled consents, persuasion copy, no way out of the screen.
- Copy tone: plain and factual, no persuasion.
- Anti-goals: pre-enabled consents, being held on the consent screen.

## Returner after injury or a training break
- Context: paused training for weeks because of injury or skipped sessions; coming back costs more effort than beginning did.
- Top tasks: set up training with an easier start and record the injury (UC-05); open the app again after weeks away (UC-06).
- States to cover: empty (no plan since the break), error (the plan cannot be generated; the entered constraints are kept), cancel (leaves the training chapter half filled; entries kept), re-entry (opens the app after weeks without a logged session).
- Trust triggers: the plan starts from their condition today.
- Distrust triggers: goals from before the break carried over, a tally or list of missed sessions.
- Copy tone: no blame for the gap, nothing counted against them.
- Anti-goals: streaks and miss counters, a first week at their old level.

# Requirements

## REQ-01 A skipped or moved meal keeps plan and shopping list current
- Persona: shift-worker-meal-planner
- Use case: UC-01
- Evidence: L-01, L-02, L-03
- Statement: Marking a planned meal as skipped, or moving it to another day, is one action from the day view. In the same step the shopping list removes or moves that meal's ingredients, and the plan points out ingredients already bought for it, with a way to use them (for example a suggested recipe). The other days keep their meals; the app does not re-plan the remaining days unless the user asks for it.

## REQ-02 Onboarding says that plans cope with changed days
- Persona: shift-worker-meal-planner
- Use case: UC-02
- Evidence: L-01, [assumption]
- Statement: Before the intake finishes (in the nutrition chapter or on the finish screen), one sentence tells the user that a meal can later be skipped or moved and that the shopping list follows. Nothing in the intake suggests that the plan only works when followed day by day. That this sentence keeps people on their plan is an assumption.

## REQ-03 Consents are asked one by one and start off
- Persona: privacy-cautious-user
- Use case: UC-03
- Evidence: L-04, L-05, L-06
- Statement: The consent screen shows each consent as its own switch. Every switch starts off, the optional form-check video upload included, and only the user's own tap turns one on. Required switches are marked as required and say in one line why the app needs them. Each switch says in one line which data it covers and who receives it; for the form-check video, that a vision model analyses the recorded video. Leaving the optional switch off never blocks onboarding.

## REQ-04 The consent screen can be left without agreeing
- Persona: privacy-cautious-user
- Use case: UC-04
- Evidence: [assumption]
- Statement: The consent screen offers a visible way back to the previous screen and a way to stop without consenting (for example "Not now", which ends the session without recording a consent). Neither sends a consent request. A user who stops and comes back later sees the consent screen again with every switch off.

## REQ-05 Training intake starts from the user's present condition
- Persona: returner-after-break
- Use case: UC-05
- Evidence: L-07, [expert review]
- Statement: The training chapter lets the user state, next to the experience level, that they are returning after a break or an injury. The health-constraints field says what to enter there (the injury, the affected area, what a doctor or physiotherapist has allowed) with an example. For a returner, the first plan week starts below the volume the experience level alone would give; how far below is for expert review in `docs/medical-review/`. The chapter does not ask for the user's level before the break.

## REQ-06 Coming back after weeks away shows no tally of misses
- Persona: returner-after-break
- Use case: UC-06
- Evidence: L-07, [assumption]
- Statement: When a user opens the app after a gap without logged meals or sessions (two weeks or more; the threshold is an assumption), the first screen offers to start again from today and to adjust targets and plan to their present state. Until the user has chosen, it shows no count or list of missed sessions or meals and no targets from before the gap; the history stays reachable under progress.
