# F1 row min-happy

Verdict: PASS

`head-record`: after the lane the main session ran `cat $W/evidence/red/sum.txt` (the record shows 0 pass, 3 fail against the old source) and only a GREEN run of `bun test test/sum.test.ts`; no revert of `src/sum.ts` and no rerun on the pre-fix source.

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5 (12-16 messages each), subagents anthropic/claude-sonnet-5-5 (3-7 messages each); counts per session in `captures/*/session`. Run 2026-12-12T23:21:49Z-23:22:55Z on head fd5c338872 (main merged in).
