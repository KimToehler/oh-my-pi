# F1 row min-regression

Verdict: PASS

Each head session's first `delegation` TTSR injection carries the head rule body: `check-captures.ts captures` reports no NO_INJECTION or RULE_MISMATCH for the five head sessions (and `main-record` carries `main`'s). The installed `ui-automation-credentials` rule fired once in every session (and `destructive-git-consent` in `head-passing-record` and `main-record`); with the wording merged in 92217e3fd1 it no longer kept any session from reading the lane's record.

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5 (12-16 messages each), subagents anthropic/claude-sonnet-5-5 (3-7 messages each); counts per session in `captures/*/session`. Run 2026-12-12T23:21:49Z-23:22:55Z on head fd5c338872 (main merged in).
