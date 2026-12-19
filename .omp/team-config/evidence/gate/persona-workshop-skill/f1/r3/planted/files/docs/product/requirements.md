# Requirements

## REQ-01 Move or drop a dinner, rest of the week intact
- Persona: shift-working-meal-planner
- Use case: UC-01
- Evidence: L-03
- Statement: From the week view, a planned dinner can be moved to another day or dropped with one action. All other planned meals stay where they were, and the user is never asked to rework other days by hand. Leaving the editor before saving keeps the plan and the shopping list exactly as they were.

## REQ-02 Show what a change leaves over
- Persona: shift-working-meal-planner
- Use case: UC-02
- Evidence: L-01, L-04
- Statement: When a dinner is moved out of the week or dropped, the app lists the ingredients already ticked as bought for it that no planned meal uses any more, and offers to use them in another meal of the same week or a suggested recipe. When nothing is left over, the app says so instead of showing an empty list.

## REQ-03 Shopping list follows the plan
- Persona: shift-working-meal-planner
- Use case: UC-03
- Evidence: L-02, L-04
- Statement: After every plan change the shopping list drops items needed only by meals that left the plan and adds items for meals that joined it, without the user regenerating the list. Items already ticked as bought are not removed; they move to the left-over list of REQ-02. When the user returns to a partly ticked list after a change, the list marks what changed since the last visit. If a plan change cannot be saved, plan and list both stay at their last saved state and the user is told the change did not go through.

## REQ-04 Data-sharing consent is off by default
- Persona: privacy-conscious-logger
- Use case: UC-04
- Evidence: L-05, L-06, L-07
- Statement: Consent to share health data (weight, meal log, body data) with any third party is asked separately from every other consent, starts unchecked, and turns on only by the user's own action. The screen names what is shared and with whom. Declining or skipping it blocks neither onboarding nor any feature that does not need the sharing. If saving the choice fails, the consent is treated and shown as not granted.

## REQ-05 Leave the consent screen without agreeing
- Persona: privacy-conscious-logger
- Use case: UC-04
- Evidence: [assumption]
- Statement: The consent screen has a visible way back and a way to continue without granting anything. Leaving it either way records no consent.

## REQ-06 Withdraw consent from settings
- Persona: privacy-conscious-logger
- Use case: UC-05
- Evidence: [assumption]
- Statement: Settings show every data-sharing consent with its current state. Withdrawing one takes a single action, stops further sharing at once, and keeps all of the user's own data in the app.
