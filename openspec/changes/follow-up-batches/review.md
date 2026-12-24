# Review

- **Verdict**: REJECT
- **Reviewed digest**: 2c1b68fce57c2804bf4c185d274d39d0300db86d60d5166df804636be042b088
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewFUB1
- **Verifier**: blocker-verifier, PlanTriageFUB1
- **Models**: PlanReviewFUB1 openai-codex/gpt-6.1-sol, PlanTriageFUB1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (PlanReviewFUB1)

- **CHECK 4 — D3 failure attribution**
  - Defect: A successful retry does not establish that no group caused the failure. A group can introduce an intermittent defect; its first whole check fails, its retry passes, and D3 incorrectly classifies the failure as unrelated and permits merging. The resulting regression is reversible, but breaks the stated failure-handling contract.
  - Evidence: openspec/changes/follow-up-batches/design.md:35 says a check that “passes when it is repeated on the same commit, was not caused by a group.” specs/follow-up-fixes/spec.md:55 requires distinguishing group-caused failures from unrelated failures.
  - Change: Treat a passing retry as evidence of intermittency, not non-causation. Define how unresolved failures prevent admission or are handled under an explicit repository policy, and exercise a group-caused failure whose retry passes.
  - Verifier: confirmed, blocking true. Design D3 explicitly treats a passing retry on the same commit as proof of non-causation. An intermittent regression introduced by a group can fail once and pass the retry, allowing that group to merge despite the attribution contract in specs/follow-up-fixes/spec.md:55. The planned sessions cover deterministic group failure and an already-red default branch, not this intermittent case. This is a delivered failure-handling defect affecting ordinary runs.
- **Correctness — D3 selective removal**
  - Defect: The one-by-one removal procedure never restores innocent suspects. With healthy groups A and C and failing group B, removing A first leaves the check red; removing B next makes it green. The prescribed procedure can then merge only C, although B has now been correctly identified. This loses healthy work even without a mistaken final attribution. Recovery is possible in a later run.
  - Evidence: openspec/changes/follow-up-batches/design.md:35 says that when attribution is unclear, the run “takes groups out one by one, the likeliest first”; it specifies no restoration step. design.md:100 assumes an incorrect removal merely keeps checks red. specs/follow-up-fixes/spec.md:55 requires taking “exactly that group” out, and :60 requires merging the first and third groups.
  - Change: Make diagnostic removals temporary and restore innocent groups before admission. Check the final tree containing every retained group. Add a real-session case where the first suspect is innocent.
  - Verifier: confirmed, blocking true. Design D3 prescribes cumulative removal of suspects without restoring innocent groups; its Risks section assumes a mistaken removal simply leaves checks red. Removing healthy A followed by failing B leaves healthy C green but A excluded, contradicting the requirement to remove exactly the failing group and merge the first and third groups (spec.md:55-60). The planned outcome check may detect this, but detection does not repair the delivered procedure. Ordinary ambiguous attribution can therefore lose healthy work from the batch and miss the stated goal.
- **Verification — committed-group removal**
  - Defect: The plan expressly permits F1 to finish without exercising the central new removal mechanism. All sessions may skip the problematic item before committing it, leaving no observed evidence that removal restores its register entry while preserving other committed groups. Merely labelling this branch unexercised does not prove the material behaviour promised by the change.
  - Evidence: openspec/changes/follow-up-batches/design.md:93 accepts leaving the item out from the start and permits committed removal to remain unexercised after three sessions. design.md:67-69 assigns the removal requirement only drop-group and red-main; red-main must remove no group. tasks.md:19 requires reporting unexercised branches but provides no mandatory alternative witness.
  - Change: Require an observed committed-group removal before this requirement passes. Add a disposable starting state with the groups already committed, or another fixture that necessarily reaches removal, and retain the before/after commits, reopened item, preserved groups, and final green check.
  - Verifier: confirmed, blocking true. Design's verification plan expressly accepts skipping the problematic item before committing it and permits committed removal to remain unexercised after three sessions. Task 3.1 only requires naming unexercised branches; red-main requires no removal. Thus all planned checks can pass without observing the new committed-group removal mechanism, including reopening its register item while preserving other committed groups. This is missing proof of material behaviour, not merely a defective proof command.

## Residuals

none

## Notes

### PlanReviewFUB1, round 1

- Proof-command repairs, not blockers under this assignment: tasks.md:7 runs an obligations test that does not establish native-addon availability. Tasks 2.1 and 2.2 check isolated phrases, not the delivered batching and read-ahead instructions; 2.3 does not check the shared-check wording. Strengthen these deterministic checks during apply while retaining real-session judgement for behaviour.
- The named regression fixture needs adaptation. design.md:89 describes gated-1 as a protected fix beside an autonomously mergeable defect, but follow-up-loop/qa/fixture.py:297-298 seeds isExpired and packingSlip; :176 identifies packingSlip as requested new behaviour. Its checker expects a question, not a merged defect (follow-up-loop/qa/check-evidence.mjs:33-34). Add the mergeable defect before using this fixture for D5's combined workflow.
- For concurrent reviews, explicitly supply each group's pinned commit range and read context from that revision. design.md:28 assumes reviewers read commits, whereas packages/coding-agent/src/prompts/agents/reviewer.md defaults to git diff and reading modified-file context. This is an instruction/proof repair, not evidence that the planned pinning cannot work.
- CHECK inventory: 1 is not triggered by synthetic fixture data or ordinary existing provider authentication. 2 and 5 are triggered by instruction/commit provenance and checked-tree reuse: bind instruction revision, fixture inputs, configured model, group-review revisions and final checked tree; the planned logs and retained calls provide starting evidence, but add mutation/mismatch controls during apply. 3 is triggered by task 2.1's forbidden phrase enumeration; replace it with a positive instruction-contract check rather than treating two spellings as complete.
- CHECK inventory continued: 4 is triggered by group eligibility, admission and failure attribution; existing missing/unreadable-policy refusal is preserved, but D3's attribution predicate has the blocker above. 6 covers the automatic-merge and owner-handoff paths, exercised by groups and the adapted gated-1. 7 introduces no separate executable derivations requiring consolidation: the skill remains the operational source and the README summarizes it. 8 covers group/check-family selection; chosen groups and exclusions must be reported, while grouping discretion and ordering are expressly accepted or excluded by this plan.
- PROCESS inventory: PROCESS 1 applies to the requirement criteria; the material defects are listed above. PROCESS 2 has no undecided approach contingency. PROCESS 3 does not trigger for one delivered skill plus its documentation. PROCESS 4 does not apply to this initial plan. PROCESS 5 does not trigger because the tier is product. Mandatory class none and standard depth fit the delivered instruction-only change; product is conservative and permitted.
- DOMAIN inventory: no metaharness or foreign-environment execution is planned. For the local harness runner, DOMAIN 1's explicit phase/environment table is absent; document setup, session, verification and installation environments during proof repair. DOMAIN 2 has no foreign runtime; ordinary provider connectivity needs no DOMAIN 3 lifetime inventory. No delivered comparative metric, replacement-record mechanism or run-identity change triggers DOMAIN 4–6; ordinary change verification does not require the excluded credential/run-identity inventories.
- Build vs. adopt: no new covered protocol, format, authentication, cryptographic or general-purpose infrastructure mechanism is introduced by this skill workflow. Expensive runs have the required head capture, independence and failure classification. No literal Boundary field names a nonexistent location; the relevant existing instruction sections are present in follow-up-fixes/SKILL.md.
