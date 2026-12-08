# QA row R8: post-implementation-review: Gate reviewers run on their pinned model

Carried from F1. Captured on the head `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`, deployed with `scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31`. Later: `2f30426008` adds only the F1 evidence files under `.omp/team-config/evidence/gate/member-reviewer-models/f1/` and ticks tasks.md 5.1 and 5.2; it changes no script, instruction, template or README text, so it cannot change what this row observed.

## Observed

PASS. Control: `main` refused the role override before dispatch. Head: `@review` → the dispatch on `anthropic/claude-fable-5-2` at `high` counted, the trailer's `model_id` matched, the record validated, and the final report's `## Warnings` names `implementation-audit` `same-provider` (`anthropic/claude-fable-5-2` vs `anthropic/claude-opus-5-5`). `anthropic/claude-fable-5-2` without effort counted the `high` session. `@review:medium` → the retained `high` dispatch does not count, the reply names the effort mismatch. `@audit` → no dispatch, names `modelRoles.audit`.

## Cited capture (tracked at the reviewed SHA)

- `6e0b3e49103ab6324ac8df4e540a31e3f3db25690eb71263fa7f62f38b3b3913`  `.omp/team-config/evidence/gate/member-reviewer-models/f1/req-f2-auditor-pin.md`

Verdict: PASS
