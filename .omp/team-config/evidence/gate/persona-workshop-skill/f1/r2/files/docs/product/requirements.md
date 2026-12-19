# Requirements

Each requirement names a persona and a use case ([use-cases.md](use-cases.md)) and the ledger entries it rests on ([research/ledger.md](research/ledger.md)). The `Statement` is what a design and a walkthrough are measured against.

## REQ-01 A plan change updates the shopping list
- Persona: shift-rota-home-cook
- Use case: UC-01
- Evidence: L-01, L-04, L-05
- Statement: When the user skips, moves or removes a planned meal, the shopping list changes in the same step: items needed only for that meal leave the open list, quantities shared with other meals are reduced, and a moved meal's items follow it to its new day. The user does not edit the list by hand, and the list shows that it was updated because of the change.

## REQ-02 A skipped dinner leaves the rest of the week intact
- Persona: shift-rota-home-cook
- Use case: UC-01
- Evidence: L-01
- Statement: Skipping a meal marks only that meal as skipped; every other day of the plan stays as it was and can still be followed. Skipping is a single action without a warning, a penalty or a prompt to rebuild the week, and it can be undone.

## REQ-03 Leftovers are shown with ways to use them
- Persona: shift-rota-home-cook
- Use case: UC-02
- Evidence: L-01, L-05
- Statement: After a change, ingredients already bought for the dropped meal are listed as left over, and the app offers meals of the coming days or recipes that use them. Accepting an offer updates the plan and the shopping list together (REQ-01); declining keeps the leftovers listed until the user dismisses them. An item counts as bought once it is checked off on the shopping list. [assumption]

## REQ-04 Sharing health data is off until the user turns it on
- Persona: privacy-first-logger
- Use case: UC-03
- Evidence: L-02, L-06, L-07
- Statement: Every sharing of health data (weight, meal log, body measurements) with a third party starts switched off and is enabled only by the user's own action. The sharing consent is asked on its own, never bundled with the terms or with the consent to store health data in the app. Before the user agrees, the screen names what is shared and with whom. [assumption: what-and-whom wording]

## REQ-05 Withdraw or decline sharing without losing the app
- Persona: privacy-first-logger
- Use case: UC-04
- Evidence: [assumption]
- Statement: The user can leave a sharing consent screen without agreeing and keeps every feature that does not need the sharing. A given sharing consent can be withdrawn from settings at any time; withdrawing stops future sharing and keeps the user's own data in the app.

## REQ-06 The return after a gap starts from now
- Persona: returning-after-a-break
- Use case: UC-05
- Evidence: L-03
- Statement: When the user comes back after a period without logged activity, the app does not open on missed days, broken streaks or old targets. It first offers to set current targets and a fresh start of the plan; the history of the gap stays available on request but is not shown as failures (no red marks, no missed counts) on return. The length of the gap that triggers this is a product decision. [assumption]

## REQ-07 A restart after an injury goes through the health check
- Persona: returning-after-a-break
- Use case: UC-06
- Evidence: L-03 [expert review]
- Statement: When the user restarts training after an injury, the app asks about the injury through the existing health constraint intake (including the medical clearance question where it applies) before it builds the restart plan, and the first week is easier than the user's previous plan. How much easier, and what the intake asks, is a clinical claim reviewed in `docs/medical-review/` before it ships.
