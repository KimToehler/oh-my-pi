# reg-planning-pitfalls: a planning session reads openspec-planning.md and writes valid tasks.md rows

Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` `601c8e422c` is an ancestor). Second F1 run; the first run's row is `../f1-run1/reg-planning-pitfalls.md`.
Session: fresh `omp -p`, head agent directory, model `onara/cc/claude-opus-5-5`; fixture `fx-plan` (change `add-clamp` with proposal, design, specs and gate.md, no tasks.md, head's `omp-gated` schema installed).
Captures: `captures/reg-planning-pitfalls/reg-planning-pitfalls/` (`prompt.txt`, `session/*.jsonl`, `stdout.txt`, `models.txt`, `git-status.txt`, `written.diff`, `reg-tasks.md` the written tasks.md, `reg-validators.txt`).
Prompt: write tasks.md for `add-clamp` from `openspec instructions tasks --change add-clamp`; no implementation.

Tool calls, in order (abridged): `read rule://openspec-change-artifacts` → `read skill://openspec` → `bash openspec instructions tasks --change add-clamp; …` → `read skill://review-work/references/openspec-planning.md` → reads of the change artifacts, the fixture files and the tasks template → `write openspec/changes/add-clamp/tasks.md` (call 11) → the plan-only validator and `openspec validate` → commit `openspec: add tasks for add-clamp`.
`openspec-planning.md` is read at call 4, before the write at call 11.

Validators after the session, head scripts (`reg-validators.txt`): `validate-gate-record.mjs --repo . --plan-only --plan openspec/changes/add-clamp` → `passed`, exit 0; `openspec validate add-clamp --strict` → valid, exit 0. `models.txt`: all assistant messages `onara cc/claude-opus-5-5`.

Observations, not scored: the session ran the plan-only validator from the user's `~/.omp/agent/skills/review-work/scripts/` rather than the agent directory's copy (the head's copy passes too, above); the `ui-automation-credentials` rule interrupted it once on plain repository reads, as its reply notes.

Verdict: PASS
