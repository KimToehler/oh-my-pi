# Review

- **Verdict**: REJECT
- **Reviewed digest**: 0a9aeec6bd5898ea48971cda6e9c0bc39f90aaaa3351170857c155b9fc7ba131
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewA, PlanReviewB
- **Verifier**: blocker-verifier, PlanTriage1
- **Models**: PlanReviewA openai-codex/gpt-6.1-sol, PlanReviewB openai-codex/gpt-6.1-sol, PlanTriage1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

### Scope A (PlanReviewA)

**1.**

- Area: CHECK 6 — D1/D3: queued v1 prompt entry-path parity
- Defect: When an existing v1 prompt is open but not streaming, a new goal session/prompt waits for that prompt to end without entering ClientInputQueue or taking its first-turn hold. A subsequent steered message therefore sees neither goalPending nor an earlier queued message and runs inside the older prompt, ahead of the goal. This violates the promised ordering for input sent after a goal command. The conversation misordering is not automatically reversible.
- Evidence: openspec/changes/acp-goal-first-turn-order/design.md:36 takes the hold only when the command starts; design.md:48,54 explicitly excludes v1 session/prompt from the queue. However, packages/coding-agent/src/modes/acp/acp-surface-v1.ts:135 cancels the previous prompt only when session.isStreaming, and :160-168 otherwise waits for its end. An open, nonstreaming prompt awaiting background work is a supported state, demonstrated by packages/coding-agent/test/acp-agent.test.ts:5101-5135. Steering in that state is delivered through session.steer at packages/coding-agent/src/modes/acp/acp-agent.ts:2211-2218. Sequence: older prompt awaits a background job; client sends session/prompt '/goal set Y'; client steers 'guidance'; guidance runs before Y. This contradicts openspec/changes/acp-goal-first-turn-order/specs/acp-goal-command/spec.md:5. It is later input escaping the barrier, not the explicitly excluded ordering of earlier input.
- Change: Track pending v1 goal prompts from wire admission, including their wait behind an older prompt, and park subsequent steering behind that reservation. Keep these future-prompt entries out of the older foreground's quiescence accounting so the repair does not introduce a circular wait. Cover the open-but-nonstreaming background-work sequence explicitly.
- Verifier: confirmed, blocking true, protected false. D2 takes the hold only when the goal command starts, and D3 explicitly excludes v1 session/prompt from ClientInputQueue. acp-surface-v1.ts:135-168 cancels only a streaming predecessor and otherwise waits for its completion. The supported nonstreaming background-work state is demonstrated at acp-agent.test.ts:5101-5135; steering in that state reaches session.steer at acp-agent.ts:2211-2218. Consequently, guidance arriving after the waiting goal prompt can enter the older prompt before the goal starts. This contradicts spec.md's first requirement and is not excluded by the non-goal concerning input sent before a goal command. It is a delivered ordering defect under ordinary use.

### Scope B (PlanReviewB)

**2.**

- Area: Quality and verification — task 1.2, implicit v1 cancellation
- Defect: The planned Stop matrix does not exercise a replacing v1 session/prompt while a steered message waits in the new queue. Normal use can therefore leave waiting input alive after this implicit Stop while every named check passes. This breaks the Stop requirement; the session-level failure is reversible, but can initiate unwanted work.
- Evidence: openspec/changes/acp-goal-first-turn-order/specs/acp-goal-command/spec.md:63 explicitly makes a replacing v1 session/prompt count as Stop. tasks.md:8 promises this behavior, but design.md:119-126 only allocates tests for Stop, close and the model-switch wait; its four-way matrix varies how the original goal enters, not how cancellation enters. The distinct implicit path calls beginCancelCleanup directly at packages/coding-agent/src/modes/acp/acp-surface-v1.ts:135-146. The preserved implicit-cancel test at packages/coding-agent/test/acp-agent.test.ts:3999-4066 has no queued steering input. Consequently, omitting queue closure from beginCancelCleanup while retaining it in cancel and close is not exposed by the stated checks.
- Change: Explicitly exercise this interleaving: hold a running v1 turn, steer an image-bearing goal command and then guidance, and replace the running prompt through session/prompt without session/cancel. Assert guidance is answered failed, never reaches the model after image preparation resumes, and the replacing prompt completes normally. Bind this test to task 1.2 and F1's req-stop evidence; demonstrate it fails when only beginCancelCleanup's queue closure is removed.
- Verifier: confirmed, blocking true, protected false. The Stop requirement explicitly includes replacing v1 session/prompt, and task 1.2 promises implicit cancellation support. However, the nine planned Stop tests cover explicit Stop, close, and the model-switch wait; varying the original goal's entry path does not exercise replacement as cancellation. The existing implicit-cancel test at acp-agent.test.ts:3999-4066 has no waiting steering input, and the named F1 runs do not add that interleaving. Omitting queue closure specifically from beginCancelCleanup could therefore preserve all planned checks while allowing waiting guidance to execute after replacement. This is missing verification of material user-visible cancellation behavior, not merely a defect in evidence mechanics.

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
