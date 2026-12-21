# Requirements

Use cases: [use-cases.md](use-cases.md). Evidence: `docs/product/research/ledger.md`.

## REQ-01 Sharing consent starts off
- Persona: consent-wary-switcher
- Use case: UC-01
- Evidence: L-04, L-05, L-06
- Statement: Every consent to pass health, body or food data to anyone outside Onara starts switched off and turns on only by the user's own action. It is asked as an item of its own, separate from the terms and from the processing the app needs to run.

## REQ-02 Each consent says what, why and to whom
- Persona: consent-wary-switcher
- Use case: UC-01
- Evidence: L-06, [assumption]
- Statement: Each consent row names the data it covers, the purpose, and whether anyone outside Onara receives it. A required consent is marked as required and says why the app cannot work without it; an optional one says what the user loses by leaving it off.

## REQ-03 Consents can be changed later
- Persona: consent-wary-switcher
- Use case: UC-02
- Evidence: [assumption]
- Statement: The consent screen says where every consent can be changed later. Switching an optional consent off later keeps the user's profile, plans and history.

## REQ-04 Nutrition setup allows for irregular days
- Persona: shift-week-planner
- Use case: UC-03
- Evidence: L-03, [assumption]
- Statement: The nutrition part of the setup lets the user say that their days or working hours vary from week to week, and its copy does not presume a fixed daily routine. The answer is optional and can be changed in the profile.

## REQ-05 A dropped meal updates the shopping list
- Persona: shift-week-planner
- Use case: UC-04
- Evidence: L-01, L-02, L-03
- Statement: When a planned meal is removed or moved, the shopping list is updated in the same step, the app shows which ingredients already bought are now left over, and it offers to use them on the remaining days of the week.

## REQ-06 Setup captures an injury or break and the present level
- Persona: returning-after-injury
- Use case: UC-05
- Evidence: L-07, [expert review]
- Statement: The training part of the setup lets the user state a recent injury or a training break and their present level, separately from their long-term experience. With such an answer the first plan week starts easier than the stated experience alone would give. How load is reduced for an injury is decided by the app's reviewed rehab logic, not by the setup screen `[expert review]` (`docs/medical-review/`).

## REQ-07 No blame for a gap on return
- Persona: returning-after-injury
- Use case: UC-06
- Evidence: L-07
- Statement: When a user comes back after a break, the app does not open with previous targets or a record of missed sessions. It offers a restart from the present state; the old history stays available when the user asks for it.
