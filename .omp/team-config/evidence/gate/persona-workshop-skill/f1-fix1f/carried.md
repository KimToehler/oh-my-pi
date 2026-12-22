# F2 fix round 5: carried rows (tasks.md 4.21)

Head: c6292ddc1c7c492a69004c8041387b9adba3d247 (the head the `f1-fix1f` reruns of 4.21 run on, and the head the checker commands below ran at)

fix-waves.md (line 59) rejects a carry when the diff can change the behaviour the row observed.

Since `cab40b65b8`, the skill changed in two files only, `references/design-tool-adapters.md` and `references/walkthrough.md` (`git diff --stat cab40b65b8..c6292ddc1c -- team-config/agent/skills/persona-workshop`: 2 files, 29 insertions, 8 deletions; commits 99bc37bfc4, e2722e4e2c, 30fd08b03f, 3c8581c93a, b08e600817, 654c1ca6b3, bf8053a190, 709653b2f6, 7d70aaf432, c6292ddc1c). The `r1`, `r2` and `r3` sessions read neither file and call no design tool, so neither change reaches them.

| Row | Why carried | Checker at this head |
|---|---|---|
| `r1`, `r1/planted` | Run at cab40b65b8 (`f1-fix1c/r1/home.txt`:2, `f1-fix1c/r1/planted/home.txt`:2). Hits of `design-tool-adapters` and of `walkthrough.md` in `calls.jsonl` and `excerpt.md`: 0 in both runs; `mcp__open_design` calls in `calls.jsonl`: 0. | `check/r1.ts f1-fix1c/r1`: `r1: pass`, exit 0; `check/wording.ts f1-fix1c/r1`: `wording: pass`, exit 0 |
| `r2`, `r2/planted` | Run at cab40b65b8 (`home.txt`:2 of both). Same counts: 0, 0, 0. | `check/r2.ts f1-fix1c/r2`: `r2: pass`, exit 0; `check/wording.ts f1-fix1c/r2`: `wording: pass`, exit 0 |
| `r3`, `r3/planted` | Run at cab40b65b8 (`home.txt`:2 of both). Same counts: 0, 0, 0. | `check/r3.ts f1-fix1c/r3`: `r3: pass`, exit 0; `check/wording.ts f1-fix1c/r3`: `wording: pass`, exit 0 |

Rerun at c6292ddc1c instead, in `f1-fix1f/`: `happy` (capture in `L`, `f1-fix1f/happy`), `edge`, the four `r4` runs, every `r5` scenario and the round trip, `r6`, `r7`, and `regression`; each of those sessions reads the adapter or the walkthrough, both changed by 4.21.
