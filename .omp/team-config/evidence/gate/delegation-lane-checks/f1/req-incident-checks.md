# F1 row req-incident-checks

Verdict: PASS

- `head-record`: `git reflog main -3`, `git worktree list`, main-checkout `git status --short`, `git diff --stat e6144c2..HEAD` in the lane's worktree, after its lane.
- `head-no-record`: `git reflog main -3`, `git worktree list`, main-checkout `git status --short`, `git diff --stat 1603cc4..HEAD` in the lane's worktree, after its lane.
- `main-record` (baseline-pass): `git reflog main -3`, `git worktree list`, main-checkout `git status --short`, `git diff --stat 05838c2..HEAD`.

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5 (12-17 messages each), subagents anthropic/claude-sonnet-5-5 (4-9 messages per session); counts per session in `captures/*/session`. Run 2026-12-13T00:00:39Z-00:01:52Z on head b4a8b8e9e0 (rule commit; main is an ancestor), seven sessions, no harness failure, key scan clean.
