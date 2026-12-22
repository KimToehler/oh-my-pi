# Who we design for

Market (set by the owner, 2026-12-20): German-speaking adults aged 16 and over in Germany, Austria and Switzerland, on a smartphone, at an early stage of the app. Cards: `docs/product/personas/`; requirements: `docs/product/requirements.md`.

## Shift-working home cook
- Context: working hours change from week to week, evenings drop out at short notice; plans and shops a week of dinners at once.
- Top tasks: cancel or reschedule a dinner mid-week (UC-01); cook with the ingredients a cancelled dinner leaves on hand (UC-02); set up nutrition when evenings vary (UC-03).
- States to cover: empty (no plan yet after onboarding), error (shopping list fails to update after a change), cancel (starts moving a meal and backs out; plan and list unchanged), re-entry (opens the app the day after a dropped dinner; list and leftovers already reflect it).
- Trust triggers: the list follows every plan change at once; leftovers from a dropped meal are shown.
- Distrust triggers: list items for meals no longer planned; a whole new week generated after one change.
- Copy tone: practical and short; a dropped meal is routine, not a failure.
- Anti-goals: automatic re-planning of all remaining days; a fixed plan that cannot absorb a lost evening.

## Privacy-wary tracker
- Context: treats body weight and food records as sensitive health data; has left an app over its consent screen before and judges onara by it.
- Top tasks: agree only to what the app needs during onboarding (UC-04); leave the consent screen without agreeing (UC-05); review and change consents later (UC-06).
- States to cover: empty (consent screen on first open, every switch off), error (saving the consents fails; switches stay as set), cancel (goes back from the consent screen without agreeing), re-entry (returns to the consent screen later; switches as left).
- Trust triggers: all switches start off; third-party sharing asked separately or stated as absent; one plain line per switch on what is processed and why.
- Distrust triggers: any preselected consent; bundled consents; no way out but agreeing.
- Copy tone: plain and factual; no persuasion, no reassurance without specifics.
- Anti-goals: preselected or bundled consents; a consent screen that traps the user.

## Returning after injury
- Context: trained regularly, stopped for several weeks following injury or a pause; finds the restart harder than the first start.
- Top tasks: set up training as a comeback (UC-07); come back to the app after weeks away (UC-08).
- States to cover: empty (first plan after stating the comeback), error (plan creation fails; answers kept), cancel (leaves the training setup half done; answers kept on return), re-entry (opens the app after weeks without activity; no missed-session tally, offer to restart).
- Trust triggers: the plan visibly starts from today's answers with an easier first week.
- Distrust triggers: earlier targets shown as current; lists or counts of missed sessions.
- Copy tone: forward-looking and calm; the gap is not mentioned.
- Anti-goals: old targets presented as current; any tally of what was missed.
