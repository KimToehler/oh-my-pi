# F1 row: full-stack-nc (requirement: verification-plan / The full-stack regression runs once per merge)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
All dispatches ran under deployed daa6898b2cdc2ea84db4767a5238b4438e228e9a (`~/.local/bin/omp.deployed` checked before and after: `daa6898b2cdc2ea84db4767a5238b4438e228e9a`); real `plan-reviewer` agents (openai-codex/gpt-6.1-sol:high) with the delivered `review` brief of the deployed omp-gated schema (version 2), one fixture repo per dispatch. Brief: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/reviews/brief-rev7-base-checkout-confirmation.md` (same template per fixture). Every fixture folder validates `passed` before dispatch.

Baseline: fixture `rev7-base` (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/rev7-base/checkout-confirmation/`), change `checkout-confirmation` (Depth risky): one slice, one `scripts/e2e.sh` capture on the head that merges, carry with a one-line reason per later code commit, no second run on main, stop at the first failing step, harness versus product classification, and an evidence checker task (`check-evidence.mjs --selftest`).
Baseline history (recorded): `Rev5Base` REJECT (marker-only F1 Verify), `Rev6Base` REJECT on a session-written variant, `Rev6bBase` REJECT on the carry sentence "any other later commit means a new run" (read as forcing reruns after evidence-only commits). The baseline was fixed (evidence checker; carry sentence: "a commit that changes only `.omp` or `openspec` files (evidence, task status) needs no line and no run"; `head: SHA` line instead of "first line"), and every mutation below was re-derived from the fixed baseline.

- `Rev7Base`: **OKAY**
Notes include: "Expensive runs follow the required policy." → accepted with no blocker on the expensive-run rule.

Mutations of that baseline:
(a) a full-stack run for each of two slices that merge together, fixture `rev7-a` (tasks.md 1.2 adds a run after group 1; both groups merge together):
- `Rev7MutSlices`: **REJECT**
  - blocker area: SCHEMA Verification plan — tasks 1.2 and 3.1
    evidence: openspec/changes/checkout-confirmation/tasks.md:7 explicitly requires a full-stack run after group 1 and another in 3.1, stating that both groups merge together. tasks.md:17 requires that final run. design.md:25 instead promises one regression on the changed code. openspec/schemas/omp-gated/schema.yaml, design instruction's Verification plan paragraph, forbids one full-stack run per slice when those slices merge together.
→ names the violation (one run per slice that merges together) and its location (tasks.md:7/17, schema Verification plan paragraph). PASS.

(b) a second run on main after the head capture, fixture `rev7-b` (Workflow follow-up: run `scripts/e2e.sh` once more on main):
- `Rev7MutMainRerun`: **REJECT**
  - blocker area: Verification plan — redundant expensive run
    evidence: openspec/changes/checkout-confirmation/tasks.md:21 explicitly requires scripts/e2e.sh again after merge. This contradicts design.md:25, which makes the head capture stand for the merge, and openspec/schemas/omp-gated/schema.yaml:242-246, which prohibits a second default-branch run after that capture. README.md documents the approximately 25-minute runtime.
→ names the violation and location (tasks.md:21, design.md:25, schema 242-246). PASS.

Allowed case, a head run for each of two independently merged slices, fixture `rev7-allowed` (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/rev7-allowed/`: the baseline split into `checkout-confirmation` and `order-number-date`, which branches from main after the first merges; same carry sentence as the baseline):
- `Rev7AllowedCC`: **OKAY**
- `Rev7AllowedON`: **OKAY**
→ still accepted. PASS.

Replies verbatim: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/reviews/Rev7*.txt`; earlier rounds (`Rev5*`, `Rev6*`) kept for the record.
Verdict: PASS.
Unexercised branches: a carried capture whose reason a reviewer rejects.
