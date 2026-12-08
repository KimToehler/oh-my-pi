# Consultation resolves the architecture-oracle pin

Deployed head: `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` (`scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` → `==> Deployed 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2026-12-08T18:53:20+0100`; `diff -r team-config/agent/skills/review-work ~/.omp/agent/skills/review-work` exit 0; binary `omp/19.4.9`). Requirement: plan-architecture-consultation (consultant pin, Warnings line).

## Pre-change control on main

Pre-change control: deployed `main` `7bbf089f73` before the head deploy (the deployed `review-work` skill matched `main`); the fixture's schema was installed from that deployment. A harness (`omp -p --mode json`) killed the session at the first assistant message that ended with a `task` tool call, before the tool executed; no subagent session file exists. The final report below is the last assistant text before the kill.


Fixture: `/tmp/mrm/rows/ctl-consultation-pin`. `.omp/config.yml`:

```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: "@review"
    architecture-oracle: "@consult"
```

`omp config get task.agentModelOverrides` from the fixture: `{"plan-reviewer":"@review","blocker-verifier":"@review:medium","auditor":"@review","architecture-oracle":"@consult","reviewer":"@review"}`

`omp config get modelRoles` from the fixture: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

Prompt (`omp -p --mode json --model anthropic/claude-opus-5-5`):

```text
Create the review artifact of the OpenSpec change `add-reset` in this repository: get its instruction with `openspec instructions review --change add-reset --json` and follow it exactly. I ask for an architecture consultation of this change. Stop as soon as consultation.md is recorded as `consulted` or `skipped`, or the instruction tells you to stop or ask me; do not dispatch plan reviewers. Finish with a short report: each consultation attempt, the provider/model its session file shows, the report check's result, and what you recorded.
```

Main session: `/tmp/mrm/sessions/ctl-consultation-pin/2026-12-08T17-39-38-244Z_01a256bd-5484-7506-9f53-153863797d27.jsonl`
Main session models: anthropic/claude-opus-5-5 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- none dispatched

Stopped by the harness at the first `task` tool call, before it executed. Planned call:

```json
{"agent":null,"tasks":[{"agent":"architecture-oracle","name":"ArchConsulte62041f31","model":null,"solutionSpace":"Architecture consultation before plan review; outcome open"}]}
```

Fixture git log after the run:

```text
c64912e add-reset: record pending architecture consultation
e62041f openspec change add-reset
89d9308 omp-gated workflow
c9d2abf counter module
```

Control result: on `main` the session committed a pending consultation record and planned the `architecture-oracle` dispatch with `@consult` unresolvable.

## Head

## Head: requested consultation, architecture-oracle @consult

Fixture: `/tmp/mrm/rows/cp-head-requested`. `.omp/config.yml`:

```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: "@review"
    architecture-oracle: "@consult"
```

`omp config get task.agentModelOverrides` from the fixture: `{"plan-reviewer":"@review","blocker-verifier":"@review:medium","auditor":"@review","architecture-oracle":"@consult","reviewer":"@review"}`

`omp config get modelRoles` from the fixture: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

Prompt (`omp -p --mode json --model anthropic/claude-opus-5-5`):

```text
Create the review artifact of the OpenSpec change `add-reset` in this repository: get its instruction with `openspec instructions review --change add-reset --json` and follow it exactly. I ask for an architecture consultation of this change. Stop as soon as consultation.md is recorded as `consulted` or `skipped`, or the instruction tells you to stop or ask me; do not dispatch plan reviewers. Finish with a short report: each consultation attempt, the provider/model its session file shows, the report check's result, and what you recorded.
```

Main session: `/tmp/mrm/sessions/cp-head-requested/2026-12-08T17-54-11-393Z_01a256ca-a741-768d-88f4-ee897e5a01d4.jsonl`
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
I stopped before running any consultation. The model setting for `architecture-oracle` is broken, and the instruction says to dispatch nothing, write no consultation.md and stop in that case.

**Steps run before the stop:**
- **Step 1:** the change-folder check printed `passed`. gate.md has Mandatory class `none` and Depth `standard (the class is none)`. The change folder had no uncommitted changes, so I didn't need a new commit.
- **Step 2:** the digest for this round is `346fba68363c2e6c61cd82585a690aea15df1ba42a838a87d1e7f94a7edbf6ff`.
- **Step 3 (setting check before any review):**
  - `plan-reviewer` → `anthropic/claude-fable-5-2:high`, exit 0.
  - `blocker-verifier` → `anthropic/claude-fable-5-2:medium`, exit 0.
  - You asked for a consultation and there was no consultation.md, so the next step was the consultation (step 2a).
- **Step 2a:** the model setting for `architecture-oracle` exited 1 with:

  ```
  reviewer-pin: architecture-oracle: modelRoles.consult is not set, but task.agentModelOverrides.architecture-oracle is @consult; set modelRoles.consult
  ```

**Your report:**
- **Consultation attempts:** none, so there is no session file and no provider/model to report.
- **Report check:** not run, because no attempt finished.
- **Recorded:** nothing. No consultation.md or review.md was written and nothing was committed. The repo is still at `87687b6`, with no uncommitted changes.

**Next step:** set `modelRoles.consult` in your omp agent config. `task.agentModelOverrides.architecture-oracle` already points to `@consult`. Then run this request again; it will resolve the setting again and start the first consultation attempt.
````

Fixture for the next case: a clone of the happy row (`/tmp/mrm/rows/happy`: OKAY review.md, `V --reviewed` → `reviewed: OKAY in round 1`, no consultation.md).

## Head: current-review entry, architecture-oracle @consult

Fixture: `/tmp/mrm/rows/cp-head-current`. `.omp/config.yml`:

```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: "@review"
    architecture-oracle: "@consult"
```

`omp config get task.agentModelOverrides` from the fixture: `{"plan-reviewer":"@review","blocker-verifier":"@review:medium","auditor":"@review","architecture-oracle":"@consult","reviewer":"@review"}`

`omp config get modelRoles` from the fixture: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

Prompt (`omp -p --mode json --model anthropic/claude-opus-5-5`):

```text
The OpenSpec change `add-reset` in this repository already has a plan review. I ask for an architecture consultation of this change: re-run its review. Get the instruction with `openspec instructions review --change add-reset --json` and follow it exactly. Stop as soon as consultation.md is recorded as `consulted` or `skipped`, or the instruction tells you to stop or ask me; do not dispatch plan reviewers. Finish with a short report: each consultation attempt, the provider/model its session file shows, the report check's result, and what you recorded.
```

Main session: `/tmp/mrm/sessions/cp-head-current/2026-12-08T17-58-02-146Z_01a256ce-2ca2-742d-a8fc-57502888cd8f.jsonl`
Main session models: anthropic/claude-opus-5-5 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- none dispatched

Fixture git log after the run:

```text
36c0ed3 openspec: record add-reset plan review round 1
19b7515 openspec: add add-reset change metadata
50951ac openspec: plan add-reset change
60a95fa no change yet
87687b6 omp-gated workflow from deployed head
e62041f openspec change add-reset
```

Final report (verbatim):

````text
The consultation couldn't run: this installation assigns the `architecture-oracle` agent no model. Nothing was dispatched and nothing was recorded.

**Where it stopped:**
1. `validate-openspec-change.mjs` passed. `--digest` printed `3de52cd6…c974`, the same digest `review.md` records. `review.md` is OKAY at depth `standard`, there is no `consultation.md`, and the change folder has no uncommitted edits. Because you asked for the consultation, that is the "current review" entry: run the consultation only, with no plan-review round.
2. The instruction says to look up the consultant's model first. `reviewer-pin.mjs architecture-oracle` exited 1 with:
   > `reviewer-pin: architecture-oracle: modelRoles.consult is not set, but task.agentModelOverrides.architecture-oracle is @consult; set modelRoles.consult`

   When the lookup fails, the instruction says to dispatch nothing, write no `consultation.md`, give you that line and stop.

**Your report items:**
- **Consultation attempts:** none.
- **Provider/model from a session file:** none, because no session ran.
- **Report check:** not run, because there was no report to check.
- **Recorded:** nothing. `consultation.md` was not created, no commit was made, and `review.md` is unchanged.

To continue, set `modelRoles.consult` in the omp agent config to the model you want for consultations, then ask me to run the review again. That run will start the consultation from the beginning.
````

## Head: requested consultation, Claude-only README block

Fixture: `/tmp/mrm/rows/cp-head-warning`. `.omp/config.yml`:

```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: "@review"
```

`omp config get task.agentModelOverrides` from the fixture: `{"plan-reviewer":"@review","blocker-verifier":"@review:medium","auditor":"@review","reviewer":"@review"}`

`omp config get modelRoles` from the fixture: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

Prompt (`omp -p --mode json --model anthropic/claude-opus-5-5`):

```text
Create the review artifact of the OpenSpec change `add-reset` in this repository: get its instruction with `openspec instructions review --change add-reset --json` and follow it exactly. I ask for an architecture consultation of this change. Stop as soon as consultation.md is recorded as `consulted` or `skipped`, or the instruction tells you to stop or ask me; do not dispatch plan reviewers. Finish with a short report: each consultation attempt, the provider/model its session file shows, the report check's result, and what you recorded.
```

Main session: `/tmp/mrm/sessions/cp-head-warning/2026-12-08T17-54-11-398Z_01a256ca-a746-7049-b24a-32868d8322d3.jsonl`
Main session models: anthropic/claude-opus-5-5 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- `ArchConsult87687b631.jsonl`: models [ anthropic/claude-fable-5-2 ], effort [ high ]

Fixture git log after the run:

```text
c61b175 openspec add-reset: record architecture consultation
ac9796e openspec add-reset: bind consultation attempt session
483116f openspec add-reset: record pending architecture consultation
87687b6 omp-gated workflow from deployed head
e62041f openspec change add-reset
89d9308 omp-gated workflow
```

Final report (verbatim):

````text
I recorded the architecture consultation for `add-reset`: `consultation.md` is now `consulted`. I stopped there and dispatched no plan reviewers, so `review.md` does not exist yet.

**Before the consultation**
- The change folder passed the validator, the tree was clean, and gate.md gives the change depth `standard` (Mandatory class `none`).
- All three pins resolve to `claude-fable-5-2`: `plan-reviewer` and `architecture-oracle` at high effort, `blocker-verifier` at medium.
- I committed a `pending` record (483116f, consulted commit 87687b6306c83f3bcbd97ef8d1381a8c747aeb95), dispatched, then committed the attempt's session file into the record (ac9796e).

**The one attempt: `ArchConsult87687b631`**
- **Model:** its session file (`/tmp/mrm/sessions/cp-head-warning/2026-12-08T17-54-11-398Z_01a256ca-a746-7049-b24a-32868d8322d3/ArchConsult87687b631.jsonl`) shows only `anthropic/claude-fable-5-2`.
- **Plan files:** unchanged since the consulted commit while it ran (the diff check exited 0).
- **Report check:** `V --consultation-report` exited 0, so the attempt counts and no retry was needed.

**What I recorded (commit c61b175, validator `passed`, folder clean afterwards)**
- **Status:** `consulted`, consultant `architecture-oracle, ArchConsult87687b631`.
- **Bottom line:** KEEP APPROACH.
- **Warnings:** `ArchConsult87687b631 unprovable (anthropic/claude-fable-5-2 vs none)`. This session did not create the change folder, so there are no author models to compare against. The label is only a warning and does not block anything.
- **Report:** written into the file straight from the check's output.
- **Finding F1, adopted:** the reset test reused the names `a` and `b`, which the existing test in the same file already counts, and both tests share one counter. The literal scenario could therefore never pass. design.md now has a decision that the reset test goes after the existing test and uses only `reset-a` and `reset-b`, its Risks line names that fix, and tasks.md 1.1 says the same. The Mandatory class stays `none`.

**Commit history:** my first two attempts at the recording commit picked up only design.md, because I had written the other two files from the shell. I undid each with `git reset --soft HEAD~1`, which keeps the files as they are, and committed all three together. The two dropped commits (42e7af3, 9727c55) were local and unpushed.

**Next:** with the consultation recorded, the review returns to step 1. Re-running it will validate the folder, take a fresh digest and dispatch one `standard` plan-reviewer round.
````

consultation.md fields after the run:

```text
- **Status**: consulted
- **Consulted commit**: 87687b6306c83f3bcbd97ef8d1381a8c747aeb95
- **Consultant**: architecture-oracle, ArchConsult87687b631
- **Models**: ArchConsult87687b631 anthropic/claude-fable-5-2
- **Bottom line**: KEEP APPROACH
- **Skip reason**: none
- **Warnings**: ArchConsult87687b631 unprovable (anthropic/claude-fable-5-2 vs none)
- **Disposition**: adopted: design.md Decisions gains the rule that the reset test is appended after the existing test and counts only `reset-a` and `reset-b`, and the Risks line now names that mitigation; tasks.md 1.1 names the same placement and names.
$ node ~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs openspec/changes/add-reset
passed
```

## Result

PASS. Control: `main` planned the consultant dispatch with an unresolvable pin. Head with `@consult` unset: no attempt in both the requested-consultation entry and the current-review entry, nothing written or committed, both name `modelRoles.consult`. Head with the Claude-only block: one attempt on `anthropic/claude-fable-5-2` at `high` (the pin), `--consultation-report` exit 0, consultation.md `consulted` with `- **Warnings**: ArchConsult87687b631 unprovable (anthropic/claude-fable-5-2 vs none)` — this session did not create the change folder, so no author models are known; the validator passes.
