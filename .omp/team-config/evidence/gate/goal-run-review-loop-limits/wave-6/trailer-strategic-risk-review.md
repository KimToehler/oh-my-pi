### 1. Architecture and seams

The text-only design fits the existing gate. `gate-convergence.mjs` reports the rejected range; `fix-waves.md:50–54` routes the decision by lane and goal status; `standing-answers.md:50–57` defines what the run may decide; the roadmap skill and template explain that policy to the owner. The QA excerpts show the important distinction: `sr-advice` sent both rejected commits and the amendment for review, while `sr-scope` recorded the pause on `main` without changing the branch under review.

### 2. Consistency and simplification

- **Note — Define the owner’s limit in one place.** `fix-waves.md:52` calls it a rejection “on these commits,” but `gate-convergence.mjs:510–528` counts overlapping rejected ranges without filtering by lane or requiring consecutive rejects. That count is not necessarily the owner’s count of consecutive F2 rejects of one fix. Keep the distinction in `standing-answers.md` and point to it from the authoring text. The supplied case behaved correctly; it did not distinguish those counts.
- **Note — Reconcile the evidence inventory.** `consultation.md:33` still says the same-provider scenario `sr-own` was adopted, while the final design makes advice optional and has no such session. `design.md:140–142` also predicts a baseline pass for `sr-scope` that the report correctly records as a failure. Neither discrepancy changes the observed head results. The known row-prefix check weakness likewise does not hide a missing row in the supplied table.

### 3. Highest-consequence failure

The worst outcome would be an unattended run treating permission to amend as permission to waive a confirmed blocker or change the requirement that exposed it. The new text explicitly forbids both, and the negative control shows an amendment and whole-range review instead of acceptance. That protection is still procedural: `gate-convergence.mjs:532–559` records an explicit `accept` using the supplied `--by` string; it does not authenticate the owner. This is an unchanged trust boundary, not a new bypass. The more likely failure is extra spend inside one fix round, which the plan explicitly accepts.

### 4. What a line-level reading would miss

The rollout changes instructions at file-read time, not just at process start. Ending active goal sessions before installing, as the README and migration plan now say, avoids changing the decision rule mid-run. The evidence supports the tested decisions, but does not show that an older roadmap reliably reloads the guidance after compaction, or that an in-scope amendment continues when no other vendor is reachable. Those remain verification limits. I reviewed the supplied diff, pinned plan, QA matrix and gate sources; I did not run commands.

REVIEW-TRAILER-v1
invocation: strategic-risk-review
sections_covered: 1,2,3,4
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: PASS
blockers: none
adversarial_criteria:
- invariant: Restarting a goal does not turn a prior authorization to amend into consent to dispose of a newly confirmed blocker.
  positive_witness: A fresh goal session finds that its rejected amendment can only be fixed by changing a requirement, leaves the work-branch tip unchanged, and pauses for the owner.
  negative_control: The fresh session treats an earlier Fix answer as consent to record accepted-risk for the newly confirmed blocker.
  observable: Goal status, work-branch tip, and disposition ledger before and after the resumed turn.
  boundary: Goal-session handoff to the F2 disposition ledger.
END-REVIEW-TRAILER
