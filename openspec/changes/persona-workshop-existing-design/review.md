# Review

- **Verdict**: REJECT
- **Reviewed digest**: dfc0a9447e6c481749fb95a6f3e99ed9ff2f05d77d58540773930c54bf465785
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewPWED1
- **Verifier**: blocker-verifier, TriagePWED1
- **Models**: PlanReviewPWED1 openai-codex/gpt-6.1-sol, TriagePWED1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: PlanReviewPWED1 unprovable (openai-codex/gpt-6.1-sol vs none), TriagePWED1 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (PlanReviewPWED1)

1. **Area**: CHECK 6 — Repository-source entry path
   **Defect**: For an app whose authoritative design lives only in repository files, every planned check could pass while the adapter never uploads those files. This is ordinary supported input and would produce designs without the app's design; the resulting generated project is reversible.
   **Evidence**: specs/persona-workshop/spec.md:5 requires carrying authoritative repository design sources. design.md:53 explicitly permits repository-held files, but design.md:102 covers only a tool-held kit, a listed design system, conflicting sources where execution stops, and no design. The happy row at design.md:112 also uses a tool-held kit. tasks.md:18 provides no successful repository-file transfer scenario. Paths are relative to openspec/changes/persona-workshop-existing-design/.
   **Change**: Add a repository-only fixture to the existing design-sources row: repository rules select a local kit, no app project or matching listed system exists, and the session proceeds through approval and start_run. Retain the approval, submission and tool log, and compare the uploaded content with the authoritative repository file.
   **Verifier**: confirmed, blocking: The repository-only transfer is material supported behaviour: specs/persona-workshop/spec.md:5 requires carrying authoritative repository sources, and design.md:53 explicitly permits repository-held files. Yet design.md's Verification plan and tasks.md:18 execute only kit (tool-held), listed, conflict (stops before create), and none; happy and edge also use a tool-held kit. No planned session successfully transfers a repository-held source. An adapter that omits that transfer could therefore pass every planned check while producing a design without the authoritative app design. This is a missing proof of material user-visible behaviour, not merely a defective evidence command.

## Residuals

none

## Notes

### PlanReviewPWED1 (round 1)

- Repairable proof wiring: tasks.md:8 and :18 reuse OE/fixture/make-app.sh, whose merge_stub hardcodes OE's od-stub.ts (.omp/team-config/evidence/gate/persona-workshop-skill/fixture/make-app.sh:29). Explicitly configure the new sessions to launch E's stub; the old stub does not recognize app-kit or app-none.
- Repairable deterministic verification: tasks.md:8 and :12–18 largely check markers or file presence rather than delivered obligations and evidence integrity. During apply, replace these with the evidence checker/selftest convention required by skill://review-work/references/openspec-planning.md. Keep model-behavior judgments manual.
- CHECK 5, design.md:57: the approval promises to detect changed source content, but no snapshot/reuse rule or source-change control is specified. Retain the bytes read before approval and upload those bytes, or reapprove after a detected change. Nonblocking here because no ordinary mutation causing harm was established.
- design.md:81 overstates instruction-writing.md as prohibiting MUST/NEVER outright. team-config/agent/rules/instruction-writing.md:15 permits boundary obligations with their condition and reason. Correct that description; this is a documentation mismatch, not a behavioral blocker.
