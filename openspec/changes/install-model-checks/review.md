# Review

- **Verdict**: REJECT
- **Reviewed digest**: 7508ba5388cc6befaebe617d06d169812e0d7db1c0c5495e57a7c03dcb272e19
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewInstallModelChecksDelta
- **Verifier**: blocker-verifier, TriageInstallModelChecksDelta
- **Models**: PlanReviewInstallModelChecksDelta openai-codex/gpt-6.1-sol; TriageInstallModelChecksDelta openai-codex/gpt-6.1-sol
- **Round**: 2
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### All scopes (PlanReviewInstallModelChecksDelta)

1. {"area":"PROCESS 5 — gate.md classification / design D6","defect":"Fix entry 2 remains incomplete. Removing authenticated discovery avoids token refresh, but the delivered check still loads each target's credential-bearing .env into new child processes. An ordinary profile containing an API key therefore reaches a protected asset despite the internal-tooling/class-none classification. This is reversible before implementation; no credential disclosure is alleged.","evidence":"design.md:39 explicitly says child omp loads the target's own .env; gate.md:12 nevertheless declares no credential handling. packages/coding-agent/src/cli/config-cli.ts:2 imports pi-utils, packages/utils/src/index.ts:8 re-exports env, and packages/utils/src/env.ts:289-293,382-390 reads agent .env values and merges them into Bun.env. Not opening auth tables does not avoid this separate credential source.","change":"Either prevent the delivered configuration check from loading credential-bearing dotenv values, or classify it as product/auth-secrets-pii/risky and supply the corresponding credential holder/sink boundary, negative controls and verification."}
   - verifier: confirmed, blocking true, protected true: Design D6 explicitly loads each target's own .env in the child omp. config-cli.ts:2 imports pi-utils, index.ts:8 re-exports env, and env.ts:289-293,382-390 eagerly reads the agent .env and merges its values into Bun.env. An ordinary target containing an API key therefore puts a real credential in the new child's environment, contradicting gate.md's 'no credential handling' classification. Avoiding auth tables does not remove this path. This is a delivered-boundary defect, not merely missing verification; no disclosure is required to establish that it reaches a protected asset.

2. {"area":"PROCESS 4 — design F1 row 3: impossible regression expectation","defect":"The replacement synthetic fixtures introduce an unavoidable difference that the row forbids. Starting with directories created only by main's installer, the head's new pin checks create agent.db while main's installer does not. Consequently the prescribed resulting-byte comparison fails even for a correct implementation. The fixture damage is disposable and reversible, but the required F1 row cannot pass honestly.","evidence":"design.md:71 requires initially empty, synthetically installed directories and equal resulting bytes with only warning lines differing. design.md:11 itself acknowledges that config get creates agent.db. The production path confirms this: packages/coding-agent/src/cli/config-cli.ts:106 initializes Settings; config/settings.ts:2480 opens AgentStorage; session/agent-storage.ts:628-639 opens its metadata database. scripts/install-team-config.ts:679-680 only invokes the installer on main, without that configuration read.","change":"Define the regression comparison over installer-owned outputs, explicitly accounting for the new configuration-reader database artifacts, or initialize equivalent metadata on both sides before comparison. Separately assert the intended new artifacts and retain the synthetic, credential-free fixtures."}
   - verifier: confirmed, blocking true, protected false: Design F1 row 3 requires equal resulting bytes from initially empty directories populated by main's installer, allowing only warning-line differences. Design Context acknowledges that the newly invoked config get creates agent.db. config-cli.ts:106 initializes Settings, settings.ts:2480 opens AgentStorage, and agent-storage.ts:628-639 creates/opens metadata storage; the current installer CLI at scripts/install-team-config.ts:679-680 only installs files. Thus the head adds a database absent on the baseline side even when correct. The required regression row cannot meet its equality criterion without explicitly excluding or equalizing these artifacts; running it detects but does not resolve the contradictory requirement.

## Residuals

none

## Round history

- Round 1 (digest c8e094d13b3b8e80a09c2c29b9373584fa6547fbbe67b987844c1dbfec415e15, recorded in 63f98ad880): REJECT, five confirmed blocking findings. Scope answer from the user to the credential-reach finding: A (drop the omp models ls availability check, warn only on unresolved pins). Fixes committed in 8c4ea3885a.
