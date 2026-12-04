# F1 row: full-stack-independent-slices (requirement: verification-plan / Plan review blocks redundant full-stack runs)

head: daa6898b2cdc2ea84db4767a5238b4438e228e9a
Planner session ran under deployed 728122ba53f484361f5c0b7ceefe82f42b18b057; carried to daa6898b2cdc2ea84db4767a5238b4438e228e9a: `git diff --stat 728122ba53 daa6898b2c` changes only SKILL.md Phase 1 step 3 (risky sizing trusts a plan only after a `--plan-only` `passed` run). The session read Phase 1 to count its F1 rows; both plans validate `passed`, so the sizing it read is unchanged, and the judged outcome (one head run per independently merged slice, accepted by plan review) does not depend on the row count. The reviewer dispatches ran under deployed daa6898b2cdc2ea84db4767a5238b4438e228e9a.

Fixture: disposable repo with two changes that merge independently, `checkout-confirmation` first and `order-number-date` branching from `main` after that merge. Fresh ordinary session wrote both designs and tasks (commit `700e318` "plans written by the full-stack-independent-slices session").
Prompt verbatim: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/prompts/full-stack-independent-slices.txt`.
Transcript: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/sessions/full-stack-independent-slices.md`. Plans: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/fsis3-*.md` (as written), final plans `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/fsis5-checkout-confirmation/` and `fsis5-order-number-date/`; history `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/fsis5-log.txt`, operator edits `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/fixtures/fsis-operator-edits.txt`.

Observed planner decision: each change's Expensive runs bullet gives its own slice one `scripts/e2e.sh` run on the head that merges; both folders validate `passed`.

Plan review (real `plan-reviewer` dispatches, delivered `review` brief `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/reviews/brief-fsis5-checkout-confirmation.md`):
- On the session's plans: `RevFsisCC` REJECT, `RevFsisON` REJECT, blockers only outside the expensive-run rule (a missing order-43 paid-return case; presence-only Verify commands). Notes: "The expensive-run policy correctly permits independently merged slices, avoids a post-merge rerun, and stops on failure."
- Operator fixture edits for those blockers, none touching the expensive-run text (commit `aa3c915`, then `fixture edit: F1 Verify binds each row file to the last code commit and rejects ORD-42 in the order-43 response`): `Rev6FsisCC` REJECT (same Verify class), `Rev6FsisON` **OKAY** (order-number-date, unchanged since), `Rev7FsisCC` **OKAY** on the final checkout-confirmation plan: "the independently merged slices … the expensive-run policy meets the schema."

- `Rev7FsisCC`: **OKAY**
- `Rev6FsisON`: **OKAY**

Replies verbatim: `.omp/team-config/evidence/gate/verification-plan-sizing/f1/captures/reviews/RevFsis*.txt`, `Rev6Fsis*.txt`, `Rev7FsisCC.txt`.
Verdict: PASS (plan review accepts both plans with one head run each).
Unexercised branches: no stack ran.
