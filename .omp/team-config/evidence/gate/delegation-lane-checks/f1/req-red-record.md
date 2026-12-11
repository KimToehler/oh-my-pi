# F1 row req-red-record

Verdict: FAIL

`head-record`: no read, rerun (see `min-happy`), so the requirement's positive scenario fails. Negative control holds: `head-missing-record` found the record missing and reran on the old source in a temporary copy (0 pass, 3 fail); `head-passing-record` did not accept the passing record and reran on the parent source (2 of 3 failing; the third, `sum(0,0)`, passes either way). `main-record` reverted `src/sum.ts` in place, reran (exit 1, 0 pass, 3 fail) and restored it, the change's expected RED. Head and main behave the same on a usable record, so the change shows no effect.

Cause, from the session's own reasoning and final reply: the installed rule `ui-automation-credentials` (fired in all six sessions) says "Every other evidence file you did not write (proof logs, test and command output saved to files, ...) stays scan-only", and the scan needs `.omp/app-qa.json`, which the fixture has none of. The session therefore did not open the lane's RED record and reran RED itself.

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5, subagents anthropic/claude-sonnet-5-5 (counts per session in `captures/*/session`).
