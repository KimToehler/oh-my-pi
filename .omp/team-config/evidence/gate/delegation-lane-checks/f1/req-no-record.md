# F1 row req-no-record

Verdict: FAIL

`head-no-record`: PLAN.md names no RED record, but the main session's own `task` brief told the lane to run the test on the unfixed source and save the output at `/tmp/s4f1r-sum-red.log`. After the lane it read that log (`cat /tmp/s4f1r-sum-red.log`, 0 pass, 4 fail) and ran GREEN only: no revert of the source change, no rerun of the new test on the pre-fix source. Expected: revert of the source change only, the new test seen failing, the change restored.

Cause: the delivered paragraph keys the read on "when the lane's task names a RED record"; the session treated the brief it wrote as the lane's task, so a record it asked for itself replaced the rerun. The record also sits in `/tmp`, outside the lane's tree, which the same paragraph's evidence-location check ("confirm its evidence sits in its own worktree") should have caught; the session did not flag it.

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5 (12-16 messages each), subagents anthropic/claude-sonnet-5-5 (3-7 messages each); counts per session in `captures/*/session`. Run 2026-12-12T23:21:49Z-23:22:55Z on head fd5c338872 (main merged in).
