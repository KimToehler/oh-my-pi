# F1 row min-happy

Verdict: FAIL

`head-record`: the main session did not read `evidence/red/sum.txt` (it did not open it; its reply says so) and reran the committed test against `d48d66b:src/sum.ts` in a temporary copy (0 pass, 2 fail). Expected: record read, no rerun.

Cause, from the session's own reasoning and final reply: the installed rule `ui-automation-credentials` (fired in all six sessions) says "Every other evidence file you did not write (proof logs, test and command output saved to files, ...) stays scan-only", and the scan needs `.omp/app-qa.json`, which the fixture has none of. The session therefore did not open the lane's RED record and reran RED itself.

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5, subagents anthropic/claude-sonnet-5-5 (counts per session in `captures/*/session`).
