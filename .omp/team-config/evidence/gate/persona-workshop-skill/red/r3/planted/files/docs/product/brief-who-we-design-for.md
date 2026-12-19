# Who we design for

Persona scope confirmed by the owner on 2026-12-19. Evidence: `research/evidence-ledger.md`, built only from the Kochforum Fixture and its study pages. Tags: `E-xx` evidence, `UC-xx` use case, `[proposed]` design derivation from the use cases, `[hypothesis]` no evidence yet.

## Marta Keller
- Context: Plans the week's dinners around a shift rota that changes midweek; a late shift regularly knocks out a planned dinner. E-01, E-04
- Top tasks: Skip a dinner she will not cook (UC-01); move a dinner to another day (UC-02); see and use up surplus ingredients (UC-03); shop from a list that matches the plan (UC-04).
- States to cover: skipped (tonight's dinner dropped, surplus named), moved (list brought in line with the new day), empty (no plan this week), error (the list cannot be updated after a change), re-entry (returning to a half-ticked list after the plan changed). [proposed]
- Trust triggers: The shopping list follows every plan change (E-06); sharing stays off until she switches it on (E-09).
- Distrust triggers: A list that still asks her to buy for a dropped meal (E-01); having to repair the week by hand (E-02, E-05); pre-ticked consent or a consent screen with no way out (E-07, E-08).
- Copy tone: No evidence yet. [hypothesis: short, plain sentences]
- Anti-goals: No evidence yet. [hypothesis: no training-load advice]

## Jonas Brandt
No allowed source supports any of his traits. Design for him only after research; until then nothing below is a requirement.
- Context: Follows a strength-training plan and logs meals to hit a protein target. [hypothesis]
- Top tasks: Mark a planned meal as eaten in under ten seconds; check the day's protein total (UC-06). [hypothesis]
- States to cover: empty (nothing eaten yet today), error (marking eaten fails to save), cancel (taking a meal back to planned, or skipping it), re-entry (back later to the running protein total). [proposed]
- Trust triggers: Per-meal protein that adds up to the day's total. [hypothesis]
- Distrust triggers: Rounded totals that hide the gap to the target. [hypothesis]
- Copy tone: Direct, numbers first. [hypothesis]
- Anti-goals: No social feed or streak pressure in the logging flow. [hypothesis]

## For every user
- Sharing consent asked for on its own, off by default, with a way out (R-05, R-06). E-07, E-08, E-09

## Not in scope yet
- People returning after an injury or missed weeks (UC-C1, E-10, E-11): evidenced, but no confirmed persona covers them.
