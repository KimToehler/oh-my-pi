# Requirements

Use cases: [use-cases.md](use-cases.md). Evidence: [research/ledger.md](research/ledger.md).

## REQ-01 Re-plan around a dropped meal
- Persona: shift-work-meal-planner
- Use case: UC-01
- Evidence: L-01, L-02
- Statement: The user can mark a planned meal as dropped in one action. Onara then offers to re-plan the remaining days of the week so that ingredients already bought for the dropped meal get used, and lists the bought ingredients the change would otherwise leave unused. The rest of the plan stays unchanged unless the user accepts the re-plan.

## REQ-02 Shopping list follows plan changes
- Persona: shift-work-meal-planner
- Use case: UC-02
- Evidence: L-01, L-03
- Statement: Every change to the meal plan (a meal dropped, moved or swapped) updates the linked shopping list at once. Items needed only for removed meals leave the list or are marked as no longer needed; items already ticked as bought stay visible as on hand. The user can see what the change altered in the list.

## REQ-03 Irregular schedule in onboarding
- Persona: shift-work-meal-planner
- Use case: UC-03
- Evidence: L-01, [assumption]
- Statement: The nutrition chapter of onboarding lets the user state that their working hours or evenings change at short notice, next to the meals-per-day field rather than instead of it, and tells them that the plan can absorb a dropped meal later. The answer is optional and can be changed in the profile.

## REQ-04 Optional data uses start off
- Persona: privacy-wary-tracker
- Use case: UC-04
- Evidence: L-04, L-05, L-06
- Statement: Every optional data use on the consent screen (for example the form-check video upload, or any sharing of health data with other users or third parties) starts switched off and turns on only by the user's own action. No consent control on the screen is pre-set to on. Each use is its own control that names what data is used, for what, and by whom.

## REQ-05 Required and optional consents kept apart
- Persona: privacy-wary-tracker
- Use case: UC-04
- Evidence: L-04, [assumption] (later withdrawal)
- Statement: The consent screen shows which consents Onara needs in order to work at all and which are optional, and says for each required one why it is needed. Continuing requires only the required ones. Optional consents can be given or withdrawn later in the settings without losing data.

## REQ-06 A way out of the consent screen
- Persona: privacy-wary-tracker
- Use case: UC-05
- Evidence: L-04
- Statement: The consent screen offers a visible way back to the previous screen and a way to leave onboarding without agreeing. Leaving stores no consent. A user who returns later resumes at the consent screen with no control switched on.

## REQ-07 Onboarding asks for the current condition
- Persona: returning-after-a-break
- Use case: UC-06
- Evidence: L-07, [expert review]
- Statement: The training chapter of onboarding lets the user say that they are returning after a break or an injury, and roughly how long the break was. The first generated plan then starts at a reduced load matched to that answer. What counts as an appropriate reduced load is set by rules that went through the review in `docs/medical-review/`, not by the onboarding copy, and the copy makes no medical promise.

## REQ-08 Re-entry without a failure record
- Persona: returning-after-a-break
- Use case: UC-07
- Evidence: L-07
- Statement: A user who comes back after weeks without activity is offered to start from now, with earlier targets shown as a starting point they can adjust, not as current goals. Missed sessions and plans that ran out are not shown as failures: no list of misses, no broken streak, no red markers. Earlier history stays reachable on demand.
