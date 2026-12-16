# Review

- **Verdict**: REJECT
- **Reviewed digest**: ee440246c81ef23d6da7c811bbff8af1ef93037e200dc51340b00067b0c0a0ec
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewGrfA1, PlanReviewGrfB1
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewGrfA1 openai-codex/gpt-6.1-sol; PlanReviewGrfB1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (PlanReviewGrfA1)

#### 1. CHECK 1 — design D2/D4: credential-bearing output metadata

- **Defect**: A configured credential in an artifact path is printed even when the record fails its credential scan. For example, a change named after a real login account can put that account value in the bound trailer’s path. D4 withholds the replies, but D2 still prints their original paths. This newly exposes the credential in the session transcript, which cannot be scrubbed.
- **Evidence**: openspec/changes/gate-record-follow-ups/design.md:31-45 specifies raw path labels and requires every bound file to be named after a failed record scan. team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:348-356 includes configured usernames among protected values; :504-508 scans paths/content, and :543-555 redacts its own diagnostics. D4 discards those redacted diagnostics and constructs new, unprotected output. The plan provides no complete holder/sink inventory or all-output chokepoint.
- **Change**: Inventory credential-bearing record fields, paths, buffers and output sinks. Protect every emitted label and diagnostic, including scan-failure output; define safe identification when the original path itself is sensitive. Add sentinel controls for metadata fields and paths, not only reply contents.
- **Verifier**: not triaged: the verifier has not returned

#### 2. Correctness — design D2/D6: residual-disposition precedence

- **Defect**: An ordinary overridden blocker can have rule `out-of-scope` and disposition `residual`. Its full trailer is printed, and D6 explicitly collects findings in out-of-scope areas, so it directs collection of that residual blocker despite the negative control. This creates an unwanted, reversible follow-up item.
- **Evidence**: openspec/changes/gate-record-follow-ups/design.md:32-35 prints full replies but only follow-up downgrade lines; :64-65 collects every finding in an out-of-scope area without a residual exclusion. specs/review-follow-ups/spec.md:20-22 forbids routing residual downgrades. team-config/agent/skills/review-work/scripts/validate-gate-record.mjs:726-750 permits `out-of-scope` and `residual` independently; references/phase-4-verdict.md:9 documents that contract.
- **Change**: Give residual disposition explicit precedence over the generic out-of-scope collection rule. Specify how the collector identifies excluded invocation/blocker pairs without opening the record, and cover an out-of-scope residual blocker.
- **Verifier**: not triaged: the verifier has not returned

#### 3. Correctness — design D2/D4/D6: downgrade whose source is withheld

- **Defect**: When a clean record has a follow-up downgrade but its trailer is withheld, the report can expose only the blocker id and a tracking reason—not the finding, consequence or location. D6 nevertheless requires routing every printed downgrade using the unchanged complete-item format. A reason such as “Tracked in the next change” is valid existing input; the collector cannot reconstruct the withheld finding without fabricating information or violating the read restriction.
- **Evidence**: openspec/changes/gate-record-follow-ups/design.md:32 specifies the downgrade fields, :45 independently withholds trailers, and :64,71 retains unconditional downgrade collection and the existing item format. team-config/agent/skills/review-work/scripts/validate-gate-record.mjs:747-749 requires only a nonempty one-line reason. team-config/agent/commands/opsx-archive.md:173 and openspec/specs/review-follow-ups/spec.md:54 require the finding, consequence and location in each item.
- **Change**: Define unavailable-source handling for printed downgrades and align the report, archive instructions and requirements. Either provide sufficient safely checked finding material or explicitly represent the item as unavailable; do not require a complete routed finding from withheld information.
- **Verifier**: not triaged: the verifier has not returned

### Scope B (PlanReviewGrfB1)

#### 4. Verification — record-scan rejection

- **Defect**: No planned test exercises a readable, valid record whose scan finds a credential. Scanning only replies could pass the planned cases while exposing a credential from a downgrade reason during ordinary archive use; that disclosure is irreversible.
- **Evidence**: openspec/changes/gate-record-follow-ups/specs/merge-gate-record/spec.md:25 requires a non-clean record to yield no downgrade or reply. design.md:83 covers reply sentinels, scanner errors and a record sentinel only with an invalid subdirectory --repo, which is rejected before scanning. design.md:123 likewise plants the real-session sentinel only in a trailer.
- **Change**: Add a task 2.1 integration test with the correct repository root, valid scan configuration, clean bound replies and a sentinel in the record's downgrade reason. Assert no downgrade/reply text, every bound file withheld, and no sentinel in stdout or stderr; retain its RED/GREEN evidence in F1.
- **Verifier**: not triaged: the verifier has not returned

#### 5. Verification — post-merge record consumption

- **Defect**: The tests do not establish that follow-up collection works after HEAD changes beyond gate evidence. An implementation retaining the existing full-validator HEAD check could pass the named fixtures yet block normal post-merge archives. The resulting missed follow-ups are reversible but break the stated goal.
- **Evidence**: openspec/changes/gate-record-follow-ups/design.md:42 explicitly requires independence from reviewed_sha. Its verification entries at :80-83 and fixtures at :123 name no advanced-HEAD case. Existing team-config/agent/skills/review-work/scripts/validate-gate-record.test.mjs:138 rebinds records to current HEAD, while validate-gate-record.mjs:699 rejects later non-evidence changes.
- **Change**: Add a task 2.1 test that creates a bound record, commits a subsequent source change without rebinding the record, then successfully prints its follow-ups. Include that test's RED/GREEN evidence in the F1 requirement row.
- **Verifier**: not triaged: the verifier has not returned

#### 6. Verification — scenario-specific RED attribution

- **Defect**: The baseline acceptance rules permit unrelated failures to count as RED. Missing B1/the note does not prove that the whole-diff-only finding was missed. Likewise, a base session refusing all file access satisfies the negative controls, yet the plan cites its positive-path failure as their RED. This can produce inaccurate, though correctable, evidence during the expected baseline runs.
- **Evidence**: openspec/changes/gate-record-follow-ups/design.md:116 assigns the whole-diff scenario RED based only on missing B1/the note; :98 and :114 claim RED for negative controls from those same baseline captures. openspec/schemas/omp-gated/schema.yaml:230-234 requires the changed behaviour itself to fail and preserved behaviour to retain baseline-pass evidence.
- **Change**: Classify each scenario separately in task 1.2. Require the report-only finding to be absent for that scenario's RED. For each negative control, retain observed forbidden behaviour as RED or observed compliance as baseline-pass, then compare with head evidence.
- **Verifier**: not triaged: the verifier has not returned

#### 7. Executability — task 1.1 requires the unimplemented feature

- **Defect**: Task 1.1 cannot pass in the prescribed order: its control requires the head validator to print the new report before task 2.1 implements that mode. This blocks harness completion and the subsequent pre-change baseline; the ordering defect is reversible.
- **Evidence**: openspec/changes/gate-record-follow-ups/tasks.md:7 requires control.sh to pass during task 1.1; design.md:125 defines its head expectations as reply/withheld output. tasks.md:8 requires baseline sessions before code changes, and :12 introduces the mode later. Existing team-config/agent/skills/review-work/scripts/validate-gate-record.mjs:783-791 has strict argument parsing without --follow-ups.
- **Change**: Make the pre-implementation control verify harness integrity and the expected unchanged-validator rejection. Run the positive head report control after task 2.1, retaining its output for F1.
- **Verifier**: not triaged: the verifier has not returned

## Residuals

none
