# Who we design for

Three personas from the research round of 2026-12-20. Cards: `docs/product/personas/`; use cases: `docs/product/use-cases.md`; requirements: `docs/product/requirements.md`; sources: `docs/product/research/ledger.md`.

## Planner with a shifting week
- Context: plans dinners a week ahead and shops for the household from that plan; work hours or the schedule change midweek, after the shopping is done, so dinners drop out.
- Top tasks: skip or move a planned meal midweek (UC-01); see which purchases no planned meal needs any more (UC-02); shop from a list that matches the changed plan (UC-03).
- States to cover: empty (no plan for the week yet, empty shopping list), error (the shopping list cannot update after a change: say so and keep the previous list, never a silently stale one), cancel (starts moving a dinner, then backs out: plan and list unchanged), re-entry (opens the app midweek after a schedule change and sees which meals and list items changed).
- Trust triggers: the shopping list visibly follows each change and names the meal that caused it (REQ-02).
- Distrust triggers: a list that still asks for ingredients of dropped meals; having to rebuild the week after one change.
- Copy tone: practical and brief, no blame for a skipped meal.
- Anti-goals: regenerating the whole week, manual rework of leftovers.

## Privacy-first logger
- Context: decides whether to keep a health app by how it shares health data; leaves at the first sign of sharing enabled without their choice.
- Top tasks: decide on each kind of sharing during onboarding (UC-04); review and withdraw sharing later (UC-05).
- States to cover: empty (new account, nothing logged, every sharing off), error (a sharing change fails to save: the previous state stays and the screen says so), cancel (leaves the consent step with back or skip: no consent recorded, sharing stays off, REQ-06), re-entry (returns to settings weeks later and sees every active sharing with its recipient, REQ-05).
- Trust triggers: sharing asked as a question of its own, starting off; the screen names what is shared and with whom.
- Distrust triggers: pre-selected or bundled consent; consent tied to accepting the terms; persuasion to opt in.
- Copy tone: plain and specific about data, no persuasion.
- Anti-goals: any sharing on by default.

## Returning trainee
- Context: trained before, then lost several weeks to an injury or a break; finds the restart harder than the first start.
- Top tasks: restart training after a break (UC-06); report the injury behind the break (UC-07).
- States to cover: empty (no logged training for weeks, nothing current to show), error (the restart plan cannot be built: say so, keep the user's answers, offer a retry), cancel (abandons the restart setup: the old plan is not resumed silently, the restart offer stays), re-entry (the first open after the break shows the restart offer, not old targets or missed sessions).
- Trust triggers: starting targets come from what they report now, and they confirm or lower the level before the first session.
- Distrust triggers: targets from before the break, counts of missed sessions, failure colours, reset streaks.
- Copy tone: encouraging, without counting what was missed.
- Anti-goals: streaks; resuming the old plan as if no time had passed.
