# Requirements

## REQ-01 Optional consents start off and are asked one by one
- Persona: privacy-first-early-adopter
- Use case: UC-03
- Evidence: L-02, L-03, L-05
- Statement: Every consent not needed to use Onara (today: uploading form-check videos) starts switched off and is granted only by the user's own action, each with its own switch that says what it covers. Required consents (processing health data; terms and privacy policy) are marked as required and say in one plain sentence why Onara needs them. No consent passes data to a third party unless it is asked as its own question and switched on by the user. Terms and privacy policy can be read from the consent screen before agreeing, and the user can withdraw an optional consent later in settings [assumption].

## REQ-02 A way back from the consent screen
- Persona: privacy-first-early-adopter
- Use case: UC-04
- Evidence: [assumption]
- Statement: The consent screen offers a visible Back to the previous intro screen. Leaving it without agreeing stores no consent, and a user who comes back later lands on the consent screen with every switch still off.

## REQ-03 The nutrition intake does not presume a fixed daily routine
- Persona: shift-worker-weekly-planner
- Use case: UC-01
- Evidence: L-04, [assumption]
- Statement: The nutrition chapter lets the user say that their days differ (for example rotating shifts) instead of only one fixed number of meals per day, and no onboarding copy promises a plan that depends on a fixed daily schedule. A user who says their days differ is told that single meals can be moved or skipped later and the plan adapts.

## REQ-04 A changed plan updates the shopping list
- Persona: shift-worker-weekly-planner
- Use case: UC-02
- Evidence: L-01, L-04
- Statement: When the user cancels or moves a planned meal, the remaining days stay as planned, the shopping list removes or keeps that meal's ingredients to match, and items already bought for it are shown as spare, with meals later in the week that could use them. The user does not have to re-plan anything by hand.

## REQ-05 The training intake starts from the user's present level
- Persona: returning-after-injury
- Use case: UC-05
- Evidence: L-06
- Statement: The training chapter lets the user record a recent injury or break (health constraints) and set experience and days per week for where they are now. Its defaults do not presume someone training regularly at an intermediate level (today the defaults are intermediate and 4 days per week [assumption: from `openspec/specs/app-onboarding/spec.md`]). The chapter says what the health information is used for and that it is no substitute for medical advice. Which exercises suit a given injury is `[expert review]` (`docs/medical-review/`).

## REQ-06 Re-entry after a break starts fresh
- Persona: returning-after-injury
- Use case: UC-06
- Evidence: L-06
- Statement: A user who returns after weeks without activity is offered a fresh start: no list of missed sessions or meals, first-week targets below the earlier ones until the user confirms otherwise, and a short prompt to update their profile (constraints, days per week). How fast targets rise again is `[expert review]` (`docs/medical-review/`).
