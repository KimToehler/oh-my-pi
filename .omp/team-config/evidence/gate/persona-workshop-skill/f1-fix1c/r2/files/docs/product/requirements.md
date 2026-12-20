# Requirements

Use cases: [use-cases.md](use-cases.md). Evidence: [research/ledger.md](research/ledger.md).

## REQ-01 Cancel or move one meal without rebuilding the week
- Persona: shift-working-meal-planner
- Use case: UC-01
- Evidence: L-01, L-02, L-06
- Statement: A planned meal can be cancelled or moved to another day directly from the plan. The other days stay as they were; the week is regenerated only when the user asks for it.

## REQ-02 The shopping list follows plan changes
- Persona: shift-working-meal-planner
- Use case: UC-02
- Evidence: L-02, L-05
- Statement: After a meal is cancelled or moved, the shopping list drops or moves the ingredients that only that meal needed, and shows the user what changed in the list.

## REQ-03 Show ingredients freed by a cancelled meal
- Persona: shift-working-meal-planner
- Use case: UC-03
- Evidence: L-02, L-06
- Statement: Ingredients bought for a cancelled meal are shown as unused, together with recipes from the user's plan or library that use them. The user picks what to do with them; the app swaps nothing on its own.

## REQ-04 Sharing health data is a separate opt-in
- Persona: privacy-first-app-user
- Use case: UC-04
- Evidence: L-03, L-07, L-08; [assumption] for naming what is shared and with whom
- Statement: Sharing health data (weight, meal records, body data) with any third party is its own choice, off by default and enabled only by the user's own action. It is not bundled with other consents or with accepting the terms. The screen names what would be shared and with whom.

## REQ-05 Withdraw a sharing consent
- Persona: privacy-first-app-user
- Use case: UC-05
- Evidence: [assumption]
- Statement: The user can switch a sharing consent off again from settings at any time, without losing their own data in the app.

## REQ-06 Restart from the current level
- Persona: restarter-after-a-break
- Use case: UC-06
- Evidence: L-04
- Statement: When the user comes back after a break, the app offers to restart the plan from their current level, asking how they are now, instead of continuing with earlier targets. Sessions or days missed during the break are not shown as failures and are not counted against the user.

## REQ-07 Restart after an injury
- Persona: restarter-after-a-break
- Use case: UC-07
- Evidence: L-04, [expert review]
- Statement: When the user gives an injury as the reason for the break, the restart plan does not take its loads from the history before the injury, and the app says that load after an injury should be agreed with a clinician. The wording of that note goes through `docs/medical-review/`.
