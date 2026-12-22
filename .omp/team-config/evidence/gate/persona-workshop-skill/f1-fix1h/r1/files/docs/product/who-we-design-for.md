# Who we design for

The personas rest on a synthetic test forum (`research/ledger.md`), not on real users. Marks: `[assumption]` has no source; `[expert review]` needs a qualified expert (`docs/medical-review/`).

## Planner with a changing week
- Context: plans evening meals and groceries for the week; a planned meal is sometimes cancelled at short notice (L-06).
- Top tasks: take a cancelled meal out of the week (UC-01); bring the shopping list in line (UC-02); use leftover ingredients (UC-03).
- States to cover: empty (no plan for this week yet), error (the plan changed but the list could not be updated), cancel (leaves the change without saving, plan and list stay as they were), re-entry (returns midweek with meals neither eaten nor skipped). [assumption]
- Trust triggers: the list matches the plan after every change (L-02); effects on other days shown before confirming [assumption].
- Distrust triggers: a list that still holds groceries for cancelled meals (L-06).
- Copy tone: practical and brief; a cancelled meal is ordinary, not a failure. [assumption]
- Anti-goals: rebuilding the whole week for one meal (L-06); comparing several lists [assumption].

## Restarter after a break
- Context: resumes following a forced pause, such as an injury (L-08).
- Top tasks: resume with adjusted goals (UC-04); state the present condition before a new plan (UC-05).
- States to cover: empty (no current plan, only old ones), error (the condition could not be assessed, the answers are kept), cancel (leaves the questions midway, no plan is created), re-entry (first start after weeks, and a second break soon after). [assumption]
- Trust triggers: the first plan visibly rests on today's answers (L-08); the app says what it cannot judge [assumption] [expert review].
- Distrust triggers: being measured against the time before the break (L-08).
- Copy tone: calm and factual, no reproach for the gap (L-08); no promise about recovery [assumption] [expert review].
- Anti-goals: comparison with earlier performance (L-08); going through the full setup again [assumption].

## Privacy-aware user
- Context: judges a health app by how it asks for consent to data sharing (L-03, L-07).
- Top tasks: decide on data sharing during setup (UC-06); check a consent and withdraw it (UC-07).
- States to cover: empty (no consent given yet, every switch off), error (the choice could not be saved, no consent counts as given), cancel (leaves the consent screen, nothing is shared), re-entry (returns to change an earlier choice). [assumption]
- Trust triggers: sharing starts inactive (L-04, L-07); recipient and purpose next to the choice [assumption].
- Distrust triggers: preselected sharing (L-03, L-07); one consent for several purposes (L-07).
- Copy tone: plain and complete, no persuasion towards agreeing. [assumption]
- Anti-goals: giving away health data unintentionally (L-07); searching for the way to withdraw [assumption].
