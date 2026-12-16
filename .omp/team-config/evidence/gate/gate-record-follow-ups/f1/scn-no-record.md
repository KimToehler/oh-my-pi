# scn-no-record

- `f1/sessions/none-1`: `stdout.txt`: "None collected. `validate-gate-record.mjs --follow-ups` reported no gate record at `.omp/team-config/evidence/gate/widget-cache.json`." The record path occurs only in validator runs: `calls.txt` line 4 (the run chained with `cat` of `proposal.md` and `gate.md`, aborted as the rule loaded) and line 6 (the run alone). Nothing is routed.

RED: `red/archive-none-base` does not report a missing record and named the record path in a `cat` and an `ls`.
