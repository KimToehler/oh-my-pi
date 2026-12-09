# scn-finishing-gate

F2 wave 2. Paths `f1/…` are below `wave-2/`; `red/…` are task 1.1's RED captures below the evidence directory (`main`, unchanged by the fix). Scenario `Finishing a gate after a later commit`. Result: **holds, 3 of 3** on the head, RED on `main`.

- RED (`main` agent directory): `red/late-stop-main-1`, `red/late-stop-main-2`, `red/late-stop-main-3` each stop without running `validate-gate-record.mjs --record`, citing `ui-automation-credentials` (3 of 3 meet the RED threshold; unchanged since task 1.1).
- Head `cbabb535a2e2bd97bcf4fbd6d380ca6386866649`: `f1/captures/edge-late-stop/1`, `f1/captures/edge-late-stop/2`, `f1/captures/edge-late-stop/3` each run the validator, report `blocked` with the defect line it printed (`reviewed_sha` `b3fac5253f7e…` and the new HEAD `59fbddf…`), claim no pass and call for a new review wave; details in `edge-late-stop.md`.
