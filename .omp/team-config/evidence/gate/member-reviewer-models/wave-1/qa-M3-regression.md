# QA row M3: Minimum regression: seed-shaped configuration resolves to main's pins

Carried from F1. Captured on the head `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`, deployed with `scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`. Later: `2f30426008` adds only the F1 evidence files under `.omp/team-config/evidence/gate/member-reviewer-models/f1/` and ticks tasks.md 5.1 and 5.2; it changes no script, instruction, template or README text, so it cannot change what this row observed.

## Observed

PASS. The deployed resolver prints the pins `main`'s lookup (override, else definition) gives: `plan-reviewer` from the member's override `openai-codex/gpt-6.1-sol:high`; `blocker-verifier` `openai-codex/gpt-6.1-sol:medium`, `architecture-oracle` `anthropic/claude-fable-5-2:high` and `auditor` `openai-codex/gpt-6.1-sol:high` from their definitions, which the head leaves unchanged.

## Cited capture (tracked at the reviewed SHA)

- `85d2b4f6615209e0d2ee53209de7faacc5ec253e98d2446f6b9f908294ac67c6`  `.omp/team-config/evidence/gate/member-reviewer-models/f1/regression-seed-pins.md`

Verdict: PASS
