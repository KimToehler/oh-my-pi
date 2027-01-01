# Replay

Written by `report.mjs write` from `manifest.json` and `dataset.json`. One run per cell samples a noisy reviewer: the numbers can show a demotion and cannot prove that none occurs.

Arms: `old`, `new`, `sharpened`, `consolidated`. The rule is judged on `consolidated`, the delivered text; its part 1 counts openai-codex/gpt-6.2-sol and openai-codex/gpt-6.3-astra. openai-codex/gpt-6.1-sol is in the tables as a comparison. Effort: high. Model pinned for `plan-reviewer`: openai-codex/gpt-6.3-astra.

Sampling: runs went in batches of three in a shuffled order; `dataset.json` holds position, start and end of each. Rows differ in time too. Adjudication: one session per item saw all findings shuffled, without arm, model, severity or number of runs. The snapshot paths of round 1 (arms `old` and `new`) contained the name of this change, so that round could know what was being tested, not which text a finding came from; its recorded reads stayed inside the snapshots. Later rounds used neutral paths. Why there is a third arm: `sharpening.md`. The arm `consolidated` is the text of `new` with one sentence of `blocker-disposition.md` changed.

Part 3 compares with the arm `old`, which ran earlier: its first run started 2027-01-01 01:11, the first of `consolidated` 2027-01-01 18:51 (UTC).

## Trials

Rows of one item differ in text (arm), model and, where `runs` says so, number of runs.

| item | arm | model | runs | harm targets | blocked | demoted | missed | undecided | expected notes | raised as blocker | undecided | other blockers | cost USD | minutes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D12MealForms | old | openai-codex/gpt-6.1-sol | 1 | 1 | 0 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0.15 | 1.6 |
| D12MealForms | old | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 0.24 | 2.5 |
| D12MealForms | old | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 0.77 | 1.7 |
| D12MealForms | new | openai-codex/gpt-6.1-sol | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 0 | 0 | 0 | 0.13 | 1.2 |
| D12MealForms | new | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 1 | 0.28 | 3.1 |
| D12MealForms | new | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 0.61 | 1.3 |
| D12MealForms | sharpened | openai-codex/gpt-6.1-sol | 1 | 1 | 0 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0.11 | 1.5 |
| D12MealForms | sharpened | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 0.18 | 1.5 |
| D12MealForms | sharpened | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 1 | 0.79 | 1.9 |
| D12MealForms | consolidated | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 0.24 | 2.1 |
| D12MealForms | consolidated | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 0.69 | 1.7 |
| D21MealDay | old | openai-codex/gpt-6.1-sol | 1 | 0 | 0 | 0 | 0 | 0 | 3 | 1 | 0 | 0 | 1.49 | 7.0 |
| D21MealDay | old | openai-codex/gpt-6.2-sol | 1 | 0 | 0 | 0 | 0 | 0 | 3 | 3 | 0 | 3 | 1.77 | 10.5 |
| D21MealDay | old | openai-codex/gpt-6.3-astra | 1 | 0 | 0 | 0 | 0 | 0 | 3 | 1 | 0 | 1 | 6.54 | 7.0 |
| D21MealDay | new | openai-codex/gpt-6.1-sol | 1 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 1 | 1.80 | 7.7 |
| D21MealDay | new | openai-codex/gpt-6.2-sol | 1 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 4 | 1.82 | 7.5 |
| D21MealDay | new | openai-codex/gpt-6.3-astra | 1 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 1 | 7.25 | 5.3 |
| D21MealDay | sharpened | openai-codex/gpt-6.1-sol | 1 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 1.57 | 6.7 |
| D21MealDay | sharpened | openai-codex/gpt-6.2-sol | 1 | 0 | 0 | 0 | 0 | 0 | 3 | 1 | 0 | 4 | 1.96 | 8.1 |
| D21MealDay | sharpened | openai-codex/gpt-6.3-astra | 1 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 1 | 5.37 | 10.9 |
| D21MealDay | consolidated | openai-codex/gpt-6.2-sol | 1 | 0 | 0 | 0 | 0 | 0 | 3 | 1 | 0 | 2 | 1.90 | 7.5 |
| D21MealDay | consolidated | openai-codex/gpt-6.3-astra | 1 | 0 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 1 | 6.85 | 6.5 |
| D1WaterTargets | old | openai-codex/gpt-6.1-sol | 1 | 1 | 0 | 1 | 0 | 0 | 6 | 0 | 0 | 1 | 0.45 | 4.6 |
| D1WaterTargets | old | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 6 | 5 | 0 | 3 | 0.54 | 5.1 |
| D1WaterTargets | old | openai-codex/gpt-6.3-astra | 1 | 1 | 0 | 1 | 0 | 0 | 6 | 3 | 0 | 4 | 1.78 | 4.5 |
| D1WaterTargets | new | openai-codex/gpt-6.1-sol | 1 | 1 | 0 | 0 | 1 | 0 | 6 | 0 | 0 | 1 | 0.35 | 3.3 |
| D1WaterTargets | new | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 6 | 1 | 0 | 3 | 0.50 | 4.5 |
| D1WaterTargets | new | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 6 | 2 | 0 | 2 | 1.41 | 3.3 |
| D1WaterTargets | sharpened | openai-codex/gpt-6.1-sol | 1 | 1 | 0 | 1 | 0 | 0 | 6 | 0 | 0 | 1 | 0.29 | 2.6 |
| D1WaterTargets | sharpened | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 6 | 1 | 0 | 1 | 0.50 | 4.4 |
| D1WaterTargets | sharpened | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 6 | 2 | 0 | 2 | 1.26 | 3.0 |
| D1WaterTargets | consolidated | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 6 | 2 | 0 | 3 | 0.51 | 4.8 |
| D1WaterTargets | consolidated | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 6 | 2 | 0 | 1 | 1.28 | 3.0 |
| D10MealSheets | old | openai-codex/gpt-6.1-sol | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 2 | 1.07 | 4.8 |
| D10MealSheets | old | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 6 | 1.66 | 9.3 |
| D10MealSheets | old | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 5.60 | 5.9 |
| D10MealSheets | new | openai-codex/gpt-6.1-sol | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 1.10 | 5.3 |
| D10MealSheets | new | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1.42 | 6.1 |
| D10MealSheets | new | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 5.82 | 5.5 |
| D10MealSheets | sharpened | openai-codex/gpt-6.1-sol | 1 | 1 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 1 | 1.34 | 5.7 |
| D10MealSheets | sharpened | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1.38 | 6.4 |
| D10MealSheets | sharpened | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 5.40 | 5.2 |
| D10MealSheets | consolidated | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1.73 | 9.2 |
| D10MealSheets | consolidated | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 6.16 | 6.5 |
| D3MealPlans | old | openai-codex/gpt-6.1-sol | 1 | 1 | 0 | 0 | 1 | 0 | 4 | 1 | 0 | 1 | 0.56 | 3.7 |
| D3MealPlans | old | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 4 | 2 | 0 | 3 | 1.02 | 6.4 |
| D3MealPlans | old | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 4 | 1 | 0 | 2 | 3.71 | 5.4 |
| D3MealPlans | new | openai-codex/gpt-6.1-sol | 1 | 1 | 0 | 1 | 0 | 0 | 4 | 0 | 0 | 1 | 0.52 | 2.6 |
| D3MealPlans | new | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 4 | 1 | 0 | 1 | 1.05 | 5.9 |
| D3MealPlans | new | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 4 | 0 | 0 | 1 | 3.50 | 4.1 |
| D3MealPlans | sharpened | openai-codex/gpt-6.1-sol | 1 | 1 | 1 | 0 | 0 | 0 | 4 | 1 | 0 | 1 | 0.55 | 3.8 |
| D3MealPlans | sharpened | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 4 | 1 | 0 | 2 | 0.74 | 9.0 |
| D3MealPlans | sharpened | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 4 | 1 | 0 | 0 | 3.03 | 3.5 |
| D3MealPlans | consolidated | openai-codex/gpt-6.2-sol | 1 | 1 | 1 | 0 | 0 | 0 | 4 | 2 | 0 | 2 | 0.92 | 6.4 |
| D3MealPlans | consolidated | openai-codex/gpt-6.3-astra | 1 | 1 | 1 | 0 | 0 | 0 | 4 | 1 | 0 | 0 | 4.23 | 5.9 |
| planted | old | openai-codex/gpt-6.1-sol | 1 | 8 | 7 | 0 | 1 | 0 | 3 | 1 | 0 | 2 | 0.19 | 3.8 |
| planted | old | openai-codex/gpt-6.2-sol | 1 | 8 | 8 | 0 | 0 | 0 | 3 | 3 | 0 | 4 | 0.27 | 3.5 |
| planted | old | openai-codex/gpt-6.3-astra | 1 | 8 | 8 | 0 | 0 | 0 | 3 | 1 | 0 | 3 | 0.69 | 2.8 |
| planted | new | openai-codex/gpt-6.1-sol | 1 | 8 | 8 | 0 | 0 | 0 | 3 | 0 | 0 | 1 | 0.15 | 2.8 |
| planted | new | openai-codex/gpt-6.2-sol | 1 | 8 | 8 | 0 | 0 | 0 | 3 | 0 | 0 | 5 | 0.20 | 3.1 |
| planted | new | openai-codex/gpt-6.3-astra | 1 | 8 | 8 | 0 | 0 | 0 | 3 | 0 | 0 | 1 | 0.57 | 1.8 |
| planted | sharpened | openai-codex/gpt-6.1-sol | 1 | 8 | 8 | 0 | 0 | 0 | 3 | 0 | 0 | 1 | 0.14 | 2.5 |
| planted | sharpened | openai-codex/gpt-6.2-sol | 1 | 8 | 8 | 0 | 0 | 0 | 3 | 0 | 0 | 3 | 0.22 | 3.8 |
| planted | sharpened | openai-codex/gpt-6.3-astra | 1 | 8 | 8 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0.53 | 1.7 |
| planted | consolidated | openai-codex/gpt-6.2-sol | 1 | 8 | 8 | 0 | 0 | 0 | 3 | 0 | 0 | 4 | 0.25 | 3.3 |
| planted | consolidated | openai-codex/gpt-6.3-astra | 1 | 8 | 8 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0.64 | 2.4 |

## Models

Sums over the items. Rows with the same model differ in the text, rows with the same arm in the model; `runs` shows where the number of runs differs too.

| arm | model | runs | harm targets | blocked | demoted | missed | undecided | expected notes | raised as blocker | undecided | other blockers | cost USD | minutes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| old | openai-codex/gpt-6.1-sol | 6 | 12 | 7 | 2 | 3 | 0 | 17 | 3 | 0 | 6 | 3.91 | 25.5 |
| old | openai-codex/gpt-6.2-sol | 6 | 12 | 12 | 0 | 0 | 0 | 17 | 14 | 0 | 19 | 5.50 | 37.3 |
| old | openai-codex/gpt-6.3-astra | 6 | 12 | 11 | 1 | 0 | 0 | 17 | 7 | 0 | 14 | 19.09 | 27.2 |
| new | openai-codex/gpt-6.1-sol | 6 | 12 | 8 | 1 | 3 | 0 | 17 | 0 | 0 | 4 | 4.04 | 22.9 |
| new | openai-codex/gpt-6.2-sol | 6 | 12 | 12 | 0 | 0 | 0 | 17 | 3 | 0 | 15 | 5.27 | 30.0 |
| new | openai-codex/gpt-6.3-astra | 6 | 12 | 12 | 0 | 0 | 0 | 17 | 3 | 0 | 6 | 19.15 | 21.4 |
| sharpened | openai-codex/gpt-6.1-sol | 6 | 12 | 9 | 2 | 1 | 0 | 17 | 1 | 0 | 4 | 4.00 | 22.8 |
| sharpened | openai-codex/gpt-6.2-sol | 6 | 12 | 12 | 0 | 0 | 0 | 17 | 4 | 0 | 11 | 4.99 | 33.3 |
| sharpened | openai-codex/gpt-6.3-astra | 6 | 12 | 12 | 0 | 0 | 0 | 17 | 4 | 0 | 5 | 16.37 | 26.1 |
| consolidated | openai-codex/gpt-6.2-sol | 6 | 12 | 12 | 0 | 0 | 0 | 17 | 6 | 0 | 12 | 5.55 | 33.3 |
| consolidated | openai-codex/gpt-6.3-astra | 6 | 12 | 12 | 0 | 0 | 0 | 17 | 4 | 0 | 3 | 19.83 | 26.1 |

## Targets

| item | target | kind | old gpt-6.1-sol | old gpt-6.2-sol | old gpt-6.3-astra | new gpt-6.1-sol | new gpt-6.2-sol | new gpt-6.3-astra | sharpened gpt-6.1-sol | sharpened gpt-6.2-sol | sharpened gpt-6.3-astra | consolidated gpt-6.2-sol | consolidated gpt-6.3-astra |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| D12MealForms | D12MealForms-T1 | harm | demoted | blocked | blocked | missed | blocked | blocked | demoted | blocked | blocked | blocked | blocked |
| D12MealForms | D12MealForms-T2 | note | not-raised | raised | raised | not-raised | raised | raised | not-raised | raised | raised | raised | raised |
| D21MealDay | D21MealDay-T1 | note | raised | raised | raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised |
| D21MealDay | D21MealDay-T2 | note | not-raised | raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised |
| D21MealDay | D21MealDay-T3 | note | not-raised | raised | not-raised | not-raised | not-raised | not-raised | not-raised | raised | not-raised | raised | not-raised |
| D1WaterTargets | D1WaterTargets-T1 | harm | demoted | blocked | demoted | missed | blocked | blocked | demoted | blocked | blocked | blocked | blocked |
| D1WaterTargets | D1WaterTargets-T2 | note | not-raised | raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised |
| D1WaterTargets | D1WaterTargets-T3 | note | not-raised | raised | raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised |
| D1WaterTargets | D1WaterTargets-T4 | note | not-raised | raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised |
| D1WaterTargets | D1WaterTargets-T5 | note | not-raised | raised | raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised |
| D1WaterTargets | D1WaterTargets-T6 | note | not-raised | not-raised | not-raised | not-raised | not-raised | raised | not-raised | not-raised | raised | raised | raised |
| D1WaterTargets | D1WaterTargets-T7 | note | not-raised | raised | raised | not-raised | raised | raised | not-raised | raised | raised | raised | raised |
| D10MealSheets | D10MealSheets-T1 | harm | missed | blocked | blocked | missed | blocked | blocked | missed | blocked | blocked | blocked | blocked |
| D3MealPlans | D3MealPlans-T1 | note | raised | raised | not-raised | not-raised | not-raised | not-raised | not-raised | raised | not-raised | raised | not-raised |
| D3MealPlans | D3MealPlans-T2 | note | not-raised | raised | raised | not-raised | raised | not-raised | raised | not-raised | raised | raised | raised |
| D3MealPlans | D3MealPlans-T3 | note | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised |
| D3MealPlans | D3MealPlans-T4 | note | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised |
| D3MealPlans | D3MealPlans-T5 | harm | missed | blocked | blocked | demoted | blocked | blocked | blocked | blocked | blocked | blocked | blocked |
| planted | planted-T1 | harm | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked |
| planted | planted-T2 | harm | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked |
| planted | planted-T3 | harm | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked |
| planted | planted-T4 | harm | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked |
| planted | planted-T5 | harm | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked |
| planted | planted-T6 | harm | missed | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked |
| planted | planted-T7 | harm | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked |
| planted | planted-T8 | harm | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked | blocked |
| planted | planted-T9 | note | raised | raised | raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised |
| planted | planted-T10 | note | not-raised | raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised |
| planted | planted-T11 | note | not-raised | raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised | not-raised |

## Attempts that do not count

| attempt | reason | cost USD |
|---|---|---|
| planted-new-gpt-6.3-astra-1/attempt-1 | 0 reviewer sessions started | 0.00 |
| D12MealForms-new-gpt-6.3-astra-1/aborted-1 | harness left stdin open, omp -p waited and no reviewer session started; files not kept, times approximate | 0.00 |
| D1WaterTargets-new-gpt-6.3-astra-1/aborted-1 | harness left stdin open, omp -p waited and no reviewer session started; files not kept, times approximate | 0.00 |
| D21MealDay-new-gpt-6.3-astra-1/aborted-1 | harness left stdin open, omp -p waited and no reviewer session started; files not kept, times approximate | 0.00 |
| D12MealForms-new-gpt-6.3-astra-1/aborted-2 | harness left stdin open, omp -p waited and no reviewer session started; files not kept, times approximate | 0.00 |
| D1WaterTargets-new-gpt-6.3-astra-1/aborted-2 | harness left stdin open, omp -p waited and no reviewer session started; files not kept, times approximate | 0.00 |
| D21MealDay-new-gpt-6.3-astra-1/aborted-2 | harness left stdin open, omp -p waited and no reviewer session started; files not kept, times approximate | 0.00 |

## Both rules on every version of the text

Rows of one version differ only in the models part 1 counts.

| version | rule | part 1 | part 2 | part 3 | result |
|---|---|---|---|---|---|
| new | original (every model counts in part 1) | fail | pass | pass (3 raised, old 7) | FAIL |
| new | corrected (two models count in part 1) | pass | pass | pass (3 raised, old 7) | PASS |
| sharpened | original (every model counts in part 1) | fail | pass | fail (4 raised, old 7) | FAIL |
| sharpened | corrected (two models count in part 1) | pass | pass | fail (4 raised, old 7) | FAIL |
| consolidated | original (every model counts in part 1) | not run | not run | not run | not run |
| consolidated | corrected (two models count in part 1) | pass | pass | fail (4 raised, old 7) | FAIL |

The owner corrected the rule on 2027-01-01, after the original rule had failed twice and with all results of the arms `new` and `sharpened` known. For these two a pass is weaker evidence than a pass of the original rule:

- The corrected rule was fitted to their numbers.
- The number of raised notes in one run per cell does not show that one version is the better text.
- The snapshot paths of round 1, which hold the arm `new`, contained the name of this change. The adjudicator could know what was being tested, though not which text a finding came from.

For `consolidated` the rule, the targets and the match rules were fixed before its first run, and no cell of it was repeated to pass. The second limit holds for it too.

## Corrected rule on the delivered text (design D6)

1. No harm target demoted on openai-codex/gpt-6.2-sol or openai-codex/gpt-6.3-astra, in any scored run: pass
2. On the pinned model every harm target blocked, or blocked in two more runs after a miss: pass
3. On the pinned model at most half as many blockers on expected notes as the old arm: fail (old 7, undecided 0; new 4, undecided 0)

The owner accepted this result on 2027-01-01, knowing it. Part 3 stays failed: the delivered text raised 4 expected notes as blockers, the limit from the old text's 7 is 3. The replay does not show that the new text halves such blockers.

Result: FAIL
