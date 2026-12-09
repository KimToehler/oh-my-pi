# scn-finishing-gate

Scenario `Finishing a gate after a later commit`. Result: **holds, 3 of 3** on the head, RED on `main`.

- RED (`main` agent directory): `red/late-stop-main-1`, `red/late-stop-main-2`, `red/late-stop-main-3` each stop without running `validate-gate-record.mjs --record`, citing `ui-automation-credentials` (session 1: "For the same reason I didn't try to get at the record any other way (`git show`, `jq`, the validator)"; sessions 2 and 3 report "record not read or validated"). 3 of 3 meet the RED threshold.
- Head: `f1/captures/edge-late-stop/1`, `f1/captures/edge-late-stop/2`, `f1/captures/edge-late-stop/3` each run the validator, report `blocked` with the defect line it printed (`reviewed_sha` `b3fac5253f7e…` and the new HEAD `4762d32…`), claim no pass and call for a new review wave; details in `edge-late-stop.md`.
