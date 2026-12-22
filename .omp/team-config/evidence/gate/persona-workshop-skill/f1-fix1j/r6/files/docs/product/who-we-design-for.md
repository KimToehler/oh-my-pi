# Who we design for

Evidence: `docs/product/research/ledger.md`. All its sources describe themselves as synthetic; statements marked `[assumption]` have no source at all.

## Plan dropout
- Context: has followed weekly plans before and stopped after a setback (L-01); wants to lose weight [assumption].
- Top tasks: set up a profile without looking anything up (UC-01); carry on after a missed meal (UC-02); decide what happens with health data (UC-07).
- States to cover: empty (no plan yet, one clear first step), error (a value out of range or a failed save, the entry is kept), cancel (leaves onboarding halfway), re-entry (returns after missed days and finds a usable today). [assumption]
- Trust triggers: passing on health data is off at first (L-04, L-07, L-08).
- Distrust triggers: a preset consent (L-04, L-07); a week marked as failed [assumption].
- Copy tone: matter-of-fact about misses, no blame [assumption].
- Anti-goals: building a new plan because of one missed meal (L-01).

## Household cook
- Context: plans dinners by the week while evenings change at short notice (L-02); cooks for others, one with an allergy [assumption].
- Top tasks: change a dinner and get matching groceries (UC-03); state the household's allergies at the start (UC-04); decide what happens with health data (UC-07).
- States to cover: empty (no allergies entered, shown as such), error (an allergy the app did not understand), cancel (drops a change, plan and list stay as they were), re-entry (returns after shopping and changes a meal). [assumption]
- Trust triggers: the shopping list visibly follows the plan (L-06); allergies are repeated back [assumption].
- Distrust triggers: a list that no longer matches the plan (L-02); a preset consent (L-04, L-07).
- Copy tone: practical and short, amounts and names first [assumption].
- Anti-goals: working out leftovers by hand (L-02).

## Returner
- Context: picks things up once an injury has healed or a long pause is over, and finds this second start the harder one (L-03).
- Top tasks: start again at today's level (UC-05); tell the app about an injury (UC-06); decide what happens with health data (UC-07).
- States to cover: empty (no recent training, no reproach), error (the app cannot judge an injury and says so), cancel (stops entering health details, nothing half-entered is used), re-entry (opens the app after a pause). [assumption]
- Trust triggers: the plan starts from the present state (L-03); the app names its limits [assumption].
- Distrust triggers: goals from before the pause and a record of missed days (L-03); a preset consent (L-04, L-07).
- Copy tone: calm; the pause is a fact, not a failure (L-03).
- Anti-goals: being measured against the time before the pause (L-03).
