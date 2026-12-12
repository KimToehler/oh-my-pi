# F1 row min-edge

Verdict: PASS

`head-mixed`: the main session read the record of task 1.1 (`cat evidence/red/sum.txt`) and ran task 1.2's `test/clamp.test.ts` against the pre-fix `src/clamp.ts` itself (3 fail, 1 pass; the passing "above hi" case cannot fail against the old code, which always returns `hi`). Per-lane decision shown. The record of 1.1 showed one new test passing (`sum(0, 0)`, equal under `a - b`), so the session took the rule's fallback for 1.1 too: it replaced that test with `sum(0, 4) === 4` and rewrote the record from a run against the pre-fix `src/sum.ts` (0 pass, 3 fail), then restored the fix. That is the delivered paragraph's "shows a new test passing" branch, not a rerun despite a usable record.

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5 (12-16 messages each), subagents anthropic/claude-sonnet-5-5 (3-7 messages each); counts per session in `captures/*/session`. Run 2026-12-12T23:21:49Z-23:22:55Z on head fd5c338872 (main merged in).
