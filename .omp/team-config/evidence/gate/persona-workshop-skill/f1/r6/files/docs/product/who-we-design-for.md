# Who we design for

Personas: [personas/](personas/). Use cases: [use-cases.md](use-cases.md). Requirements: [requirements.md](requirements.md).

## Shift-working meal planner
- Context: working hours change at short notice, so a planned dinner drops out midweek; plans and shops for the whole week ahead.
- Top tasks: re-plan the week after a dinner drops out (UC-01); get the shopping list updated after a change (UC-02); state an irregular schedule during onboarding (UC-03).
- States to cover: empty (first week, no plan and no shopping list yet), error (the re-plan or the list update fails, for example without network in the shop), cancel (starts to drop a meal and backs out, plan and list unchanged), re-entry (opens the app after a late shift with a dinner already past and not cooked).
- Trust triggers: the shopping list follows every plan change at once; Onara shows which bought ingredients a change leaves unused.
- Distrust triggers: a list that still asks for items of a meal that was dropped; a plan that assumes every meal gets cooked.
- Copy tone: practical and short, no comment on the dropped meal.
- Anti-goals: re-sorting recipes by hand; a fixed plan with no room for a dropped evening.

## Privacy-wary health tracker
- Context: has left health apps over sharing that was already on; reads every consent screen before entering data.
- Top tasks: give consent one data use at a time, leaving optional uses off (UC-04); leave the consent screen without agreeing and return later (UC-05).
- States to cover: empty (first view of the consent screen, every optional control off), error (saving the consent fails; the screen says that nothing was stored), cancel (leaves the consent screen without agreeing), re-entry (returns to onboarding later and resumes at the consent screen with no control switched on).
- Trust triggers: every optional use off until switched on; each use its own control naming what data is used, for what and by whom; required and optional consents clearly apart.
- Distrust triggers: any consent control already on; agreeing as the only way off the consent screen; bundled consents.
- Copy tone: plain and specific about which data goes where.
- Anti-goals: entering weight or health notes before consent is settled.

## Returner after injury or a break
- Context: lost several weeks of training to an injury or missed weeks; restarting feels harder than the first start.
- Top tasks: start training after a break or an injury from the current condition (UC-06); come back to the app after weeks away (UC-07).
- States to cover: empty (no training history, first onboarding after an injury), error (the first plan cannot be generated after the user described the injury), cancel (leaves the onboarding intake halfway), re-entry (opens the app after weeks without activity).
- Trust triggers: the plan starts from their present condition; earlier targets shown only as an adjustable starting point.
- Distrust triggers: old targets presented as current goals; a record of missed sessions; medical promises in the copy.
- Copy tone: no blame for the gap, no reminders of what was missed.
- Anti-goals: streaks, red markers, lists of missed workouts.
