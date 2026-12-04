# F1 row: req-design-map (requirement row: verification-plan / A design maps every requirement to its cheapest level)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
GREEN run: `bun run test:team-config` on the head daa6898b2cdc2ea84db4767a5238b4438e228e9a (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/test-team-config-daa6898b2cdc2ea84db4767a5238b4438e228e9a.txt`, first line `head: daa6898b2cdc2ea84db4767a5238b4438e228e9a`): `1324 pass`, `0 fail`, exit 0, 28 `verification plan:` pass lines. Earlier GREEN at 728122ba53: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/all-728122ba53f484361f5c0b7ceefe82f42b18b057.txt`.
RED and baseline-pass files: `.omp/team-config/evidence/gate/verification-plan-sizing/red/validator.txt`, `.omp/team-config/evidence/gate/verification-plan-sizing/red/gate-record.txt`, `.omp/team-config/evidence/gate/verification-plan-sizing/red/baseline-pass.txt` (captured on the unchanged scripts at 6f1cee7a78, test files only differing).

Per cheaper-level scenario (`capability / Requirement / Scenario`, effective level from design.md Verification plan) the refusal tests' RED or the acceptance tests' baseline-pass, and the GREEN run on the head:
- `verification-plan / A design maps every requirement to its cheapest level / Risky change with one line`
  - "No expensive level refused for risky": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: No expensive level refused for risky`
- `verification-plan / A design maps every requirement to its cheapest level / Negative control`
  - "entry without proof": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: entry without proof`
- requirement-level tests of `verification-plan / A design maps every requirement to its cheapest level` (no single scenario)
  - "missing section": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: missing section`
  - "requirement unnamed": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: requirement unnamed`
  - "invalid level": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: invalid level`
  - "No expensive level accepted for standard": baseline-pass `red/baseline-pass.txt` (acceptance test, preserved behaviour; no RED claim); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: No expensive level accepted for standard`
  - "complete plan accepted": baseline-pass `red/baseline-pass.txt` (acceptance test, preserved behaviour; no RED claim); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: complete plan accepted`
Real-surface scenarios of this requirement are their own rows: Requirement shown by a unit test → `tasks-red-path.md`; Standard change without an expensive level → `standard-one-line.md`.

Verdict: PASS (every refusal test has RED and GREEN; every acceptance test has baseline-pass and GREEN, no RED claim).
Unexercised branches: none beyond the listed tests.
