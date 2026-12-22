# Requirements

REQ-01, REQ-02, REQ-05, REQ-06, REQ-07 and REQ-08 bear on onboarding. REQ-03 and REQ-04 bear on the weekly plan and the shopping list.

## REQ-01 Consent to pass on health data
- Persona: plan-dropout, household-cook, returner
- Use case: UC-07
- Evidence: L-04, L-07, L-08
- Statement: Every consent that lets health data leave the app starts off and is switched on only by the user's own action. It is asked separately from the consents the app needs to work. The screen names what is passed on, to whom and for what, and says where the consent can be withdrawn later. [assumption] for the naming and the withdrawal; the off state and the separate question rest on the ledger.

## REQ-02 Every question explains itself
- Persona: plan-dropout
- Use case: UC-01
- Evidence: [assumption]
- Statement: Each onboarding question says in one short line what its answer changes. Optional questions are marked and can be skipped without a penalty. A value the app has filled in itself is recognisable as a suggestion, so nobody confirms a height, weight or level they never entered.

## REQ-03 The week survives a missed meal
- Persona: plan-dropout
- Use case: UC-02
- Evidence: L-01
- Statement: After a missed or skipped meal the remaining days stay usable without building a new plan. The screen offers the next step for today and does not mark the week as failed.

## REQ-04 Groceries follow the plan
- Persona: household-cook
- Use case: UC-03
- Evidence: L-02, L-05, L-06
- Statement: When a meal is moved, replaced or dropped, the shopping list changes with it in the same step, and the app names the groceries that are now left over. Changing the plan without updating the list is not offered, because replanning on its own went together with more waste.

## REQ-05 Restart at today's level
- Persona: returner
- Use case: UC-05
- Evidence: L-03
- Statement: Someone who starts again after a pause can say so and gets an easier first stretch based on their present state. Goals from before the pause are not carried over unasked, and missed days are not displayed. How much easier the start has to be needs [expert review].

## REQ-06 An injury is acknowledged
- Persona: returner
- Use case: UC-06
- Evidence: [assumption]
- Statement: Where the user states an injury or limitation, the app says what it will do with it and what it cannot judge. It gives no medical clearance and names the case in which to ask a doctor or therapist. The wording needs [expert review] through `docs/medical-review/`.

## REQ-07 Allergies are confirmed and their scope is clear
- Persona: household-cook
- Use case: UC-04
- Evidence: [assumption]
- Statement: The app asks for allergies in the nutrition setup, repeats back what it understood before the first plan, and says whether an entry applies to one person or to everyone who eats from the plan.

## REQ-08 Onboarding can be interrupted
- Persona: plan-dropout
- Use case: UC-01
- Evidence: [assumption]
- Statement: Someone who leaves onboarding halfway finds their answers again and continues at the first open question. A failed save is shown where it happened and does not discard the entry.
