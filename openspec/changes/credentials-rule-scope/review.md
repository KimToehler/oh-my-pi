# Review

- **Verdict**: REJECT
- **Reviewed digest**: 1b5f76b84555599469ee524fb33455e8b1dd23ec1cfb136eb9048ee4e38b8244
- **Depth**: risky
- **Reviewer**: plan-reviewer, CrsDelta4
- **Verifier**: blocker-verifier, CrsTriage4
- **Models**: CrsDelta4 openai-codex/gpt-6.1-sol; CrsTriage4 openai-codex/gpt-6.1-sol
- **Round**: 4
- **Warnings**: CrsDelta4 unprovable (openai-codex/gpt-6.1-sol vs none); CrsTriage4 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Delta (CrsDelta4)

1. **PROCESS 4 — D5: interrupted-call ordering**
   - Defect: A correctly interrupted first call fails the new ordering requirement. Its placeholder result precedes injection, while the delta requires injection before that result. This also contradicts the required PASS selftest. Normal TTSR interruption triggers the failure; task 6.1 becomes unsatisfiable. Damage is reversible.
   - Evidence: openspec/changes/credentials-rule-scope/design.md:98 requires “the load record precedes that attempt's result” even for interrupted attempts, then requires PASS for a fixture “whose placeholder result precedes the load.” This also conflicts with the executed-call definition at :88. packages/agent/src/agent-loop.ts:1739-1750 emits placeholder results; packages/coding-agent/src/session/ttsr-coordinator.ts:858-877 subsequently records the interrupt injection.
   - Change: Use one consistent ordering definition: exclude interrupted placeholders from execution-order comparisons, require injection before executed matching calls, and allow an interrupted-only listing to satisfy the expectation without requiring a retry.
   - Verifier: confirmed, blocking true, protected false: Design.md:88-91 excludes aborted placeholders from executed-call ordering, but :98 explicitly requires the load before the first attempt's result even when interrupted, while requiring PASS for a fixture with the opposite order. Agent-loop.ts:1739-1750 emits the placeholder before the subsequent injection recorded at ttsr-coordinator.ts:858-877. Normal interruption therefore cannot satisfy both rules. This is a delivery contradiction, not merely missing verification; the selftest detects but cannot resolve it. Tasks.md 4.1 and 6.1 require that contradictory selftest and F1 checker to pass, blocking final verification.
2. **PROCESS 4 — D5: produced-path format migration**
   - Defect: The delta prefixes every produced.txt entry with its scan-root label but leaves two mandatory file expectations unprefixed. Even correctly produced fixtures cannot satisfy those expectations. Normal execution of these rows blocks task 6.1; damage is reversible.
   - Evidence: openspec/changes/credentials-rule-scope/design.md:94 now requires names relative to the scan root and prefixed with its label, with the repository labelled repo. However, :114 still requires produced: evidence/run/debug.log and :115 requires produced: evidence/red/old.txt. Their generated entries are repo:evidence/run/debug.log and repo:evidence/red/old.txt. tasks.md:30 requires both rows.
   - Change: Migrate every produced expectation to the labelled format, including both unchanged rows, and cover repository-root and external-root entries in the checker selftest.
   - Verifier: confirmed, blocking true, protected false: Design.md:94 requires every produced.txt entry to carry its scan-root label, including repo. The mandatory expectations at :114-115 still name evidence/run/debug.log and evidence/red/old.txt without repo:, so correctly generated entries cannot match them. Tasks.md 6.1 explicitly runs both rows and requires the checker to pass. This inconsistent delivered format blocks normal F1 completion; checks exposing the mismatch do not resolve the specification.

## Residuals

none
