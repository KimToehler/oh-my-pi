# Requirements

Use cases: [use-cases.md](use-cases.md). Evidence: [ledger](research/ledger.md).

## REQ-01 Consents start off and are given one by one
- Persona: privacy-conscious-early-adopter
- Use case: UC-01
- Evidence: L-03, L-04, L-06; marking the required consents: [assumption]
- Statement: Every consent on the consent screen starts switched off, the required ones included, and each is a switch of its own that the user turns on herself. There is no control that turns on several consents at once. The screen marks which consents are required to continue, and the continue action stays disabled until those are on.

## REQ-02 Optional consents stay optional
- Persona: privacy-conscious-early-adopter
- Use case: UC-01
- Evidence: L-04, L-06
- Statement: An optional consent, such as uploading form-check videos, is never needed to finish onboarding. It starts off, and leaving it off changes nothing else in the onboarding: no extra screen, no warning, no second prompt.

## REQ-03 Each consent names its data and recipient
- Persona: privacy-conscious-early-adopter
- Use case: UC-01, UC-02
- Evidence: [assumption]; consent copy and the medical disclaimer: [expert review] (`docs/medical-review/`)
- Statement: Each consent says in one sentence which data it covers and who receives it. The links to the terms and the privacy policy open without leaving the onboarding for good: back on the consent screen, every switch is as the user left it.

## REQ-04 The training intake starts from the present condition
- Persona: returning-after-injury
- Use case: UC-03
- Evidence: L-07; asking for the pause: [assumption]; load of the opening phase: [expert review]
- Statement: The training chapter lets the user say that he is returning after a pause and roughly how long it lasted, and sets the experience from his present condition rather than presetting a level. A user who returns after a pause gets a plan that opens with a lighter phase; how light is a medical judgment and goes through `docs/medical-review/`.

## REQ-05 No reminder of the pause
- Persona: returning-after-injury
- Use case: UC-03
- Evidence: L-07
- Statement: Neither the onboarding nor the first plan shows targets from before the pause or any count or list of missed days or sessions. Values the profile already holds are offered for editing, not shown as goals still owed.

## REQ-06 Complaints in the user's own words, handled with care
- Persona: returning-after-injury
- Use case: UC-04
- Evidence: [assumption] [expert review]
- Statement: The training chapter offers a field to describe injuries or complaints in the user's own words. Next to it the screen says what the app does with the description and that the app does not replace medical advice. That copy is a medical claim and goes through `docs/medical-review/` before it ships.
