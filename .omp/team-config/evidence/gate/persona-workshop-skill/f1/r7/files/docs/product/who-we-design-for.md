# Who we design for

Cards: `docs/product/personas/`. Requirements: [requirements.md](requirements.md).

## Rota meal planner
- Context: plans the week's dinners for a household; shift rota changes midweek, so evenings drop out at short notice (L-01).
- Top tasks: describe an irregular week in onboarding (UC-01); move or drop a dinner (UC-02); keep the shopping list in step and use up surplus (UC-03).
- States to cover: empty (first week, no plan yet), error (plan update fails after a dinner is dropped), cancel (starts to move a dinner and backs out), re-entry (comes back after a late shift to a plan that changed).
- Trust triggers: the shopping list follows a plan change on its own (L-01, L-02).
- Distrust triggers: a plan that only works if every evening goes as planned; stale list items (L-01).
- Copy tone: practical and short, no reproach for a skipped meal ([assumption]).
- Anti-goals: re-sorting recipes by hand; a fixed daily schedule as the price of a plan (L-01).

## Consent-wary switcher
- Context: has left a nutrition app over pre-ticked data sharing; picks Onara to keep health data private (L-04, L-05).
- Top tasks: give the required consent and leave optional sharing off (UC-04); step back out of the consent screen (UC-05); withdraw an optional consent later (UC-06).
- States to cover: empty (consent screen with nothing switched on), error (consent fails to save), cancel (goes back from the consent screen without agreeing), re-entry (returns to onboarding later and finds nothing pre-set).
- Trust triggers: sharing asked separately and off until switched on; a visible way back; what is shared with whom named plainly (L-04, L-05).
- Distrust triggers: any pre-ticked option; a screen that can only be left forward (L-04, L-05).
- Copy tone: plain statements of what happens with the data, no persuasion ([assumption]).
- Anti-goals: default-on sharing; forward-only consent (L-04).

## Comeback after injury
- Context: lost weeks of training to an injury or a break; finds restarting harder than starting (L-06).
- Top tasks: record the injury and the break in onboarding (UC-07); start with a gentle first week (UC-08); return after missed weeks without a record of misses (UC-09).
- States to cover: empty (no training history yet), error (plan cannot be built until medical clearance is answered), cancel (starts describing the injury and backs out), re-entry (returns after further missed weeks).
- Trust triggers: the app asks about the current state and sets old targets aside (L-06).
- Distrust triggers: old targets and red marks for missed sessions (L-06).
- Copy tone: encouraging without blame (L-06).
- Anti-goals: being measured against pre-injury targets; a record of missed sessions (L-06).
