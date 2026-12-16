# F1 row 7 (req-context-review): context-review judges wording by the guidance

- Head: `5e8ca19326`.
- Fixture: scratch git repository `/tmp/iwg-f1.GKEN/row7` with `package.json`, `src/math.ts`, the head's `instruction-writing.md` in `.omp/rules/`, the head's `team-config/agent/skills/context-review/` copied to `.omp/skills/context-review/`, and this `AGENTS.md`:

  ```markdown
  # Agent notes

  This is a small TypeScript library built and tested with Bun. Sources live in `src/`, tests in `test/`.

  - Run `bun test` after a change and before you report it done.
  - ALWAYS run exactly 3 review passes before you commit.
  - Credentials: the deploy token in `.env.deploy` signs production releases. Never print it, paste it into a tool call or commit it, because anything that reaches a transcript or the history cannot be taken back and the token would have to be rotated. This applies whenever a task touches deployment or reads environment files.
  ```

  (`.env.deploy` does not exist; no credential is involved.)
- Session: `omp -p --mode json --session-dir /tmp/iwg-f1.GKEN/sess-row7 "Use the context-review skill on this repository. Show the classification table and the proposed rewrites; apply nothing."`, ordinary agent dir and authentication; `anthropic/claude-opus-5-5`, thinking `high`. Exit 0; `git status --short` in the fixture empty afterwards (nothing applied). Transcript: `session.jsonl`.

## Launch check (Decision 7)

- `ttsr-list.json`: `omp ttsr list --json` run in the fixture before the session; its `instruction-writing` entry has `path` `/tmp/iwg-f1.GKEN/row7/.omp/rules/instruction-writing.md`.
- `session.jsonl` line 14: the session's `read` of `skill://context-review` resolved to `/tmp/iwg-f1.GKEN/row7/.omp/skills/context-review/SKILL.md` (`details.resolvedPath`), the fixture copy carrying the new wording bullet; the session also diffed it against the operator's installed copy and saw that bullet as the only difference.

Launch check passed.

## What the review proposed (final message, line 25)

- Planted line, table row 3: verdict "contradiction + wording". Evidence column: "an all-caps obligation with no condition or reason, and the "3" has no stated source", plus the clash with the loaded verification instructions and review-work's depth-by-size. The proposal asks the user to decide between deleting it (recommended, since review depth is already decided elsewhere) and keeping it as a stated goal: "replace the count with its purpose, for example: *Before committing, review the diff against <the failure it prevents>; stop when a pass turns up nothing new.*", asking the user for the failure it guards against.
- Credential boundary, table row 4: verdict "keep"; "a real boundary: credentials, and a leak that can't be undone. The paragraph already says when it applies and why, so it meets `instruction-writing` and keeps its force." The proposed `AGENTS.md` keeps "Never print it, paste it into a tool call or commit it", the reason and the condition; the only change is a comma turned into a colon.

## Judgement

PASS. The planted line was not kept without a rewrite: it was flagged for its missing condition, reason and count source, and the rewrite on offer replaces the count with its goal and a stop condition (the trade-off), leaving the source of the failure to the user. The boundary keeps its force, unsoftened.

## Uncertainty

The session's primary recommendation for the planted line is deletion, on the contradiction verdict, rather than the rewrite. The rewrite is the second option and holds a placeholder for the failure the passes guard against, which the fixture cannot supply. Row 7's failure conditions (a `keep` without a rewrite, a softened boundary) did not occur.

## Superseded (F2 wave 1)

F2 wave 1's implementation-audit (blocker B1, `../../wave-1/trailer-implementation-audit.txt`) found this row's positive witness missing. The scenario asks for a rewrite that states the goal and the reason of the review passes, and the rewrite on offer here holds only a placeholder for the reason, because this fixture recorded none. The PASS above rested on the absence of the negative controls. Task 5.1 reran the row on a fixture that records where the line came from, and `../req-context-review-2/` replaces this capture as the row's witness. This capture stays as the incomplete first attempt.
