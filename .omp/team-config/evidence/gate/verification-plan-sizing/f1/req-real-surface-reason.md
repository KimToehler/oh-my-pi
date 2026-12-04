# F1 row: req-real-surface-reason (requirement row: verification-plan / A real-surface level states why a cheaper level cannot show the failure)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
GREEN run: `bun run test:team-config` on the head daa6898b2cdc2ea84db4767a5238b4438e228e9a (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/test-team-config-daa6898b2cdc2ea84db4767a5238b4438e228e9a.txt`, first line `head: daa6898b2cdc2ea84db4767a5238b4438e228e9a`): `1324 pass`, `0 fail`, exit 0, 28 `verification plan:` pass lines. Earlier GREEN at 728122ba53: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/all-728122ba53f484361f5c0b7ceefe82f42b18b057.txt`.
RED and baseline-pass files: `.omp/team-config/evidence/gate/verification-plan-sizing/red/validator.txt`, `.omp/team-config/evidence/gate/verification-plan-sizing/red/gate-record.txt`, `.omp/team-config/evidence/gate/verification-plan-sizing/red/baseline-pass.txt` (captured on the unchanged scripts at 6f1cee7a78, test files only differing).

Per cheaper-level scenario (`capability / Requirement / Scenario`, effective level from design.md Verification plan) the refusal tests' RED or the acceptance tests' baseline-pass, and the GREEN run on the head:
- `verification-plan / A real-surface level states why a cheaper level cannot show the failure / Negative control`
  - "real-surface without reason": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: real-surface without reason`
  - "placeholder reason": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: placeholder reason`
- requirement-level tests of `verification-plan / A real-surface level states why a cheaper level cannot show the failure` (no single scenario)
  - "real-surface without Expensive runs": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: real-surface without Expensive runs`
Real-surface scenario Device behaviour → `planner-real-surface.md`.

Verdict: PASS (every refusal test has RED and GREEN; every acceptance test has baseline-pass and GREEN, no RED claim).
Unexercised branches: none beyond the listed tests.
