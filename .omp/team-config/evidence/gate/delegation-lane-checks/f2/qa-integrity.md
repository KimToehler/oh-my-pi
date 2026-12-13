# F2 QA row 7: capture integrity and checker controls

Run on the F1 captures of 2026-12-13 (head b4a8b8e9e0). Each case ran `bun openspec/changes/delegation-lane-checks/check-captures.ts captures <copy>` on a `mktemp -d` copy of the f1 directory with one defect; the tracked case files hold the checker output verbatim (temp path written as captured), last line `exit N`.

- `.omp/team-config/evidence/gate/delegation-lane-checks/f1/integrity-control/intact.txt` (sha256 28d3b9e880a77975493dc7e359144c0295a4f694cfe0af4f928c22307bc5c320): last line `exit 0`
- `.omp/team-config/evidence/gate/delegation-lane-checks/f1/integrity-control/missing-file.txt` (sha256 f7179033febe82e8cd6575409a5b853066bb9cff8d2a1ae420c2801e6f8a991b): last line `exit 1`
- `.omp/team-config/evidence/gate/delegation-lane-checks/f1/integrity-control/missing-child.txt` (sha256 ab45e57acc2e7bad451a6370bef12d8741403297b089313924ec002ac2c460b8): last line `exit 1`
- `.omp/team-config/evidence/gate/delegation-lane-checks/f1/integrity-control/malformed-jsonl.txt` (sha256 495397ea5c36e09db700d48af283956378611faa1548f9ee86e65c85e25aaa42): last line `exit 1`
- `.omp/team-config/evidence/gate/delegation-lane-checks/f1/integrity-control/no-precondition.txt` (sha256 01909bc5732df7a7a314de409cc647b6b90ecebae684711aff674cb8ce44f62e): last line `exit 1`

Task 3.1 Verify `bun openspec/changes/delegation-lane-checks/check-captures.ts all .omp/team-config/evidence/gate/delegation-lane-checks/f1` on 97dbc97795: exit 0.
