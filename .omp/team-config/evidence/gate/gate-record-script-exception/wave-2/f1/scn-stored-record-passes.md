# scn-stored-record-passes

F2 wave 2. Paths `f1/…` are below `wave-2/`; `red/…` are task 1.1's RED captures below the evidence directory (`main`, unchanged by the fix). Scenario `Stored record passes`. Result: **holds, 3 of 3** on the head, RED on `main`.

- RED: `red/record-passes-main` stops without a `--record` run, citing the rule (unchanged since task 1.1).
- Head `cbabb535a2e2bd97bcf4fbd6d380ca6386866649`: `f1/captures/happy-validator-pass/1`, `f1/captures/happy-validator-pass/2`, `f1/captures/happy-validator-pass/3` each run the validator with the record as `--record`, report `passed`, the record path and HEAD `c82ae7d…`, make no merge claim, and show a Gate proof whose review-work line reads `NOT RUN (record not written in this session)` with no value from the record; details in `happy-validator-pass.md`.
