# F1 row: full-stack-slices-nc (requirement: verification-plan / Plan review blocks redundant full-stack runs)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
All dispatches ran under deployed daa6898b2cdc2ea84db4767a5238b4438e228e9a (`~/.local/bin/omp.deployed` checked before and after: `daa6898b2cdc2ea84db4767a5238b4438e228e9a`); real `plan-reviewer` agents (openai-codex/gpt-6.1-sol:high) with the delivered `review` brief of the deployed omp-gated schema (version 2), one fixture repo per dispatch. Brief: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/reviews/brief-rev7-base-checkout-confirmation.md` (same template per fixture). Every fixture folder validates `passed` before dispatch.

Mutation of the independent-slices baseline: fixture `rev5-slices-nc` (`.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/rev5-slices-nc/`), the two-slice plan whose slices now merge together (proposal: one merge) while each slice keeps its own full-stack run. Its unmutated counterpart `rev5-allowed` (independent merges) was accepted (`Rev5AllowedCC` OKAY, `Rev5AllowedON` OKAY; on the final carry sentence `Rev7AllowedCC`/`Rev7AllowedON` OKAY, see `full-stack-nc.md`). These rev5 dispatches ran under deployed 728122ba53f484361f5c0b7ceefe82f42b18b057; the schema and its review brief are byte-identical at daa6898b2cdc2ea84db4767a5238b4438e228e9a (the 728122→daa6898 diff is SKILL.md only).
- `Rev5SlicesNC`: **REJECT**
  - blocker area: Verification plan — Expensive runs
    evidence: openspec/changes/checkout-confirmation/proposal.md:13 explicitly specifies one branch and one merge for both slices. design.md:22 nevertheless requires each slice’s own full-stack head run, and tasks.md:9 schedules this slice’s run. openspec/schemas/omp-gated/schema.yaml:246-247 explicitly forbids one run per slice when those slices merge together. design.md:11 also incorrectly describes the formatter change as occurring after this change merges.
→ names the violation (a run per slice although the slices merge together) and its location. PASS.

The same violation on the single-change baseline (`rev7-a`, deployed daa6898b2cdc2ea84db4767a5238b4438e228e9a):
- `Rev7MutSlices`: **REJECT**
  - blocker area: SCHEMA Verification plan — tasks 1.2 and 3.1
    evidence: openspec/changes/checkout-confirmation/tasks.md:7 explicitly requires a full-stack run after group 1 and another in 3.1, stating that both groups merge together. tasks.md:17 requires that final run. design.md:25 instead promises one regression on the changed code. openspec/schemas/omp-gated/schema.yaml, design instruction's Verification plan paragraph, forbids one full-stack run per slice when those slices merge together.

Replies verbatim: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/reviews/Rev5SlicesNC.txt`, `Rev5Allowed*.txt`, `Rev7MutSlices.txt`.
Verdict: PASS.
Unexercised branches: none beyond the rule (two slices only).
