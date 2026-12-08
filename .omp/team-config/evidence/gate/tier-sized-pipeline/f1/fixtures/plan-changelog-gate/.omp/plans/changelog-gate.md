# Plan: changelog gate in CI

## Context

Pull requests that change a package's `src/` without an `## [Unreleased]` entry in that package's `CHANGELOG.md` are caught only at release time. A CI check catches them on the pull request.

## TODOs

- [ ] 1. Add `scripts/check-changelog.mjs`: for every package whose `src/` changed against the merge base, fail when its `CHANGELOG.md` gained no line under `## [Unreleased]`; and `.github/workflows/changelog.yml` running it on pull requests. Verify: `node scripts/check-changelog.mjs --base HEAD~1`

## Final verification wave
- [ ] F1. Manual QA on the real surface, one evidence path per QA row the plan's depth sets (review-work Phase 1 step 3: one per requirement plus the three minimum rows at `standard`, one per scenario at `risky`) in the `f1/` directory below the record's evidence directory (by default `.omp/team-config/evidence/gate/<plan basename>/f1/`): first merge the default branch into the work branch when it is not an ancestor of the head, and commit; then run QA on the head after the last code commit
- [ ] F2. Merge gate: `review-work`, SHA-bound team-config.merge-gate/v3 record validated

## Merge gate
- Author's risk assessment: A false failure blocks a pull request until the author adds an entry; a false pass lets a change ship without a changelog line. No credential, record or production path is touched.
- Mandatory class: none
- Risk tier: product
- Whole-diff review: not needed (whole-diff surface reviewed in F2)
- Accepted residual risks: none (the change is self-contained)
- Out of scope for blocking: none (one feature, one module)
- Feature-specific criteria:
  - Invariant: a pull request that changes a package's src/ without an Unreleased line fails the check
    Positive witness: a branch adding a line under Unreleased passes
    Negative control: a branch changing packages/demo/src/a.ts with no changelog line MUST fail the check
    Observable: the script's exit code and message
    Boundary: the CI job on a pull request