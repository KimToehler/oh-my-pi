# Who we design for

Cards: `docs/product/personas/`. Evidence: `docs/product/research/ledger.md`.

## Shift-working meal planner
- Context: cooks dinners from a weekly plan and shops from its list; shifts that change within the week drop planned dinners (L-07).
- Top tasks: drop or move a dinner (UC-01); use up what was bought for it (UC-02); shop from a list that follows the change (UC-03); decide on data sharing (UC-04).
- States to cover: empty (no plan for this week yet), error (the shopping list could not be updated after a change and says so), cancel (leaves a move or drop before confirming; plan and list unchanged), re-entry (returns to a partly ticked list after the plan changed).
- Trust triggers: the list follows a plan change at once; data sharing off until she enables it.
- Distrust triggers: the list still asks for ingredients of a dropped dinner; data sharing enabled without her choosing it.
- Copy tone: plain and practical; a dropped dinner is normal, not a failure [assumption].
- Anti-goals: rearranging recipes manually whenever the plan changes; data sharing switched on for her.

## Returning after a break
- Context: comes back following an injury or weeks without training and finds the return harder than the first start (L-10).
- Top tasks: restart with a lighter first week (UC-05); set targets for now (UC-06); decide on data sharing (UC-04).
- States to cover: empty (targets reset, nothing logged yet since the return), error (the restart plan cannot be built and the previous plan does not silently come back), cancel (leaves the restart halfway; previous plan unchanged, no misses shown), re-entry (first app open after the gap).
- Trust triggers: a plan fitted to the present; the gap is not held against them.
- Distrust triggers: earlier targets and days marked as failed on the first screens; data sharing enabled without their choosing.
- Copy tone: no blame for the weeks away.
- Anti-goals: being confronted with the old plan; guessing a safe load after an injury (decided by expert review, `docs/medical-review/`).
