# Requirements

Each requirement names its persona and use case ([use-cases.md](use-cases.md)) and the ledger entries it rests on ([research/ledger.md](research/ledger.md)). The `Statement` is what a design and a walkthrough are checked against.

## REQ-01 Moving a meal updates the shopping list
- Persona: shift-working-meal-planner
- Use case: UC-01, UC-03
- Evidence: L-02, L-04
- Statement: Moving a planned meal to another day updates the shopping list in the same step, without a separate action. Items already ticked as bought stay ticked. After the move, the plan names what changed on the list.

## REQ-02 Dropping a meal shows the leftovers
- Persona: shift-working-meal-planner
- Use case: UC-02, UC-03
- Evidence: L-01, L-04
- Statement: Dropping or skipping a planned meal removes its unbought ingredients from the shopping list. Ingredients already bought for it are shown as left over, next to the remaining meals of the week that use them. Any replacement the app suggests uses the left-over ingredients first.

## REQ-03 One dropped dinner keeps the week intact
- Persona: shift-working-meal-planner
- Use case: UC-01, UC-02
- Evidence: L-01, L-03, L-05
- Statement: After a meal is moved or dropped, every other meal of the week stays where it was; the app does not rearrange the week unless the user asks for it. The change can be undone from the same screen. A skipped meal is shown as skipped, not as an error or a failure.

## REQ-04 Re-entry starts from the present
- Persona: shift-working-meal-planner
- Use case: UC-04
- Evidence: L-09
- Statement: A user who returns after days without logging or ticking anything lands on the current week, not on the week they left. Missed days and targets from before the gap are not shown as failures (no red marks, no streak counts, no missed totals). The app offers to start the current week afresh, with the earlier plan kept for reference.

## REQ-05 Data sharing starts disabled and is asked separately
- Persona: privacy-first-tracker
- Use case: UC-05
- Evidence: L-06, L-07, L-08
- Statement: Sharing health data (weight, meal log, body data) with anyone outside the user's account is a question of its own, separate from terms and other consents. It starts disabled and is enabled only by the user's own action. The screen names what is shared and with whom. Onboarding continues when sharing stays disabled.

## REQ-06 Leaving the consent screen changes nothing
- Persona: privacy-first-tracker
- Use case: UC-05
- Evidence: [assumption]
- Statement: The consent screen has a visible way back. Leaving it without answering, or a failure while saving the answer, leaves sharing disabled, and an error says the choice was not saved.

## REQ-07 Consent can be reviewed and withdrawn
- Persona: privacy-first-tracker
- Use case: UC-06
- Evidence: [assumption]
- Statement: Settings show every sharing consent with what is shared and with whom. Withdrawing a consent takes effect immediately, keeps the user's own data in the account, and is not followed by prompts to enable sharing again.

## REQ-08 A failed recipe or move leaves the plan usable
- Persona: shift-working-meal-planner
- Use case: UC-01, UC-03
- Evidence: [assumption]
- Statement: When a recipe cannot be loaded, its meal slot still shows the meal's title with a retry, and the rest of the plan and the shopping list stay usable. When a move cannot be saved, the meal returns to its previous day and the app says the move was not saved.
