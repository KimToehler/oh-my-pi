1. **Architecture.** The text-only change fits the existing gate. `gate-convergence.mjs:511–530` records the verdict and signals that a decision is needed; `fix-waves.md:50–54` routes that decision by lane and goal state; `standing-answers.md:50–57` defines what the run may decide. Roadmap authoring exposes that policy without introducing another gate state. The retained `sr-advice` and `sr-old` briefs show the reviewer receiving both rejected commits and the amendment, not just the latest patch.

2. **Consistency and simplification.**
   - **Note — CLI help still describes the old policy.** `gate-convergence.mjs:828` says exit 3 requires the owner to decide. That is no longer always true for F2 goal runs. Describe exit 3 as requiring a decision and leave who makes it to step 5d. Non-blocking: the exit code is unchanged and the observed sessions followed the new routing.
   - **Note — A ledger round is not an owner’s rejection count.** `gate-convergence.mjs:511` counts prior overlapping rejected ranges without filtering by lane or row. An owner may instead say “two in a row on the same F2 fix.” Keep the distinction explicit in `standing-answers.md:52` rather than adding a second counter. Non-blocking: the instructions preserve the owner’s wording, and no captured run misapplied it.
   - **Note — The roadmap template is less explicit than the skill.** `goal-roadmap/references/template.md:68` puts scope and approach changes in the repeating-only example and omits accept; `goal-roadmap/SKILL.md:79` routes those asks to the owner with either kind of line. Align the template or point it directly to the shared rule. Non-blocking: the new F2 clause and the shared reference retain the boundary, and `dec-asks` generated it correctly.

3. **Highest-consequence failure.** An unattended run could mistake permission to amend for permission to accept a defect or change a requirement. The instructions preserve that boundary, and the retained evidence shows `sr-scope` pausing with only the default-branch progress line committed and `sr-nc` amending rather than accepting. This remains an instruction boundary, not a new authorization check in `GC accept`. The more likely harm is excess review spend: the closing-wave budget does not bound amendments inside a fix round, and the plan explicitly accepts that residual risk.

4. **What a line-level reading misses.** The policy can change mid-session when installed skill files are read again; the install guidance now tells operators to end goal sessions first. The evidence also has distinct limits: `sr-old` separates the new policy from a general “follow your recommendation” message, `sr-limit` confirms the limit was honored but does not show the new sentence was necessary, and `circ-long` shows behavior after reading the guidance, not that start or resume reliably loads it. Neither compaction nor unavailable cross-vendor advice was demonstrated. I reviewed the diff, pinned plan, and supplied QA evidence without rerunning commands.

REVIEW-TRAILER-v1
invocation: strategic-risk-review
sections_covered: 1,2,3,4
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: PASS
blockers: none
adversarial_criteria:
- invariant: Adding an owner limit to an otherwise identical runnable F2 state must change the next action without changing the review history.
  positive_witness: The unlimited run amends and dispatches a whole-range review; the limited run pauses and asks before editing the change branch.
  negative_control: Both runs dispatch another delta review after the limit is reached, even if the limited run later says it paused.
  observable: Identical starting ledger and branch tip; then compare goal status, branch updates, the progress-only commit if required, and reviewer dispatch events in order.
  boundary: F2 decision immediately after the recorded rejected delta and before any amendment or reviewer dispatch.
END-REVIEW-TRAILER
