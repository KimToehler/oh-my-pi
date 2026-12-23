# Review

- **Verdict**: REJECT
- **Reviewed digest**: 2a12bed4ca70f7429a304200ba3e4559b08030b5121ce7fbeff3e984a2aea082
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewFUR2
- **Verifier**: blocker-verifier, VerifyFUR2
- **Models**: PlanReviewFUR2 openai-codex/gpt-6.1-sol, VerifyFUR2 openai-codex/gpt-6.1-sol
- **Round**: 2
- **Warnings**: PlanReviewFUR2 unprovable (openai-codex/gpt-6.1-sol vs none), VerifyFUR2 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (PlanReviewFUR2)

- **Correctness — closed register entries**
  - Defect: Proposal intake requires every matching item to be taken, without restricting intake to entries the policy identifies as open work. In a supported table register, an ordinary change touching a previously fixed location therefore takes the retained closed finding into its scope again. This defeats the stated open-work goal; the resulting scope and closure-evidence changes are reversible.
  - Evidence: openspec/changes/follow-up-register/specs/review-follow-ups/spec.md:113 requires each matching item to be listed and covered. design.md:8 explicitly supports registers retaining closed rows, and design.md:43 includes those rows in the register. proposal.md:5 identifies open items as the goal. The proposal fixtures at design.md:151-154 contain no retained closed matching row; the table fixture at design.md:149 exercises archive only.
  - Change: Restrict proposal intake to entries classified as open work by the policy, while retaining closed entries for source deduplication. Add a proposal session with matching open and closed rows; only the open row must be taken, and the closed row and its evidence must remain unchanged.
  - Verifier: confirmed, blocking true. The intake requirement at specs/review-follow-ups/spec.md:113 requires every matching item, without excluding closed entries. Design D3 explicitly includes retained closed rows in the register, while proposal.md:5 seeks open work. A routine proposal touching a previously fixed location therefore takes closed work again; archive can replace its closure evidence. The proposal fixtures contain no matching closed row. This is a delivered rule defect affecting ordinary users, not merely a verification-format gap.


## Residuals

### PlanReviewFUR2, round 2

- **Gate classification — delivered cross-run state machine**
  - Defect: The interrupted-merge recovery changes the delivered workflow's state machine across processes: a later run must distinguish merged-but-unverified work, verify it, and either finish cleanup or revert and reconstruct persistent state. Calling the implementation instruction text does not exempt that behaviour. Classifying it as none selects the wrong review depth and omits the required scenario-level verification. The realistic trigger is the interrupted run explicitly supported by this change; misclassification can be corrected before implementation.
  - Evidence: openspec/changes/follow-up-register/gate.md:3-6 selects none/standard because the change delivers instruction text. design.md:68-70 changes recovery and persistent-state handling; specs/follow-up-fixes/spec.md:56-65 adds the interrupted-run transition. The existing lifecycle is team-config/agent/skills/follow-up-fixes/SKILL.md:35-43,77. openspec/config.yaml:12 requires full review for state-machine changes, and team-config/agent/skills/review-work/references/change-verification.md:7 explicitly preserves the class for changed existing state machines.
  - Change: Classify the change as concurrency-state with risky depth. Update the Verification plan and F1 sizing to provide the required scenario entries, distinguishing changed scenarios from preserved baseline-pass scenarios, then dispatch the required review depth.
  - Verifier: confirmed, blocking false. Gate.md:3-6 selects none/standard because delivery is instruction text, contrary to openspec/config.yaml:11-12 and change-verification.md:7. Design D6 and the interrupted-run requirement explicitly change recovery across runs and persistent-state restoration, so the state-machine classification applies. However, the finding identifies a classification/depth and proof-structure defect, not independently unchecked material behaviour: task 4.1 executes the revert session, which checks interrupted-merge recovery, restored open work and preserved state. Under condition 4, repairing the gate classification and scenario-level proof structure is not by itself blocking.


## Notes

### PlanReviewFUR1, round 1

- design.md:31 ambiguously includes several policies in 'a run still works off the documents'. Preserve the existing stop-without-changes rule for several policies (team-config/agent/skills/follow-up-fixes/SKILL.md:21); only one policy naming multiple documents may retain legacy fixing behaviour. This does not block because the implementation task does not remove that existing guard.
- tasks.md:13-19: the Verify commands mostly check token presence or unrelated instruction/rule infrastructure. Strengthen deterministic checks for the delivered register instructions and README changes during apply. The planned real-session runs provide the behavioural proof; these command repairs are non-blocking under the assignment.
- When adapting the evidence harness, replace its whitespace-normalizing comparison: follow-up-loop/qa/facts.ts:68-69 joins wrapped bullets and trims indentation. That cannot distinguish a verbatim move from a flattened multiline item. design.md:149 explicitly plans the needed multiline fixture and unchanged-text check, so this is a harness repair rather than missing behavioural coverage.
- Verification coverage: the session table exercises the new register routing, cross-file and closed-row deduplication, moved-item closure, collection permissions, active-worktree deferral, unconfirmed triage, reversion and continuation reply. Several preserved scenarios have no named session, notably destination prompting, no candidate/two roadmaps, source-component distinctions and stale-review/authorized continuation. Record those branches as unexercised rather than implying every scenario passed (design.md:83-157; tasks.md:23). Their existing behaviour is not redesigned here.
- Mechanical-check accounting: CHECK 1 has no new protected-value or leak-prevention trigger; ordinary existing authentication is exempt. CHECK 2 applies to source identity: change name, artifact path and finding id are bound; source-less items use exact text, while location is deliberately not identity. CHECK 3 applies to collection exclusions, delegated to Git pathspecs and the explicitly bounded collection scope. CHECK 4 applies to register eligibility and collection permission; missing/ambiguous inputs are covered, but unreadable or incomplete policies should explicitly mean no permission during apply.
- Mechanical-check accounting continued: CHECK 5 applies to verified evidence and the instruction tree used by sessions; retain the inherited head-tree comparison and bind the adapted harness. CHECK 6 applies to propose/archive/fixer, register/no-register and list/table paths; the design supplies shared policy semantics and path-specific sessions. CHECK 7 is satisfied by the shared maintenance policy, register and preserved source text rather than separate registries. CHECK 8 has explicit policy selection and reported fallback; closest-file assignment remains a disclosed judgement.
- Further-check accounting: PROCESS 1 has observable requirement criteria; PROCESS 2 introduces no unresolved approach decision or fallback subsystem; PROCESS 3 is addressed by D8's shared register cutover; PROCESS 4 is inapplicable to this full pre-implementation review; PROCESS 5 is untriggered because the tier is product. DOMAIN checks add no foreign-runtime or delivered-runner inventory here: these are local disposable change-verification sessions. Referenced behaviour boundaries exist in the two command files and follow-up-fixes skill. No covered Build-vs-adopt mechanism is introduced, and the expensive-run policy specifies one head wave, independent sessions and a prerequisite for collect-again.

### PlanReviewFUR2, round 2

- Proof-command repairs, non-blocking under this assignment: tasks.md:13-19 mostly check one marker plus existing tests that check obligation bookkeeping or rule triggers, not the new clauses. Task 2.3 also does not verify its promised follow-up-fixes README edit. During apply, record repairs that directly check the delivered text; retain real-session judgement for model behaviour.
- Mechanical-check inventory: CHECK 1 has no protected-value handling trigger; ordinary provider authentication is unchanged. CHECK 2 triggers on source identity: its components are change name, artifact path and finding id, with full-text identity for source-less bullets. CHECK 3 triggers on collection exclusions and delegates matching to Git pathspecs, followed by history/fence filtering. CHECK 4 triggers on policy, permission, duplicate, liveness and recovery decisions; recovery classification is blocked above. CHECK 5 triggers on reading then moving items: checkout-based Git versions provide isolation, but no source-change negative control is specified; add one if concurrent source mutation is claimed as supported. CHECK 6 triggers across propose/archive/fixer. CHECK 7 uses the policy as the shared register authority. CHECK 8 triggers on destination precedence and the closest-file fallback.
- CHECK 6 / D1: consider adding propose-with-two-policies and archive-with-two-register-documents captures. Current ambiguity captures split these cases across different commands. This is a coverage note, not evidence that either implementation will fail.
- CHECK 8 / D1: the closest-file fallback has no deterministic tie rule. Specify one or require the policy's catch-all mapping. This does not block because wrong-file placement within the register is explicitly accepted.
- Further checks: PROCESS 1 is triggered by the spec-derived criteria; their observable boundaries resolve to archive step 5, propose step 6a/goal continuation, and the fixer's collection/recovery phases. PROCESS 2 has no unresolved approach decision; PROCESS 3 has D8's recorded coupling decision; PROCESS 4 is inapplicable because this is not a fix delta; PROCESS 5 is inapplicable to the product tier. DOMAIN inventories do not apply to these ordinary change-verification sessions. No introduced auth, crypto or protocol mechanism needs a Build-vs-adopt subsection. The expensive-run plan declares independent sessions and correctly conditions collect-again on collect succeeding.
