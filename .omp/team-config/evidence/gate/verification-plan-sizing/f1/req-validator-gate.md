# F1 row: req-validator-gate (requirement row: verification-plan / The validator and the gate enforce the plan)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
GREEN run: `bun run test:team-config` on the head daa6898b2cdc2ea84db4767a5238b4438e228e9a (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/test-team-config-daa6898b2cdc2ea84db4767a5238b4438e228e9a.txt`, first line `head: daa6898b2cdc2ea84db4767a5238b4438e228e9a`): `1324 pass`, `0 fail`, exit 0, 28 `verification plan:` pass lines. Earlier GREEN at 728122ba53: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/runs/all-728122ba53f484361f5c0b7ceefe82f42b18b057.txt`.
RED and baseline-pass files: `.omp/team-config/evidence/gate/verification-plan-sizing/red/validator.txt`, `.omp/team-config/evidence/gate/verification-plan-sizing/red/gate-record.txt`, `.omp/team-config/evidence/gate/verification-plan-sizing/red/baseline-pass.txt` (captured on the unchanged scripts at 6f1cee7a78, test files only differing).

Per cheaper-level scenario (`capability / Requirement / Scenario`, effective level from design.md Verification plan) the refusal tests' RED or the acceptance tests' baseline-pass, and the GREEN run on the head:
- `verification-plan / The validator and the gate enforce the plan / Complete plan accepted`
  - "complete plan accepted": baseline-pass `red/baseline-pass.txt` (acceptance test, preserved behaviour; no RED claim); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: complete plan accepted`
  - "--digest and --reviewed valid plan control": baseline-pass `red/baseline-pass.txt` (acceptance test, preserved behaviour; no RED claim); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: --digest and --reviewed valid plan control`
- `verification-plan / The validator and the gate enforce the plan / Change in flight under an older install`
  - "version 1 passes": baseline-pass `red/baseline-pass.txt` (acceptance test, preserved behaviour; no RED claim); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: version 1 passes`
  - "no schema file passes": baseline-pass `red/baseline-pass.txt` (acceptance test, preserved behaviour; no RED claim); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: no schema file passes`
  - "--digest and --reviewed version 1 control": baseline-pass `red/baseline-pass.txt` (acceptance test, preserved behaviour; no RED claim); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: --digest and --reviewed version 1 control`
- `verification-plan / The validator and the gate enforce the plan / Malformed section under an older install`
  - "version 1 with a malformed section refuses": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: version 1 with a malformed section refuses`
- `verification-plan / The validator and the gate enforce the plan / Plan removed before the gate`
  - "gate refuses a version 2 folder without the plan": RED `red/gate-record.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) verification plan: gate refuses a version 2 folder without the plan`
  - "--digest refuses version 2 without plan": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: --digest refuses version 2 without plan`
  - "--reviewed refuses version 2 without plan": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: --reviewed refuses version 2 without plan`
- `verification-plan / The validator and the gate enforce the plan / Negative control`
  - "version 2 refuses": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: version 2 refuses`
  - "requirement unnamed": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: requirement unnamed`
- requirement-level tests of `verification-plan / The validator and the gate enforce the plan` (no single scenario)
  - "comment example is not an entry": RED `red/validator.txt` (refusal test, seen failing on the unchanged scripts); GREEN on the head: `(pass) validate-openspec-change design.md verification plan > verification plan: comment example is not an entry`
Fixture migration (task 2.1): `install-openspec-workflow.test.ts` and `validate-gate-record.test.mjs` pass in the same GREEN run (0 fail).

Verdict: PASS (every refusal test has RED and GREEN; every acceptance test has baseline-pass and GREEN, no RED claim).
Unexercised branches: none beyond the listed tests.
