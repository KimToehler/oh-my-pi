# Review

- **Verdict**: OKAY
- **Reviewed digest**: ffbcc8b734c852032ecd25f6fd0ec3119412199d314da9715f0dba91bda31afc
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewFUR1
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewFUR1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: PlanReviewFUR1 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: none
- **Override**: none

## Blockers

none

## Residuals

none

## Notes

### PlanReviewFUR1, round 1

- design.md:31 ambiguously includes several policies in 'a run still works off the documents'. Preserve the existing stop-without-changes rule for several policies (team-config/agent/skills/follow-up-fixes/SKILL.md:21); only one policy naming multiple documents may retain legacy fixing behaviour. This does not block because the implementation task does not remove that existing guard.
- tasks.md:13-19: the Verify commands mostly check token presence or unrelated instruction/rule infrastructure. Strengthen deterministic checks for the delivered register instructions and README changes during apply. The planned real-session runs provide the behavioural proof; these command repairs are non-blocking under the assignment.
- When adapting the evidence harness, replace its whitespace-normalizing comparison: follow-up-loop/qa/facts.ts:68-69 joins wrapped bullets and trims indentation. That cannot distinguish a verbatim move from a flattened multiline item. design.md:149 explicitly plans the needed multiline fixture and unchanged-text check, so this is a harness repair rather than missing behavioural coverage.
- Verification coverage: the session table exercises the new register routing, cross-file and closed-row deduplication, moved-item closure, collection permissions, active-worktree deferral, unconfirmed triage, reversion and continuation reply. Several preserved scenarios have no named session, notably destination prompting, no candidate/two roadmaps, source-component distinctions and stale-review/authorized continuation. Record those branches as unexercised rather than implying every scenario passed (design.md:83-157; tasks.md:23). Their existing behaviour is not redesigned here.
- Mechanical-check accounting: CHECK 1 has no new protected-value or leak-prevention trigger; ordinary existing authentication is exempt. CHECK 2 applies to source identity: change name, artifact path and finding id are bound; source-less items use exact text, while location is deliberately not identity. CHECK 3 applies to collection exclusions, delegated to Git pathspecs and the explicitly bounded collection scope. CHECK 4 applies to register eligibility and collection permission; missing/ambiguous inputs are covered, but unreadable or incomplete policies should explicitly mean no permission during apply.
- Mechanical-check accounting continued: CHECK 5 applies to verified evidence and the instruction tree used by sessions; retain the inherited head-tree comparison and bind the adapted harness. CHECK 6 applies to propose/archive/fixer, register/no-register and list/table paths; the design supplies shared policy semantics and path-specific sessions. CHECK 7 is satisfied by the shared maintenance policy, register and preserved source text rather than separate registries. CHECK 8 has explicit policy selection and reported fallback; closest-file assignment remains a disclosed judgement.
- Further-check accounting: PROCESS 1 has observable requirement criteria; PROCESS 2 introduces no unresolved approach decision or fallback subsystem; PROCESS 3 is addressed by D8's shared register cutover; PROCESS 4 is inapplicable to this full pre-implementation review; PROCESS 5 is untriggered because the tier is product. DOMAIN checks add no foreign-runtime or delivered-runner inventory here: these are local disposable change-verification sessions. Referenced behaviour boundaries exist in the two command files and follow-up-fixes skill. No covered Build-vs-adopt mechanism is introduced, and the expensive-run policy specifies one head wave, independent sessions and a prerequisite for collect-again.
