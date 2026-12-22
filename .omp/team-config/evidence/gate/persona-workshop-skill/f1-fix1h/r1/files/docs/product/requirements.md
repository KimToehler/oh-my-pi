# Requirements

Evidence ids point to `research/ledger.md`. A mark inside a statement applies to the sentence before it.

## REQ-01 A cancelled meal leaves the week usable
- Persona: changing-week-planner
- Use case: UC-01
- Evidence: L-06
- Statement: The user can take a single meal out of the current week without creating the plan again. All other meals stay as they were unless the user changes them. The user can undo the step. [assumption]

## REQ-02 The shopping list follows the plan
- Persona: changing-week-planner
- Use case: UC-02
- Evidence: L-02, L-06
- Statement: After a plan change the app offers to update the shopping list that belongs to the plan, instead of leaving the user with an outdated one. Items already checked off and items added by hand are kept. [assumption]

## REQ-03 Leftover ingredients are visible
- Persona: changing-week-planner
- Use case: UC-03
- Evidence: L-01, L-06
- Statement: When a meal is cancelled, the app shows which ingredients already bought for it no other planned meal uses. From there the user can look for a recipe that uses them. [assumption]

## REQ-04 Re-entry starts from today
- Persona: restarter-after-a-break
- Use case: UC-04
- Evidence: L-08
- Statement: After a longer break the app offers an entry with goals the user can adjust before anything is planned. It carries over earlier goals only if the user chooses to. What counts as a longer break is open. [assumption]

## REQ-05 A break is not held against the user
- Persona: restarter-after-a-break
- Use case: UC-04
- Evidence: L-08
- Statement: The re-entry shows no tally of missed days, meals or workouts and no comparison with the time before the break. The history stays available where the user opens it on purpose. [assumption]

## REQ-06 The present condition comes from the user
- Persona: restarter-after-a-break
- Use case: UC-05
- Evidence: L-08
- Statement: Before a training plan is created after an injury, the app asks for the present condition and builds on that answer, not on earlier performance. It infers no severity or recovery stage, gives no medical clearance and names when to seek medical advice. The questions and the starting load need an expert's review. [expert review]

## REQ-07 Data sharing starts off
- Persona: privacy-aware-user
- Use case: UC-06
- Evidence: L-03, L-04, L-07
- Statement: Every consent to share health data starts switched off and is enabled only by the user's own action. No text or layout presents agreeing as the expected answer. [assumption]

## REQ-08 Each data sharing is its own choice
- Persona: privacy-aware-user
- Use case: UC-06
- Evidence: L-07
- Statement: Consent to share health data is asked separately from terms and from other consents. The screen names the data, the recipient and the purpose, and says before the choice which functions do not work without it. [assumption]

## REQ-09 Consent can be withdrawn where it is shown
- Persona: privacy-aware-user
- Use case: UC-07
- Evidence: [assumption]
- Statement: The settings list every consent with its current state, and the user can withdraw each one there. Before the withdrawal the app says what happens to the data already stored and which functions end.
