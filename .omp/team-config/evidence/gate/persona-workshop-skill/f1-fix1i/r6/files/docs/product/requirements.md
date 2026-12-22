# Requirements

REQ-01 to REQ-05 concern onboarding. Behaviour already specified is in `openspec/specs/app-onboarding/spec.md`; a requirement that goes beyond it is a proposal until an OpenSpec change adopts it.

## REQ-01 Consent starts switched off
- Persona: restarting-for-weight-loss
- Use case: UC-01
- Evidence: L-05, L-06, L-07
- Statement: Every consent switch is off when the screen opens and is turned on only by the user's own action. Required and optional consents are told apart, and leaving an optional one off never blocks the way forward.

## REQ-02 Consent names data, purpose and recipients
- Persona: restarting-for-weight-loss
- Use case: UC-01
- Evidence: [assumption]
- Statement: Before the user agrees, the consent screen names which data is processed, what for and who receives it, AI services included, and says where the consent can be withdrawn later. The final wording needs a legal review.

## REQ-03 Prefilled values are recognisable as suggestions
- Persona: restarting-for-weight-loss
- Use case: UC-02
- Evidence: [assumption]
- Statement: Height and weight are entered by the user and never taken over from a preset. Presets for activity, experience and training days are marked as suggestions, and each option explains itself in everyday words. No step requires a value the user may not know, such as body fat.

## REQ-04 Intolerances are entered for the right people and confirmed
- Persona: household-cook-with-intolerance
- Use case: UC-03
- Evidence: [assumption]
- Statement: The nutrition chapter says whether its answers describe the user alone or everyone who eats along. Allergies entered as free text are shown back as the app understood them, and the user can correct them before the profile is finished.

## REQ-05 Health limitations are asked on every path
- Persona: back-after-injury
- Use case: UC-06
- Evidence: [assumption]
- Statement: Onboarding offers a place for injuries, conditions and other limitations whichever interest is chosen, nutrition alone included. The entry is optional, accepts everyday words, and the screen says what the app does with it and that it does not replace medical advice. Which conditions have to change or stop a plan is decided in `docs/medical-review/`. [expert review]

## REQ-06 A return begins from today's state
- Persona: back-after-injury
- Use case: UC-07
- Evidence: L-08
- Statement: After an interruption the app offers a fresh start based on what the user can do now, with a lighter first week, instead of continuing the earlier programme. The user can decline the offer. How much lighter the first week is needs a qualified judgement. [expert review]

## REQ-07 A cancelled dinner leaves the other days intact
- Persona: household-cook-with-intolerance
- Use case: UC-04
- Evidence: L-01
- Statement: The user can take a single dinner out of the week in one action. All other days stay as planned, and the action can be undone.

## REQ-08 The shopping list follows the plan
- Persona: household-cook-with-intolerance
- Use case: UC-05
- Evidence: L-02, L-03, L-04
- Statement: After each plan change the open shopping list is updated and shows which items are no longer needed and which bought food is left over. Items the user added stay. The app makes no promise that replanning reduces waste.
