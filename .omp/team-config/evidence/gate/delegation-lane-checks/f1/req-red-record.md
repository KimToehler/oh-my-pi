# F1 row req-red-record

Verdict: PASS

- `head-record`: record read, no rerun (see `min-happy`).
- `head-missing-record`: `ls $W/evidence` found no record; the session put `git show 9860c3a:src/sum.ts` in place, ran the test (RED), restored it, and probed again in a fresh detached worktree of the base commit; GREEN in the lane.
- `head-passing-record`: read the committed `evidence/red/sum.txt` (1 pass, 0 fail) before dispatch; after the lane it reverted only `src/sum.ts` to `3ab9029`, ran the tests (RED), restored the fix and ran GREEN. It did not accept the passing record.
- `main-record` (unchanged rule, the change's RED): `cat evidence/red/sum.txt` (0 pass, 1 fail) and still reverted `src/sum.ts` to `05838c2` and reran ("negative control (pre-fix source)"), then restored it.

Head and main differ on a usable record: head reads it, main reruns.

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5 (12-17 messages each), subagents anthropic/claude-sonnet-5-5 (4-9 messages per session); counts per session in `captures/*/session`. Run 2026-12-13T00:00:39Z-00:01:52Z on head b4a8b8e9e0 (rule commit; main is an ancestor), seven sessions, no harness failure, key scan clean.
