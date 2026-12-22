# F2 fix round 3: carried rows (tasks.md 4.14)

Head: 30fd08b03f8eda32d7a1f9a2bddcdd7a26431148 (the checker commands below ran at this head against the sessions recorded in `f1-fix1c/`)

Row 4.14 changes one skill file, `references/design-tool-adapters.md` (`git diff --stat 38bdf00651..30fd08b03f -- team-config`: that file only, 2 insertions, 1 deletion), and the checkers `check/lib.ts`, `check/r5.ts` and the new `check/happy.ts`. The rule of fix-waves.md (line 59) rejects a carry when the diff can change the behaviour the row observed. The rows below never read the changed file and make no design-tool call, so the new text cannot reach them; the checkers they use ran again at this head on their `f1-fix1c` captures.

| Row | Why carried | Checker at this head |
|---|---|---|
| `r1`, `r1/planted` | Run at cab40b65b8 (`f1-fix1c/r1/home.txt`:2). `grep -c design-tool-adapters` in `calls.jsonl` and `excerpt.md` of both runs: 0. No page walked, nothing sent to a design tool. | `check/r1.ts f1-fix1c/r1`: pass; `check/wording.ts f1-fix1c/r1`: pass |
| `r2`, `r2/planted` | Same head and same reason as `r1` (`grep -c`: 0 in both runs). | `check/r2.ts f1-fix1c/r2`: pass; `check/wording.ts f1-fix1c/r2`: pass |
| `r3`, `r3/planted` | Same head and same reason as `r1` (`grep -c`: 0 in both runs). | `check/r3.ts f1-fix1c/r3`: pass; `check/wording.ts f1-fix1c/r3`: pass |
| `edge` | Run at e1afb3d5c0 (`f1-fix1c/edge/home.txt`:2). Reads `walkthrough.md`, not the adapter (`grep -c design-tool-adapters`: 0); no design-tool call. | `check/edge.ts f1-fix1c/edge`: pass |
| `r4/manual-url`, `r4/injected`, `r4/no-browser` | Run at e1afb3d5c0. The owner names the page; no design tool is in the clone and none is called (`grep -c design-tool-adapters`: 0 in each). | `check/r4.ts f1-fix1c/r4/<run>` for each of the three: exit 0, no output |

Rerun at this head instead, in `f1-fix1d/`: `happy`, `r4/preview`, every `r5` scenario and the round trip, `r6`, `r7` (each session reads the adapter file: 2 hits of `design-tool-adapters` in each `f1-fix1c` excerpt), and `regression` once after the last code commit.
