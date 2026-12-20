# Requirements

Each requirement names the persona or use case it serves and the ledger entries it rests on. The `Statement` is what a design and a walkthrough are measured against.

## REQ-01 A dropped dinner leaves the other planned meals intact
- Persona: shifting-week-planner
- Use case: UC-01
- Evidence: L-01
- Statement: Marking a planned dinner as skipped, or moving it to another day, changes only that meal. Every other planned meal stays where it was, and the user is never asked to rebuild or regenerate the week to recover from one change.

## REQ-02 The shopping list follows every plan change
- Persona: shifting-week-planner
- Use case: UC-03
- Evidence: L-01, L-03
- Statement: When a meal is skipped, moved or replaced, its shopping list updates in the same step. Items not yet bought that only the dropped meal needed leave the list; items already ticked as bought stay visible as surplus. The list shows that it changed and which meal caused the change.

## REQ-03 Surplus ingredients are named and can be placed
- Persona: shifting-week-planner
- Use case: UC-02
- Evidence: L-01, L-02
- Statement: After a meal is dropped, the app names the ingredients bought for it that no other planned meal uses, and offers to place them in a later meal of the week. Nothing is placed without the user's confirmation.

## REQ-04 Health-data sharing starts off, one choice per kind
- Persona: privacy-first-logger
- Use case: UC-04
- Evidence: L-04, L-05, L-06
- Statement: Every way of passing on health data (weight, measurements, meals, progress photos, workouts) to other people or to third parties starts switched off. Each kind is a separate control that only the user's own action switches on; no control is pre-selected and no consent is bundled with accepting the terms. The screen names what is shared and with whom before the user decides.

## REQ-05 Sharing can be reviewed and withdrawn from settings
- Persona: privacy-first-logger
- Use case: UC-05
- Evidence: L-06, [assumption]
- Statement: Settings list every active sharing with what it covers and who receives it. Each can be switched off in one step, without losing the user's own data or plans. The change takes effect immediately and the screen confirms it.

## REQ-06 Leaving the consent step keeps sharing off
- Persona: privacy-first-logger
- Use case: UC-04
- Evidence: [assumption]
- Statement: The consent step can be left with back or skip at any point. Leaving it records no consent, keeps all sharing off, and does not block the rest of onboarding.

## REQ-07 A restart begins at the user's current level
- Persona: returning-trainee
- Use case: UC-06
- Evidence: L-07
- Statement: When a user comes back after several weeks without logged training, the app offers a restart before resuming the old plan. Starting targets come from what the user reports about their ability now, not from targets before the break, and the user confirms or lowers the starting level before the first session. The number of weeks that counts as a break is `[assumption]`.

## REQ-08 The break is not shown as failure
- Persona: returning-trainee
- Use case: UC-06
- Evidence: L-07
- Statement: On return, missed sessions and old targets are not shown as failures: no missed-session counts, no failure colours and no reset streak on the first screens. Past history stays available on request, in neutral terms.

## REQ-09 An injury behind the break goes through the health-constraint rules
- Persona: returning-trainee
- Use case: UC-07
- Evidence: L-07, [expert review]
- Statement: The restart asks whether an injury caused the break. A reported injury is stored as a health constraint and the restart plan follows Onara's existing health-constraint handling, including the question about medical clearance where that handling asks it. Effort levels after injury are a medical claim and stay subject to the register in `docs/medical-review/`.
