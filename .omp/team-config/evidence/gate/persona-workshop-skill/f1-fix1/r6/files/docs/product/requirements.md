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
