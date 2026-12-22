# Requirements

Each `Statement` is what a design and a walkthrough are checked against. Use cases: [use-cases.md](use-cases.md). Evidence ids: [research/ledger.md](research/ledger.md).

## REQ-01 A skipped dinner leaves the remaining days intact
- Persona: weekly-planner
- Use case: UC-01
- Evidence: L-01; undo: [assumption]
- Statement: The user can mark a planned meal as skipped, or move it to another day, in one action from the day view of the meal plan. Every other meal of the week stays as planned; the app does not discard or regenerate the week. The change can be undone until the end of that day.

## REQ-02 Spare groceries are shown and used first
- Persona: weekly-planner
- Use case: UC-02
- Evidence: L-02, L-03
- Statement: After a meal is skipped, the app lists the ingredients of that meal that were already checked off on the shopping list, fresh produce first. Any replacement or rearrangement it offers uses those spare ingredients before adding new groceries, and says which spare ingredient each suggestion uses up. The app never replaces the remaining days with new recipes unasked.

## REQ-03 The shopping list follows every plan change
- Persona: weekly-planner
- Use case: UC-03
- Evidence: L-02, L-04
- Statement: When a meal is skipped, moved or replaced, open shopping-list items needed only by that meal are removed, and quantities shared with other meals are reduced accordingly. Items already checked off stay checked off. The list shows what changed since the last visit until the user has seen it.

## REQ-04 Restart from the current state
- Persona: returner
- Use case: UC-04
- Evidence: L-05; training load after an injury: [expert review] (`docs/medical-review/`)
- Statement: When the user has not logged training for several weeks, or reports a new injury, the app offers to build a restart plan from the user's current state instead of continuing the old plan. The first week of the restart plan is lighter than the old plan's last week, and the plan says so in one sentence. A reported injury goes through the existing health check of the training plan flow, which asks for medical clearance where the condition requires it, before any plan is built.

## REQ-05 No backlog after time away
- Persona: returner
- Use case: UC-05
- Evidence: L-05; history kept in progress view: [assumption]
- Statement: When the user opens the app after a gap of several weeks, the first screen does not show the missed sessions or meals as failures (no red marks, no count of misses) and does not present the old targets as current. It asks whether to restart from today or continue the old plan. Past entries remain available in the progress history.

## REQ-06 Health-data sharing is opt-in
- Persona: privacy-cautious-user
- Use case: UC-06
- Evidence: L-06, L-07, L-08; naming recipient and data, separate from the terms: [assumption]
- Statement: Every way health data can be shared (weight, measurements, meal log, health notes, progress photos) with anyone other than the user starts switched off and is only switched on by the user's own action. The consent is asked on its own, never bundled into accepting the terms, and the screen names what is shared and with whom before the user decides.

## REQ-07 Declining and withdrawing a consent
- Persona: privacy-cautious-user
- Use case: UC-07
- Evidence: [assumption]
- Statement: A consent screen can be left without agreeing, with the same effort as agreeing, and leaving it keeps sharing off without losing onboarding progress. Every consent given can be withdrawn later in the profile's settings; withdrawing stops further sharing at once and does not delete the user's own data.
