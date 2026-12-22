# Requirements

Use cases: [use-cases.md](use-cases.md). Evidence: [research/ledger.md](research/ledger.md).

## REQ-01 Onboarding does not assume a fixed eating routine
- Persona: shift-work-meal-planner
- Use case: UC-01
- Evidence: L-01
- Statement: The nutrition chapter of onboarding asks for no fixed meal days or meal times, and its copy says that planned meals can be moved or dropped later without rebuilding the week. Meals per day is a typical count, not a commitment the plan holds the user to.

## REQ-02 A plan change carries into the grocery list
- Persona: shift-work-meal-planner
- Use case: UC-02
- Evidence: L-01, L-03
- Statement: When the user moves or drops a planned meal, the grocery list of that plan changes in the same step: items only the dropped meal needed are removed or marked as no longer needed, and items of a moved meal move with it. The user re-sorts nothing by hand.

## REQ-03 Leftover ingredients are named after a dropped meal
- Persona: shift-work-meal-planner
- Use case: UC-03
- Evidence: L-01, L-02
- Statement: After a meal is dropped, the app names the ingredients already bought for it that no remaining planned meal uses, and offers to fit them into another meal of the same week.

## REQ-04 Optional data uses start switched off
- Persona: privacy-cautious-user
- Use case: UC-04
- Evidence: L-04, L-05, L-06
- Statement: On the onboarding consent screen every optional data use, such as the form-check video upload, starts switched off and is enabled only by the user's own action. No sharing of data with third parties is enabled by default. Required consents stand visibly apart from optional ones, and the screen can be completed with every optional use left off.

## REQ-05 Each data use is asked for on its own
- Persona: privacy-cautious-user
- Use case: UC-05
- Evidence: L-04, L-06
- Statement: Each optional data use has its own switch with one line saying which data it covers and what it is used for. No switch bundles several data uses.

## REQ-06 Training setup knows a restart
- Persona: returning-after-a-break
- Use case: UC-06
- Evidence: L-07, [expert review]
- Statement: The training chapter of onboarding lets the user state that they are starting again after an injury or a break, apart from their past experience level, and the first plan then starts below the earlier level with a lighter first week. Onboarding does not decide whether training after an injury is safe; next to that choice it says that Onara is not a substitute for medical advice. What load suits a restart needs a qualified expert's review (`docs/medical-review/`).

## REQ-07 Coming back after weeks away carries no blame
- Persona: returning-after-a-break
- Use case: UC-07
- Evidence: L-07
- Statement: A user who opens the app after weeks without activity is offered a restart week with targets adjusted to it instead of the earlier targets, and missed sessions are not listed as failures.
