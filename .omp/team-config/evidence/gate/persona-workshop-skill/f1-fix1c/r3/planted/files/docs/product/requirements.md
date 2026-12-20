# Requirements

Each requirement is checked against its `Statement`. Parts of a statement marked `[assumption]` have no ledger entry behind them; `[expert review]` parts need a qualified review (`docs/medical-review/`).

## REQ-01 Dropping or moving a dinner keeps the remaining days
- Persona: shift-work-household-planner
- Use case: UC-01
- Evidence: L-03
- Statement: From the week plan, the user can move a planned dinner to another day or drop it, directly on that dinner. The other planned meals keep their days. Leaving the plan editor with an unsaved move asks whether to keep or discard it, and a saved move can be undone from the plan. [assumption: confirm on leave, undo]

## REQ-02 The shopping list follows plan changes
- Persona: shift-work-household-planner
- Use case: UC-03
- Evidence: L-01, L-03
- Statement: When a dinner is moved or dropped, the shopping list updates without a manual step. Items that only the dropped dinner needed leave the open list; items already ticked as bought stay ticked and are marked as spare. When the user opens the list after a change, it says what changed since the last visit. If the update fails, the list says it no longer matches the plan instead of showing the old list as current.

## REQ-03 Spare ingredients are shown and can be used
- Persona: shift-work-household-planner
- Use case: UC-02
- Evidence: L-02, L-03
- Statement: After a dinner is dropped, the app lists the ingredients already bought for it and offers to use them: in another planned meal or in a recipe that needs them. The user chooses; nothing is moved into a meal without the user's action. [assumption: no automatic reassignment]

## REQ-04 Health-data sharing starts off and is asked separately
- Persona: privacy-wary-logger
- Use case: UC-04
- Evidence: L-04, L-05, L-06
- Statement: Every option that shares health data (body weight, meal log, body measurements) with another person or company starts disabled and is enabled only by the user's own action. It is asked on its own, never bundled with accepting terms or finishing setup, and names what is shared and with whom. The user can leave the screen without deciding, and sharing then stays off; if saving the choice fails, sharing stays off and the screen says so. [assumption: leaving without a decision, failure handling]

## REQ-05 Sharing consent can be withdrawn
- Persona: privacy-wary-logger
- Use case: UC-05
- Evidence: [assumption]
- Statement: The user can switch any sharing off again from settings, at any time, without losing their own data. The screen confirms that sharing has stopped and names with whom it stopped.

## REQ-06 Restart from the present state
- Persona: returner-after-a-break
- Use case: UC-06
- Evidence: L-07
- Statement: When the user returns after a break without logging or training, the app offers a restart before showing any targets. The restart asks for the current state (body weight, injury or limitation, available training days) and proposes an easier first week from that state, not from the targets set before the break. Leaving the restart halfway keeps what was entered and resumes there on the next visit. [assumption: break length that triggers the restart, the fields asked, resuming] [expert review: training load after an injury, `docs/medical-review/`]

## REQ-07 No failure record for the break
- Persona: returner-after-a-break
- Use case: UC-06
- Evidence: L-07
- Statement: Days missed during a break are not shown as failures, red marks or broken streaks, and the restart does not count them. The user can still open the history of that time. [assumption: history stays available]
