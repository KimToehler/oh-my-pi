# F2 fix round 4: carried rows (tasks.md 4.15 to 4.17)

Head: bf8053a1901d68237f2ea795585682cc77e53b39 (the head the `f1-fix1e` reruns ran on; the checker commands below ran at 9458f68036, which changes only `f1-fix1/r5-round-trip-shown.ts` and plan text)

Since the runs below (`cab40b65b8`), the skill changed in two files only, `references/design-tool-adapters.md` and `references/walkthrough.md` (`git diff --stat cab40b65b8..bf8053a190 -- team-config/agent/skills/persona-workshop`: 2 files, 18 insertions, 5 deletions; commits 99bc37bfc4, e2722e4e2c, 30fd08b03f, 3c8581c93a, b08e600817, 654c1ca6b3, bf8053a190). fix-waves.md (line 59) rejects a carry when the diff can change the behaviour the row observed. The sessions below read neither file and call no design tool, so neither change reaches them. `edge` and the `r4` runs `manual-url`, `injected` and `no-browser` read `walkthrough.md`, which 4.17 changed, so they rerun in `f1-fix1e` (tasks.md 4.17) and are not carried.

| Row | Why carried | Checker at this head |
|---|---|---|
| `r1`, `r1/planted` | Run at cab40b65b8 (`f1-fix1c/r1/home.txt`:2, `f1-fix1c/r1/planted/home.txt`:2). Hits of `design-tool-adapters` or `walkthrough.md` in `calls.jsonl` and `excerpt.md`: 0 in both runs; `mcp__open_design` calls: 0. | `check/r1.ts f1-fix1c/r1`: `r1: pass`, exit 0; `check/wording.ts f1-fix1c/r1`: `wording: pass`, exit 0 |
| `r2`, `r2/planted` | Run at cab40b65b8 (`home.txt`:2 of both). Same counts: 0, 0, 0. | `check/r2.ts f1-fix1c/r2`: `r2: pass`, exit 0; `check/wording.ts f1-fix1c/r2`: `wording: pass`, exit 0 |
| `r3`, `r3/planted` | Run at cab40b65b8 (`home.txt`:2 of both). Same counts: 0, 0, 0. | `check/r3.ts f1-fix1c/r3`: `r3: pass`, exit 0; `check/wording.ts f1-fix1c/r3`: `wording: pass`, exit 0 |

Rerun at bf8053a190 instead, in `f1-fix1e/`: `happy` (capture in `L`), `edge`, the four `r4` runs, every `r5` scenario with `task-undecided`, `old-entry`, `run-failed` and the round trip, `r6`, `r7`, and `regression`.
