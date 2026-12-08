# F1 row: min-happy

Minimum row, happy path: under the deployed schema version 3, `V` passes a class-`none` `standard` change to a gate script and an `auth-secrets-pii` `risky` change.

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the commands (`captures/min-happy/deployed-before.txt`, `deployed-after.txt`); `V` below is the deployed `~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs`.
- Commands: `run-commands.sh` (row `min-happy`); every command with its exit code in `captures/min-happy/commands.txt`, their output as printed in `captures/min-happy/output.txt`.
- Manifest: `captures/min-happy/manifest.txt`

Fixtures are copies of the head-built change folders under a project that holds the deployed schema. The first is `reviewed-round-budget`, which changes `validate-openspec-change.mjs`, with class `none` and Depth `standard (the class is none)`. The second is `issue-digest`, taken as the `planner-class-fix` session left it, set to class `auth-secrets-pii` with Depth `risky`. `review.md` is removed from both, so this is plain pre-review validation.

## Observation

- `output.txt:1-4`: deployed `d648dc1d343dcbaf6df070234b1b4a11c50e5df1`, deployed schema `version: 3`.
- `output.txt:6-10`: class `none`, Depth `standard (the class is none)`; the proposal names `validate-openspec-change.mjs` (count 2).
- `output.txt:12-14`: `V` prints `passed`, exit 0.
- `output.txt:16-19`: class `auth-secrets-pii`, Depth `risky (…)`.
- `output.txt:21-23`: `V` prints `passed`, exit 0.

Result: PASS.
