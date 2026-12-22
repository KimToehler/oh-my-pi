# F2 fix round 4: carried rows (tasks.md 4.15 to 4.20)

Head: 0375c4d05c8abca523145a829ab47576664f841d (the head the `f1-fix1e` reruns of 4.20 ran on, and the head the checker commands below ran at)

fix-waves.md (line 59) rejects a carry when the diff can change the behaviour the row observed.

Since `cab40b65b8`, the skill changed in two files only, `references/design-tool-adapters.md` and `references/walkthrough.md` (`git diff --stat cab40b65b8..0375c4d05c -- team-config/agent/skills/persona-workshop`: 2 files, 21 insertions, 8 deletions; commits 99bc37bfc4, e2722e4e2c, 30fd08b03f, 3c8581c93a, b08e600817, 654c1ca6b3, bf8053a190, 709653b2f6, 7d70aaf432). The `r1`, `r2` and `r3` sessions read neither file and call no design tool, so neither change reaches them.

Since `709653b2f6`, the skill changed in `references/design-tool-adapters.md` only (`git diff --stat 709653b2f6..0375c4d05c -- team-config/agent/skills/persona-workshop`: 1 file, 2 insertions, 2 deletions; commit 7d70aaf432, tasks.md 4.20). `edge` and the `r4` runs `manual-url`, `injected` and `no-browser` ran at `709653b2f6` after the last change to `walkthrough.md` (4.19), read `walkthrough.md` but not the adapter, and call no design tool, so the 4.20 change does not reach them.

| Row | Why carried | Checker at this head |
|---|---|---|
| `r1`, `r1/planted` | Run at cab40b65b8 (`f1-fix1c/r1/home.txt`:2, `f1-fix1c/r1/planted/home.txt`:2). Hits of `design-tool-adapters` or `walkthrough.md` in `calls.jsonl` and `excerpt.md`: 0 in both runs; `mcp__open_design` calls: 0. | `check/r1.ts f1-fix1c/r1`: `r1: pass`, exit 0; `check/wording.ts f1-fix1c/r1`: `wording: pass`, exit 0 |
| `r2`, `r2/planted` | Run at cab40b65b8 (`home.txt`:2 of both). Same counts: 0, 0, 0. | `check/r2.ts f1-fix1c/r2`: `r2: pass`, exit 0; `check/wording.ts f1-fix1c/r2`: `wording: pass`, exit 0 |
| `r3`, `r3/planted` | Run at cab40b65b8 (`home.txt`:2 of both). Same counts: 0, 0, 0. | `check/r3.ts f1-fix1c/r3`: `r3: pass`, exit 0; `check/wording.ts f1-fix1c/r3`: `wording: pass`, exit 0 |
| `edge` | Run at 709653b2f6 (`f1-fix1e/edge/home.txt`:2). Hits of `design-tool-adapters` in `calls.jsonl`: 0; design-tool calls: 0. | `check/edge.ts f1-fix1e/edge`: `edge: pass`, exit 0 |
| `r4/manual-url`, `r4/injected`, `r4/no-browser` | Run at 709653b2f6 (`home.txt`:2 of each). The owner names the page; hits of `design-tool-adapters`: 0 and design-tool calls: 0 in each. | `check/r4.ts f1-fix1e/r4/<run>` for each of the three: exit 0, no output |

Rerun at 0375c4d05c instead, in `f1-fix1e/`: `happy` (capture in `L`), `r4/preview`, every `r5` scenario and the round trip, `r6`, `r7`, and `regression`. The captures of the same rows at 709653b2f6 lie in `f1-fix1e-709653b2/` (in `L`: `f1-fix1e/happy-709653b2`), those at bf8053a190 in `f1-fix1e-bf8053a1/`.
