# Requirements

Use cases: `docs/product/use-cases.md`. Evidence: `docs/product/research/ledger.md`.

## REQ-01 Skip or move one dinner without re-planning the week
- Persona: shift-household-planner
- Use case: UC-01
- Evidence: L-01, L-02
- Statement: From the meal plan, the user can mark a planned dinner as skipped, or move it to another day of the same week, in one action. The change touches only that dinner: the other days keep their meals, and the app does not re-plan the rest of the week unless the user asks for it.

## REQ-02 The shopping list follows plan changes
- Persona: shift-household-planner
- Use case: UC-02
- Evidence: L-01, L-03
- Statement: After a dinner is skipped or moved, the shopping list updates without further action from the user. Items not yet bought that only the skipped dinner needed leave the list; items already ticked as bought stay ticked. The user does not have to rebuild the list by hand.

## REQ-03 Show left-over ingredients
- Persona: shift-household-planner
- Use case: UC-03
- Evidence: L-01
- Statement: When a dinner is skipped after its ingredients were bought, those ingredients and their amounts are shown as left over until the user uses them in another meal or dismisses them.

## REQ-04 Sharing consent is separate and starts off
- Persona: privacy-careful-logger
- Use case: UC-04
- Evidence: L-04, L-05, L-06
- Statement: Consent to share weight, meal logs or other health data with third parties is a control of its own, apart from the consents the app needs to work. It starts off and is switched on only by the user's own action. The screen names what would be shared and with whom.

## REQ-05 A consent screen can be left without agreeing
- Persona: privacy-careful-logger
- Use case: UC-04
- Evidence: L-04
- Statement: The user can leave a consent screen without agreeing. Declining an optional consent lets them continue; declining a consent the app needs says plainly what cannot work without it, and offers a way out of the screen rather than leaving agreeing as the only exit.

## REQ-06 Sharing can be switched off later
- Persona: privacy-careful-logger
- Use case: UC-05
- Evidence: [assumption]
- Statement: Sharing that the user switched on can be switched off again from settings at any time, as easily as it was switched on, without losing the data they logged so far.

## REQ-07 Restart after a break
- Persona: returner-after-break
- Use case: UC-06
- Evidence: L-07; the gap length is [assumption]; the first week's load is [expert review] (`docs/medical-review/`)
- Statement: When the user comes back after several weeks without logged sessions, the app offers a restart from where they are now. Sessions missed in the gap are not shown as failures or misses, the old targets are not resumed unless the user chooses them, and the first week back is lighter than the plan before the break. How much lighter, and any advice after an injury, comes from reviewed guidance, not from design copy.
