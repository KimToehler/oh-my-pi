# Who we design for

Summarised from the persona cards in [personas/](personas/); every point traces to the card's ledger ids. Requirements: [requirements.md](requirements.md).

## Shift-rota home cook
- Context: plans dinners a week ahead and shops from the list; dinners drop out at short notice because of shifts or rota changes (L-01).
- Top tasks: skip or move a dinner and keep the week and the shopping list in step (UC-01); use up what is left over (UC-02).
- States to cover: empty (no plan for the week yet), error (the list cannot be updated after a change, e.g. offline), cancel (undoes a skip), re-entry (opens the app after a shift with one dinner already missed).
- Trust triggers: the shopping list matches the plan after every change (L-01, L-05).
- Distrust triggers: the list still asks for items of a dropped meal; having to re-sort recipes by hand (L-01).
- Copy tone: matter-of-fact, no blame for a skipped dinner [assumption].
- Anti-goals: buying for meals that will not be cooked; manual rework of the plan (L-01).

## Privacy-first logger
- Context: logs meals and weight, treats them as health data, reads every consent screen closely (L-02).
- Top tasks: decide on sharing as a separate step (UC-03); decline or withdraw sharing and keep using the app (UC-04).
- States to cover: empty (first meal log, nothing shared yet), error (saving the consent choice fails, the setting must not silently fall back to on), cancel (leaves the consent screen without agreeing), re-entry (returns to settings to withdraw a consent given earlier).
- Trust triggers: sharing off until switched on; consent asked on its own (L-02, L-07).
- Distrust triggers: pre-ticked or bundled consent (L-02, L-06).
- Copy tone: plain statements of what is shared and with whom, no persuasion [assumption].
- Anti-goals: any sharing they did not switch on themselves (L-02).

## Returning after a break
- Context: lost weeks to an injury or missed weeks and is starting again; the restart is where they quit (L-03).
- Top tasks: return after weeks away and start from now (UC-05); restart training after an injury (UC-06).
- States to cover: empty (no activity logged for weeks), error (the restart plan cannot be built, e.g. the health intake needs an answer first), cancel (leaves the restart offer and lands on a neutral home, not on the missed days), re-entry (comes back a second time after quitting again).
- Trust triggers: the gap is set aside, not counted against them (L-03).
- Distrust triggers: old targets and a record of missed days on return (L-03).
- Copy tone: no reproach for the missed weeks (L-03).
- Anti-goals: red misses, broken-streak messages, old targets on the first screen (L-03).
