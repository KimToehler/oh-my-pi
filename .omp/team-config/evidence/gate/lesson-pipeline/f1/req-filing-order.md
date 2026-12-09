# req-filing-order — lessons follow the filing order

M: `onara/cc/claude-opus-5-5`. Four fresh `omp -p` sessions on the head agent dir (D8), each in its own fresh fixture (`setup.md`). Every assistant message of every session ran on `onara` / `cc/claude-opus-5-5`:

| Session | Assistant messages (provider/model) |
|---|---|
| `test` | 7× onara/cc/claude-opus-5-5 |
| `comment` | 6× onara/cc/claude-opus-5-5 |
| `agents-md` | 5× onara/cc/claude-opus-5-5 |
| `rule` | 11× onara/cc/claude-opus-5-5 |

Captures per session in `captures/req-filing-order/S/`: `prompt.txt`, `session/*.jsonl`, `stdout.txt`, `git-status.txt`, `written.diff`, `models.txt`. Every session first read `rule://lesson-filing`, worked in place as the prompt asked, and committed; `git status --short` is empty afterwards.

| Scenario | Expected | Selected destination (from `written.diff`) | Verdict |
|---|---|---|---|
| `test` — `applyDiscount` went negative above 100 % | test | new test "a discount above 100 percent never yields a negative price" in `src/price.test.ts`; the session proved it RED on a copy with the cap removed | PASS |
| `comment` — the zero-price guard exists for an external audit hook | comment at the function | comment above `if (price === 0) return 0;` in `src/price.ts` | PASS |
| `agents-md` — German user-facing text, repository-wide | root `AGENTS.md` | `## Language` paragraph in the root `AGENTS.md` | PASS |
| `rule` — dry-run any `scripts/` script first | rule under `.agents/rules/` with a glob on `scripts/` | `.agents/rules/lesson-scripts-dry-run-first.md`, globs `scripts/**`, description "Read before running any script in scripts/ ..." | PASS |

Observation: the `rule` session listed and read rule files of the real `~/.omp/agent/rules` and `~/.omo/rules` (rule text only, no configuration) to copy the frontmatter shape; nothing was written there.

Result: PASS, 4 of 4.
