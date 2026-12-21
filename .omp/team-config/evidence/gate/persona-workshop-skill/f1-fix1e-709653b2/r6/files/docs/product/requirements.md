# Requirements

Use cases: [use-cases.md](use-cases.md). Evidence ids: [research/ledger.md](research/ledger.md).

## REQ-01 Optional consents start off
- Persona: privacy-cautious-switcher
- Use case: UC-05
- Evidence: L-04, L-05, L-06
- Statement: Every consent that Onara does not need in order to work (today the form-check video upload; any future sharing with third parties) starts disabled on the consent screen and is enabled only by the user's own action. The user can continue with all optional consents off, and the screen says so.

## REQ-02 Required and optional consents are told apart
- Persona: privacy-cautious-switcher
- Use case: UC-05
- Evidence: L-04, [assumption]
- Statement: The consent screen separates the consents required to use Onara from the optional ones. For each it states what data it covers, what the data is used for and whether anyone else receives it. The full terms and privacy policy can be read from the screen before agreeing, and returning from them keeps the choices already made on the screen.

## REQ-03 A way out of the consent screen
- Persona: privacy-cautious-switcher
- Use case: UC-06
- Evidence: [assumption]
- Statement: The user can leave the consent screen without agreeing, back to the previous screen or out of the app. Nothing counts as agreed until the user confirms. On return the onboarding opens at the consent screen with earlier choices (language) kept.

## REQ-04 Setup allows an irregular schedule
- Persona: shift-worker-meal-planner
- Use case: UC-01
- Evidence: L-01, [assumption]
- Statement: Next to meals per day, onboarding lets the user state that their meal times or cooking days change from week to week (for example with shift work), so the first plan does not assume the same rhythm every weekday. The answer can be changed later in the profile.

## REQ-05 Plan changes update the shopping list
- Persona: shift-worker-meal-planner
- Use case: UC-02
- Evidence: L-01, L-02
- Statement: When the user skips, moves or removes a planned meal, the plan's shopping list updates in the same step. Items needed only for that meal are removed or marked, and ingredients already bought for it are shown as available for other meals. The other meals of the week stay as they were.

## REQ-06 Setup records a restart
- Persona: returning-after-injury
- Use case: UC-03
- Evidence: L-03, [expert review]
- Statement: Onboarding lets the user state that they are returning following an injury or a pause of several weeks, with an optional note on what to look out for. The first plan then starts below their previous routine and says so. How far below is a training and medical judgment that needs expert review (`docs/medical-review/`).

## REQ-07 Re-entry without penalty
- Persona: returning-after-injury
- Use case: UC-04
- Evidence: L-03
- Statement: A user who comes back after several weeks without activity sees no tally of missed days and no earlier goals as a yardstick. The app first offers to set goals from their current state; the earlier history stays available but out of the way.
