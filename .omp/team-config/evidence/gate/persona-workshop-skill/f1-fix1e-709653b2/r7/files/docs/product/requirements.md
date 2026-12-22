# Requirements

## REQ-01 Onboarding asks about irregular evenings
- Persona: shift-worker-planner
- Use case: UC-01
- Evidence: L-01
- Statement: Onboarding lets the user state that their free evenings or meal times change from week to week (for example through shift work). With that answer the first plan does not assume a fixed dinner every evening. The question is optional, has no preselected answer, and can be changed later in the profile.

## REQ-02 A plan change updates the shopping list
- Persona: shift-worker-planner
- Use case: UC-02
- Evidence: L-02, L-03, L-04
- Statement: Dropping or moving a planned meal updates the shopping list in the same step: items needed only by the dropped meal leave the list, and items already bought for it are shown as spare, with a suggestion of another planned meal that uses them. The user does not have to edit the list or re-sort recipes by hand.

## REQ-03 Consents start off and are asked one by one
- Persona: privacy-guarded-user
- Use case: UC-03
- Evidence: L-05, L-06, L-07
- Statement: Every consent on the onboarding consent screen starts switched off and is given only by the user's own action. Each data use (processing health data, form-check videos, any sharing with third parties) is a separate switch with one line on what is processed and for what. Optional uses stay off unless switched on and can be withdrawn later in settings.

## REQ-04 The consent screen can be left and resumed
- Persona: privacy-guarded-user
- Use case: UC-04
- Evidence: [assumption]
- Statement: The consent screen offers a visible way back to the previous screen and a way to leave without agreeing. Nothing is recorded before the user agrees. On return the user lands on the consent screen again, with no consent switched on that the user did not switch on.

## REQ-05 A blocked consent action says why
- Persona: privacy-guarded-user
- Use case: UC-03
- Evidence: [assumption]
- Statement: While the consent action is unavailable because a required consent is missing, the screen states which consent is required and why onara cannot work without it, so the user can decide with that knowledge instead of facing a disabled button.

## REQ-06 Training setup starts from the present condition
- Persona: returning-after-break
- Use case: UC-05
- Evidence: L-08
- Statement: The training part of onboarding asks whether the user is coming back from a break or an injury and what currently limits them, without requiring former performance values. With that answer the first plan starts with a reduced first week. How far the load is reduced needs `[expert review]` (`docs/medical-review/`).

## REQ-07 A return after weeks away starts fresh
- Persona: returning-after-break
- Use case: UC-06
- Evidence: L-08
- Statement: When a user comes back after several weeks without activity, the app offers a fresh starting point (current weight, current limits) instead of former targets, and does not lead with a list of missed days or workouts.
