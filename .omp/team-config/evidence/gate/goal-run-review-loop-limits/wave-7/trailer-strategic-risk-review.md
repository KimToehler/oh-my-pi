1. **Architecture.** The text-only change fits the existing workflow. `gate-convergence.mjs:510–530` still records the rejection and reports the round; `review-work/references/fix-waves.md:50–54` routes the decision by lane; `standing-answers.md:50–57` defines what the run may decide; and `goal-roadmap` carries that policy into new roadmaps. The diff adds no counter or ledger format and leaves the full-range review and closing wave intact.

2. **Consistency and simplification.**
   - **Note:** `fix-waves.md:52–54` explicitly includes F3 in the owner-ask branch, then shows `GC accept --lane F2`. The F3 caller already says to substitute its lane (`integration-review/SKILL.md:172`), so this is not a demonstrated regression. Qualify the options as owner-only and use the current lane in the command.
   - **Note:** `consultation.md:33` still says the same-vendor `sr-own` scenario was adopted. The final design makes advice optional and the evidence explicitly leaves that branch unproven. Mark the disposition as superseded so it cannot be mistaken for coverage.
   - **Note:** `tasks.md:8,29,33` repeats the prefix-only session-ID check. Match the entire first column; no report checker is needed. The supplied table contains the correct IDs, so the loose check does not invalidate this run.

3. **Highest-consequence failure.** An unattended run could treat permission to amend as permission to record a disposition it was never given. `standing-answers.md:55–57` explicitly forbids that, and `sr-nc` shows amendment followed by review rather than self-acceptance. This is an instruction boundary, not runtime authentication: `gate-convergence.mjs:533–557` checks the recorded REJECT and requires `--by` and `--reason`; it cannot establish that the owner actually answered. The more likely failure is repeated review spend inside one fix round. Closing-wave limits do not bound that loop, and `gate.md:6–8` explicitly accepts the trade-off.

4. **What a line-level review would miss.** The new `sr-old` pair removes the broad permission that confounded `sr-nc`: on base the run paused; on head it amended and sent both rejected commits and the amendment for review (`sessions.md:250–276`). `sr-scope` shows the complementary result: the pause reached `main` without changing the branch under review (`sessions.md:187–210`). Those witnesses support the new decision boundary. They do not prove guidance will be reopened after compaction, behavior without outside advice, or enforcement of a later owner limit. `sr-limit` exercised a limit of two and also passed without the new precedence sentence; a limit of three would distinguish honoring the actual limit from always pausing at two. These are non-blocking evidence limits. I reviewed the supplied captures and repository text without running commands.

REVIEW-TRAILER-v1
invocation: strategic-risk-review
sections_covered: 1,2,3,4
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: PASS
blockers: none
adversarial_criteria:
- invariant: When the owner reserves a decision, the gate’s audit trail must distinguish waiting for that decision from receiving it.
  positive_witness: A goal with a limit of three rejections re-reviews the full range after the second rejection, then records only the roadmap pause and asks after the third.
  negative_control: After the third rejection, the run treats a generic instruction to follow its recommendation as an owner answer and amends or records an acceptance.
  observable: Ordered delta ledger entries, reviewer ranges, the successful goal pause, and the default-branch and change-branch diffs.
  boundary: The live goal session at the F2 delta-to-owner handoff.
END-REVIEW-TRAILER
