# Requirements

Each requirement names the persona and use case it serves and the ledger entries it rests on. The `Statement` is what a design and a walkthrough are checked against.

## REQ-01 Data sharing is opt-in
- Persona: privacy-first-tracker
- Use case: UC-01
- Evidence: L-02, L-04
- Statement: Every consent to pass health data (weight, meals, measurements) to anyone other than the user is asked on its own, apart from the consents the app needs to run, and starts switched off. Only the user's own action switches it on; the screen names what is shared and with whom.

## REQ-02 The consent screen can be left
- Persona: privacy-first-tracker
- Use case: UC-02
- Evidence: L-04
- Statement: A screen asking for an optional consent offers a way back out that grants nothing. Leaving it records no consent and does not ask again on the same visit.

## REQ-03 A dropped dinner keeps the week intact
- Persona: shift-work-planner
- Use case: UC-03
- Evidence: L-03
- Statement: The user can drop or move one planned meal in a single step. The other meals of the week stay as planned; the app neither regenerates the week nor asks the user to re-sort recipes by hand.

## REQ-04 Leftovers are named and reused
- Persona: shift-work-planner
- Use case: UC-04
- Evidence: L-01, L-03
- Statement: After a meal is dropped, the app names the ingredients already bought for it and offers meals in the rest of the week that use them. A suggested change prefers what is already bought over a new recipe that needs new shopping.

## REQ-05 The shopping list follows plan changes
- Persona: shift-work-planner
- Use case: UC-05
- Evidence: L-01, L-03
- Statement: When a meal is dropped or moved, the open shopping list loses or reduces the ingredients only that meal needed and shows what changed. Items already ticked as bought stay ticked and count as leftovers (REQ-04).

## REQ-06 A return starts from today
- Persona: comeback-restarter
- Use case: UC-06
- Evidence: L-05
- Statement: When the user returns after a gap without activity, the app shows no count or list of missed days and no old target as overdue. It offers to start again from today and asks for the current state before setting new targets; the history stays available but is not put in front of the user. The length of gap that counts is an [assumption] to settle in design.

## REQ-07 An easy restart after an injury
- Persona: comeback-restarter
- Use case: UC-07
- Evidence: L-05, [expert review]
- Statement: A user restarting training after an injury is offered an easier first week than their last plan, and the injury note goes through the existing health check before a program is built (`openspec/specs/app-health-clarification`). How much easier, and when an injury rules out a restart without a clinician, is [expert review] and is registered in `docs/medical-review/` before it ships.
