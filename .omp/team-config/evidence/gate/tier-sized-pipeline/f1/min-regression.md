# F1 row: min-regression

Minimum row, adjacent regression: the team-config suite, and every active change's validator result on the head against `main`.

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the commands (`captures/min-regression/deployed-before.txt`, `deployed-after.txt`); `V` below is the deployed `~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs`.
- Commands: `run-commands.sh` (row `min-regression`); every command with its exit code in `captures/min-regression/commands.txt`, their output as printed in `captures/min-regression/output.txt`.
- Manifest: `captures/min-regression/manifest.txt`

## Observation

- `output.txt:1-5`: `bun run test:team-config`: "1328 pass", "0 fail", "Ran 1328 tests across 12 files", exit 0.
- `output.txt:7-9`: the only change under `openspec/changes/` outside `archive/` is `tier-sized-pipeline`. The head validator gives "passed exit 0" and `main`'s validator gives "passed exit 0". `main`'s validator is the `review-work` skill extracted by `git archive main`, so it runs with its own schema and templates.

Harness note: the first run of this row, before it was repeated, failed on the environment, not the product. Four test files failed to load: "Failed to load pi_natives native addon for darwin-arm64". This worktree had no built native addon, and the run's first validator comparison used a `main` extraction without the schema templates (ENOENT on `templates/consultation.md`).

Two fixes, then a full rerun of all six command rows:
- The addon was copied from the deploy checkout; `crates/` and `packages/natives/` are identical between `main` and the head (`git diff --stat main HEAD -- crates packages/natives` is empty), and the addon is untracked (`git status` shows no change).
- `main`'s whole skill was extracted.

The captures are from the rerun.

Result: PASS.
