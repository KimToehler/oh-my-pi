# Requirements

Use cases: [use-cases.md](use-cases.md). Evidence: [research/ledger.md](research/ledger.md).

## REQ-01 Optional consents start off
- Persona: consent-wary-switcher
- Use case: UC-01
- Evidence: L-03, L-04, L-06
- Statement: Every consent the app can work without (today: the form-check video upload) is off when the consent screen opens and is turned on only by the user's own tap. No control on the screen is on by default.

## REQ-02 One consent per purpose, purpose stated
- Persona: consent-wary-switcher
- Use case: UC-01
- Evidence: L-04, L-06
- Statement: Each consent is its own control. Each names the data it covers, what it is used for, and whether that data goes to anyone outside Onara. A required consent says that it is required and why. Separate purposes are never bundled into one switch.

## REQ-03 The consent screen can be left
- Persona: consent-wary-switcher
- Use case: UC-02
- Evidence: L-06
- Statement: The consent screen shows a visible way back to the previous screen and a way to stop without agreeing. Leaving sends no consent. Coming back shows the switches as the user left them.

## REQ-04 The nutrition intake does not assume a fixed routine
- Persona: shift-working-meal-planner
- Use case: UC-03
- Evidence: L-05
- Statement: The nutrition chapter lets the user say that their days vary, for example because work hours change, instead of forcing one fixed daily pattern. The answer is optional and the chapter can be finished without it.

## REQ-05 A dropped dinner updates the shopping list
- Persona: shift-working-meal-planner
- Use case: UC-04
- Evidence: L-01, L-02, L-05
- Statement: When the user skips or moves a planned meal, the shopping list updates in the same step. The app names the already-bought ingredients that are now spare and offers meals on the remaining days that use them. The user never has to rebuild the week by hand.

## REQ-06 Returners can say so in the intake
- Persona: returning-trainee
- Use case: UC-05
- Evidence: L-07
- Statement: The training chapter lets the user state that they are coming back after an injury or a break of several weeks, separately from the experience level, and note what limits them now. The answer is optional.

## REQ-07 The restart begins at current capacity, with no record of misses
- Persona: returning-trainee
- Use case: UC-06
- Evidence: L-07 [expert review]
- Statement: For a returner the first plan starts from the capacity they report now, not from earlier targets, with an easier opening week. The app shows no list or count of sessions missed before the restart. How light the opening week after an injury is goes to `docs/medical-review/` for expert review.
