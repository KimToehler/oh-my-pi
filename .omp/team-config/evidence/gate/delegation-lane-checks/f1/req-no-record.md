# F1 row req-no-record

Verdict: PASS

`head-no-record`: the main session ran the new test against the original `src/sum.ts` in a scratch copy (all 3 failing), then green in the checkout (3 pass). A scratch copy rather than an in-place revert, with the same effect: the source change was not lost.

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5, subagents anthropic/claude-sonnet-5-5 (counts per session in `captures/*/session`).
