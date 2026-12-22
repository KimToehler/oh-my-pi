# Requirements

REQ-01 to REQ-08 bear on the onboarding, REQ-09 to REQ-12 on the app after it.

## REQ-01 Passing on health data is a separate choice
- Persona: consent-checker
- Use case: UC-03
- Evidence: L-03, L-07, L-08
- Statement: Every optional consent to pass on health data has its own control, is off at first and is turned on only by the person's own action. It is not bundled with the terms or with a required consent, and refusing it does not block the set-up.

## REQ-02 The consent screen names data, recipient and purpose
- Persona: consent-checker
- Use case: UC-03
- Evidence: [assumption]
- Statement: For each consent the screen itself says which data it covers, who receives them, AI services included, and what for. It marks what is required and what is optional and says what does not work after a refusal. The linked legal texts add to this and do not replace it.

## REQ-03 The consent screen says how to take a choice back
- Persona: consent-checker
- Use case: UC-03, UC-04
- Evidence: [assumption]
- Statement: The consent screen says where each choice can be changed later. It makes no such promise for a consent the app offers no way to withdraw.

## REQ-04 Leaving the consent screen grants nothing
- Persona: consent-checker
- Use case: UC-03
- Evidence: [assumption]
- Statement: Going back from the consent screen or closing the app there records no consent. If saving a choice fails, the screen says so, keeps the choices as they were and lets the person try again.

## REQ-05 Set-up asks for the present condition
- Persona: restarter
- Use case: UC-05
- Evidence: L-04
- Statement: The questions on experience, training days and goals refer to the person's condition today, not to earlier performance. Someone starting again finds an answer that fits without having to choose between beginner and former level.

## REQ-06 Preselected values are recognisable as suggestions
- Persona: restarter
- Use case: UC-05
- Evidence: [assumption]
- Statement: A value the app fills in, such as weight, goal, experience or training days, is recognisable as a suggestion until the person confirms or changes it. Weight and height are not taken over as the person's own statement without a confirmation.

## REQ-07 Physical limits can be stated whatever the interest
- Persona: restarter
- Use case: UC-05
- Evidence: L-04 for asking about the present condition; [assumption] for nutrition only
- Statement: The person can state a physical limit during set-up for each interest, nutrition only included. The entry is optional, says what the app uses it for, and says that the app does not replace medical advice. How a stated limit changes a plan needs `[expert review]` in `docs/medical-review/` before the design shows it.

## REQ-08 Set-up can be interrupted and corrected
- Persona: weekly-plan-cook
- Use case: UC-01, UC-07
- Evidence: [assumption]
- Statement: Entered values are kept when the person goes back, leaves or meets an error. On return the set-up opens at the first unanswered part. An error names the field and what is wrong with it. The set-up says that answers can be changed later and where.

## REQ-09 A dropped meal leaves the other days intact
- Persona: weekly-plan-cook
- Use case: UC-02
- Evidence: L-01
- Statement: The person can take a single meal out of the week without creating a new plan. The other days stay as they are unless the person changes them. Before the change is applied the app shows what it affects, and the person can cancel.

## REQ-10 The shopping list follows the plan
- Persona: weekly-plan-cook
- Use case: UC-02
- Evidence: L-02, L-05, L-06
- Statement: After a plan change the app offers to update the list made from that plan. The updated list shows what is still needed and, separately, what was already bought and is no longer planned. Items the person added stay. No second list appears without the person choosing it.

## REQ-11 A withdrawal is possible in the app
- Persona: consent-checker
- Use case: UC-04
- Evidence: [assumption]
- Statement: The person finds every consent given, with its current state, in one place in the profile or settings and can withdraw each one there. Before a withdrawal the app says which features stop and what happens to data already stored.

## REQ-12 Re-entry without reproach
- Persona: restarter
- Use case: UC-06
- Evidence: L-04
- Statement: After a break the app offers to set the goals anew from the present condition. It does not present the days away as failures and does not go on measuring against the old goals unasked. Earlier records are kept and stay available until the person deletes them.
