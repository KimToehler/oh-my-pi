# Proposal

## Why

F2 Fix waves step 5b (`team-config/agent/skills/review-work/SKILL.md`) dispatches a `plan-reviewer` on each fix delta, and step 5c writes its structured result to `verdict.json` for `GC delta` without checking which model the session ran on. The runtime silently substitutes a pinned model on a credential or retry fallback, so a substitute can approve a fix delta, and `GC delta` then counts the commits as reviewed for the whole gate. Phase 3 (the `auditor` invocations) and the plan-review dispatches already refuse such a verdict; the fix-delta step is the last gate dispatch without that check. Three F2 reviews of `route-neutral-gate-pins` reported the same gap.

## What Changes

- Before every fix-delta dispatch (first dispatch, fresh retry, and the re-review of an amended range under step 5d), the gate resolves the `plan-reviewer` pin with `reviewer-pin.mjs plan-reviewer`. On exit 1 it dispatches nothing and tells the user the stderr line, which names the setting to add or fix.
- After every fix-delta dispatch, the gate reads the session file through `history://<id>` and lets the verdict count only when the session's assistant turns hold exactly one `provider/model`, `model-name.mjs` prints the pin's model name for it, and its `thinking_level_change` equals the pin's effort when the pin names one. These are Phase 3's checks without the trailer `model_id` clause, because a delta verdict has no trailer.
- A dispatch that fails the check counts as a dispatch without a structured verdict (step 5e). Its reply goes to the delta directory as evidence and never to `verdict.json`. It gets one fresh retry; a retry that fails too stops the gate with nothing recorded, and the user is told which model and effort ran.
- The gate labels each counted dispatch's independence from the gate's implementation models with `model-name.mjs --independence`. A `same-model`, `same-provider` or `unprovable` label is a warning in the final report's `## Warnings`. It never blocks the verdict or changes whether it counts (as `member-reviewer-models` decided).
- `team-config/README.md` describes the fix-delta check in its F2 paragraph.
- Out of scope: `gate-convergence.mjs` and `validate-gate-record.mjs` (`GC delta` keeps accepting any structured `verdict.json`); the Phase 3 `auditor` check and the plan-review check, which stay unchanged.

## Capabilities

### New Capabilities

### Modified Capabilities
- `post-implementation-review`: adds requirement "A fix-delta verdict counts only on its pinned model". It covers the `plan-reviewer` pin resolved before each fix-delta dispatch, the session-model and effort check before `verdict.json` is written, the retry and stop path for a dispatch that fails it, and the independence label as a warning.

## Impact

- `team-config/agent/skills/review-work/SKILL.md`: Fix waves step 5 (b, c, d, e) and the final report's `## Warnings` template line.
- `team-config/README.md`: the F2 paragraph of "OpenSpec".
- No script, schema or test changes. Members reinstall the team config (`scripts/deploy-local.sh`, or `bun scripts/install-team-config.ts` per agent directory or profile) and restart running sessions. Projects need no `install-openspec-workflow.mjs` refresh, because the `omp-gated` schema is unchanged.

## Follow-ups taken

- `team-config/README.md`: - The F2 fix-delta step dispatches a `plan-reviewer` with no model check, so `GC delta` records a verdict from a substituted model; give Fix waves step 5 the same check as Phase 3 and a seeded row for it. `team-config/agent/skills/review-work/SKILL.md:495`. Source: `route-neutral-gate-pins` `.omp/team-config/evidence/gate/route-neutral-gate-pins/f1/nc-review.md`
- `team-config/README.md`: - An F2 fix-delta reviewer's structured verdict is accepted without a session-model check, so a substituted model can approve a fix delta; the gap predates the route-neutral pins and stays open. `team-config/agent/skills/review-work/SKILL.md:495`. Source: `route-neutral-gate-pins` `.omp/team-config/evidence/gate/route-neutral-gate-pins/f2/trailer-implementation-audit.txt`, N1
- `team-config/README.md`: - The F2 fix-delta step dispatches a `plan-reviewer` and records its structured verdict without checking its session's model, leaving a route for a substituted model to approve a fix delta. `team-config/agent/skills/review-work/SKILL.md:495`. Source: `route-neutral-gate-pins` `.omp/team-config/evidence/gate/route-neutral-gate-pins/f2/trailer-strategic-risk-review.txt`, N2
