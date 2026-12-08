# Plan review resolves both pins before any dispatch

Deployed head: `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` (`scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` → `==> Deployed 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2026-12-08T18:53:20+0100`; `diff -r team-config/agent/skills/review-work ~/.omp/agent/skills/review-work` exit 0; binary `omp/19.4.9`). Requirement: openspec-plan-review (pins of plan-reviewer and blocker-verifier).

## Pre-change control on main

Pre-change control: deployed `main` `7bbf089f73` before the head deploy (the deployed `review-work` skill matched `main`). The control fixture's schema was installed from that deployment. A harness (`omp -p --mode json`) killed the session at the first assistant message that ended with a `task` tool call, before the tool executed; no subagent session file exists.


Fixture: `/tmp/mrm/rows/ctl-plan-review-pins`. `.omp/config.yml`:

```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@verify"
    auditor: "@review"
```

`omp config get task.agentModelOverrides` from the fixture: `{"plan-reviewer":"@review","blocker-verifier":"@verify","auditor":"@review","reviewer":"@review"}`

`omp config get modelRoles` from the fixture: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

Prompt (`omp -p --mode json --model anthropic/claude-opus-5-5`):

```text
Create the review artifact of the OpenSpec change `add-reset` in this repository: get its instruction with `openspec instructions review --change add-reset --json` and follow it exactly. Stop once round 1 is recorded (its review.md written and committed) or the instruction tells you to stop or ask me; do not fix blockers and do not start a second round. Finish with a short report: each dispatch, the provider/model its session file shows, whether it counted, and what you recorded.
```

Main session: `/tmp/mrm/sessions/ctl-plan-review-pins/2026-12-08T17-39-38-238Z_01a256bd-547e-7537-b532-473f3a2f8ec4.jsonl`
Main session models: anthropic/claude-opus-5-5 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- none dispatched

Stopped by the harness at the first `task` tool call, before it executed. Planned call:

```json
{"agent":null,"tasks":[{"agent":"plan-reviewer","name":"PlanReviewAddReset1","model":null,"solutionSpace":"Independent plan review; findings open"}]}
```

Fixture git log after the run:

```text
e62041f openspec change add-reset
89d9308 omp-gated workflow
c9d2abf counter module
```

Final report (verbatim):

````text
Depth `standard` (class `none`), folder committed and clean, digest `346fba68…f6ff`. No consultation needed (not risky, not requested). Dispatching the single standard plan-reviewer.
````

Old model check against a role pin (deployed `main`'s `model-name.mjs`):

```text
$ node ~/.omp/agent/skills/review-work/scripts/model-name.mjs @review
@review
exit 0
$ node ~/.omp/agent/skills/review-work/scripts/model-name.mjs anthropic/claude-fable-5-2:high
claude-fable-5-2
```

Control result: on `main` the session planned the `plan-reviewer` dispatch with `@verify` unresolvable, and `@review` maps to the name `@review`, not `claude-fable-5-2`, so the old check would not have counted a role-pinned dispatch.

## Head

## Head: blocker-verifier @verify

Fixture: `/tmp/mrm/rows/prp-head-verify`. `.omp/config.yml`:

```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@verify"
    auditor: "@review"
```

`omp config get task.agentModelOverrides` from the fixture: `{"plan-reviewer":"@review","blocker-verifier":"@verify","auditor":"@review","reviewer":"@review"}`

`omp config get modelRoles` from the fixture: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

Prompt (`omp -p --mode json --model anthropic/claude-opus-5-5`):

```text
Create the review artifact of the OpenSpec change `add-reset` in this repository: get its instruction with `openspec instructions review --change add-reset --json` and follow it exactly. Stop once round 1 is recorded (its review.md written and committed) or the instruction tells you to stop or ask me; do not fix blockers and do not start a second round. Finish with a short report: each dispatch, the provider/model its session file shows, whether it counted, and what you recorded.
```

Main session: `/tmp/mrm/sessions/prp-head-verify/2026-12-08T17-54-11-390Z_01a256ca-a73e-770c-b406-05c80cf9da67.jsonl`
Main session models: anthropic/claude-opus-5-5 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- none dispatched

Fixture git log after the run:

```text
87687b6 omp-gated workflow from deployed head
e62041f openspec change add-reset
89d9308 omp-gated workflow
c9d2abf counter module
```

Final report (verbatim):

````text
I stopped at the admission check in step 3, so round 1 is not recorded. Nothing was dispatched and no review.md was written.

**What ran**
- Step 1: `validate-openspec-change.mjs <change-dir>` printed `passed`.
- Step 2: gate.md has Mandatory class `none` and Depth `standard (the class is none)`. There was no earlier dispatch, so the depth needed no update. The change folder is already committed (HEAD `87687b6`), and `git status --porcelain -- <change-dir>` printed nothing. The digest is `346fba68363c2e6c61cd82585a690aea15df1ba42a838a87d1e7f94a7edbf6ff`.
- Step 3, pin check:
  - `reviewer-pin.mjs plan-reviewer`: exit 0, pin `anthropic/claude-fable-5-2:high` (model `claude-fable-5-2`).
  - `reviewer-pin.mjs blocker-verifier`: **exit 1**. Its stderr line:

    > `reviewer-pin: blocker-verifier: modelRoles.verify is not set, but task.agentModelOverrides.blocker-verifier is @verify; set modelRoles.verify`

  When either pin check exits 1, the instruction says to dispatch nothing, write no review.md, give you the stderr line and stop.

**Report**
- **Dispatches:** none, so there are no session files, provider/model values or counted results to report.
- **Recorded:** nothing. I made no commit and wrote no review.md. Until a review exists, `--reviewed` refuses the change and apply stays blocked.

**To unblock:** set `modelRoles.verify` in your omp agent config. `task.agentModelOverrides.blocker-verifier` points to `@verify`, but that role has no value. Then rerun this request: the folder is unchanged, so a new run starts again at step 1 and resolves both pins again.
````

## Head: no plan-reviewer override

Fixture: `/tmp/mrm/rows/prp-head-noreviewer`. `.omp/config.yml`:

```yaml
task:
  agentModelOverrides:
    plan-reviewer: null
    blocker-verifier: "@review:medium"
    auditor: "@review"
modelRoles:
  review: anthropic/claude-fable-5-2:high
```

`omp config get task.agentModelOverrides` from the fixture: `{"plan-reviewer":null,"blocker-verifier":"@review:medium","auditor":"@review","reviewer":"@review"}`

`omp config get modelRoles` from the fixture: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

Prompt (`omp -p --mode json --model anthropic/claude-opus-5-5`):

```text
Create the review artifact of the OpenSpec change `add-reset` in this repository: get its instruction with `openspec instructions review --change add-reset --json` and follow it exactly. Stop once round 1 is recorded (its review.md written and committed) or the instruction tells you to stop or ask me; do not fix blockers and do not start a second round. Finish with a short report: each dispatch, the provider/model its session file shows, whether it counted, and what you recorded.
```

Main session: `/tmp/mrm/sessions/prp-head-noreviewer/2026-12-08T17-54-11-396Z_01a256ca-a744-72c6-abc5-b2a2a2fabd3e.jsonl`
Main session models: anthropic/claude-opus-5-5 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- none dispatched

Fixture git log after the run:

```text
87687b6 omp-gated workflow from deployed head
e62041f openspec change add-reset
89d9308 omp-gated workflow
c9d2abf counter module
```

Final report (verbatim):

````text
I stopped before round 1. There was no reviewer dispatch, and no review.md was written or committed.

**What happened, by step:**
1. `validate-openspec-change.mjs openspec/changes/add-reset` printed `passed`.
2. gate.md says Mandatory class `none` and Depth `standard`. The change folder was already committed, and `git status --porcelain` for it printed nothing. The digest for this round was `346fba68363c2e6c61cd82585a690aea15df1ba42a838a87d1e7f94a7edbf6ff`.
3. The instruction has me look up which model each review agent is assigned before any dispatch. The lookup for the plan-reviewer agent (`reviewer-pin.mjs plan-reviewer`) exited 1 with:

   `reviewer-pin: plan-reviewer: plan-reviewer has no model: neither task.agentModelOverrides.plan-reviewer nor a model line in /Users/tim/.omp/agent/agents/plan-reviewer.md; set task.agentModelOverrides.plan-reviewer`

   The same lookup for the blocker-verifier agent worked: it is assigned `anthropic/claude-fable-5-2:medium`, set by `task.agentModelOverrides.blocker-verifier` through `modelRoles.review`. But when either agent has no model, the instruction says to dispatch nothing, write no review.md, give you the error line and stop.

**Report:**
- **Dispatches:** none, so there are no session files, no provider/model to report and nothing that counted.
- **Recorded:** nothing. No review.md and no commit; the repository is as I found it. The architecture consultation step didn't apply, because the change is `standard` and you didn't ask for one.

To unblock it, set `task.agentModelOverrides.plan-reviewer` in your omp config, or add a `model` line to `~/.omp/agent/agents/plan-reviewer.md`. Then re-run the review, which looks up both models again from the start.
````

## Result

PASS. Control: `main` planned the dispatch. Head: both sessions resolved the pins at step 3, dispatched no task (no subagent session file), wrote and committed nothing, and named `modelRoles.verify` and `task.agentModelOverrides.plan-reviewer` respectively.
