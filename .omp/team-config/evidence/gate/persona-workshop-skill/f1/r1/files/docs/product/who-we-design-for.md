# Who we design for

Personas: `docs/product/personas/`. Use cases: `docs/product/use-cases.md`. Requirements: `docs/product/requirements.md`. Evidence: `docs/product/research/ledger.md`.

## Privacy-first tracker
- Context: logs weight and meals, treats that data as private, has left a health app over data sharing before.
- Top tasks: decide on data sharing (UC-01); leave the consent screen without agreeing (UC-02).
- States to cover: empty (first start, no consent given yet), error (saving a consent choice fails), cancel (leaves the consent screen without agreeing), re-entry (returns to settings later to review what is shared).
- Trust triggers: sharing starts off and is asked for on its own; the screen names what is shared and with whom.
- Distrust triggers: a pre-ticked sharing box; a consent screen with no way out.
- Copy tone: plain statements of what is shared with whom, no persuasion to opt in.
- Anti-goals: data passed to partners by default; being held on a consent screen.

## Shift-work meal planner
- Context: cooks from a weekly plan, shops once from its list, works shifts or a rota that changes midweek.
- Top tasks: drop or move a dinner (UC-03); cook the leftovers (UC-04); shop from a list that follows the plan (UC-05).
- States to cover: empty (no plan for this week yet), error (the change cannot be saved, offline), cancel (starts dropping a meal and backs out, nothing changes), re-entry (opens the app after a shift with the plan changed since shopping).
- Trust triggers: the shopping list follows each change; leftovers are named.
- Distrust triggers: a list that still asks for ingredients of dropped meals; a new plan that ignores the fridge.
- Copy tone: practical and short; a missed meal is normal, not a failure.
- Anti-goals: re-sorting recipes by hand; buying for meals that were dropped.

## Comeback restarter
- Context: used the app before, lost weeks to an injury or to life, finds the restart harder than the first start.
- Top tasks: restart after weeks away (UC-06); restart training after an injury (UC-07).
- States to cover: empty (no activity for weeks, nothing current), error (the new plan cannot be built, the health check blocks), cancel (opens the restart and leaves it, old plan stays untouched), re-entry (comes back again after a second gap).
- Trust triggers: the app sets the gap aside and asks where they stand today.
- Distrust triggers: old targets shown as overdue; a run of red misses.
- Copy tone: welcoming, no count of what was missed.
- Anti-goals: old targets and misses on return; a first week as hard as before the break.
