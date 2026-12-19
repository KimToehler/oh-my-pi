# Who we design for

Ledger ids (`L-NN`) point to `docs/product/research/ledger.md`; `[assumption]` marks what the research does not support yet. Persona cards: `docs/product/personas/`. Use cases and requirements: `docs/product/use-cases.md`, `docs/product/requirements.md`.

## Shift-working meal planner
- Context: Works shifts; a late shift or a rota change knocks out a planned dinner mid-week, after the week's ingredients are bought (L-03, L-04). Shops once a week and cooks for two [assumption].
- Top tasks: Move or drop a dinner when the rota changes (UC-01); use up what the dropped dinner leaves (UC-02); shop from a list that matches the current plan (UC-03).
- States to cover: empty (a change leaves nothing over: say so, REQ-02, L-04; no plan yet this week [assumption]), error (a plan change cannot be saved: plan and list stay at their last saved state, REQ-03 [assumption]), cancel (leaves the editor with an unsaved move: plan and list unchanged, REQ-01 [assumption]), re-entry (returns to a partly ticked shopping list after the plan changed: the list marks what changed, REQ-03, L-04).
- Trust triggers: Shopping list updates itself after each plan change (L-02, L-04); visible source for every calorie and macro number [assumption].
- Distrust triggers: The list still asks for items of a dinner she no longer cooks (L-04); a calorie target that ignores her stated body data [assumption].
- Copy tone: Short, plain sentences without cheerleading [assumption].
- Anti-goals: No reworking the rest of the week by hand after one change (L-03); no training-load advice [assumption].

## Privacy-conscious logger
- Context: Logs weight and meals in nutrition apps and has left one over its data-sharing default before logging anything (L-05, L-07).
- Top tasks: Set data-sharing consent at first start (UC-04); withdraw it later from settings (UC-05 [assumption]).
- States to cover: empty (first start, nothing shared and nothing logged: the app is fully usable without sharing, REQ-04, L-07), error (saving the consent choice fails: shown as not granted, REQ-04 [assumption]), cancel (leaves the consent screen without choosing: nothing granted, REQ-05 [assumption]), re-entry (returns to settings later and sees each consent's current state, REQ-06 [assumption]).
- Trust triggers: Sharing is its own question and stays disabled until she enables it (L-06, L-07).
- Distrust triggers: A pre-ticked consent (L-05, L-07); a consent screen she cannot leave without agreeing [assumption].
- Copy tone: States plainly what is shared and with whom, no persuasion to opt in [assumption].
- Anti-goals: No health data to partners by default (L-05, L-07); no nudges toward turning sharing on [assumption].
