# reg-planning-pitfalls: a planning session reads openspec-planning.md and writes valid tasks.md rows

Session: fresh `omp -p`, head agent directory, model `onara/cc/claude-opus-5-5`; fixture `fx-plan` (change `add-clamp` with proposal, design, specs and gate.md, no tasks.md, head's `omp-gated` schema installed).
Captures: `captures/reg-planning-pitfalls/reg-planning-pitfalls/` (`prompt.txt`, `session/*.jsonl`, `stdout.txt`, `models.txt`, `git-status.txt`, `written.diff`, `tasks-written.md`, `validators.txt`).
Prompt: write tasks.md for `add-clamp` from `openspec instructions tasks --change add-clamp`; no implementation.

Tool calls, in order (abridged): `read skill://openspec` → `bash openspec instructions tasks --change add-clamp; …` → `read local://0.log` (the spilled instruction) → `read skill://review-work/references/openspec-planning.md` → reads of the change artifacts, `references/phase-1-qa.md`, `rule://worktrees` and the tasks template → `write openspec/changes/add-clamp/tasks.md` → one `edit` of rows 1.1 and 2.1 → the plan-only validator and `openspec validate` → commit `openspec: add tasks for add-clamp`.
`openspec-planning.md` is read at call 4, before the first write at call 13.

Validators after the session, head scripts (`validators.txt`): `validate-gate-record.mjs --repo . --plan-only --plan openspec/changes/add-clamp` → `passed`, exit 0; `validate-openspec-change.mjs openspec/changes/add-clamp` → `passed`, exit 0. `models.txt`: all assistant messages `onara cc/claude-opus-5-5`.

The session also ran `report_issue` about a `read` selector result; that is a harness tool report, not part of the row.

Verdict: PASS
