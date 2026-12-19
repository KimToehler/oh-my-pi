# Requirements

Use cases: [use-cases.md](use-cases.md). Evidence: `docs/product/research/ledger.md`.

## REQ-01 Irregular week accepted in onboarding
- Persona: rota-meal-planner
- Use case: UC-01
- Evidence: L-01, [assumption]
- Statement: The nutrition part of onboarding does not imply that a plan needs a fixed daily schedule. It either lets the user say that some evenings vary, or states in one line that single meals can be moved or dropped later without redoing the week.

## REQ-02 Dropped dinner keeps the week valid
- Persona: rota-meal-planner
- Use case: UC-02, UC-03
- Evidence: L-01, L-02
- Statement: Moving or dropping a planned meal is one action from the plan. In the same action the shopping list updates: ingredients only that meal needed leave the list, or are marked as no longer needed when already bought. The rest of the week stays valid without the user re-sorting recipes by hand.

## REQ-03 Surplus used before new purchases
- Persona: rota-meal-planner
- Use case: UC-03
- Evidence: L-01, L-03
- Statement: After a meal is dropped, the plan shows which bought ingredients are now surplus and offers to use them in the remaining meals before it proposes anything that needs new purchases.

## REQ-04 Optional consent separate and off by default
- Persona: consent-wary-switcher
- Use case: UC-04
- Evidence: L-04, L-05
- Statement: Every consent the service does not need to run (sharing with anyone else, optional uploads such as form-check videos) is a separate control that starts off and turns on only by the user's own action. Required consents are marked as required. The screen says what is processed, for what, and with whom it is shared, or that it is shared with no one.

## REQ-05 A way back from the consent screen
- Persona: consent-wary-switcher
- Use case: UC-05
- Evidence: L-04
- Statement: The consent screen offers a visible way back to the previous screen. Going back or leaving onboarding there stores no consent, and the user can return later to the same screen with nothing pre-set.

## REQ-06 Withdrawal named where consent is given
- Persona: consent-wary-switcher
- Use case: UC-06
- Evidence: [assumption]
- Statement: Next to each optional consent the screen says that it can be withdrawn later and where (settings). Withdrawing an optional consent keeps the user's data and account.

## REQ-07 Injury and break recorded in onboarding
- Persona: comeback-after-injury
- Use case: UC-07
- Evidence: L-06, [assumption], [expert review]
- Statement: The training part of onboarding lets the user state a current injury or limitation and a recent break in plain words, without a diagnosis being required, and says in one line what Onara does with it (for example a lighter effort for affected exercises, or a question about medical clearance first). Which situations need clearance is a medical claim for `docs/medical-review/`.

## REQ-08 Restart from the current state
- Persona: comeback-after-injury
- Use case: UC-08, UC-09
- Evidence: L-06
- Statement: After an injury is recorded, or after weeks with no training logged, the plan starts from the current state with a gentle first week. Old targets are set aside rather than shown as the bar to reach, and training views show no list or count of missed sessions.

## REQ-09 No blame for missed sessions
- Persona: comeback-after-injury
- Use case: UC-09
- Evidence: L-06
- Statement: Copy and visuals about missed sessions, missed meals or unmet targets carry no failure colour and no reproach; they offer the next step instead.
