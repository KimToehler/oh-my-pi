# Who we design for

The cards are in `docs/product/personas/`, and the evidence is in `docs/product/research/ledger.md`. All three personas rest on synthetic fixture sources (`docs/product/research/notes.md`).

## Week planner with changing shifts
- Context: works hours that change at short notice, plans the week's meals ahead and shops from a list; evening meals drop out or move.
- Top tasks: drop or move a dinner (UC-01); use up what a dropped meal left over (UC-02); shop from a list that matches the changed plan (UC-03).
- States to cover:
  - empty: a plan with no shopping list yet, or a skipped meal with nothing bought.
  - error: the plan or list fails to update after a change.
  - cancel: undoing a skip right after it was made.
  - re-entry: coming back the next day to a list that changed since it was last opened.
- Trust triggers: plan and list agree after every change; bought food stays in the plan.
- Distrust triggers: a whole new week after one change; a list still asking for ingredients of a skipped meal.
- Copy tone: matter-of-fact, no blame for a skipped meal.
- Anti-goals: rebuilding the week by hand; streaks or penalties for skipped meals.

## Data-wary health logger
- Context: logs weight and meals; has left an app before over preselected data sharing.
- Top tasks: decide on each transfer of data on its own (UC-04); review and withdraw a consent later (UC-05).
- States to cover:
  - empty: no consent given yet, with every feature that needs none still usable.
  - error: saving a consent change fails, and the earlier state is shown.
  - cancel: leaving a consent screen without agreeing.
  - re-entry: coming back to settings to check what was agreed.
- Trust triggers: every transfer off until switched on; each consent names the data and the recipient.
- Distrust triggers: a preselected box; consents bundled with the terms; no way out of a consent screen [assumption].
- Copy tone: plain and specific about data, no reassurance slogans.
- Anti-goals: any sharing granted on the user's behalf.

## Returner after a break or injury
- Context: stopped training for weeks after an injury or for other reasons; the app still holds targets and history from before.
- Top tasks: restart training after a break (UC-06); set targets from the current state (UC-07).
- States to cover:
  - empty: no session logged since the break.
  - error: the restart plan cannot be built, for example while a health question is open.
  - cancel: declining the restart and continuing the old plan.
  - re-entry: the first visit after the break, and after a further gap during the restart.
- Trust triggers: the app acknowledges the restart and proposes a plan for today's level.
- Distrust triggers: missed sessions shown as failures; targets from before the break shown as current.
- Copy tone: neutral and forward-looking, no failure language.
- Anti-goals: failure markers for the break; load decisions after an injury that skip the reviewed health rules (`docs/medical-review/`, [expert review]).
