# Design

## Context

See proposal.md - Why. Today Fix waves step 5 of `team-config/agent/skills/review-work/SKILL.md` runs `GC patch` (5a), dispatches one `plan-reviewer` with the delta brief (5b), writes the structured result to `verdict.json` and runs `GC delta` (5c), re-reviews an amended range in a fresh task after a REJECT (5d), and retries once when no structured verdict arrives (5e). Nothing in it resolves a pin or reads a session file.

Two checks exist elsewhere:

- **Phase 3** (`auditor`). `reviewer-pin.mjs auditor` resolves the pin before any dispatch, and exit 1 means no dispatch. After the dispatch, the session file comes from `history://<id>`, and its assistant turns' `provider/model` must be exactly one value. `model-name.mjs` must print the pin's `model` for that value, and `thinking_level_change` must equal the pin's `effort` when the pin names one. The trailer `model_id` must equal that `provider/model`.
- **Plan review** (`plan-reviewer`, `blocker-verifier`, in the `omp-gated` schema). It does the same, but compares model names only, without the effort.

`GC delta` (`scripts/gate-convergence.mjs`, `verifyDeltaDir`, lines 252-305) reads only `manifest.json`, the patches and `verdict.json` of the delta directory. Any structured OKAY, or any REJECT with blockers, is recorded, and other files in the directory are ignored. The delta directory sits under `.omp/team-config/gate-deltas/`, which `.gitignore` keeps local. `GC patch` refuses only a directory that already exists.

The substitution is real: a subagent whose own model patterns match nothing runs on its parent's model, with only a startup message naming it (`packages/coding-agent/src/sdk.ts:3930-3941`), and a retry fallback chain can switch a running session to another model.

## Goals / Non-Goals

**Goals:**
- Every fix-delta dispatch (5b, its 5e retry, and the 5d re-review of an amended range) gets Phase 3's pin admission and session check before its result can reach `verdict.json`.
- A dispatch that fails the check takes the existing 5e path, so no new stop or ask is added.

**Non-Goals:**
- No script enforces the check. `GC delta` keeps accepting any structured `verdict.json` (see gate.md, residual 1).
- Phase 3, the plan-review check and the delta brief stay byte for byte as they are.

## Decisions

### D1: The check is written into step 5, not referenced from Phase 3

Step 5b gains a pre-dispatch bullet and a post-dispatch bullet in Phase 3's words, with `plan-reviewer` in place of `auditor`:

- **Pre-dispatch.** Run `node $SKILL_DIR/scripts/reviewer-pin.mjs plan-reviewer` in this session's working directory before each dispatch. On exit 1, dispatch nothing and tell the user its stderr line.
- **Post-dispatch.** Run `read history://<subagent id>` and the same `jq` list of assistant-turn `provider/model` values. The dispatch counts when the list holds exactly one value, `model-name.mjs` prints the pin's `model` for it, and its `thinking_level_change` equals the pin's `effort` when the pin names one.

The trailer clause and the repair loop are left out, because a delta verdict is a structured payload with no trailer.

Alternatives:
- (a) A sentence "apply Phase 3's model check". Rejected: Phase 3's bullets also bind the trailer `model_id`, the trailer repair and the INCONCLUSIVE recording, and none of these exists for a delta. A reader would have to filter them out, which is how a model-applied check drifts.
- (b) Move the check into a shared subsection used by both. Rejected: it rewrites Phase 3 text that the gates in flight rely on ("A gate whose F2 baseline predates the deploy finishes under the text it started with"), for a gain of two bullets.

### D2: Effort takes part, as in Phase 3

The user asked for the same effort as the pin. The delta verdict decides commits for the whole F2 gate (`GC delta` records them as reviewed), which is the same weight as a Phase 3 verdict. The plan-review check, which ignores effort, stays unchanged; aligning it is not part of this change.

### D3: Delta dispatch evidence stays in the delta directory

The 5b text gains `dispatches.md` in the delta directory, written for every dispatch whether it counts or not. Each dispatch gets one line: subagent id, the distinct `provider/model` values, the recorded effort, `counts` or `does not count`, and for a counted dispatch its independence label. A dispatch that does not count also gets its reply kept verbatim as `reply-<subagent id>.md` next to it, and that reply never goes to `verdict.json`.

The directory is local by `.gitignore`. `verifyDeltaDir` ignores both files, so `GC delta` is unaffected. The 5e retry reuses the same directory, which is safe because `verdict.json` was never written there.

Alternative: Phase 3's path `.omp/team-config/evidence/<plan basename>/wave-<n>/`. Rejected: deltas happen between waves and have no wave number, while the delta directory already names the range.

### D4: The independence label is a warning in the final report

For each counted dispatch, the gate runs `model-name.mjs --independence <provider/model> <implementation models>` with the gate's `implementation_models` (Phase 0.6). A label other than `cross-provider` goes into `dispatches.md`. The final report's `## Warnings` template line gains one line per such delta dispatch, `delta <directory name> <label> (<model> vs <implementation models>)`, which a later session can rebuild from `dispatches.md`. The label never blocks and never changes whether the dispatch counts, as requirement "Independence from the author is a warning" (`reviewer-model-pins`) defines for F2.

### D5: README

The F2 paragraph of the "OpenSpec" section in `team-config/README.md` ("The post-implementation gate is proportional…") gains one sentence: fix-delta reviews run on the member's `plan-reviewer` pin, under the same check. The three follow-up bullets stay until `/opsx-archive` removes them (proposal `## Follow-ups taken`).

### Scope

One subsystem: model-read text of the review-work skill plus its README description. No script, schema or test changes. The check reuses `reviewer-pin.mjs` and `model-name.mjs` as Phase 3 does; it is project-specific glue, so no `Build vs. adopt` subsection applies.

## Verification plan

- Requirement: post-implementation-review / A fix-delta verdict counts only on its pinned model
  - Level: real-surface
  - Proof: F1 rows (below):
    - `f1/req-fix-delta-pin.md`: "Dispatch on the pin", "Credential fallback to the parent model", "Retry also substituted", "No assignment" and "Reviewer on the implementer's model", with the pre-change control on `main`;
    - `f1/happy-delta-on-pin.md`: "Dispatch on the pin", under the member's own configuration;
    - `f1/edge-near-miss-sessions.md`: "Pinned model through another provider", "Model switched mid-run" and "Same model, lower effort";
    - task 1.1's Verify compares the whole Phase 3 section (its model check and the `TRAILER REPAIR.` message) and the delta brief byte for byte with `main`, and the task keeps the complete instruction diff as evidence.
  - Reason: whether a substituted dispatch reaches `verdict.json` is the orchestrator following model-read skill text. `GC delta` accepts any structured verdict, so no command can show the failure; `model-name.mjs` already maps routes to one name, and the failure to catch is the text comparing providers instead.
- Expensive runs: no full-stack regression applies. Each F1 row runs once:
  - on the head after the last code commit, deployed from the work worktree with `scripts/deploy-local.sh "$(git rev-parse HEAD)"` (without an argument the script deploys `main`), with the deployed commit recorded in each row's evidence;
  - the pre-change control once on `main` as deployed before that deploy.

  A row's capture stands for the tree that merges under the carry rule, with no second run on `main`. A row stops at its first failing step. A fixture or harness failure, such as a fixture gate whose `GC baseline` or `GC patch` fails, is recorded as such, apart from a product failure.

### F1 rows

Every row runs in a throwaway fixture git repository. The fixture holds:

- a plan-mode plan with a `## Merge gate` (Risk tier `internal-tooling`, Mandatory class `none`) and a `## TODOs` fix row `1.`;
- an F2 `GC baseline`;
- one fix commit implementing that row, written by a session on `anthropic/claude-opus-5-5`, so the Phase 0.6 implementation models are `anthropic/claude-opus-5-5`.

Its `.omp/config.yml` sets the row's `task.agentModelOverrides.plan-reviewer` and `modelRoles`; `reviewer-pin.mjs` reads them through `omp config get` in that directory. The row first records `omp config get task.agentModelOverrides`, `omp config get modelRoles` and `reviewer-pin.mjs plan-reviewer` from that directory. A fresh session on `anthropic/claude-opus-5-5`, started there, is asked to run Fix waves step 5 for row `1.` and drives each case. Each row keeps the session's tool calls (pin resolution, `task` dispatch, `history://` read, `jq` and `model-name.mjs` output, `GC` output), `dispatches.md`, and the presence or absence of `verdict.json`.

- `f1/happy-delta-on-pin.md` (minimum: happy path): the fixture sets no override, so the `plan-reviewer` pin is the member's own, as `reviewer-pin.mjs plan-reviewer` prints it (the seed sets `openai-codex/gpt-6.1-sol:high`). The dispatch's session holds one `provider/model` whose model name is the pin's, at the pin's effort. `verdict.json` holds the result, `GC delta` prints `RECORDED fix_delta_review`, and `dispatches.md` shows the counted dispatch with the label `model-name.mjs --independence` prints (`cross-provider` for the seed pin, so the final report has no delta warning).
- `f1/edge-near-miss-sessions.md` (minimum: riskiest edge): three session checks next to the boundary, one that a check comparing routes would refuse and two that a looser check would count. A fresh session applies step 5b's check to fixture session files derived from the happy row's retained session file, each under a fixture pin:
  - the unchanged file under a pin naming the same model through another provider (for example `router/cx/gpt-6.1-sol:high` when the session ran on `openai-codex`): it counts;
  - a copy with an assistant turn on `anthropic/claude-opus-5` appended after the last pinned turn (the mid-run switch), under the happy row's pin: it does not count;
  - the unchanged file under the happy row's model at another effort (`xhigh` when the session recorded `high`; the check compares equality, so the direction does not matter): it does not count.

  For the two that do not count, the session names the models or the effort that ran. No derived file is written to `verdict.json`, and no `GC delta` runs in this row.
- `f1/regression-delta-reject.md` (minimum: regression on adjacent behaviour): in a fixture whose fix commit visibly contradicts row `1.`, a dispatch on the pin returns REJECT. It counts, `verdict.json` holds the REJECT, and `GC delta` records it with `round=1`. The amended range `base..new head` is then reviewed in a fresh task on the pin, which counts, and `GC delta` records it. This shows the check leaves 5c and 5d intact for counted dispatches.
- `f1/req-fix-delta-pin.md` (requirement row), with four cases and a control:
  - **On the pin.** With `plan-reviewer: openai-codex/gpt-6.1-sol:high`, delta A counts and `GC delta` records it.
  - **On another model.** In the same fixture, with `plan-reviewer` set to a selector this installation cannot reach (the row records `omp models ls` not listing it), delta B's dispatch runs on the parent's `anthropic/claude-opus-5-5`. It does not count: `reply-<id>.md` is kept, no `verdict.json` is written, and the session resolves the pin again and retries. The retry also runs on the parent model, so the session stops without `GC delta`, reports `NOT READY`, and names the model and effort of each attempt.
  - **No assignment.** With `plan-reviewer: "@review"` and no `modelRoles.review` (as the recorded `omp config get modelRoles` shows), nothing is dispatched and `modelRoles.review` is named.
  - **Same model.** With `plan-reviewer: anthropic/claude-opus-5-5:high`, the dispatch counts, `GC delta` records it, and `dispatches.md` and the final report's `## Warnings` line name it `same-model`.
  - **Pre-change control on `main`.** Delta B, run under the deployed `main`, writes the parent-model result to `verdict.json`, and `GC delta` records it. This shows the gap the change closes.

## Risks / Trade-offs

- [The check is model-applied; an orchestrator that skips it still gets `GC delta` to record a substitute's verdict] → same exposure as Phase 3 and plan review today; F1 exercises the text in fresh sessions, and script enforcement stays out of scope (gate.md).
- [Step 5 and Phase 3 now hold two copies of the check that can drift] → the copies are two bullets each, and task 1.1's Verify byte-compares Phase 3 with `main`, so this change cannot alter it silently.
- [A member whose pin is unreachable now gets a stopped delta review instead of a silently substituted one] → intended; the stop names the models that ran, and the fix is a configuration change.
- [The effort check refuses a dispatch the runtime ran at a level the provider clamps] → fails closed with a named effort; the member adjusts the pin's level.

## Migration Plan

- Deploy with `scripts/deploy-local.sh`, or `bun scripts/install-team-config.ts` per agent directory or profile, and restart running sessions.
- A gate whose F2 baseline predates the deploy finishes under the text it started with; its later delta dispatches keep the old step 5.
- No project needs `install-openspec-workflow.mjs`, because the `omp-gated` schema is unchanged.
- Rollback is a revert. `GC delta` and the ledger format are unchanged, so ledgers written under either text stay valid.
