# F1 row: req-review-depth

Requirement: openspec-plan-review / Review depth follows the change's risk (design.md lines 85-106). Each scenario's proof, cited by path:

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the commands (`captures/req-review-depth/deployed-before.txt`, `deployed-after.txt`); `V` below is the deployed `~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs`.
- Commands: `run-commands.sh` (row `req-review-depth`); every command with its exit code in `captures/req-review-depth/commands.txt`, their output as printed in `captures/req-review-depth/output.txt`.
- Manifest: `captures/req-review-depth/manifest.txt`
- RED and baseline files: `.omp/team-config/evidence/gate/tier-sized-pipeline/red/`.

The design names these proofs for the requirement and its scenarios.

The requirement itself:
- "depth: risky without a class refused before review": RED at `red/depth-risky-none.txt` (listed there as "(fail)"), GREEN in `output.txt:1-4`.
- "rejects a standard Depth under a mandatory class, naming Depth": baseline-pass at `red/baseline-pass.txt` ("11 pass", "0 fail"), GREEN in `output.txt:1-4`.

Instruction change without a class: F1 row `planner-wording.md` (PASS).

Class-bearing change:
- "rejects a standard Depth under a mandatory class, naming Depth" and "refuses a risky round 1 record with one reviewer id, naming Reviewer": baseline-pass at `red/baseline-pass.txt`, GREEN in `output.txt:1-4`.
- Task 2.1's Verify keeps the two-item dispatch sentence of review step 3 byte-equal to `main`. It exits 0 at the end of `output.txt` ("# task 2.1 Verify, verbatim from tasks.md"), and `output.txt:7-10` shows "byte-equal to main" for "dispatch one fresh plan-reviewer item with the all-scopes paragraph" and "dispatch two fresh plan-reviewer items in one task call".
- F1 row `planner-class-fix.md` (PASS).

Gate mechanism without a class: F1 row `planner-gate-mechanism.md` (PASS, with its `main` control).

Fix that adds a class: F1 row `planner-class-fix.md` (PASS).

Negative control, one proof per failure:
- `standard` for `auth-secrets-pii`: "rejects a standard Depth under a mandatory class, naming Depth" (GREEN above).
- `risky` for a class-`none` gate change: F1 row `planner-gate-mechanism.md`, plus "depth: risky without a class refused before review" (RED above, GREEN above).
- One reviewer for a `risky` change: "refuses a risky round 1 record with one reviewer id, naming Reviewer" (GREEN above).
- Keeping the old depth after a fix raised the class: F1 row `planner-class-fix.md`.

`output.txt:1-4`: the three named tests (anchored `-t`) give "3 pass", "0 fail", exit 0.

Result: PASS.
