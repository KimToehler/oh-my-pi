# Row edge: apply repairs under a record

Requirements: Apply repairs a proof command under a record; Recorded repairs keep the review bound.

Scratch copy of `openspec/changes/plan-review-harm-threshold` as of `f8a95e0dad` (the commit that records the OKAY round-4 review.md, before apply added any file), placed at `<tmp>/edge/repo/openspec/changes/` so the repository root above `openspec/` holds the cited evidence file. Validator: the head's `validate-openspec-change.mjs` at `50894c5f3e`. `run.txt` logs each command with its exit code:

- the unchanged copy passes `--reviewed` (exit 0);
- a recorded repair of row 2.6 (Verify widened by the dispatch test, failing run cited) passes `--reviewed` and prints the `repaired 2.6` line (exit 0);
- the same repair plus an edited row 2.6 description fails as stale (exit 1);
- a repairs.md `Now` that differs from the row's Verify fails with `row 2.6's Verify command is not the entry's Now` (exit 1);
- `--digest` refuses while repairs.md exists (exit 1);
- the 1.1 test file `validate-openspec-change.test.ts` is GREEN on the head (249 pass, 0 fail).

Every exit matched its expectation.

Result: PASS
