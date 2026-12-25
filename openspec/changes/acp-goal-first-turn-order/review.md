# Review

- **Verdict**: REJECT
- **Reviewed digest**: f408a69f4d690e6da09a21309a09f4ad5587d600c5f5341375689b435efd3269
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewA2-2, PlanReviewB2-2
- **Verifier**: blocker-verifier, PlanTriage2
- **Models**: PlanReviewA2-2 openai-codex/gpt-6.1-sol, PlanReviewB2-2 openai-codex/gpt-6.1-sol, PlanTriage2 openai-codex/gpt-6.1-sol
- **Round**: 2
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Scope A (PlanReviewA2-2)

**1.**

- Area: CHECK 6 — v1 goal-command entry-path parity
- Defect: With an idle v1 `/goal set Y` still preparing its image, steer `guidance`, then send `/goal pause` as another session/prompt. The planned own-prompt entry waits for the earlier prompt to end rather than withdrawing its objective. Y can therefore reach the model before the pause runs. A steered pause behind that own-prompt entry is also barred from overtaking it. This violates the later-goal-command requirement. Stop can recover the blocked session, but cannot undo work already started on Y.
- Evidence: openspec/changes/acp-goal-first-turn-order/specs/acp-goal-command/spec.md:49 requires later goal commands not to wait for the earlier first turn or waiting input. design.md:34 says an own-prompt entry waits for the open work to end, does not overtake earlier input, and cannot be overtaken by later goal commands; design.md:50 retains promptQueue for this path. packages/coding-agent/src/modes/acp/acp-surface-v1.ts:135-136 implicitly cancels only when session.isStreaming; :162-170 and :251-258 otherwise await the preceding prompt. Image preparation precedes #promptWithMessage (agent-session.ts:12233-12242, :12439), whose :12972 raises the in-flight count used by isStreaming (:10165-10166). Thus this ordinary preparation window does not trigger implicit cancellation.
- Change: Design how a later v1 own-prompt goal command withdraws the outstanding first turn before waiting for its predecessor, without letting guidance enter the wrong foreground. Also prevent an own-prompt reservation from blocking subsequent steered goal controls. Add controls for both sequences while the first image remains held; pause must be confirmed before preparation finishes and Y must never reach the model.
- Verifier: confirmed, blocking true, protected false. The concrete preparation-window sequence is supported: acp-surface-v1.ts:135-136 cancels only when isStreaming, otherwise :162-170 and :251-258 serialize behind the preceding prompt. agent-session.ts:12233-12242 prepares images before #promptWithMessage (:12439), whose :12972 begins the in-flight accounting used by isStreaming (:10165-10166). Design D1 explicitly makes an own-prompt goal entry wait for the open work to end and forbids later goal commands overtaking it; D3 retains v1 promptQueue. Consequently a new own-prompt pause cannot withdraw Y before preparation finishes, and a subsequent steered pause cannot bypass that reservation. This contradicts spec.md:49-54, which requires pause confirmation during preparation and no model receipt of Y. This is a delivery-rule defect, not merely missing verification; planned overtake tests do not resolve the contradictory design. Ordinary v1 use can therefore start model work on an objective the user has already paused.

### Scope B (PlanReviewB2-2)

none

## Residuals

none

## Notes

### PlanReviewA, round 1

- D2/D7: make the release point for commands returning no first turn explicit. The existing #runGoalCommandPrompt awaits #finishPromptWhenQuiescent before its finally block (packages/coding-agent/src/modes/acp/acp-agent.ts:1742-1746); adding the new universal hold but releasing it only there would self-deadlock /goal show or /goal pause. Release before awaiting quiescence. Nonblocking because design.md:39 already permits this ordering; the ambiguity is repairable during implementation.
- D4's dependency description is inaccurate: design.md:58 says the plan-model switch waits for the foreground's end, but packages/coding-agent/src/modes/acp/acp-agent.ts:3521-3523 waits for session.waitForIdle(), not ForegroundWork.ended. Correct the wait graph; the conservative exclusion of v2 entries from quiescence remains reasonable, so this does not block.

### PlanReviewB, round 1

- Coverage — Input sent after a goal command waits for its first turn: task 1.1 runs acp-v2.test.ts tests prefixed 'goal-first-turn order:': Message after an objective (4), Message after an interview (4), Skill after an objective (4), Extension command after an objective (2), Compact and a message after an objective (4), and Message sent while earlier input still waits (1). Task 2.1 proves Negative control by mutating Message after an objective, plus the separate earlier-message rule. These tests can expose the stated ordering failures.
- Coverage — A later goal command overtakes waiting input: task 1.1 runs 'goal-first-turn overtake: Pause overtakes a waiting message' (4) and 'Replacement overtakes a waiting message' (4). Task 2.1 mutates the pause test for Negative control. Holding preparation open makes both premature submission and failure to overtake observable.
- Coverage — A Stop drops waiting input: task 1.2 runs 'goal-first-turn stop: Stop while a message waits' (4), 'Session closed while a message waits' (4), and 'Stop while a message waits for the plan model switch' (1). Task 2.1 mutates Stop while a message waits for Negative control. These cover the named scenarios, subject to the implicit-Stop gap above. Keep preparation held until the post-Stop prompt is answered to establish queue replacement, rather than merely eventual recovery after preparation finishes.
- Coverage — Waiting input goes on when the first turn does not come: task 1.3 runs 'goal-first-turn dropped: Mode change while a message waits' (4), 'Preparation fails while a message waits' (4), 'Refused first turn while a message waits' (2), and 'Pause before the preparation fails' (2). Task 2.1 mutates Preparation fails while a message waits for Negative control. Assert actual model delivery and terminal prompt outcomes, not steering acknowledgment alone.
- Task audit — 1.1/1.2/1.3 select 27/9/12 behavioral tests with pipefail; 2.1 requires failing assertions from the named controls and negative-fixture selftests; 2.2 runs the five preserved files plus the 48 new tests, expecting 612 passes. Its check:ts does include lint through check:tools (package.json:88-89). The three amended compact rows exist at acp-v2.test.ts:1898-1927.
- F1 audit — task 3.1 supplies three real-session minimum rows and requirement artifacts citing scenario-specific RED/baseline-pass and head GREEN evidence. Its checker/selftest can reject missing rows, broken citations and missing passing head tests. The inherited ten requirements are assigned the existing 70 goal-command tests rerun by 2.2; the referenced RED files and client script exist. Judge the retained exchanged messages and file outputs directly, rather than treating the checker as a behavioral verdict.
- Repairable F1 tooling detail — extend the copied client to accept image blocks and submit follow-up requests concurrently. The existing acp-goal-command/f1/acp-qa.mjs:90-103 prompt and steer helpers send text blocks only. An unchanged copy cannot execute the new image-bearing minimum rows. This is a proof-command repair at apply, not a blocker.

### PlanReviewB2-2, round 2

- openspec/changes/acp-goal-first-turn-order/design.md:149: Prefer the existing CostGate.check spy used at packages/coding-agent/test/acp-v2.test.ts:1741–1767 over replacing session insertion for the new refusal scenario. It requires no real spending and preserves the production dropped-outcome/error sequence. Nonblocking: the planned preserved tests already exercise real-session refusal handling.
- openspec/changes/acp-goal-first-turn-order/design.md:147 and tasks.md:18: Clarify the Expensive runs bullet to include the real-model F1 runs and repeated predecessor scenarios, explicitly capturing the merging tree once and naming independent rows. Nonblocking: the plan presently requires no redundant default-branch or per-slice rerun and already specifies fail-fast steps and separate infrastructure failures.
