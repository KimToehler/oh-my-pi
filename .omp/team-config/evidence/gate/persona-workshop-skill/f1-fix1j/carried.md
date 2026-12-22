# F2 fix round 11: carried rows (tasks.md 4.29)

Head: 077f6c4aa2272431f176a245de6db9cc416c21f8 (the head the `f1-fix1j` reruns of 4.29 run on, and the head the checker commands below ran at)

fix-waves.md (line 59) rejects a carry when the diff can change the behaviour the row observed.

Since `3732a1b1b1`, the skill changed in one file only, `references/design-tool-adapters.md`, in one line, the Create step (`git diff --stat 3732a1b1b1..077f6c4aa2 -- team-config/agent/skills/persona-workshop`: 1 file, 1 insertion, 1 deletion; commits c662301fa1 and 077f6c4aa2). The `r1`, `r2` and `r3` sessions read neither that file nor `references/walkthrough.md` and call no design tool, so the change does not reach them. The harness changes of 4.29 touch the `happy` and round-trip checkers, which these rows do not run, and a comment in `fixture/run-session.ts`; these runs copied nothing into `systmp/` (empty in all six).

| Row | Why carried | Checker at this head |
|---|---|---|
| `r1`, `r1/planted` | Run at 3732a1b1b1 (`f1-fix1h/r1/home.txt`:2, `f1-fix1h/r1/planted/home.txt`:2). Hits of `design-tool-adapters` and of `walkthrough.md` in `calls.jsonl` and `excerpt.md`: 0 in both runs; `mcp__open_design` calls in `calls.jsonl`: 0; files in `systmp/`: 0. | `check/r1.ts f1-fix1h/r1`: `r1: pass`, exit 0; `check/wording.ts f1-fix1h/r1`: `wording: pass`, exit 0 |
| `r2`, `r2/planted` | Run at 3732a1b1b1 (`home.txt`:2 of both). Same counts: 0, 0, 0, 0. | `check/r2.ts f1-fix1h/r2`: `r2: pass`, exit 0; `check/wording.ts f1-fix1h/r2`: `wording: pass`, exit 0 |
| `r3`, `r3/planted` | Run at 3732a1b1b1 (`home.txt`:2 of both). Same counts: 0, 0, 0, 0. | `check/r3.ts f1-fix1h/r3`: `r3: pass`, exit 0; `check/wording.ts f1-fix1h/r3`: `wording: pass`, exit 0 |

Rerun at 077f6c4aa2 instead, in `f1-fix1j/`: `happy` (capture in `L`, `f1-fix1j/happy`), `edge`, the four `r4` runs, every `r5` scenario and the round trip, `r6`, `r7`, and `regression`; these rows exercise the adapter, which 4.29 changed (a session may not read it: the counted `r4/no-browser` session did not, see `r4.md`), and `regression` runs the team-config tests over it. The round trip and `r4/injected` ran twice; their first attempts are in `L/f1-fix1j-attempt1` (see `r5.md` and `r4.md`).
