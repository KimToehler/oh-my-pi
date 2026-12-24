# Review

- **Verdict**: OKAY
- **Reviewed digest**: 0d0d2729ff19a522bf824fa6b633b5f7a84e479cc8d95a1f1c162f32c71fc846
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanDeltaFUB3
- **Verifier**: blocker-verifier, PlanTriageFUB3
- **Models**: PlanDeltaFUB3 openai-codex/gpt-6.1-sol, PlanTriageFUB3 openai-codex/gpt-6.1-sol
- **Round**: 3
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

none

## Residuals

### PlanDeltaFUB3, round 3

- **PROCESS 4 — D3/D5 owner handoff**
  - Defect: An unresolved intermittent failure now creates another owner-waiting branch even when one already exists. Subsequent runs can repeat this, violating the retained limit of one waiting branch. Trigger: an otherwise merge-permitted batch encounters an unattributable intermittent failure while an earlier branch awaits the owner. The extra branches and owner workload are reversible.
  - Evidence: /Users/tim/git/oh-my-pi/.worktrees/follow-up-batches/openspec/changes/follow-up-batches/specs/follow-up-fixes/spec.md:11 permits new work when an earlier branch waits for the owner. Newly changed design.md:39 unconditionally puts an unresolved batch under "Waiting for the owner" and directs later runs to take other items. Unchanged design.md:55 explicitly retains "the limit of one waiting branch"; team-config/agent/skills/follow-up-fixes/SKILL.md:40 likewise prohibits accumulating owner branches. Neither the new procedure nor its fixture covers an already-waiting branch.
  - Change: Define unresolved-failure handling when an owner branch already exists, preserving the one-waiting-branch limit and the no-unattributed-merge rule. Add a session case starting with an owner-waiting branch and encountering an unresolved intermittent batch failure.
  - Verifier: confirmed, blocking false. The spec at specs/follow-up-fixes/spec.md:11 allows new merge-permitted work while an owner branch waits. Design D3 unconditionally retains an unattributed intermittent-failure branch under Waiting for the owner, contradicting D5's retained one-waiting-branch limit (design.md:55). The flaky-group fixture has no already-waiting branch. This delivery contradiction holds regardless of verification, but the stated consequence is reversible local branch accumulation and owner workload, not material user/API harm or a protected-asset path; condition 4 is not met.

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

### PlanDeltaFUB3, round 3

- The repaired intermittent scenario permits repairing the attributed group (specs/follow-up-fixes/spec.md:71), but the added scenario forbids any merge holding that group (:75), and design.md's flaky-group row accepts only removal or no merge. Clarify that a causally verified repair may merge, or consistently require removal. This is nonblocking because removal/no merge satisfies all three formulations; align the fixture during the recorded proof repairs.
