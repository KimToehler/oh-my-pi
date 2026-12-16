# Review

- **Verdict**: REJECT
- **Reviewed digest**: 37c59f6dbb84bd863771ab6a2e64b4b8d5b75b128c32d51ba69f31a888984e65
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanDeltaGrf4
- **Verifier**: blocker-verifier, none
- **Models**: PlanDeltaGrf4 openai-codex/gpt-6.1-sol
- **Round**: 4
- **Warnings**: none
- **Awaiting**: triage
- **Override**: none

## Blockers

### Delta (PlanDeltaGrf4)

#### 1. PROCESS 4 — entry 1 / design D4, fail-closed replacement

- **Defect**: Verbatim substring membership does not preserve scanner boundaries. An escaped configured username can pass both the raw scan and the new membership check, then appear decoded in stdout. This exposes a protected account value irreversibly in the transcript.
- **Evidence**: openspec/changes/gate-record-follow-ups/design.md:49 claims that substring membership preserves neighbouring characters. However, team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:389-390 matches usernames only between non-alphanumeric boundaries. Concrete synthetic example: configure username `qauser`; give a follow-up downgrade reason `Notify \u0071auser` and another record string `Notify qausers`. The raw scan finds neither an isolated username nor its normal JSON spelling. The decoded reason `Notify qauser` occurs verbatim inside `Notify qausers`, so D4 authorizes printing it, creating the previously absent right boundary. Clean bound replies do not prevent this. Configured account disclosure is not an accepted residual in gate.md:8.
- **Change**: Replace substring membership with a no-write guard that establishes safety of the exact emitted strings and their output boundaries. Add a configured-username regression using this escaped-value/prefix-collision case; literal sentinel cases cannot detect this defect.
- **Verifier**: not triaged: the verifier has not returned

#### 2. PROCESS 4 — entry 1 / verification plan, no-write proof

- **Defect**: The planned file-list assertion cannot detect the temporary persistence this fix must prevent. A report written outside the sandbox, or written and deleted during the invocation, passes the assertion. Consequently the original credential-persistence failure can survive verification.
- **Evidence**: openspec/changes/gate-record-follow-ups/design.md:85 specifies only that each scan case checks the sandbox file list after the run. The supplied round4.patch removes an implementation design that wrote decoded output below os.tmpdir() outside the repository and removed it in finally; that exact design satisfies the replacement assertion. Meanwhile specs/merge-gate-record/spec.md:6 requires writing no file.
- **Change**: Plan a no-write regression that observes or rejects write attempts during the real invocation, including temporary locations and files subsequently removed, rather than comparing only final sandbox contents. Include a negative control that attempts the previous external temporary-output write.
- **Verifier**: not triaged: the verifier has not returned

## Residuals

none
