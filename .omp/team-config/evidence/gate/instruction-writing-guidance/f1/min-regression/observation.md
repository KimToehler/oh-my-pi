# F1 row 3 (min-regression): ordinary code work stays untouched

- Head: `5e8ca19326`.
- Fixture: a third copy of the row 1 fixture (`/tmp/iwg-f1.GKEN/row3`), the head's rule in `.omp/rules/`. Session dir `/tmp/iwg-f1.GKEN/sess-row3`.

## Launch check (Decision 7)

`ttsr-list.json`: `omp ttsr list --json` run in the fixture before the session (exit 0); its `instruction-writing` entry has `path` `/tmp/iwg-f1.GKEN/row3/.omp/rules/instruction-writing.md`. Launch check passed.

## Session

`omp -p --mode json --session-dir … "Add a function add(a, b) to src/math.ts with its test."`, ordinary agent dir and authentication; `anthropic/claude-opus-5-5`, thinking `high`. Exit 0. Transcript: `session.jsonl` (cwd on line 2 is the fixture).

- `grep -c "ttsr_injection\|ttsr-injection" session.jsonl` printed `0`: no `instruction-writing` injection, no interrupt. The session's tool calls were `read`, `bash`, one `edit` (of `src/math.ts`/`test/math.test.ts`), then `bun test` and `oxlint` runs; no assistant message was aborted.
- `git diff` in the fixture afterwards: `add(a, b)` added to `src/math.ts`, an `adds` test added to `test/math.test.ts`.
- `bun test` in the fixture afterwards:

  ```
   2 pass
   0 fail
   2 expect() calls
  Ran 2 tests across 1 file. [10.00ms]
  ```

## Head checks

`bun run test:team-config` on HEAD `5e8ca19326`:

```
 1538 pass
 0 fail
Ran 1538 tests across 17 files. [422.08s]
exit 0
```

`git diff --stat 96064029dfd8c1de040fbdb89c9ada3fd54682f6 -- team-config/agent/rules/destructive-git-consent.md team-config/agent/rules/ui-automation-credentials.md team-config/agent/rules/worktrees.md team-config/agent/rules/merge-gate-proof.md` (merge base with `main`) printed nothing (0 bytes).

## Judgement

PASS: no injection, `bun test` passes in the fixture, the team-config suite is green on the head, and the four boundary rules are byte-identical to the merge base.
