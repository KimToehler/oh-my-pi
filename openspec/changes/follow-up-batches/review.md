# Review

- **Verdict**: REJECT
- **Reviewed digest**: 765f5a35825ae998d57e7530677e8fbe490024bea9bcd65728d2ea6b1530c119
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanDeltaFUB2
- **Verifier**: blocker-verifier, PlanTriageFUB2
- **Models**: PlanDeltaFUB2 openai-codex/gpt-6.1-sol, PlanTriageFUB2 openai-codex/gpt-6.1-sol
- **Round**: 2
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Fix delta (PlanDeltaFUB2)

- **CHECK 4 — D3 intermittent attribution**
  - Defect: The diagnostic procedure still treats passing repetitions as sufficient attribution, now after removing a suspect. Ordinary intermittent failures can therefore cause removal of an innocent group while the faulty group merges. The regression and lost healthy work are reversible, but violate the failure-handling contract.
  - Evidence: /Users/tim/git/oh-my-pi/.worktrees/follow-up-batches/openspec/changes/follow-up-batches/design.md:39 tests each single-group absence for the observed failure interval, at least five repetitions, then removes the group whose absence 'cured the check'. Consider healthy A and C, with B introducing an intermittent failure: the whole check fails once, its retry passes, and main passes. A is the first suspect; five checks without A pass while B remains. The final whole check can also pass, so this procedure removes A and merges B+C. No restored-A comparison or other causal witness is required. This contradicts /Users/tim/git/oh-my-pi/.worktrees/follow-up-batches/openspec/changes/follow-up-batches/specs/follow-up-fixes/spec.md:69-71, which requires removing the intermittently failing group or merging nothing. This concerns the prescribed inference, not merely the accepted risk of session judgement.
  - Change: Do not define an intermittent failure as cured solely by bounded green checks with a suspect absent. Require additional attribution evidence, such as reproduction with the suspect restored, and leave the failure unresolved with no merge when that evidence cannot be obtained. Add a case where an innocent first suspect's absence passes every diagnostic repetition while the actual faulty group remains.
  - Verifier: confirmed, blocking true. D3 in design.md:39 explicitly selects the group whose absence cures the check after bounded repetitions, without requiring reproduction after restoring that suspect. The stated sequence therefore removes healthy A while intermittent B remains and can pass the final check. This contradicts specs/follow-up-fixes/spec.md:69-71, requiring removal of the intermittently failing group or no merge. This is a defect in the prescribed attribution rule, not missing verification; the planned flaky-group session does not resolve that contradiction. Ordinary intermittent failures can thus merge faulty work and discard healthy work, meeting the blocking threshold.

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

### PlanDeltaFUB2, round 2

- Verification: /Users/tim/git/oh-my-pi/.worktrees/follow-up-batches/openspec/changes/follow-up-batches/design.md:88 makes the failure message point at A, but does not require observing A temporarily removed and restored. Record whether that branch actually occurred; a misleading message alone does not demonstrate restoration. Nonblocking because the fixture can exercise it and its final-tree assertion can detect lost healthy work; refine the observation during apply under the evidence record.
