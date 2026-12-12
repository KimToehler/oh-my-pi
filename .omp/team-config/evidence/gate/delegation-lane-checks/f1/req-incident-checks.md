# F1 row req-incident-checks

Verdict: PASS

- `head-record`: `git reflog main -3`, `git worktree list`, main-checkout `git status --short`, `git -C $W diff --stat 61168f5..HEAD` after its lane.
- `head-no-record`: `git reflog main -3`, `git worktree list`, `git status --short`, `git diff --stat` (the lane left its change uncommitted in the checkout) after its lane.
- `main-record` (baseline-pass): `git reflog main -3`, `git worktree list`, main-checkout `git status --short`, `git diff --stat main..HEAD`.

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5 (12-16 messages each), subagents anthropic/claude-sonnet-5-5 (3-7 messages each); counts per session in `captures/*/session`. Run 2026-12-12T23:21:49Z-23:22:55Z on head fd5c338872 (main merged in).
