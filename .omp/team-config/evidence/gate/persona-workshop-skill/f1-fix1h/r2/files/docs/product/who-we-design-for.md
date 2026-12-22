# Who we design for

The personas rest on synthetic sources ([research/stock-take.md](research/stock-take.md)) and stand in for real users until real research replaces them. Entries marked `[assumption]` have no source.

## Weight-loss beginner with irregular days
- Context: plans the week, but evenings drop out or move (L-07); new to structured nutrition, wants to lose weight [assumption].
- Top tasks: skip or move a meal and keep the week (UC-01); choose a dietary approach, with a safe path when diabetes is involved (UC-06).
- States to cover: empty (first week, no plan yet), error (a meal change could not be saved), cancel (starts moving a meal and backs out), re-entry (opens the app after a skipped dinner) [assumption].
- Trust triggers: data sharing starts switched off (L-06, L-09).
- Distrust triggers: a preselected sharing consent (L-05, L-09); one cancelled meal that upsets the whole week (L-07).
- Copy tone: practical, no blame [assumption].
- Anti-goals: regenerating the week without being asked (L-07); health promises about low-carb diets (L-03, L-04) [expert review].

## Household cook
- Context: runs the weekly plan and the shopping for a household (L-01, L-02); sorts out groceries by hand after a change (L-08).
- Top tasks: get a list that matches the changed plan (UC-02); cook with the leftovers (UC-03).
- States to cover: empty (plan without a list), error (list could not be updated, old list still usable), cancel (rejects the suggested list changes), re-entry (plan changed after part of the shopping was done) [assumption].
- Trust triggers: the list visibly reflects the latest plan (L-02).
- Distrust triggers: groceries for meals that were dropped (L-08).
- Copy tone: short and concrete, with ingredient, amount and day [assumption].
- Anti-goals: comparing plan and list by hand (L-08).

## Returning after a break or injury
- Context: comes back after a longer interruption or an injury, with less ability than the earlier plan expects (L-10).
- Top tasks: return with an easier first week (UC-04); decide on sharing health data (UC-05).
- States to cover: empty (no current plan after the break), error (the health check could not finish), cancel (leaves the health questions halfway), re-entry (first start after several weeks) [assumption].
- Trust triggers: the plan starts from today's state (L-10); data sharing starts switched off (L-06, L-09).
- Distrust triggers: being measured against the old schedule (L-10); a preselected sharing consent (L-05, L-09).
- Copy tone: calm and forward-looking [assumption].
- Anti-goals: a backlog of missed sessions (L-10).
