# Requirements

## REQ-01 Drop or move a single dinner
- Persona: shift-working-meal-planner
- Use case: UC-01
- Evidence: L-07
- Statement: From the week's plan, the user can drop one planned dinner or move it to another day without regenerating the plan. The other days keep their meals, and the plan shows the change at once. Leaving the action before confirming it leaves the plan and the shopping list unchanged.

## REQ-02 Shopping list follows plan changes
- Persona: shift-working-meal-planner
- Use case: UC-03
- Evidence: L-01, L-02, L-07
- Statement: When a dinner is dropped or moved, the shopping list is updated in the same step, without a separate action by the user. Items needed only for the dropped dinner leave the open list; items already ticked as bought stay ticked and are shown as left over (REQ-03) instead of disappearing. When the update fails, the list says it no longer matches the plan rather than showing the old list as current.

## REQ-03 Left-over ingredients get a use
- Persona: shift-working-meal-planner
- Use case: UC-02
- Evidence: L-02, L-08
- Statement: After a dinner is dropped, the app names the ingredients already bought for it and offers recipes on the remaining days of the week that use them. The user accepts or ignores each suggestion; the plan changes only on acceptance, and an accepted change updates the shopping list as in REQ-02.

## REQ-04 Consent to share health data
- Persona: shift-working-meal-planner, returning-after-a-break
- Use case: UC-04
- Evidence: L-03, L-04, L-09; withdrawal from settings: [assumption]
- Statement: Sharing weight, meal logs or other health data with a third party is asked for in a step of its own, separate from the terms and from other consents, and starts disabled. It is enabled only by the user's own action. The step names what is shared and with whom, and the user can go on using the app without enabling it. The user can withdraw the consent later from settings.

## REQ-05 Restart after a gap
- Persona: returning-after-a-break
- Use case: UC-05
- Evidence: L-10, [expert review]
- Statement: When the user comes back after a longer gap or reports an injury, the app offers a restart before it shows the previous plan: the plan is scaled to the user's present condition and begins with a lighter first week. How long a gap triggers the restart and how much lighter the first week is after an injury are decided by expert review (`docs/medical-review/`), not by the design. An injury that needs medical clearance goes through the app's existing clearance question before any plan is built. Leaving the restart halfway keeps the previous plan unchanged and shows no missed-days record.

## REQ-06 No record of misses at re-entry
- Persona: returning-after-a-break
- Use case: UC-05, UC-06
- Evidence: L-10
- Statement: On the first screens after a gap, the app shows neither the earlier targets nor the sessions and meals missed during the gap as failures. Targets are proposed anew from the user's current data and take effect only when the user confirms them. Past history stays reachable on request, without a count of misses or failure markers.
