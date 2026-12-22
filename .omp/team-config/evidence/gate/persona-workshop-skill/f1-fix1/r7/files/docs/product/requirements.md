# Requirements

Use cases: [use-cases.md](use-cases.md). Evidence: [research/ledger.md](research/ledger.md). Claims marked `[expert review]` go through `docs/medical-review/` before they ship.

## REQ-01 Optional consents start switched off
- Persona: privacy-minded-early-adopter
- Use case: UC-01
- Evidence: L-03, L-04, L-06
- Statement: Every optional consent on the onboarding consent screen (form-check video analysis, and any sharing with other people or services) starts switched off and turns on only through the user's own action. Required and optional consents are separate rows, and confirming the screen never switches an optional consent on.

## REQ-02 Each consent says what it covers and who receives it
- Persona: privacy-minded-early-adopter
- Use case: UC-01
- Evidence: L-06, [assumption]
- Statement: Each consent row names the data it covers and every recipient outside the user's own account that receives it, in plain words next to the switch. A row that passes no data to anyone else says so.

## REQ-03 A way back from the consent screen
- Persona: privacy-minded-early-adopter
- Use case: UC-02
- Evidence: L-06
- Statement: The consent screen shows a visible control back to the previous screen; system back alone does not count. Going back or leaving the app from this screen records no consent, and on return the switches show the state the user left them in.

## REQ-04 Consents can be changed later
- Persona: privacy-minded-early-adopter
- Use case: UC-03
- Evidence: [assumption]
- Statement: Every optional consent given in onboarding can be switched off later from the profile or settings, and the consent screen tells the user where. Withdrawing an optional consent keeps the user's other data.

## REQ-05 Onboarding asks how regular the week is
- Persona: irregular-hours-planner
- Use case: UC-04
- Evidence: L-05, [assumption]
- Statement: The nutrition chapter offers an optional question whether the user's evenings vary (for example shifts or a changing roster) and on which days they usually cook. The question can be skipped and changed later in the profile; a user who says the evenings vary gets a first plan that does not assume a cooked dinner every evening.

## REQ-06 Cancelling a meal corrects the shopping list
- Persona: irregular-hours-planner
- Use case: UC-05
- Evidence: L-01, L-02, L-05
- Statement: When a planned meal is skipped, removed or moved, the shopping list changes in the same action: ingredients needed only by that meal leave the list or are marked as not needed, and items already ticked as bought stay recorded. The remaining meals keep their days, and the user does not have to rearrange anything manually.

## REQ-07 Spare ingredients are shown after a change
- Persona: irregular-hours-planner
- Use case: UC-06
- Evidence: L-05
- Statement: After a meal is cancelled, the app lists the ingredients that became spare, separating those already bought, and offers to use them in a later meal this week. When nothing is spare, it says so.

## REQ-08 Onboarding asks about the present condition
- Persona: returning-after-a-break
- Use case: UC-07
- Evidence: L-07, [expert review]
- Statement: The training chapter asks how long ago the user last trained regularly and whether a current injury or limitation applies, with plain choices and optional free text. A user returning after a break or with an injury gets a first plan that starts below their stated experience level. How the plan handles an injury is reviewed in `docs/medical-review/` before it ships, and the screen says that Onara does not replace medical advice.

## REQ-09 A light first week for returning users
- Persona: returning-after-a-break
- Use case: UC-08
- Evidence: L-07, [expert review]
- Statement: The first week after onboarding for a returning user is lighter than a regular week of the same plan, the plan says so, and the user can raise it. The amount of reduction is reviewed in `docs/medical-review/`.

## REQ-10 Re-entry without a backlog
- Persona: returning-after-a-break
- Use case: UC-09
- Evidence: L-07
- Statement: A user who comes back after weeks without logging sees no list of missed sessions or meals and no red markers. The app offers to restart from today with a light first week (REQ-09), and earlier goals appear only when the user asks for them.
