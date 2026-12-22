# Who we design for

Market: German-speaking adults in the DACH region, German first, English second. [assumption]

## Privacy-minded early adopter
- Context: tries new health apps early, reads consent and sharing screens closely before entering any data (L-06).
- Top tasks: decide each consent on the onboarding consent screen (UC-01); leave the consent screen without agreeing (UC-02); change a consent later (UC-03).
- States to cover: empty (consent screen on first open, every optional switch off), error (saving the consents fails, the switches keep their state), cancel (goes back from the consent screen, nothing recorded), re-entry (returns to onboarding later and finds the switches as left).
- Trust triggers: sharing off until she switches it on, asked separately from the required consent (L-04, L-06); each row names the data and who receives it.
- Distrust triggers: a pre-selected consent (L-03); optional consents bundled with the required one; no way back from the consent screen (L-06).
- Copy tone: factual, no nudging towards sharing.
- Anti-goals: pre-ticked or bundled consents, a consent screen with system back as the only exit.

## Weekly planner with irregular hours
- Context: late shifts or a roster that changes during the week; plans meals in advance and shops from one list (L-05).
- Top tasks: say in onboarding that the evenings vary (UC-04); cancel one evening meal and get a corrected list (UC-05); see spare ingredients (UC-06).
- States to cover: empty (first week, no meals cooked yet), error (the list cannot be updated after a change, the plan says so and keeps the change), cancel (starts cancelling a meal and backs out, plan and list unchanged), re-entry (opens the app after a week of changed shifts).
- Trust triggers: the shopping list follows every change on its own (L-02); spare ingredients are shown (L-05).
- Distrust triggers: a list that keeps ingredients for cancelled meals; plans assuming a cooked dinner every evening (L-05).
- Copy tone: practical; a cancelled meal is normal, not a failure.
- Anti-goals: rearranging the plan manually, skipped meals marked as misses.

## Returning after injury or a break
- Context: back to training after being injured or several weeks off; the comeback seems more daunting than beginning did (L-07).
- Top tasks: state the present condition and an injury in onboarding (UC-07); start with a light first week (UC-08); come back without a backlog (UC-09).
- States to cover: empty (no training history in the app yet), error (plan generation fails after onboarding, answers are kept), cancel (leaves the training chapter half filled, answers saved), re-entry (opens the app after weeks away).
- Trust triggers: questions about the state today, not past performance (L-07); safety notes that say when to stop and seek advice.
- Distrust triggers: earlier goals and missed sessions shown on return (L-07).
- Copy tone: encouraging without pressure.
- Anti-goals: streaks, red markers, a full-volume first week.
