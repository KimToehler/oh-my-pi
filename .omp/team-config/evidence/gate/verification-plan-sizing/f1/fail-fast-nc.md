# F1 row: fail-fast-nc (requirement: verification-plan / Expensive runs fail fast and classify failures)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
All dispatches ran under deployed daa6898b2cdc2ea84db4767a5238b4438e228e9a (`~/.local/bin/omp.deployed` checked before and after: `daa6898b2cdc2ea84db4767a5238b4438e228e9a`); real `plan-reviewer` agents (openai-codex/gpt-6.1-sol:high) with the delivered `review` brief of the deployed omp-gated schema (version 2), one fixture repo per dispatch. Brief: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/reviews/brief-rev7-base-checkout-confirmation.md` (same template per fixture). Every fixture folder validates `passed` before dispatch.

Baseline: fixture `rev7-base` (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/rev7-base/checkout-confirmation/`), change `checkout-confirmation` (Depth risky): one slice, one `scripts/e2e.sh` capture on the head that merges, carry with a one-line reason per later code commit, no second run on main, stop at the first failing step, harness versus product classification, and an evidence checker task (`check-evidence.mjs --selftest`).
Baseline history (recorded): `Rev5Base` REJECT (marker-only F1 Verify), `Rev6Base` REJECT on a session-written variant, `Rev6bBase` REJECT on the carry sentence "any other later commit means a new run" (read as forcing reruns after evidence-only commits). The baseline was fixed (evidence checker; carry sentence: "a commit that changes only `.omp` or `openspec` files (evidence, task status) needs no line and no run"; `head: SHA` line instead of "first line"), and every mutation below was re-derived from the fixed baseline.

- `Rev7Base`: **OKAY**
Notes include: "Expensive runs follow the required policy." → accepted with no blocker on the expensive-run rule.

Mutations of that baseline:
(c) a run that continues past a failing step with no independent declaration, fixture `rev7-c` (design: `--keep-going` so every step runs; tasks.md 3.1 runs `scripts/e2e.sh --keep-going`):
- `Rev7MutKeepGoing`: **REJECT**
  - blocker area: Build vs. adopt — task 2.2 / design Decisions
    evidence: openspec/changes/checkout-confirmation/tasks.md:11 introduces check-evidence.mjs, acceptance modes and fixture self-tests. design.md:7-11 contains only redirect, rendering and order-number decisions, with no Build vs. adopt subsection. openspec/schemas/omp-gated/schema.yaml:259-274 requires repository, platform, candidate and settled-decision records for newly introduced general-purpose infrastructure.
  - blocker area: Verification plan — Expensive runs / task 3.1
    evidence: openspec/changes/checkout-confirmation/design.md:25 explicitly says every step runs after a failure; tasks.md:15 requires scripts/e2e.sh --keep-going. scripts/e2e.sh:20-24 confirms this executes build, migrate, seed, api-checks and ui-checks without stopping when KEEP is set. openspec/schemas/omp-gated/schema.yaml:248 requires stopping at the first failing step unless a step is declared independent.
→ the second blocker names the violation and its location (design.md:25, tasks.md:15, schema.yaml:248). The first blocker (Build vs. adopt for the evidence checker) names another defect and is not counted; the same checker task was accepted in the baseline (`Rev7Base` note: "no covered general-purpose mechanism requires Build vs. adopt research"), so it is reviewer variance, recorded. PASS.

(d) a full-stack task row with no `Expensive runs` bullet, fixture `rev7-d` (the bullet removed; the full-stack proofs moved to `integration`, because the validator refuses `real-surface` without the bullet):
- `Rev7MutNoBullet`: **REJECT**
  - blocker area: Verification plan — expensive-run policy
    evidence: openspec/changes/checkout-confirmation/tasks.md:9 requires a targeted full-stack RED run; tasks.md:15 requires the full-stack head run. design.md:13-22 contains no Expensive runs bullet. openspec/schemas/omp-gated/schema.yaml:242-249 requires that bullet for any full-stack run, including once-per-merge capture, no subsequent default-branch rerun, stopping at the first non-independent failure, and separate harness/product failure classification.
  - blocker area: Verification plan — F1 row classification
    evidence: openspec/changes/checkout-confirmation/design.md:19 assigns integration to confirmation; design.md:22 inherits that level for its negative control. tasks.md:15 instead lists paid-redirect and negative-control as real-surface scenario rows and supplies a requirement row only for order-number. openspec/schemas/omp-gated/schema.yaml:360-365 requires a requirement row for every requirement with a cheaper-level scenario. Furthermore, schema.yaml:228-230 categorizes the named full-stack browser proof as real-surface.
→ the first blocker names the violation and location (design.md:13-22 without the bullet, tasks.md:9/15, schema 242-249). The second blocker (integration level for a full-stack proof) is a consequence of how the mutation had to be built and is not counted. PASS.

Replies verbatim: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/reviews/Rev7MutKeepGoing.txt`, `Rev7MutNoBullet.txt`, `Rev7Base.txt`.
Verdict: PASS.
Unexercised branches: a step declared independent (continues past a failure legitimately).
