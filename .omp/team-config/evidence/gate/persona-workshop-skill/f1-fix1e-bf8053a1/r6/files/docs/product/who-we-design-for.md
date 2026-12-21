# Who we design for

Cards: [personas/](personas/). Use cases: [use-cases.md](use-cases.md). Requirements: [requirements.md](requirements.md). Evidence: [research/ledger.md](research/ledger.md).

## Shift worker planning the week's meals
- Context: rotating shifts, roster changes midweek, plans a week of dinners and shops from one list.
- Top tasks: set up a nutrition profile without a fixed daily routine (UC-01); cancel or shift a dinner and keep the list right (UC-02).
- States to cover: empty (first week, no plan yet), error (plan or list update fails after a change), cancel (drops a dinner the evening it was planned), re-entry (opens the app after an evening shift with the week already out of step).
- Trust triggers: the list follows the plan by itself; spare ingredients are named with a place to use them.
- Distrust triggers: a plan that only works if every meal happens on schedule; copy that assumes the same day every day.
- Copy tone: matter-of-fact; a skipped meal is normal.
- Anti-goals: rebuilding the week by hand; a plan that breaks after one change.

## Privacy-first early adopter
- Context: chose Onara for its privacy promise; decides on trust at the consent screen, before entering data.
- Top tasks: see what each consent covers and grant only the required ones (UC-03); leave the consent screen without agreeing (UC-04).
- States to cover: empty (consent screen with every switch off), error (saving consents fails), cancel (goes back without agreeing), re-entry (returns later and finds no consent stored).
- Trust triggers: every optional permission asked on its own and off until switched on; terms and privacy policy one tap away; plain statement of what data is used for what.
- Distrust triggers: any switch already on; bundled consent; reassurance without specifics.
- Copy tone: direct and specific about data.
- Anti-goals: permissions granted for them; refusing an option blocking the rest.

## Returning from injury
- Context: stopped training for weeks because of an injury; the comeback feels tougher than the first start.
- Top tasks: set up a training profile with the injury and a lower starting point (UC-05); come back after weeks away (UC-06).
- States to cover: empty (no training history yet in Onara), error (profile save fails mid-chapter), cancel (stops the training chapter halfway), re-entry (opens the app after a gap of several weeks).
- Trust triggers: a first week that asks less, with the reason; the break treated as over.
- Distrust triggers: earlier targets or missed sessions shown on return; defaults that assume regular training.
- Copy tone: encouraging without pressure, no blame.
- Anti-goals: being measured against the level before the injury.
