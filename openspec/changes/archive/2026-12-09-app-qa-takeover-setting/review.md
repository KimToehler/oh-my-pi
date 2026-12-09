# Review

- **Verdict**: OKAY
- **Reviewed digest**: 7972dbba38c51f837a7b0bf809f579af3d2258f491a8b244ec73f447c1c115c5
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewA2, PlanReviewB2
- **Verifier**: blocker-verifier, BlockerVerifyR2
- **Models**: PlanReviewA2 openai-codex/gpt-6.1-sol; PlanReviewB2 openai-codex/gpt-6.1-sol; BlockerVerifyR2 openai-codex/gpt-6.1-sol
- **Round**: 2
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

none

## Residuals

### Scope B (PlanReviewB2)

#### Blocker 1

- **Area**: Verification — tasks 1.2, 2.2, 3.1 and 3.2
- **Defect**: Normal implementation omissions can produce false-green task completion. Task 3.1 can retain configuration-file-only checks using the renamed setting, and task 3.2 can leave the window paragraph unchanged, while their Verify commands pass. Task 1.2 does not check its saved baseline/RED evidence; task 2.2 does not execute its newly added test. These reversible failures undermine task-by-task verification and defer discovery to later catch-all checks.
- **Evidence**: openspec/changes/app-qa-takeover-setting/design.md:101 explicitly says `preserved` passes on the unchanged base; :102 assigns the D1 replacements and D3 restructuring checks to `check`. However, tasks.md:17 uses installer tests plus `preserved`, and :18 uses `selftest && preserved`; neither exercises those task-specific text changes. tasks.md:8 runs only `preserved`, without checking either saved output. tasks.md:13 adds `names only registered omp settings` under `repository team config`, but Verify selects the different suite `shipped setting references` and only checks that the RED file is nonempty. The schema’s tasks instruction requires each command to directly prove its task and explicitly rejects later catch-all verification.
- **Change**: Add stage-specific checker modes for D1 and D3 and run them in tasks 3.1 and 3.2. Verify task 1.2’s baseline and RED artifacts locally. For task 2.2, execute the named repository test and verify its expected failure against the unchanged skill, retaining that exact output rather than running an unrelated suite.
- **Verifier**: refuted, blocking false, protected false: Condition 3 fails. The stage-local Verify gaps are real, and schema.yaml:348 requires task-specific verification, but the plan executes checks that catch the named omissions: tasks.md:21 runs `check` and `evidence`, which design.md:102-103 defines to validate D1 replacements, D3 restructuring, and saved baseline/RED contents. Task 3.1 also runs the entire installer test file (tasks.md:17), including task 2.2's repository test. Thus these omissions cannot remain false-green through the planned checks; the blocker asks for earlier checks where later executed checks already fail on the named failures.
