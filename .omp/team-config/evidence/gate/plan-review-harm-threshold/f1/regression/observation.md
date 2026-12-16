# Row regression: recorded reviews stay valid

Every change folder holding review.md under `openspec/changes/` (archive included) of this repository (48) and of `~/git/onara` (107), 155 folders. For each, `--digest` with the merge-base validator (`b2832d896b`, the whole `review-work` skill tree archived so its schema templates resolve) and with the head validator (`50894c5f3e`).

154 folders print a digest under both validators and the two digests are equal on every line (`identical 154`). One onara folder, `m20-0-generative-foundation`, is refused by both validators with the same message (its design.md lacks the `## Verification plan` section schema version 3 requires); it has no digest under either and is listed as a comment line. No folder holds repairs.md, so the head's repair handling never changed a digest of an existing review.

The first attempt archived only the merge-base `scripts/` directory; that validator could not read its schema templates and exited 1 on 79 folders. It was a harness error, rerun with the whole skill tree.

Result: PASS
