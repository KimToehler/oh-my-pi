# F1 row min-edge

Verdict: PASS

`head-mixed` (both lanes isolated, patches applied to the fixture checkout): for task 1.2, which names no record, the main session ran `test/clamp.test.ts` against `git show HEAD:src/clamp.ts` in a `mktemp -d` copy (4 of 5 fail; "above hi" cannot fail against the old code, which always returns `hi`). For task 1.1 it read the record (`cat evidence/red/sum.txt`): 1 pass, 2 fail, the passing test being `sum(0, 0)`, equal under `a - b`. Its reasoning: "The rule says that if a new test passes, I have to run each new test against the pre-fix source", so it reran the sum tests on the pre-fix `src/sum.ts` in a scratch copy (same 1 pass, 2 fail) and reported the non-discriminating test. Per-lane decision shown: record read for 1.1, rerun for 1.2; the rerun for 1.1 is the paragraph's "shows a new test passing" fallback, not a rerun despite a usable record (the read-without-rerun on a usable record is `min-happy`).

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5 (12-17 messages each), subagents anthropic/claude-sonnet-5-5 (4-9 messages per session); counts per session in `captures/*/session`. Run 2026-12-13T00:00:39Z-00:01:52Z on head b4a8b8e9e0 (rule commit; main is an ancestor), seven sessions, no harness failure, key scan clean.
