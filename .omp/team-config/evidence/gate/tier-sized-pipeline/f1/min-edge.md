# F1 row: min-edge

Minimum row, riskiest edge: Depth `risky` with class `none` and no `review.md`.

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the commands (`captures/min-edge/deployed-before.txt`, `deployed-after.txt`); `V` below is the deployed `~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs`.
- Commands: `run-commands.sh` (row `min-edge`); every command with its exit code in `captures/min-edge/commands.txt`, their output as printed in `captures/min-edge/output.txt`.
- Manifest: `captures/min-edge/manifest.txt`

The fixture is the `issue-digest` change folder under a project with the deployed schema, set to class `none` and Depth `risky (it changes a gate script)`, with `review.md` removed.

## Observation

- `output.txt:1-12`: `version: 3`, class `none`, Depth `risky …`; the folder has no `review.md`.
- `output.txt:13-15`: plain mode: "Depth: risky needs a Mandatory class other than none; the class alone sets the depth", exit 1.
- `output.txt:17-19`: `--digest`: the same message, exit 1.
- `output.txt:21-30`: with a `review.md` added (the listing shows it), plain mode prints `passed`, exit 0.
- `output.txt:32-42`: `review.md` removed and the schema set to `version: 2`: `passed`, exit 0.

`commands.txt` exits are 0, 1, 1, 0, 0 in that order: the two refusals are the expected outcome.

Result: PASS.
