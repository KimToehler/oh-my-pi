# Who we design for

Sources: [personas/](personas/), [use-cases.md](use-cases.md), [requirements.md](requirements.md), [research/ledger.md](research/ledger.md).

## Shift-work meal planner
- Context: work schedule changes midweek at short notice, so planned dinners drop out; plans a week of dinners and shops from one list (L-01, L-02).
- Top tasks: set up nutrition without promising a fixed routine (UC-01); move or drop a dinner and have the grocery list follow (UC-02); see what bought food is left over (UC-03).
- States to cover: empty (first week, no plan yet), error (the change to plan and list fails to save), cancel (starts moving a meal and backs out), re-entry (comes back after a shift to a plan that changed).
- Trust triggers: the grocery list updates itself after every change (L-03).
- Distrust triggers: having to re-sort recipes by hand; a plan that only works if every meal happens (L-01).
- Copy tone: matter-of-fact; a dropped meal is normal [assumption].
- Anti-goals: manual rework after each change; fixed meal times (L-01).

## Privacy-cautious user
- Context: has rejected a nutrition app over data sharing that was enabled without asking; judges the app by its consent step (L-04, L-05, L-06).
- Top tasks: finish onboarding with only the chosen data uses enabled (UC-04); decide each optional data use on its own (UC-05).
- States to cover: empty (consent screen before any switch is touched), error (consent request fails, switches must stay as set), cancel (goes back from the consent screen), re-entry (reopens the app mid-onboarding and finds the consent state as left).
- Trust triggers: every optional use starts off; each use asked for on its own (L-04, L-06).
- Distrust triggers: anything pre-enabled; one switch covering several uses (L-04, L-05).
- Copy tone: plain statement of which data, for what, by whom; no persuasion [assumption].
- Anti-goals: pre-enabled sharing; bundled consents (L-04, L-05).

## Returning after a break
- Context: lost weeks of training to an injury or a gap; the restart feels harder than the first start (L-07).
- Top tasks: set up training as a restart (UC-06); come back after weeks away (UC-07).
- States to cover: empty (no training history in Onara yet), error (saving the restart choice fails), cancel (leaves the training chapter half filled), re-entry (opens the app after weeks without activity).
- Trust triggers: targets adjusted to the restart without being asked (L-07).
- Distrust triggers: earlier targets carried over; missed sessions shown as failures (L-07).
- Copy tone: no blame for the time off (L-07).
- Anti-goals: unchanged earlier targets; a record of failure (L-07).
