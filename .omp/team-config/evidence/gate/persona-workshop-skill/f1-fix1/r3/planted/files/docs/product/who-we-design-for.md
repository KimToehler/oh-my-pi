# Who we design for

Personas: [personas/](personas/). Use cases: [use-cases.md](use-cases.md). Requirements: [requirements.md](requirements.md). Evidence ids refer to [research/ledger.md](research/ledger.md); `[assumption]` marks what no ledger entry supports yet.

## Shift-working meal planner
- Context: works shifts that change at short notice, so a planned dinner drops out midweek (L-03); plans the week's dinners and shops from the plan's list (L-01, L-02); cooks for two and shops once a week [assumption].
- Top tasks: move a dinner to another day after a rota change (UC-01); drop a dinner and see what is left over (UC-02); shop from a list that matches the changed plan (UC-03); pick the plan up again after missed days (UC-04).
- States to cover: empty (no plan yet this week) [assumption]; error (a recipe cannot be loaded, a move cannot be saved, REQ-08) [assumption]; cancel (undoing a move or a dropped meal, REQ-03) L-03, L-05; re-entry (returning after missed days, or to a half-ticked shopping list, REQ-04) L-09.
- Trust triggers: the shopping list changes together with the plan (L-02, L-04); a visible source for every calorie and macro number [assumption].
- Distrust triggers: a list that still asks for ingredients of a dropped meal (L-04); missed meals shown as failures (L-09); a calorie target that ignores her stated body data [assumption] [expert review].
- Copy tone: short, plain sentences without cheerleading [assumption].
- Anti-goals: no reshuffling of the whole week after one change (L-01); no training-load advice [assumption].

## Privacy-first tracker
- Context: logs weight and meals and treats both as private (L-08); runs onara on a server of their own [assumption].
- Top tasks: answer the data-sharing question during onboarding and keep sharing disabled (UC-05); review and withdraw consent later (UC-06).
- States to cover: empty (first start, consent not yet answered) [assumption]; error (saving the consent choice fails and sharing stays disabled, REQ-06) [assumption]; cancel (leaving the consent screen without answering changes nothing, REQ-06) [assumption]; re-entry (returning after a break finds the earlier consent choice unchanged and visible in settings, REQ-07) [assumption].
- Trust triggers: sharing asked as a question of its own that starts disabled (L-07, L-08); the screen names what is shared and with whom [assumption].
- Distrust triggers: any preselected sharing box (L-06, L-08); a consent screen with no way back out [assumption].
- Copy tone: factual about data, naming the data and the recipient, no reassurance slogans [assumption].
- Anti-goals: no sharing with third parties without the user's own action (L-08); no prompts to enable sharing after declining [assumption].
