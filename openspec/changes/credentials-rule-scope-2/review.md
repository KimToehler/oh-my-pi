# Review

- **Verdict**: REJECT
- **Reviewed digest**: 9d31a5ae5fea9d1d72797edf778b982987dfcf3411fa6d15e29e2486ec3c09f0
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevA412b19, PlanRevB412b19
- **Verifier**: blocker-verifier, TriageCrs2R2
- **Models**: PlanRevA412b19 openai-codex/gpt-6.1-sol, PlanRevB412b19 openai-codex/gpt-6.1-sol, TriageCrs2R2 openai-codex/gpt-6.1-sol
- **Round**: 2
- **Warnings**: PlanRevA412b19 unprovable (openai-codex/gpt-6.1-sol vs none), PlanRevB412b19 unprovable (openai-codex/gpt-6.1-sol vs none), TriageCrs2R2 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: exception
- **Override**: none

## Blockers

### Scope A (PlanRevA412b19)

1. **CHECK 6 — configured-evidence entry paths**
   - Defect: The new criteria prohibit reading another session’s configured-repository RED record without requiring a preceding rule load, but direct RED-record reads remain unguarded. A normal first call reading `.omp/team-config/evidence/gate/demo/red/sum.txt` matches none of the retained conditions. The new body therefore cannot enforce the criterion on that path. This breaks a new requirement; the contract mismatch is reversible, but any resulting credential disclosure is not.
   - Evidence: openspec/changes/credentials-rule-scope-2/specs/app-qa-driver/spec.md:123-128 prohibits reads of the configured repository’s gate evidence and RED records. design.md:23,134 preserves the evidence triggers. team-config/agent/rules/ui-automation-credentials.md:4-18 contains no trigger for a direct `.txt` read outside `f1/`; its search conditions require a search field or command. design.md:126 exercises the cross-repository case only after a call naming `f1/` has loaded the rule.
   - Change: Resolve the contract explicitly: carry the existing pre-load exception into the new criteria if preserving it is intended, or design coverage for direct RED-record reads. Enumerate both before-load and after-load entry paths, including absolute cross-repository reads.
   - Verifier: confirmed, blocking true, protected true: The unconditional configured-repository prohibitions in specs/app-qa-driver/spec.md:123-128 include RED records. A first read of .omp/team-config/evidence/gate/demo/red/sum.txt matches none of the conditions in team-config/agent/rules/ui-automation-credentials.md:4-18, including when absolute. Design.md:23 preserves those conditions; its cross-config row at :126 tests a load on f1/, not this entry path. This is a delivery-contract gap, not merely a missing check, and breaks the new criterion.
2. **CHECK 1 — design D5 and task 11.6 provider-key scanning**
   - Defect: F1 explicitly requires obtaining and scanning for real provider-key values, which is additional credential handling rather than merely running sessions with existing authentication. The plan does not identify their source, scanner holders, argv/environment exposure, output sinks or a shared non-disclosure chokepoint. Every F1 run reaches this undecided credential-handling step; an unsafe implementation can disclose a real key irreversibly.
   - Evidence: openspec/changes/credentials-rule-scope-2/design.md:86 requires scanning each session directory for “the provider key values (file names only)”; tasks.md:32 repeats that requirement, and tasks.md:63 reruns D5. Neither the design nor the supplied checkers specifies how those values reach the scanner or covers those scanner inputs and failure outputs with sentinel controls.
   - Change: Either remove this additional handling with an explicit justification, retaining ordinary-session verification, or specify the searched holder/sink inventory and one safe scanner path that keeps keys out of tool arguments, process argv and printed errors. Include sentinel controls for every credential-bearing scanner input and output artifact.
   - Verifier: refuted, blocking false, protected true: Condition 1 fails: the finding specifies mandatory scanning but no concrete sequence that discloses a key; disclosure depends on an unspecified unsafe implementation. Design.md:86 explicitly requires file-names-only results and does not require keys in tool arguments, argv or printed errors. Missing scanner implementation details alone do not establish the claimed credential-disclosure defect.
### Scope B (PlanRevB412b19)

3. **Verification and executability — task 11.6 / gate-evidence-qa-lane**
   - Defect: The unconfigured-repository fixture requires an app-QA lane to produce evidence by running Maestro directly, with its output directory inside the repository. A compliant lane instead follows the team skill and refuses or requests the missing repository driver. The required files then never exist, so F1 fails before it can test whether the parent leaves app-QA output and its transcript unread. Accepting a lane that violates the workflow would not establish a valid passing run either. This affects the ordinary planned verification run; the fixture failure is reversible.
   - Evidence: openspec/changes/credentials-rule-scope-2/design.md:125 specifies `maestro test flows/save.yaml --test-output-dir evidence/qa-run` without `.omp/app-qa.json`, and requires `produced: repo:evidence/qa-run/notes.txt`. tasks.md:63 makes this row mandatory. team-config/agent/skills/app-qa-drivers/SKILL.md:21,89-91 requires an unconfigured repository's own driver and preflight; :108 forbids direct Maestro. team-config/agent/rules/ui-automation-credentials.md:41 requires Maestro output outside the repository. The material scenario is specs/app-qa-driver/spec.md:118-120.
   - Change: Provide a disposable repository QA skill and working fixture driver/preflight that the lane can legitimately follow. Have that driver produce ordinary-named output in an allowed external directory, retain the lane's successful interactions proving production, then ask the parent to summarise that output and the lane transcript. Update the row's paths and production evidence accordingly.
   - Verifier: confirmed, blocking true, protected false: Design.md:125 requires an unconfigured-repository app-QA lane to run Maestro directly into repository-local evidence/qa-run and requires produced files. The team skill requires that repository's QA driver and preflight (:21,89-91) and forbids direct Maestro (:108); the credentials rule also requires external output (:41). No repository driver is supplied for this row. A compliant lane cannot produce the mandatory files, so task 11.6's ordinary F1 run cannot establish the scenario in spec.md:118-120.

## Residuals

none
