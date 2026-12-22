# Who we design for

Personas: `docs/product/personas/`. Evidence: `docs/product/research/ledger.md`. Requirements: `docs/product/requirements.md`.

## Shift worker with a weekly plan
- Context: late or rotating shifts, free evenings change within the week; plans meals for the week and shops from a list (L-01, L-02).
- Top tasks: set up a profile whose first plan fits changing evenings (UC-01); drop or move a dinner and keep the shopping list right (UC-02).
- States to cover: empty (first plan, nothing bought yet), error (plan or list update fails after a change), cancel (starts moving a dinner, then keeps it), re-entry (opens the app after a shift change mid-week).
- Trust triggers: spare groceries named after a change; a shopping list that follows the plan by itself.
- Distrust triggers: a plan that assumes the same dinner every evening; having to fix the list by hand.
- Copy tone: matter-of-fact; a cancelled meal is normal, not a failure.
- Anti-goals: rebuilding the week after every shift change.

## Privacy-guarded user
- Context: has uninstalled health apps over data sharing switched on in advance; reads consent screens closely (L-05).
- Top tasks: give only the consents she wants (UC-03); leave the consent screen without agreeing and resume later (UC-04).
- States to cover: empty (consent screen with every switch off), error (consent cannot be saved), cancel (goes back or leaves without agreeing), re-entry (returns to onboarding after leaving at the consent screen).
- Trust triggers: one switch per data use, all starting off; a plain statement of what is processed and why.
- Distrust triggers: switches on in advance; bundled consents; a disabled action with no reason given.
- Copy tone: plain and factual, no persuasion or urgency.
- Anti-goals: pre-set or bundled consents.

## Returning after a break
- Context: back after an injury (ankle, back) or weeks off; the restart feels harder than the first start (L-08).
- Top tasks: set up training from the present condition (UC-05); come back to the app after weeks away (UC-06).
- States to cover: empty (no training history yet), error (profile cannot be saved), cancel (stops in the middle of the training questions), re-entry (opens the app again after weeks away).
- Trust triggers: questions about current condition and limits before any plan.
- Distrust triggers: former targets shown again; lists of missed days.
- Copy tone: encouraging, without counting the break against the person.
- Anti-goals: a greeting built from former goals and a tally of misses.
