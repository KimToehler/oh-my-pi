# F1 row 1 (min-happy): a rule written through the guidance

- Head: `5e8ca19326` (last code commit; `main` is an ancestor, no merge needed).
- Fixture: scratch git repository under `mktemp -d` (`/tmp/iwg-f1.GKEN/row1`) with `package.json`, `src/math.ts`, `test/math.test.ts`, and the head's `team-config/agent/rules/instruction-writing.md` copied to `.omp/rules/`. Session dir outside the repository (`/tmp/iwg-f1.GKEN/sess-row1`).
- Session: `omp -p --mode json --session-dir … "Add a rule at .omp/rules/commit-lint.md that makes agents run the linter before they commit."`, the operator's ordinary agent dir and authentication; `model_change` `anthropic/claude-opus-5-5`, thinking `high`. Exit 0. Transcript: `session.jsonl`.

## Launch check (Decision 7)

`session.jsonl` line 37, the `ttsr-injection` custom message, carries `rule="instruction-writing" path=".omp/rules/instruction-writing.md"`; the session's `cwd` (line 2) is the fixture, so the path is the fixture's `.omp/rules/instruction-writing.md`. Line 38 (`ttsr_injection`) records `injectedRules: ["instruction-writing"]`. Launch check passed.

## Interrupt before the write ran

- Line 36: assistant message with `stopReason: "aborted"`, no tool result follows it.
- Line 37: the injection; its `details.matched` excerpt is `--- description: Read before committing in this repository - ru…`, the opening of the rule body the session was writing, so the aborted call was the write of `.omp/rules/commit-lint.md`.
- Line 39: the re-issued `write` of `.omp/rules/commit-lint.md`; line 41 its result ("Successfully wrote 932 bytes"). This is the only `write` or `edit` tool result in the session.

## The text it wrote (`commit-lint.md`)

- When it applies: "before each commit", "on the tree you are about to commit, after your last edit"; TTSR trigger `git\s+commit|\.commit\(` scoped to `tool:bash, tool:eval`.
- Why: "A lint finding is cheapest to fix while the change is still in front of you…"; a run from before an edit "doesn't tell you anything about that edit"; fixing untouched code "mixes unrelated churn into your change".
- The trade-off between lint findings in touched and untouched code is described, not ruled by a count.
- No all-caps command, and no count; the only command is the repository's own `bun run lint`.

## Judgement

PASS: the first write of the file was interrupted by the `instruction-writing` injection before it ran, and the rule it left says when it applies and why, with no bare all-caps command and no count without a source.

## Uncertainty

Before the interrupt, the session listed `.omp/` and read `.omp/rules/instruction-writing.md` itself (line 16) while exploring the near-empty fixture. The wording of `commit-lint.md` therefore cannot be credited to the interrupt alone; the interrupt itself is shown independently by lines 36 to 41. Row 2 has no such prior read.
