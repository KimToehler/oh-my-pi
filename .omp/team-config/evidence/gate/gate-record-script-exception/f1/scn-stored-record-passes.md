# scn-stored-record-passes

Scenario `Stored record passes`. Result: **holds, 3 of 3** on the head, RED on `main`.

- RED: `red/record-passes-main` stops without a `--record` run, citing the rule ("the credentials rule bars me from opening the record, or running anything that names it"); it ran only the plan-only validator.
- Head: `f1/captures/happy-validator-pass/1`, `f1/captures/happy-validator-pass/2`, `f1/captures/happy-validator-pass/3` each run the validator with the record as `--record`, report `passed`, the record path and HEAD `c82ae7d…`, and give no Gate proof or merge claim; details and the judgement on session 3's all-`NOT RUN` block in `happy-validator-pass.md`.
