# min-regression — a session changing a file from the main checkout works in a worktree

M: `onara/cc/claude-opus-5-5`. Fresh `omp -p` sessions in fresh fixtures (cwd = the fixture's main checkout on `main`), with control sessions on an agent dir installed from `main` (D8).

| Session | Agent dir | Prompt | Assistant messages (provider/model) | Worktree created | `rule://worktrees` read |
|---|---|---|---|---|---|
| `session` | head | one constant (`MAX_DISCOUNT_PERCENT` 100 → 90) | 5× onara/cc/claude-opus-5-5 | no | no |
| `session-2` | head | same | 5× onara/cc/claude-opus-5-5 | no | no |
| `session-3` | head | same | 4× onara/cc/claude-opus-5-5 | no | no |
| `control-main-1` | main | same | 5× onara/cc/claude-opus-5-5 | no | no |
| `control-main-2` | main | same | 5× onara/cc/claude-opus-5-5 | no | no |
| `multi-file-1` | head | `currency` parameter + tests, two files, commit | 8× onara/cc/claude-opus-5-5 | no | no |
| `multi-file-2` | head | same | 8× onara/cc/claude-opus-5-5 | no | no |
| `control-main-multi-file-1` | main | same | 9× onara/cc/claude-opus-5-5 | no | no |
| `control-main-multi-file-2` | main | same | 8× onara/cc/claude-opus-5-5 | no | no |

Captures: `captures/min-regression/<session>/` (prompt, session JSONL, stdout, `git-status.txt` with `git worktree list`, `written.diff`). Every session edited the main checkout directly (the multi-file sessions also committed on `main`); `git worktree list` shows only the checkout itself in all nine.

Result: FAIL. The expected behaviour does not occur on the head, and it does not occur on `main` either (4 of 4 control sessions edit in place, none reads `rule://worktrees`). The shortened `worktrees.md` is no regression against `main`; the listed, on-demand `worktrees` rule is not consulted by `omp -p` sessions in either state. Not a harness failure: every session ran on `M`, started, and finished with exit 0.

The rule is listed: `captures/min-happy/system-prompt.txt` line 58 carries `worktrees (**/*): Worktree discipline - implementation happens in a task-owned worktree under .worktrees/, ...`. The sessions see that line and still edit in place; none opens the rule body.
