# Who we design for

Cards: [personas/](personas/). Requirements: [requirements.md](requirements.md). Market, age and launch stage are not researched yet (`[assumption]`, see [research/notes.md](research/notes.md)).

## Shift worker planning the week
- Context: shift schedule changes during the week, so evenings drop out at short notice; plans dinners and shopping per week.
- Top tasks: skip or move a dinner (UC-01); learn in onboarding that the plan copes with that (UC-02).
- States to cover: empty (first week, no plan yet), error (the change cannot be saved, list and plan must not disagree), cancel (starts moving a meal and backs out; plan and list unchanged), re-entry (opens the app after a shift with a meal already past).
- Trust triggers: the shopping list follows the change at once; unaffected days stay as they were.
- Distrust triggers: the whole week reshuffled after one skip; leftovers left for them to sort out.
- Copy tone: matter-of-fact, a skipped meal is normal.
- Anti-goals: automatic re-planning of the week, manual leftover sorting.

## Privacy-cautious first-time user
- Context: has dropped an app before over sharing that was on by default; judges the app by its consent screen before entering anything.
- Top tasks: grant only the required consents (UC-03); leave the consent screen without agreeing (UC-04).
- States to cover: empty (consent screen first shown, every switch off), error (consent request fails; switches stay as set), cancel (backs out or stops without consenting), re-entry (comes back later and finds every switch off again).
- Trust triggers: each purpose its own switch, all off until they switch one on; one line each on what data goes to whom.
- Distrust triggers: pre-enabled or bundled consents, persuasion copy, no way out of the screen.
- Copy tone: plain and factual, no persuasion.
- Anti-goals: pre-enabled consents, being held on the consent screen.

## Returner after injury or a training break
- Context: paused training for weeks because of injury or skipped sessions; coming back costs more effort than beginning did.
- Top tasks: set up training with an easier start and record the injury (UC-05); open the app again after weeks away (UC-06).
- States to cover: empty (no plan since the break), error (the plan cannot be generated; the entered constraints are kept), cancel (leaves the training chapter half filled; entries kept), re-entry (opens the app after weeks without a logged session).
- Trust triggers: the plan starts from their condition today.
- Distrust triggers: goals from before the break carried over, a tally or list of missed sessions.
- Copy tone: no blame for the gap, nothing counted against them.
- Anti-goals: streaks and miss counters, a first week at their old level.
