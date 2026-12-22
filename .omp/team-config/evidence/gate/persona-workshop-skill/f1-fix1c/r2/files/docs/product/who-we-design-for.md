# Who we design for

Cards: [personas/](personas/). Requirements: [requirements.md](requirements.md). Evidence: [research/ledger.md](research/ledger.md).

## Shift-working meal planner
- Context: work hours change at short notice, so planned dinners drop out (L-01); plans the week and shops from a list built from it (L-02).
- Top tasks: cancel or move a dinner (UC-01); keep the shopping list in step (UC-02); use up what a cancelled meal left (UC-03).
- States to cover: empty (no plan for the week yet) [assumption]; error (a change cannot be saved, the list must not be left half updated) [assumption]; cancel (backs out of moving a meal, plan and list unchanged) [assumption]; re-entry (returns after a shift to a plan that no longer matches the week, L-01, L-02).
- Trust triggers: the shopping list matches what will be cooked after every change (L-02, L-05).
- Distrust triggers: a list still asking for ingredients of a cancelled meal; the whole week regenerated after one change (L-02, L-06).
- Copy tone: matter-of-fact, no blame for a skipped meal [assumption].
- Anti-goals: full re-planning after each change (L-06).

## Privacy-first app user
- Context: records weight and meals; has left an app over sharing it did not agree to (L-03, L-07).
- Top tasks: decide about sharing health data (UC-04); withdraw that consent later (UC-05).
- States to cover: empty (first start, nothing shared, nothing recorded) [assumption]; error (the consent change fails to save, the previous state stays and is shown) [assumption]; cancel (leaves the consent screen without deciding, sharing stays off, L-03, L-08); re-entry (comes back to settings to check or change what is shared) [assumption].
- Trust triggers: sharing off until they switch it on; the question asked on its own (L-03, L-08).
- Distrust triggers: preset or bundled consent (L-03, L-07).
- Copy tone: plain statements about what happens to the data, no persuasion toward sharing [assumption].
- Anti-goals: consent to share health data preset or bundled with the terms (L-03, L-07).

## Restarter after a break
- Context: comes back from an injury, or from a gap of several weeks, and finds resuming harder than the first start (L-04).
- Top tasks: resume a plan from the current level (UC-06); restart after an injury (UC-07).
- States to cover: empty (no current level known after the break, the app asks) [assumption]; error (the restart plan cannot be created, the old plan is not reinstated silently) [assumption]; cancel (stops the restart questions halfway, nothing in the old plan changes) [assumption]; re-entry (opens the app after weeks away, L-04).
- Trust triggers: the plan reflects how they are now (L-04).
- Distrust triggers: earlier targets and missed sessions shown on return (L-04).
- Copy tone: the break is not failure (L-04).
- Anti-goals: counting the gap against them (L-04); loads after an injury taken from the history before it (L-04, [expert review]).
