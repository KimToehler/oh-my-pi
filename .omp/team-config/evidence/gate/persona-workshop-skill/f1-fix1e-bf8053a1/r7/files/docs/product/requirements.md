# Requirements

Use cases: [use-cases.md](use-cases.md). Evidence: [research/ledger.md](research/ledger.md).

## REQ-01 A skipped or moved meal keeps plan and shopping list current
- Persona: shift-worker-meal-planner
- Use case: UC-01
- Evidence: L-01, L-02, L-03
- Statement: Marking a planned meal as skipped, or moving it to another day, is one action from the day view. In the same step the shopping list removes or moves that meal's ingredients, and the plan points out ingredients already bought for it, with a way to use them (for example a suggested recipe). The other days keep their meals; the app does not re-plan the remaining days unless the user asks for it.

## REQ-02 Onboarding says that plans cope with changed days
- Persona: shift-worker-meal-planner
- Use case: UC-02
- Evidence: L-01, [assumption]
- Statement: Before the intake finishes (in the nutrition chapter or on the finish screen), one sentence tells the user that a meal can later be skipped or moved and that the shopping list follows. Nothing in the intake suggests that the plan only works when followed day by day. That this sentence keeps people on their plan is an assumption.

## REQ-03 Consents are asked one by one and start off
- Persona: privacy-cautious-user
- Use case: UC-03
- Evidence: L-04, L-05, L-06
- Statement: The consent screen shows each consent as its own switch. Every switch starts off, the optional form-check video upload included, and only the user's own tap turns one on. Required switches are marked as required and say in one line why the app needs them. Each switch says in one line which data it covers and who receives it; for the form-check video, that a vision model analyses the recorded video. Leaving the optional switch off never blocks onboarding.

## REQ-04 The consent screen can be left without agreeing
- Persona: privacy-cautious-user
- Use case: UC-04
- Evidence: [assumption]
- Statement: The consent screen offers a visible way back to the previous screen and a way to stop without consenting (for example "Not now", which ends the session without recording a consent). Neither sends a consent request. A user who stops and comes back later sees the consent screen again with every switch off.

## REQ-05 Training intake starts from the user's present condition
- Persona: returner-after-break
- Use case: UC-05
- Evidence: L-07, [expert review]
- Statement: The training chapter lets the user state, next to the experience level, that they are returning after a break or an injury. The health-constraints field says what to enter there (the injury, the affected area, what a doctor or physiotherapist has allowed) with an example. For a returner, the first plan week starts below the volume the experience level alone would give; how far below is for expert review in `docs/medical-review/`. The chapter does not ask for the user's level before the break.

## REQ-06 Coming back after weeks away shows no tally of misses
- Persona: returner-after-break
- Use case: UC-06
- Evidence: L-07, [assumption]
- Statement: When a user opens the app after a gap without logged meals or sessions (two weeks or more; the threshold is an assumption), the first screen offers to start again from today and to adjust targets and plan to their present state. Until the user has chosen, it shows no count or list of missed sessions or meals and no targets from before the gap; the history stays reachable under progress.
