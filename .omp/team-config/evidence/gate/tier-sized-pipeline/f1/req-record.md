# F1 row: req-record

Requirement: openspec-plan-review / The record matches the change's risk (design.md lines 107-112).

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the commands (`captures/req-record/deployed-before.txt`, `deployed-after.txt`); `V` below is the deployed `~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs`.
- Commands: `run-commands.sh` (row `req-record`); every command with its exit code in `captures/req-record/commands.txt`, their output as printed in `captures/req-record/output.txt`.
- Manifest: `captures/req-record/manifest.txt`
- RED and baseline files: `.omp/team-config/evidence/gate/tier-sized-pipeline/red/`.

All ten tests the design names run in one anchored `bun test -t` (`commands.txt`); `output.txt` gives "10 pass", "0 fail", exit 0. Per test:

- RED, then GREEN here: "depth: risky without a class refused before review" and "depth: --digest refuses risky without a class before review". The RED is `red/depth-risky-none.txt`, where both are "(fail)" ("0 pass", "2 fail").
- Baseline-pass on the unchanged code (`red/baseline-pass-new.txt`: "2 pass", "0 fail"), then GREEN here: "depth: risky without a class kept once in review" and "depth: risky without a class allowed under schema version 2".
- Baseline-pass (`red/baseline-pass.txt`: "11 pass", "0 fail"), then GREEN here:
  - "rejects a standard Depth under a mandatory class, naming Depth"
  - "refuses a risky round 1 record with one reviewer id, naming Reviewer"
  - "refuses a class-bearing gate.md without Depth whose round 1 record names one reviewer id"
  - "refuses a risky round 2 record with one reviewer id, naming Reviewer"
  - "accepts a risky round 3 record with one reviewer id"
  - "accepts a class-bearing gate.md without Depth whose record names two reviewers"

Result: PASS.
