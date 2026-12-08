# Review

- **Verdict**: REJECT
- **Reviewed digest**: f1a8b980e8511d086fe6dd7f3efeecc3e298b7a41ddb7f0bb6b29fca8a2349ba
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewInstallModelChecksDelta2
- **Verifier**: blocker-verifier, TriageInstallModelChecksDelta2
- **Models**: PlanReviewInstallModelChecksDelta2 openai-codex/gpt-6.1-sol; TriageInstallModelChecksDelta2 openai-codex/gpt-6.1-sol
- **Round**: 3
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### All scopes (PlanReviewInstallModelChecksDelta2)

1. {"area":"PROCESS 4 — design D6: new staging mechanism","defect":"The delta adds a configuration staging tree: it extracts settings, serializes a synthetic agent configuration, and redirects the real configuration reader into that tree. PROCESS 4(a) requires a newly added staging mechanism to become its own plan rather than enter through a fix delta. This affects every normal pin check; the planning change is reversible.","evidence":"openspec/changes/install-model-checks/design.md:39 adds a fresh temporary home containing a generated config.yml and redirects HOME and PI_CODING_AGENT_DIR into it. The previous design read the target directly; this is a new filesystem-based isolation mechanism, not merely an environment correction.","change":"Move the configuration-staging mechanism into its own plan with its own gate, or resolve the credential boundary without adding that mechanism in this delta."}
   - verifier: confirmed, blocking true, protected true: D6 (design.md:39) introduces a generated configuration staging tree and redirects HOME and PI_CODING_AGENT_DIR into it for every target's pin checks. review.md identifies this as the round-3 fix delta replacing direct target access. plan-review-process.md:18 explicitly forbids adding a staging tree through a fix delta and requires its own plan. This is a delivered-design violation of the mandatory plan-review gate, not a missing verification check. The finding also names the credential boundary.

2. {"area":"PROCESS 4 — design Verification plan: impossible directory-log assertion","defect":"The fake omp creates agent.db in the temporary agent directory, but the prescribed assertion requires its directory log to show only config.yml. The same directory is reused across four resolver runs, so even logging before creation cannot preserve that expectation after the first invocation. An honest implementation of this test fails for correct isolation; the disposable fixture damage is reversible.","evidence":"openspec/changes/install-model-checks/design.md:62 says the fake creates agent.db, logs the directory's file names, and requires “the log shows only config.yml”. design.md:39 retains the temporary home until after all four runs. reviewer-pin.mjs:24-42 invokes omp for configuration reads, so later reads encounter the fake's database artifact.","change":"Distinguish staged inputs from reader-generated artifacts: assert the initial directory contains only config.yml, then allow agent.db and explicitly expected generated files during subsequent reads. Retain the separate assertion that the real target gains no files."}
   - verifier: confirmed, blocking true, protected false: design.md:62 requires the fake omp to create agent.db and log the agent directory, yet asserts that the log contains only config.yml. D6 (:39) reuses that directory across all four resolver runs; reviewer-pin.mjs:24-42 invokes omp for configuration reads. Thus subsequent invocations necessarily encounter agent.db even if logging precedes creation. Task 2.1 explicitly implements and runs this contradictory test, preventing the prescribed verification from passing for correct isolation. Running that check exposes, but does not resolve, the defective verification design.

## Residuals

none

## Round history

- Round 1 (digest c8e094d13b3b8e80a09c2c29b9373584fa6547fbbe67b987844c1dbfec415e15, recorded in 63f98ad880): REJECT, five confirmed blocking findings. Scope answer from the user to the credential-reach finding: A (drop the omp models ls availability check, warn only on unresolved pins). Fixes committed in 8c4ea3885a.
- Round 2, fix-delta check (digest 7508ba5388cc6befaebe617d06d169812e0d7db1c0c5495e57a7c03dcb272e19, recorded in ebf83ac87f): REJECT, two confirmed blocking findings (target .env loaded by the child; agent.db breaks the F1 regression equality). Standard budget spent; the user answered the exhaustion ask Fix. Fixes committed in 1bd5dfa4e8.

## Reviewer notes

- The revised D6 removes the recorded target-dotenv/database access path, and consequently makes F1 row 3's target-byte comparison feasible.
- CHECK 1 — The real-binary F1 rows use targets without dotenv/database fixtures; consider adding synthetic sentinels in both targets' .env and database fixtures to exercise the newly strengthened isolation scenario directly. This is a verification-hardening note, not evidence of credential exposure.
