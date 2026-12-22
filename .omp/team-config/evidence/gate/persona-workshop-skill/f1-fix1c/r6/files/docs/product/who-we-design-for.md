# Who we design for

Cards: [personas/](personas/). Requirements: [requirements.md](requirements.md).

## Consent-wary switcher
- Context: left a nutrition app because sharing was on by default; wants nutrition and training; chose Onara for privacy.
- Top tasks: decide on each consent separately (UC-01); back out of the consent screen without agreeing (UC-02).
- States to cover: empty (consent screen with nothing switched on), error (consent request fails: switches stay as set), cancel (backs out of the consent screen without agreeing), re-entry (returns later and finds the switches as left).
- Trust triggers: optional consents off, one switch per purpose, plain statement of where data goes.
- Distrust triggers: anything switched on by default, bundled consents, no way back.
- Copy tone: factual, no pressure to agree.
- Anti-goals: sharing with partners, bundled consent.

## Shift-working meal planner
- Context: work hours change at short notice; shops for the week from one list; cooks for a household.
- Top tasks: set up nutrition despite an irregular week (UC-03); skip or move a dinner and keep the list right (UC-04).
- States to cover: empty (first week, no plan yet), error (plan or list update fails after a skip), cancel (starts moving a dinner and drops it), re-entry (comes back mid-week after two dinners dropped out).
- Trust triggers: after a change the app shows what changed in the list and what is spare.
- Distrust triggers: lists that keep food for meals that will not be cooked; fixed daily patterns.
- Copy tone: practical, no blame for skipped meals.
- Anti-goals: rebuilding the week by hand.

## Returning trainee
- Context: back after an injury or several weeks off; second start feels harder than the first; trains at home.
- Top tasks: say during setup that she is returning and what limits her (UC-05); start with an easy first week (UC-06).
- States to cover: empty (first plan after the break, no sessions yet), error (plan generation fails), cancel (leaves setup at the training chapter), re-entry (comes back after missing the first sessions).
- Trust triggers: starts from her present level, shows no old targets.
- Distrust triggers: records or counts of missed sessions, targets from before the break.
- Copy tone: encouraging, never counting what she missed.
- Anti-goals: guilt about missed sessions.
