# happy-measure: the split's reading cost, main against head

Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` `601c8e422c` is an ancestor). Agent directories: one installed from `main` (`601c8e422c`), one from the head, as `setup.md` describes.
Captures: `captures/happy-measure/`.

| Check | Capture | Observed |
|---|---|---|
| Layout, `main` directory | `main-layout.txt` | `skills/review-work/SKILL.md` 598 lines, no `references/`; `lesson-openspec-gate-pitfalls.md` and `lesson-review-work-gate-mechanics.md` present |
| Layout, head directory | `head-layout.txt` | `SKILL.md` 54 lines plus 11 files under `references/`; neither lesson rule; `openspec-change-artifacts.md` present |
| `measure-context.ts --json`, `main` | `main.json` | user rules 15, 3,687 characters, of which `lesson-openspec-gate-pitfalls` 330 and `lesson-review-work-gate-mechanics` 394 |
| `measure-context.ts --json`, head | `head.json` | user rules 14, 3,258 characters (429 fewer), neither lesson rule, `openspec-change-artifacts` 295 |
| `C measure` on the head | `check-split-measure.txt` | see below; the counted files come from the core's phase map |

| Reader (design D7) | Before (`main`) | After, projected | After, measured | Counted files |
|---|---|---|---|---|
| F2 run up to the first dispatch | 96,980 (whole file, two reads) | about 70,400 | 70,572 | `SKILL.md` + phase-0-context-and-depth, change-verification, phase-1-qa, phase-2-briefs, phase-3-collect, fix-waves |
| On-demand review up to the first dispatch | 48,390 needed through Phase 3 (50 KB first read) | about 51,000 | 51,158 | `SKILL.md` + the same files without fix-waves |
| Rule listing per request | 724 | about 300 | 295 (`C measure`); 3,687 → 3,258 user-rule characters (`measure-context.ts`) | `openspec-change-artifacts` |
| Core read on skill load | 96,980 (whole file) | about 5,000 | 4,823 (54 lines) | |

Observation: the F2 figure, 70,572, is below the before figure, 96,980 (−27%). The on-demand figure, 51,158, is 2,768 characters above what the former single file needed through Phase 3, because the core and the per-file Pitfalls are read in full; design D7 states this. The first run's 62,698 left out `phase-3-collect.md`, which the core maps "before dispatch"; `C measure` now derives its file set from the map.

Verdict: PASS
