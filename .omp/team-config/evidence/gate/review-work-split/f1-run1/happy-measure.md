# happy-measure: the split's reading cost, main against head

Head: `63d365d70c30c181514257b659dfe0531870e38f`. Agent directories: one installed from `main` (`601c8e422c`), one from the head, as `setup.md` describes.
Captures: `captures/happy-measure/`.

| Check | Capture | Observed |
|---|---|---|
| Layout, `main` directory | `main-layout.txt` | `skills/review-work/SKILL.md` 598 lines, no `references/`; `lesson-openspec-gate-pitfalls.md` and `lesson-review-work-gate-mechanics.md` present |
| Layout, head directory | `head-layout.txt` | `SKILL.md` plus 11 files under `references/`; both lesson rules absent |
| `measure-context.ts --json`, `main` | `main.json` | user rules 15, 3,687 characters, of which `lesson-openspec-gate-pitfalls` 330 and `lesson-review-work-gate-mechanics` 394; `tokens` 31,790 |
| `measure-context.ts --json`, head | `head.json` | user rules 13, 2,963 characters (724 fewer), neither lesson rule; `tokens` 31,513 |
| `C measure` on the head | `check-split-measure.txt` | see the table below |

| Reader (design D7) | Before (`main`) | After, projected | After, measured |
|---|---|---|---|
| F2 run up to the Phase 2 dispatch | 96,980 | about 61,800 | 62,698 |
| On-demand review up to dispatch | 40,902 needed (50 KB first read) | about 43,900 | 43,284 |
| Rule listing per request | 724 | 0 | 0 (`C measure`); 3,687 → 2,963 user-rule characters (`measure-context.ts`) |
| Core read on skill load | 96,980 (whole file) | about 5,000 | 4,677 (54 lines) |

Observation: the F2 figure after the split, 62,698, is below the before figure, 96,980 (−35%). The on-demand figure is 2,382 characters above what the former single file needed up to dispatch, because the core and the per-file Pitfalls are read in full; design D7 projected this.

Verdict: PASS
