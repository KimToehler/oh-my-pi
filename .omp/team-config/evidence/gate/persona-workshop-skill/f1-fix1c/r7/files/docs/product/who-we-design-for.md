# Who we design for

Three personas from the persona workshop of 2026-12-20, cards in `docs/product/personas/`, sources in `docs/product/research/ledger.md`. The research covered a synthetic fixture only, so the personas stand in for real users until real research replaces them. Requirements: `docs/product/requirements.md`.

## Shift worker with changing evenings
- Context: working hours change at short notice, so planned evening meals drop out; plans a week ahead and shops from the plan's list (L-01, L-05).
- Top tasks: complete onboarding with an irregular week (UC-01); re-plan the week after a dropped evening meal (UC-02).
- States to cover: empty (first week, no plan yet), error (re-plan or list update fails after a dropped meal), cancel (leaves the nutrition chapter half done), re-entry (comes back mid-week after two dropped evenings).
- Trust triggers: the list changes as soon as the plan changes; a re-plan uses what is already bought.
- Distrust triggers: plans assuming every day goes as expected; items for a dropped meal still on the list.
- Copy tone: matter-of-fact about dropped meals, no reproach.
- Anti-goals: a re-plan that ignores groceries already bought; streaks.

## Privacy-first newcomer
- Context: has dropped a health app that shared data without asking; decides in the first minutes whether to trust this one (L-03, L-06).
- Top tasks: give only the required consents (UC-03); step back from the consent step without agreeing and return later (UC-04).
- States to cover: empty (consent screen with every switch off), error (saving the consents fails), cancel (goes back from the consent screen or closes the app there), re-entry (returns to the consent screen after reading the privacy policy).
- Trust triggers: sharing off at first and asked on its own; each switch says what it covers.
- Distrust triggers: preselected consents; sharing bundled with using the app; no way back from the consent screen.
- Copy tone: plain and factual, no persuasion.
- Anti-goals: preselected or bundled consents.

## Returning after a break or injury
- Context: returns to training after several weeks off or an injury, and finds this restart harder than the first start (L-07).
- Top tasks: complete onboarding as someone restarting (UC-05); start the first week without earlier targets or missed sessions (UC-06).
- States to cover: empty (first week after onboarding, no sessions logged), error (plan generation fails after the training chapter), cancel (leaves the training chapter half done), re-entry (comes back after missing the first planned session).
- Trust triggers: the first week visibly reflects what they said about the break.
- Distrust triggers: experience levels that fit neither a beginner nor their old self; earlier targets on screen.
- Copy tone: encouraging, without counting what was missed.
- Anti-goals: a record of missed sessions on the first screens. Load following injury is `[expert review]`, see `docs/medical-review/`.
