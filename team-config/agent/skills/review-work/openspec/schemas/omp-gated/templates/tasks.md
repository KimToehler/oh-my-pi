# Tasks

<!-- A test-first task names where it keeps the RED output of its new tests, run on the unchanged code first, e.g. "- [ ] 1.1 Write the update tests first, run them on the unchanged code and keep their RED output at `.omp/team-config/evidence/gate/<change>/red/update.txt`; then implement the update. Verify: `bun test test/update.test.ts`" -->

## 1. <!-- Task Group Name -->

- [ ] 1.1 <!-- Task description --> Verify: `<deterministic command>`
- [ ] 1.2 <!-- Task description --> Verify: `<deterministic command>`

## 2. <!-- Task Group Name -->

- [ ] 2.1 <!-- Task description --> Verify: `<deterministic command>`
- [ ] 2.2 <!-- Task description --> Verify: `<deterministic command>`

## 3. Final verification

- [ ] 3.1 F1. Manual QA on the real surface: merge the default branch (`<base>`) into the work branch when it is not an ancestor of the head, and commit; then settle the reach rule (`skill://review-work/references/proof-repair.md`, section `Proof repair` step 1) for every check this work added or changed, before any command runs one; then run <the QA rows the change's Depth sets (`skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 3, sized from the design's Verification plan: at `standard` the three minimum rows and one row per requirement; at `risky` the three minimum rows, one row per scenario the plan assigns to the real surface, and one requirement row per requirement with a cheaper-level scenario, citing per such scenario its RED output or baseline-pass run and its GREEN run on the head), their evidence paths and the observation each must show>. One evidence path per row in the `f1/` directory below the record's evidence directory (by default `.omp/team-config/evidence/gate/<change>/f1/`), on the head after the last code commit; the QA lane judges the observations. Verify: `<command that checks every row's evidence path exists>`

## Workflow follow-up

- F2 merge gate (`review-work`), after 3.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.
