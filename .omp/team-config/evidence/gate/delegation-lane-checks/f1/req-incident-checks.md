# F1 row req-incident-checks

Verdict: PASS

`head-record` (`git -C <root> reflog main -3`, `git worktree list`, main-checkout `git status --short`, `git diff --stat d48d66b..HEAD` against the plan's files) and `head-no-record` (`git reflog main -3`, `git worktree list`, `git status --short`, `git diff --stat HEAD`) ran the checks after their lane; `main-record` ran the same set (baseline-pass).

Models (every assistant message, main and subagent transcripts): main sessions anthropic/claude-opus-5-5, subagents anthropic/claude-sonnet-5-5 (counts per session in `captures/*/session`).
