# Requirements

Each requirement names the use case and persona it serves and the evidence it rests on. The `Statement` is what a design and a walkthrough are measured against.

## REQ-01 Optional consents start off and stand alone
- Persona: privacy-first-early-adopter
- Use case: UC-01
- Evidence: L-01, L-02, L-06
- Statement: Every consent the service does not strictly need starts switched off and is enabled only by the user's own action. Each consent is a separate switch with its own sentence saying what it allows; none is bundled with another consent or with the terms. Continuing never depends on an optional consent, and nothing on the screen urges the user to grant one.

## REQ-02 Required processing is explained before it is granted
- Persona: privacy-first-early-adopter
- Use case: UC-01, UC-02
- Evidence: L-06
- Statement: Before the user switches anything, the consent screen says which health data is processed, for what purpose, whether any of it goes to third parties, and that it is not used for advertising. Required consents are marked as required, with one sentence on why the app cannot work without them, so a required switch is not mistaken for a sharing consent.

## REQ-03 A way back from the consent screen
- Persona: privacy-first-early-adopter
- Use case: UC-02
- Evidence: L-06
- Statement: The consent screen has a visible way back to the previous screen, and the user can leave onboarding there without granting anything. Nothing is recorded before the user confirms. Opening the terms or the privacy policy and returning keeps every switch as it was.

## REQ-04 Withdrawal is named where consent is given
- Persona: privacy-first-early-adopter
- Use case: UC-01
- Evidence: [assumption]
- Statement: The consent screen says where each consent can be withdrawn later, and that withdrawing an optional consent does not end the account or delete the user's plans.

## REQ-05 Meals and activity fit irregular weeks
- Persona: shift-working-weekly-planner
- Use case: UC-03
- Evidence: L-05
- Statement: The nutrition chapter does not present meals per day and activity level as one fixed value for every day. It either lets the user say that they vary (a typical value plus "varies by day", or a range) or states next to the fields that single days can be changed later. Defaults are visible as pre-selections the user can change.

## REQ-06 Setup does not promise a rigid plan
- Persona: shift-working-weekly-planner
- Use case: UC-04
- Evidence: L-03, L-04, L-05
- Statement: Onboarding copy does not frame the coming plan as a schedule the user has to keep. Where it describes what happens after setup, it says how a skipped or moved meal is handled, including the groceries already bought, and it claims only what the app does.

## REQ-07 Training intake starts from present condition
- Persona: returner-after-injury
- Use case: UC-05
- Evidence: L-07
- Statement: The training chapter asks for the user's present state, not their best past level: it offers a way to say they are returning after a break, and its defaults (experience, days per week) read as suggestions to lower, not as an assumed level. Choosing a lower experience than before carries no wording of downgrade.

## REQ-08 Limitations are recorded without medical promises
- Persona: returner-after-injury
- Use case: UC-06
- Evidence: L-07, [expert review]
- Statement: The field for injuries and limitations says what the plan does with the entry and that onara does not replace medical advice. Its copy makes no promise that training with the entered limitation is safe. Any guidance text added there is reviewed in `docs/medical-review/`.

## REQ-09 No failure framing
- Persona: returner-after-injury
- Use case: UC-05
- Evidence: L-07
- Statement: Onboarding copy about goals, experience and history uses no language of loss, falling behind or failure. A break is presented as a starting point, and no screen compares the user with an earlier level.

## REQ-10 An interrupted setup resumes where it stopped
- Persona: shift-working-weekly-planner
- Use case: UC-07
- Evidence: [assumption]
- Statement: Onboarding interrupted at any chapter reopens on that chapter with every entered value kept, hours later and after the app was closed. The screen shows where the user is in the setup and how much is left.
