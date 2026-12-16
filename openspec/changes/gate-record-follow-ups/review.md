# Review

- **Verdict**: REJECT
- **Reviewed digest**: 37c59f6dbb84bd863771ab6a2e64b4b8d5b75b128c32d51ba69f31a888984e65
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanDeltaGrf4
- **Verifier**: blocker-verifier, TriageGrf4
- **Models**: PlanDeltaGrf4 openai-codex/gpt-6.1-sol; TriageGrf4 openai-codex/gpt-6.1-sol
- **Round**: 4
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Delta (PlanDeltaGrf4)

#### 1. PROCESS 4 — entry 1 / design D4, fail-closed replacement

- **Defect**: Verbatim substring membership does not preserve scanner boundaries. An escaped configured username can pass both the raw scan and the new membership check, then appear decoded in stdout. This exposes a protected account value irreversibly in the transcript.
- **Evidence**: openspec/changes/gate-record-follow-ups/design.md:49 claims that substring membership preserves neighbouring characters. However, team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:389-390 matches usernames only between non-alphanumeric boundaries. Concrete synthetic example: configure username `qauser`; give a follow-up downgrade reason `Notify \u0071auser` and another record string `Notify qausers`. The raw scan finds neither an isolated username nor its normal JSON spelling. The decoded reason `Notify qauser` occurs verbatim inside `Notify qausers`, so D4 authorizes printing it, creating the previously absent right boundary. Clean bound replies do not prevent this. Configured account disclosure is not an accepted residual in gate.md:8.
- **Change**: Replace substring membership with a no-write guard that establishes safety of the exact emitted strings and their output boundaries. Add a configured-username regression using this escaped-value/prefix-collision case; literal sentinel cases cannot detect this defect.
- **Verifier**: confirmed, blocking true, protected true: D4 (design.md:49) accepts decoded strings by substring membership, but qa.mjs:389-390 requires non-alphanumeric username boundaries. With configured username qauser, escaped reason `Notify \u0071auser` and another string `Notify qausers`, neither raw occurrence matches the scanner; the decoded reason nevertheless passes membership and printing creates the missing right boundary. This is a delivery/security defect, regardless of planned checks. Configured account disclosure is not an accepted residual in gate.md:8.

#### 2. PROCESS 4 — entry 1 / verification plan, no-write proof

- **Defect**: The planned file-list assertion cannot detect the temporary persistence this fix must prevent. A report written outside the sandbox, or written and deleted during the invocation, passes the assertion. Consequently the original credential-persistence failure can survive verification.
- **Evidence**: openspec/changes/gate-record-follow-ups/design.md:85 specifies only that each scan case checks the sandbox file list after the run. The supplied round4.patch removes an implementation design that wrote decoded output below os.tmpdir() outside the repository and removed it in finally; that exact design satisfies the replacement assertion. Meanwhile specs/merge-gate-record/spec.md:6 requires writing no file.
- **Change**: Plan a no-write regression that observes or rejects write attempts during the real invocation, including temporary locations and files subsequently removed, rather than comparing only final sandbox contents. Include a negative control that attempts the previous external temporary-output write.
- **Verifier**: confirmed, blocking false, protected true: The verification plan (design.md:85, executed by tasks.md task 2.1) checks only the sandbox's final file list. An external temporary write, or a write deleted before completion, leaves that assertion green despite violating spec.md:6. No planned check observes those writes. However, D4 explicitly requires in-memory processing and no writes; this finding concerns the effectiveness of its proof assertion, not a planned persistence mechanism. Condition 4 explicitly excludes defects in how a stated proof is carried out, so this is not blocking.

## Residuals

none
