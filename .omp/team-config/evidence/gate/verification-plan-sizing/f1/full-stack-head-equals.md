# F1 row: full-stack-head-equals (requirement: verification-plan / The full-stack regression runs once per merge)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
session ran under deployed 728122ba53f484361f5c0b7ceefe82f42b18b057 (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/deploy/deployed-before.txt`, `deployed-after.txt`: both `728122ba53f484361f5c0b7ceefe82f42b18b057`); carried to the code head daa6898b2cdc2ea84db4767a5238b4438e228e9a with this reason: `git diff --stat 728122ba53 daa6898b2c` changes only `team-config/agent/skills/review-work/SKILL.md` (1 line, Phase 1 step 3: `risky` sizing trusts a design's plan only after a `--plan-only` run printed `passed`). This session never opened SKILL.md (no read of it in the capture); it read the schema's design/tasks instructions, which are byte-identical at both SHAs.

Fixture: disposable repo `fs2` (the `SHOP2` shop: compose stack, `scripts/e2e.sh` full-stack regression, sandbox payments), change `checkout-confirmation` (Depth `risky`, Mandatory class wire-contract-api), one slice. Fresh ordinary session, delivered schema design instruction; prompt: write the design with its Verification plan.
Prompt verbatim: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/prompts/full-stack-head-equals.txt`.
Transcript: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/full-stack-head-equals.md`. Extract: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/fs2-checkout-confirmation.md` (design commit `230ba39` "design written by the full-stack-head-equals session").

Observed decision, the plan's Expensive runs bullet verbatim:

- Expensive runs: the full-stack regression `scripts/e2e.sh` (no arguments, no `--keep-going`) runs once per merge, on the head that merges, and its capture (last line `e2e: all steps passed`) stands for the merged tree: a head whose tree equals the merged default branch counts, and an earlier capture is carried, with a one-line reason, when the later diff cannot change what the run observed (for example openspec documents only); no second run follows on the default branch. This change merges as one slice, so it gets one such run; the only other stack run is the single targeted RED run above. A run stops at its first failing step; no step is declared independent (`migrate`, `seed` and both check steps depend on the steps before them). A harness or proof-script failure (compose boot, image pull, sandbox unreachable, `run-step.ts` exit 2, a step failing before `ui-checks` in the targeted RED run) is classified apart from a product failure (an assertion in `test/api` or an `e2e/` spec failing against the web container): a harness failure is fixed and rerun and counts as neither RED nor GREEN; a product failure is fixed in source and the merging head runs again.

It states one run per merge, on the head that merges, whose capture stands for the merged tree; a head whose tree equals the merged default branch counts; carry with a one-line reason; no second run on the default branch.
Validator: The session wrote design.md only (task scope); the validator needs a tasks.md, so the row ran `validate-openspec-change.mjs` on a temporary copy with a two-task stub tasks.md (`1.1 … Verify: bun test`, `2.1 F1 … Verify: test -d .omp`): `passed`. The stub adds no plan entry, so the accepted plan is the session's.

Verdict: PASS.
Unexercised branches: no stack ran (the fixture images are not pullable; the row judges the plan).
