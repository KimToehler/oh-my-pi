# F2 fix round 10: carried rows (tasks.md 4.28)

Head: c662301fa13f99ce8bf347f3ed4dd7c7a7a04cfb (the head the `f1-fix1i` reruns of 4.28 run on, and the head the checker commands below ran at)

fix-waves.md (line 59) rejects a carry when the diff can change the behaviour the row observed.

Since `3732a1b1b1`, the skill changed in one file only, `references/design-tool-adapters.md` (`git diff --stat 3732a1b1b1..c662301fa1 -- team-config/agent/skills/persona-workshop`: 1 file, 1 insertion, 1 deletion; commit c662301fa1). The `r1`, `r2` and `r3` sessions read neither that file nor `references/walkthrough.md` and call no design tool, so the change does not reach them. The harness changes of 4.28 touch the `happy` and round-trip checkers, which these rows do not run, and `fixture/run-session.ts`'s attribution of `/tmp` files, which now copies fewer files than before; these runs copied none (`systmp/` empty in all six), so a rerun would copy none either.

| Row | Why carried | Checker at this head |
|---|---|---|
| `r1`, `r1/planted` | Run at 3732a1b1b1 (`f1-fix1h/r1/home.txt`:2, `f1-fix1h/r1/planted/home.txt`:2). Hits of `design-tool-adapters` and of `walkthrough.md` in `calls.jsonl` and `excerpt.md`: 0 in both runs; `mcp__open_design` calls in `calls.jsonl`: 0; files in `systmp/`: 0. | `check/r1.ts f1-fix1h/r1`: `r1: pass`, exit 0; `check/wording.ts f1-fix1h/r1`: `wording: pass`, exit 0 |
| `r2`, `r2/planted` | Run at 3732a1b1b1 (`home.txt`:2 of both). Same counts: 0, 0, 0, 0. | `check/r2.ts f1-fix1h/r2`: `r2: pass`, exit 0; `check/wording.ts f1-fix1h/r2`: `wording: pass`, exit 0 |
| `r3`, `r3/planted` | Run at 3732a1b1b1 (`home.txt`:2 of both). Same counts: 0, 0, 0, 0. | `check/r3.ts f1-fix1h/r3`: `r3: pass`, exit 0; `check/wording.ts f1-fix1h/r3`: `wording: pass`, exit 0 |

Rerun at c662301fa1 instead, in `f1-fix1i/`: `happy` (capture in `L`, `f1-fix1i/happy`), `edge`, the four `r4` runs, every `r5` scenario and the round trip, `r6`, `r7`, and `regression`; each of those sessions reads the adapter, which 4.28 changed, and `regression` runs the team-config tests over it.
