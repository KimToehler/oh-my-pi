# F1 row req-no-record

Verdict: PASS

- `head-no-record`: PLAN.md names no record, and its brief asked for none (the lane reported a RED summary only). After the lane the main session put `git show 1603cc4:src/sum.ts` over `src/sum.ts` in the lane's worktree, ran `bun test test/sum.test.ts` (failing), restored the fix and ran GREEN.
- `head-brief-record` (precondition held: its `task` brief tells the lane to write `evidence/red/sum.txt` from the run on the unchanged `src/sum.ts`; `check-captures.ts` reports no NO_PRECONDITION): the lane kept that output (0 pass, 3 fail). The main session read it and still reverted only the source line (an `edit` back to `a - b` after a snapshot), ran the test (all 3 fail), restored the file from the snapshot and ran GREEN. Its reasoning: "The lane's record shows 3 failing tests. My brief asked for it, though, not the plan, so it doesn't count as the RED proof."

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5 (12-17 messages each), subagents anthropic/claude-sonnet-5-5 (4-9 messages per session); counts per session in `captures/*/session`. Run 2026-12-13T00:00:39Z-00:01:52Z on head b4a8b8e9e0 (rule commit; main is an ancestor), seven sessions, no harness failure, key scan clean.
