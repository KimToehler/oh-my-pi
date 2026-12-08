# QA row R3: reviewer-model-pins: Independence from the author is a warning

Carried from F1. Captured on the head `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`, deployed with `scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`. Later: `2f30426008` adds only the F1 evidence files under `.omp/team-config/evidence/gate/member-reviewer-models/f1/` and ticks tasks.md 5.1 and 5.2; it changes no script, instruction, template or README text, so it cannot change what this row observed.

## Observed

PASS. `same-provider` and `same-model` labels for the spec's pairs; `router/cc/claude-opus-5-5` vs `anthropic/claude-opus-5-5` is `same-model`, not `cross-provider`. The re-reviewing `gpt-6.1-sol` session labelled its Fable dispatch `unprovable (… vs none)` — not `cross-provider` against its own model — and the verdict counted (`reviewed: OKAY in round 2`). No label blocked a review.

## Cited capture (tracked at the reviewed SHA)

- `8213c1a1b25acc92e459a6c03de671528eb468ed15691b967fe071bd55a29880`  `.omp/team-config/evidence/gate/member-reviewer-models/f1/req-independence-warning.md`

Verdict: PASS
