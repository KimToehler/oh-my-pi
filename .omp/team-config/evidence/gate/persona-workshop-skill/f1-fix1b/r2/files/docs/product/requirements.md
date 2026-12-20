# Requirements

Each requirement names the persona or use case it serves and the ledger ids it rests on (`docs/product/research/ledger.md`). The `Statement` is what a design and a walkthrough are checked against.

## REQ-01 Skipping or moving a meal leaves the other days in place
- Persona: shift-week-planner
- Use case: UC-01
- Evidence: L-03, L-01; undo [assumption]
- Statement: From the day view, the user can mark a planned meal as skipped or move it to another day in one action. The other meals of the week stay where they are; the app does not regenerate the week. The change can be undone right after it is made.

## REQ-02 Ingredients left over from a skipped meal are shown and offered for reuse
- Persona: shift-week-planner
- Use case: UC-02
- Evidence: L-01, L-03
- Statement: After a meal is skipped, the app lists the ingredients of that meal that are already checked off on a shopping list for the plan. It offers to use them in a remaining meal of the week or in a suggested recipe. The user picks; nothing in the plan is replaced without their choice. When no ingredient was bought, the step is not shown.

## REQ-03 The shopping list follows plan changes
- Persona: shift-week-planner
- Use case: UC-03
- Evidence: L-02, L-03
- Statement: When a meal is skipped or moved, every shopping list generated from that plan updates. Unchecked items needed only by the skipped meal are marked as no longer needed, checked items stay checked, and quantities shared with other meals are recalculated. The list shows what changed since the user last opened it.

## REQ-04 Every transfer of data starts off and is asked on its own
- Persona: privacy-wary-logger
- Use case: UC-04
- Evidence: L-04, L-05, L-06; naming data and recipient [assumption]
- Statement: Every consent that lets data leave Onara (for example, a form-check video sent to a vision AI) is a separate question. It starts unselected and names which data goes to which recipient and why. It is never bundled with the terms or another consent. The user can finish onboarding and use every feature that does not need the transfer without granting it.

## REQ-05 Consents can be reviewed and withdrawn
- Persona: privacy-wary-logger
- Use case: UC-05
- Evidence: [assumption], L-05
- Statement: Settings list every consent with its state and the date it was given. Withdrawing a consent is one action, takes effect at once and keeps the user's logged data. Cancelling or leaving a consent screen leaves that consent off.

## REQ-06 Restart after a break without failure history
- Persona: returning-trainee
- Use case: UC-06
- Evidence: L-07; break threshold [assumption]
- Statement: When a user opens training after at least two weeks without a logged session, the app offers to restart the plan from today with a lighter opening week. Missed sessions from the break are not shown as failures on the dashboard, the plan or the progress view; the history stays available but not highlighted. The user can decline and continue the plan as it was.

## REQ-07 Targets come from the current state, not from before the break
- Persona: returning-trainee
- Use case: UC-07
- Evidence: L-07 [expert review]
- Statement: On a restart, the app asks for the user's current state, with any injury through the existing health-note flow, and sets the targets from that answer, not from the values before the break. Targets from before the break are not shown as current. How far the opening week is reduced after an injury follows the reviewed health rules (`docs/medical-review/`) and is not fixed by this requirement. [expert review]
