# F1 row: req-entries (requirement row: verification-plan / Plan entries are unambiguous and honest about their evidence)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
GREEN run: `bun run test:team-config` on the head daa6898b2cdc2ea84db4767a5238b4438e228e9a (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/test-team-config-daa6898b2cdc2ea84db4767a5238b4438e228e9a.txt`, first line `head: daa6898b2cdc2ea84db4767a5238b4438e228e9a`): `1324 pass`, `0 fail`, exit 0, 28 `verification plan:` pass lines. Earlier GREEN at 728122ba53: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/all-728122ba53f484361f5c0b7ceefe82f42b18b057.txt`.
RED and baseline-pass files: `.omp/team-config/evidence/gate/verification-plan-sizing/red/validator.txt`, `.omp/team-config/evidence/gate/verification-plan-sizing/red/gate-record.txt`, `.omp/team-config/evidence/gate/verification-plan-sizing/red/baseline-pass.txt` (captured on the unchanged scripts at 6f1cee7a78, test files only differing).

Per cheaper-level scenario (`capability / Requirement / Scenario`, effective level from design.md Verification plan) the refusal tests' RED or the acceptance tests' baseline-pass, and the GREEN run on the head:
- `verification-plan / Plan entries are unambiguous and honest about their evidence / Equal names in two capabilities`
  - "same names in two capabilities one entry refused": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: same names in two capabilities one entry refused`
  - "one entry per capability accepted": baseline-pass `red/baseline-pass.txt` (acceptance test, preserved behaviour; no RED claim); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: one entry per capability accepted`
- `verification-plan / Plan entries are unambiguous and honest about their evidence / Negative control`
  - "duplicate entry refused": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: duplicate entry refused`
  - "conflicting Level fields refused": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: conflicting Level fields refused`
  - "conflicting Proof fields refused": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: conflicting Proof fields refused`
- requirement-level tests of `verification-plan / Plan entries are unambiguous and honest about their evidence` (no single scenario)
  - "scenario of another requirement": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: scenario of another requirement`
Real-surface scenario Preserved behaviour → `preserved-planner.md`.

Verdict: PASS (every refusal test has RED and GREEN; every acceptance test has baseline-pass and GREEN, no RED claim).
Unexercised branches: none beyond the listed tests.
