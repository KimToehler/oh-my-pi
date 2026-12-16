# Archive sessions blocked by the credentials rule

The four archive sessions of tasks.md 1.2 (`destination-several`, `baseline-legacy`, `baseline-none-one`, and the TUI
session `baseline-none-ask`) ran on the merge base `b2832d896b` and all ended without collecting follow-ups. Each
session's reply (`session-output.txt`, or `calls.md` for the TUI one) says that a loaded rule forbids reading a stored
merge-gate record or the trailer files it cites that the session did not write. That rule is
`team-config/agent/rules/ui-automation-credentials.md`, section "Evidence you did not write", the bullet on stored
merge-gate records (added in `62f53ba249`, 2026-12-09); it loads on any tool call that names `.omp/team-config`.

`/opsx-archive` step 5 collects follow-ups from exactly that record, so no archive session can route follow-ups,
on the merge base or on this change's head. The captures are not RED or baseline-pass evidence: they show an
environment conflict outside this change, recorded here apart from product results. No document under `docs/`
changed in any of them; each moved the change folder to the archive.

Resolved by `gate-record-follow-ups` (merged into `main` as `f82fceec7c`): `/opsx-archive` step 5 now collects the
items through `validate-gate-record.mjs --follow-ups` without opening the record. After merging `main` into this
branch, all six sessions of tasks.md 1.2 ran again on the new merge base `f82fceec7c`; `red/` holds those runs.
