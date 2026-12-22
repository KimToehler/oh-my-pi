# Who we design for

Target market: German-speaking private users on a phone [assumption]. The cards rest on synthetic sources ([notes](research/notes.md)); marks and ledger ids are on the cards.

## Weekly-plan cook
- Context: cooks at home from a weekly plan; evening meals drop out, in some households because of shift work (L-01).
- Top tasks: set up the app for a week that changes (UC-01); drop a meal and carry on (UC-02); finish an interrupted set-up (UC-07).
- States to cover: empty (no plan and no list yet), error (set-up answer or plan change not saved), cancel (steps back before a meal is taken out), re-entry (returns to a half-finished set-up).
- Trust triggers: plan and shopping list change together (L-06); effects are shown before the change [assumption].
- Distrust triggers: a list that no longer matches the plan (L-01, L-02).
- Copy tone: matter-of-fact, dropped meals are normal [assumption].
- Anti-goals: correcting recipes and groceries by hand (L-02); starting the week over because of one evening (L-01).

## Consent checker
- Context: judges a health app by how it handles consent to pass data on (L-03, L-07).
- Top tasks: decide on each consent (UC-03); look one up and withdraw it (UC-04).
- States to cover: empty (nothing chosen, all controls off), error (choice not saved, choices kept), cancel (leaves the screen, nothing granted), re-entry (looks up the choices later).
- Trust triggers: sharing is off until the person turns it on (L-03, L-08); required and optional are told apart [assumption].
- Distrust triggers: preselected or bundled consent (L-03, L-07); reassurance without naming recipients [assumption].
- Copy tone: precise and plain, names data, recipient and purpose [assumption].
- Anti-goals: bundled consents (L-03); being asked again after a refusal without a new reason [assumption].

## Restarter
- Context: takes up an app or a plan again when a long pause or a physical problem interrupted it (L-04).
- Top tasks: describe the present condition during set-up (UC-05); come back after a break and set goals anew (UC-06).
- States to cover: empty (no recent data, not shown as a deficit), error (an entry is rejected with a reason and without blame), cancel (leaves a question on limits unanswered), re-entry (returns after weeks away).
- Trust triggers: is asked about the present condition first (L-04); learns what a stated limit is used for [assumption] [expert review].
- Distrust triggers: old goals and counted missed days (L-04); preselected values treated as own statements [assumption].
- Copy tone: neutral about the time away (L-04); no promise of recovery [assumption] [expert review].
- Anti-goals: being measured against former performance (L-04).
