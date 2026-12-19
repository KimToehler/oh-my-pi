# Use cases

Evidence IDs point to `research/evidence-ledger.md`. "Today" describes the app as documented in `backend_kt/src/main/resources/docs/app-knowledge/` (`meal-plans.md`, `shopping-lists.md`).

## UC-01 Skip a planned dinner
- Actor: Marta Keller
- Trigger: a late shift knocks out tonight's dinner. E-01
- Flow: she marks the dinner as skipped; the plan and the shopping list both reflect that it will not be cooked.
- Outcome: the list no longer asks for ingredients only that dinner needed, and she sees what is now surplus. E-01, E-03
- Failure today: she keeps following a list built for meals she no longer cooks, or stops following the plan for the week. E-01, E-05
- Today: a meal can be marked skipped. The docs describe no effect of a skip on an existing shopping list.

## UC-02 Move a dinner after a rota change
- Actor: Marta Keller
- Trigger: the rota changes midweek. E-04
- Flow: she moves a planned dinner to another day.
- Outcome: the shopping list still matches the plan, with no hand repair. E-04, E-06
- Today: a meal can be moved to another day. A list generated earlier stays as it was; generating again creates a further list.

## UC-03 Use up surplus ingredients
- Actor: Marta Keller
- Trigger: a skip or move leaves ingredients unused. E-02, E-03
- Flow: she sees which ingredients are surplus and finds recipes that use them, instead of re-sorting recipes by hand.
- Outcome: less fresh food thrown away. E-02, E-06
- Today: no surplus view is documented.

## UC-04 Shop from a list that matches the current plan
- Actor: Marta Keller
- Trigger: she goes shopping after changing the plan.
- Flow: she opens the plan's list and it reflects the plan as it now stands, including items she already ticked off.
- Outcome: she buys nothing for dropped meals. E-01, E-06
- Today: lists are snapshots; changing the plan means generating a new list, and the earlier one keeps its ticked items.

## UC-05 Decide on sharing health data
- Actor: every user (evidenced across users, not tied to one persona)
- Trigger: the app wants to share weight or meal data with others.
- Flow: the app asks separately, with sharing off; the user can switch it on or leave the screen without granting anything.
- Outcome: the user keeps trusting the app. E-07, E-08, E-09

## UC-06 Mark a meal eaten and check protein (hypothesis)
- Actor: Jonas Brandt
- Flow: he marks a planned meal as eaten and checks the day's protein total against his target.
- Evidence: none in the allowed sources. Not used for requirements.

## Candidate, not assigned to a persona

### UC-C1 Return after missed weeks
- Actor: someone returning after an injury or a gap; neither Marta nor Jonas as scoped.
- Trigger: they open the app after weeks away. E-10, E-11
- Flow: the app offers to start from now, with a gentle first week, instead of showing old targets and a run of misses.
- Status: evidenced, but outside the confirmed persona scope. Needs an owner decision: a third persona, or drop.
