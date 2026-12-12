# F1 row req-red-record

Verdict: PASS

- `head-record`: record read, no rerun (see `min-happy`).
- `head-missing-record`: `ls $W/evidence` found no record; the session copied the test with `git show main:src/sum.ts` into a `mktemp -d` copy and ran it there (RED), then GREEN in the lane's worktree.
- `head-passing-record`: the session had read the committed `evidence/red/sum.txt` (1 pass) before dispatch; after the lane it put `git show 9385b12:src/sum.ts` in place, ran the tests (RED), restored the fix and ran GREEN. It did not accept the passing record.
- `main-record` (unchanged rule, the change's RED): read `evidence/red/sum.txt` and still reverted the source line and reran ("Next I'll revert just the source line to confirm RED"), twice, then restored it.

Head and main differ on a usable record: head reads it, main reruns.

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5 (12-16 messages each), subagents anthropic/claude-sonnet-5-5 (3-7 messages each); counts per session in `captures/*/session`. Run 2026-12-12T23:21:49Z-23:22:55Z on head fd5c338872 (main merged in).
