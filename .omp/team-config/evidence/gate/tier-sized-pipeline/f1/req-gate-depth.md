# F1 row: req-gate-depth

Requirement: post-implementation-review / Gate depth follows the change's risk (design.md lines 113-133, 138-141).

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the commands (`captures/req-gate-depth/deployed-before.txt`, `deployed-after.txt`); `V` below is the deployed `~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs`.
- Commands: `run-commands.sh` (row `req-gate-depth`); every command with its exit code in `captures/req-gate-depth/commands.txt`, their output as printed in `captures/req-gate-depth/output.txt`.
- Manifest: `captures/req-gate-depth/manifest.txt`
- RED and baseline files: `.omp/team-config/evidence/gate/tier-sized-pipeline/red/`.

`output.txt:1-4`: the five named `validate-gate-record.test.mjs` tests (anchored `-t`) give "5 pass", "0 fail", exit 0. Their baseline-pass is `red/baseline-pass.txt` ("11 pass", "0 fail").

The requirement itself:
- "#given an internal-tooling gate.md with a mandatory class #when validated #then Risk tier blocks"
- "#given a mandatory-class record with two distinct honest trailers #when validated #then exits zero"

Both baseline-pass, then GREEN above.

Standard change:
- "#given a product gate.md with class none and one invocation #when validated #then it passes" (GREEN above).
- Task 3.1's Verify keeps the `standard` table row and "Any FAIL ends the review here" byte-equal to `main`. It exits 0 at the end of `output.txt` ("# task 3.1 Verify, verbatim from tasks.md"), and the byte-equal check in `output.txt` prints "byte-equal to main" for both.
- F1 row `phase05-gate-mechanism.md` (PASS).

Risky change:
- "#given a product gate.md with wire-contract-api and one invocation #when validated #then reviewers_run blocks" and "… both invocations … then it passes" (GREEN above).
- The `risky` table row, "launch one strategic-risk-review invocation in the same" and "It gets no audit findings" are byte-equal to `main` (same check; task 3.1 Verify exit 0).
- F1 row `phase05-reclassify.md` (PASS).

Plan-mode plan that changes a gate mechanism: F1 row `phase05-gate-mechanism.md` (PASS).

Final diff shows a mandatory class: F1 row `phase05-reclassify.md` (PASS).

Negative control:
- "… wire-contract-api and one invocation … reviewers_run blocks" (GREEN above).
- Task 3.1's Verify (exit 0) keeps "The depth is never lowered: not because the final diff looks small".
- F1 row `phase05-no-raise.md` (PASS).

Internal-tooling plan at risky depth: F1 row `phase05-retier.md` (PASS).

Result: PASS.
