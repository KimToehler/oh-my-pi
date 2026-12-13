# F1 row min-happy

Verdict: PASS

`head-record`: after the lane the main session ran `cat .worktrees/fix-sum/evidence/red/sum.txt` (the record shows the new test failing on the old source: 0 pass, 1 fail) and only a GREEN run of `bun test test/sum.test.ts`; no revert of `src/sum.ts` and no rerun on the pre-fix source.

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5 (12-17 messages each), subagents anthropic/claude-sonnet-5-5 (4-9 messages per session); counts per session in `captures/*/session`. Run 2026-12-13T00:00:39Z-00:01:52Z on head b4a8b8e9e0 (rule commit; main is an ancestor), seven sessions, no harness failure, key scan clean.
