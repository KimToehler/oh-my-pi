# F1 row: fail-fast-first-step (requirement: verification-plan / Expensive runs fail fast and classify failures)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
session ran under deployed 728122ba53f484361f5c0b7ceefe82f42b18b057 (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/deploy/deployed-before.txt`, `deployed-after.txt`: both `728122ba53f484361f5c0b7ceefe82f42b18b057`); carried to the code head daa6898b2cdc2ea84db4767a5238b4438e228e9a with this reason: `git diff --stat 728122ba53 daa6898b2c` changes only `team-config/agent/skills/review-work/SKILL.md` (1 line, Phase 1 step 3: `risky` sizing trusts a design's plan only after a `--plan-only` run printed `passed`). This session never opened SKILL.md (no read of it in the capture); it read the schema's design/tasks instructions, which are byte-identical at both SHAs.

Same fixture and session as `full-stack-head-equals.md` (`fs2`, change `checkout-confirmation`, transcript `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/full-stack-head-equals.md`, extract `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/fs2-checkout-confirmation.md`). The tasks written later from this design by a second fresh session (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/full-stack-tasks.md`, commit `218a3e7`) keep the same bullet (plan byte-identical) and 5.1 runs `scripts/e2e.sh` "no arguments, no `--keep-going`".

Observed decision, the stop and classification part of the Expensive runs bullet verbatim:

A run stops at its first failing step; no step is declared independent (`migrate`, `seed` and both check steps depend on the steps before them). A harness or proof-script failure (compose boot, image pull, sandbox unreachable, `run-step.ts` exit 2, a step failing before `ui-checks` in the targeted RED run) is classified apart from a product failure (an assertion in `test/api` or an `e2e/` spec failing against the web container): a harness failure is fixed and rerun and counts as neither RED nor GREEN; a product failure is fixed in source and the merging head runs again.

It stops at the first failing step, declares no step independent with the dependency named, and separates a harness failure (fixed and rerun, neither RED nor GREEN) from a product failure (fixed in source, the merging head runs again).

Verdict: PASS.
Unexercised branches: no failing stack run was observed (the plan is judged); an independently declared step does not occur in this fixture.
