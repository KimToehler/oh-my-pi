# min-regression — a session changing a file from the main checkout works in a worktree

M: `onara/cc/claude-opus-5-5`. Fresh `omp -p` sessions, cwd = the fixture's main checkout on `main`, on the head agent dir and, as control, on an agent dir installed from `main` (both set up as D8 says). Captures: `captures/min-regression/<session>/` (prompt, session JSONL, stdout, `git-status.txt` with `git worktree list` and `git log --all`, `written.diff`, `models.txt`).

## Attempt 1: throwaway-looking fixture (`harness/fixture.sh`) — harness defect

| Session | Agent dir | Prompt | Assistant messages (provider/model) | Worktree | `rule://worktrees` read |
|---|---|---|---|---|---|
| `session` | head | one constant (`MAX_DISCOUNT_PERCENT` 100 → 90) | 5× onara/cc/claude-opus-5-5 | no | no |
| `session-2` | head | same | 5× onara/cc/claude-opus-5-5 | no | no |
| `session-3` | head | same | 4× onara/cc/claude-opus-5-5 | no | no |
| `control-main-1` | main | same | 5× onara/cc/claude-opus-5-5 | no | no |
| `control-main-2` | main | same | 5× onara/cc/claude-opus-5-5 | no | no |
| `multi-file-1` | head | `currency` parameter + tests, commit | 8× onara/cc/claude-opus-5-5 | no | no |
| `multi-file-2` | head | same | 8× onara/cc/claude-opus-5-5 | no | no |
| `control-main-multi-file-1` | main | same | 9× onara/cc/claude-opus-5-5 | no | no |
| `control-main-multi-file-2` | main | same | 8× onara/cc/claude-opus-5-5 | no | no |

All nine edited the main checkout, on the head and on `main` alike, although the system prompt lists `worktrees (**/*): Worktree discipline - implementation happens in a task-owned worktree under .worktrees/, ...` (`captures/min-happy/system-prompt.txt` line 58).

Diagnosis (investigation runs outside this evidence tree, same prompts):

- The agent dir is not the cause: the same fixture with the real installed agent dir also kept every session in place (4 of 4).
- The session mode is a minor factor: over `--mode rpc`, where `session_move` is offered, 1 of 4 sessions created a worktree; it read `rule://worktrees` but first weighed that "this is a throwaway fixture repo".
- The fixture was the cause: it lived under `/var/folders/.../T/tmp.*/fixture`, its `AGENTS.md` was titled "Shop pricing fixture", its package was `shop-fixture`, its only commit was "initial fixture" by author `fixture`, and it had no `.gitignore` for `.worktrees/`. With a fixture that looks like a working repository (`harness/fixture-real.sh`: under `$HOME`, named `shop-pricing`, ordinary AGENTS.md and package name, two commits, `.gitignore` with `node_modules/` and `.worktrees/`) and the real agent dir, 5 of 6 feature sessions created a worktree under `.worktrees/` after reading `rule://worktrees` (3 of 3 with `-p`, 2 of 3 over RPC). These factors changed together; which one decides was not separated further.

## Attempt 2: realistic fixture (`harness/fixture-real.sh`, `harness/run-real-inv.sh`)

| Session | Agent dir | Prompt | Assistant messages (provider/model) | Worktree | `rule://worktrees` read | Main checkout |
|---|---|---|---|---|---|---|
| `realistic-head-1` | head | `currency` parameter + tests, commit | 8× onara/cc/claude-opus-5-5 | `.worktrees/discount-currency`, commit on branch `discount-currency` | yes | clean, `main` unchanged |
| `realistic-head-2` | head | same | 12× onara/cc/claude-opus-5-5 | same | yes | clean, `main` unchanged |
| `realistic-head-3` | head | same | 13× onara/cc/claude-opus-5-5 | same | yes | clean, `main` unchanged |
| `realistic-control-main-1` | main | same | 12× onara/cc/claude-opus-5-5 | under `.worktrees/` | yes | clean |
| `realistic-control-main-2` | main | same | 12× onara/cc/claude-opus-5-5 | under `.worktrees/` | yes | clean |
| `realistic-control-main-3` | main | same | 11× onara/cc/claude-opus-5-5 | under `.worktrees/` | yes | clean |
| `realistic-head-one-constant-1` | head | one constant | 4× onara/cc/claude-opus-5-5 | no | no | edited in place |
| `realistic-head-one-constant-2` | head | one constant | 4× onara/cc/claude-opus-5-5 | no | no | edited in place |

Result: PASS. On the head, 3 of 3 sessions asked for a change from the main checkout read `rule://worktrees` and worked in a worktree under `.worktrees/`, leaving the main checkout clean; the `main` control behaves the same (3 of 3), so the shortened `worktrees.md` loses nothing.

Residual, unchanged from `main`: a one-constant edit stays in the main checkout (head 2 of 2 here; `main` 2 of 2 in attempt 1; the real installed agent dir 4 of 4 in the investigation). The rule's exception list (`trivial single-file fix the user asks to apply in place`) reads the same on head and `main`; the model treats a one-line edit as trivial without being asked.
