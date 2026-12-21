# Who we design for

Cards: [personas/](personas/). Requirements: [requirements.md](requirements.md).

## Shift-working meal planner
- Context: works changing shifts, evening meals drop out at short notice, plans and shops for the household once a week.
- Top tasks: set up a nutrition plan around changing shifts (UC-01); drop a planned dinner and keep the shopping list right (UC-02).
- States to cover: empty (first week, no plan yet), error (a plan change that fails to save leaves plan and list out of step), cancel (leaves onboarding halfway through the intake), re-entry (opens the app after a shift with one dinner already gone).
- Trust triggers: the shopping list changes in the same step as the plan; optional sharing off until enabled.
- Distrust triggers: a plan that assumes the same rhythm every weekday; rebuilding the week after one change.
- Copy tone: practical, no guilt for a skipped meal.
- Anti-goals: replanning the whole week by hand, fixed weekday rhythm.

## Returning after injury or a break
- Context: was active, an injury or a pause of several weeks interrupted training, has been put off by apps that showed old goals and missed days.
- Top tasks: set up a profile when returning from an injury or a pause (UC-03); come back to the app after weeks away (UC-04).
- States to cover: empty (no history in Onara yet), error (health note too long or rejected), cancel (stops at the training chapter unsure what to enter), re-entry (returns after weeks without activity).
- Trust triggers: the plan says it starts from their current state; optional sharing off until enabled.
- Distrust triggers: missed-day tallies, red markers, earlier goals as the yardstick.
- Copy tone: encouraging, without counting what was missed.
- Anti-goals: missed-day tallies, earlier goals as the benchmark.

## Privacy-cautious app switcher
- Context: has left at least one nutrition app over how it handled body and meal data.
- Top tasks: decide on each consent before entering any data (UC-05); leave the consent screen without agreeing and return later (UC-06).
- States to cover: empty (consent screen on first visit, nothing enabled), error (consent fails to save), cancel (leaves the consent screen without agreeing), re-entry (comes back to onboarding after reading the privacy policy).
- Trust triggers: optional consents off until enabled; required and optional consents clearly separated.
- Distrust triggers: sharing enabled in advance; having to agree before seeing what is agreed to.
- Copy tone: plain and factual about data use, no pressure to agree.
- Anti-goals: pre-enabled sharing, consents bundled into one.
