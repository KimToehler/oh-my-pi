# Who we design for

Personas: [docs/product/personas/](personas/). Requirements: [requirements.md](requirements.md). The research behind them is synthetic fixture material so far ([research/notes.md](research/notes.md)).

## Shift-working meal planner
- Context: plans the week's dinners and shops from the plan; working hours change at short notice, so planned dinners drop out (L-05).
- Top tasks: set up meals without fixed times (UC-01, REQ-01); drop or move a dinner and keep the shopping list right (UC-02, REQ-02).
- States to cover: empty (onboarding done, no plan yet), error (the shopping list fails to update after a change), cancel (leaves onboarding mid-chapter and expects the answers kept), re-entry (opens the app mid-week after a dinner was cancelled).
- Trust triggers: the shopping list follows every plan change (L-01).
- Distrust triggers: items for a dropped meal still on the list; ingredients already bought left without a use (L-05).
- Copy tone: practical and short, no reproach for a meal that did not happen [assumption].
- Anti-goals: re-planning the week by hand after each change (L-05).

## Returning after injury
- Context: trained before, stopped for weeks after an injury or a break, finds the restart harder than the first start (L-06).
- Top tasks: set up training after an injury or a break (UC-03, REQ-03); come back after weeks away (UC-04, REQ-04).
- States to cover: empty (no training history in the app), error (the first plan cannot be generated for the stated injury), cancel (stops halfway through describing the injury), re-entry (returns after weeks without a session).
- Trust triggers: the plan acknowledges the break and begins with an easy week (L-06).
- Distrust triggers: old targets shown as due, a tally of missed sessions (L-06).
- Copy tone: encouraging, without counting what was missed (L-06).
- Anti-goals: lists of missed sessions; plans pitched at earlier performance (L-06).

## Privacy-guarded tracker
- Context: has left a nutrition app over data sharing; reads consent screens closely (L-07, [assumption]).
- Top tasks: give only the consents the service needs (UC-05, REQ-05, REQ-07); learn what a required consent covers before agreeing (UC-06, REQ-06).
- States to cover: empty (consent screen before any choice), error (saving the consents fails; nothing may count as agreed), cancel (leaves the consent screen without agreeing), re-entry (returns later to change an optional consent in settings).
- Trust triggers: optional consents start off; each permission asked on its own (L-04, L-07).
- Distrust triggers: a sharing consent preset to on; optional and required consents bundled (L-03, L-07).
- Copy tone: factual about data use, no persuasion [assumption].
- Anti-goals: bundled permissions (L-07).
