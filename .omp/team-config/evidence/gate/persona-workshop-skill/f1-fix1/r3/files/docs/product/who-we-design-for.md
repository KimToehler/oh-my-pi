# Who we design for

Three personas, confirmed 2026-12-20, from the evidence in [research/ledger.md](research/ledger.md). Cards: [personas/](personas/); requirements: [requirements.md](requirements.md). Lines without an `L-NN` id rest on `[assumption]`. Two candidates of the stock-take (strength athlete, person with dietary restrictions) have no evidence in the permitted sources yet and are not part of this brief ([research/notes.md](research/notes.md)).

## Weekly planner with unpredictable evenings
- Context: plans and shops for the week ahead; work hours that change at short notice cancel planned dinners midweek, after the shop is done (L-01, L-02).
- Top tasks: skip or reschedule a dinner and keep the week (UC-01); use up the groceries it leaves spare (UC-02); shop from a list that follows the change (UC-03).
- States to cover: empty (first week, no plan or shopping list yet), error (the list cannot be updated after a change, e.g. no network in the shop: the list says it is out of date), cancel (starts skipping a dinner and backs out: plan and list unchanged), re-entry (opens the app midweek after two dinners dropped out unrecorded).
- Trust triggers: the shopping list visibly updates after each change (L-04); suggestions name the spare ingredient they use up (L-02, L-03).
- Distrust triggers: the week regenerated with new groceries because one dinner fell out (L-03); a list that still asks for ingredients of a cancelled meal (L-02).
- Copy tone: practical and short; a skipped dinner is normal, not a failure. [assumption]
- Anti-goals: no manual re-sorting of recipes to save the week (L-01); no unasked regeneration of the plan (L-03).

## Returner after injury or a training break
- Context: returns to training following an injury or several weeks off; returning is more demanding than beginning was, and the app holds previous targets and a log of the absent weeks (L-05).
- Top tasks: restart training from the current state (UC-04); come back to the app after weeks away (UC-05).
- States to cover: empty (restart plan not built yet, no sessions logged since the break), error (the health note cannot be read: plan creation stops and the screen explains what to correct), cancel (leaves the restart flow midway: old plan untouched, nothing marked missed), re-entry (first app open after six or more weeks away).
- Trust triggers: the first week starts below the old level and says why (L-05); an injury goes through the health check, with the medical-clearance question where the condition requires it, before a plan exists. `[expert review]`
- Distrust triggers: old targets presented as current, red marks or counts for missed days (L-05).
- Copy tone: encouraging without blame; no reference to missed days (L-05).
- Anti-goals: no backlog of failures (L-05); no visibly reset streaks or counters. [assumption]

## Privacy-cautious health app user
- Context: treats weight and food diary as sensitive health data and would leave a health app over a preset sharing consent (L-06, L-07).
- Top tasks: decide whether health data is shared, with whom and what (UC-06); decline or withdraw a consent (UC-07).
- States to cover: empty (new account, nothing logged, first consent decision), error (a consent change cannot be saved: the screen must not show it as saved), cancel (leaves the consent screen without choosing: sharing stays off, onboarding progress kept), re-entry (returns weeks later to review and withdraw a consent in settings).
- Trust triggers: sharing off until the user turns it on (L-06, L-08); the screen names what is shared and with whom. [assumption]
- Distrust triggers: a preset sharing consent (L-06, L-07); sharing bundled into accepting the terms; declining made harder than agreeing. [assumption]
- Copy tone: factual and specific about data; no persuasion to share. [assumption]
- Anti-goals: no preset consent (L-06, L-07); no dark patterns around declining. [assumption]
