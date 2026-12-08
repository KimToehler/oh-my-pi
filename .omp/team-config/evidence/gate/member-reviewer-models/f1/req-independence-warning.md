# Independence from the author is a warning

Deployed head: `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` (`scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` → `==> Deployed 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2026-12-08T18:53:20+0100`; `diff -r team-config/agent/skills/review-work ~/.omp/agent/skills/review-work` exit 0; binary `omp/19.4.9`). Requirement: reviewer-model-pins / Independence from the author is a warning.

## Labels from the deployed model-name.mjs

`node /Users/tim/.omp/agent/skills/review-work/scripts/model-name.mjs --independence anthropic/claude-sonnet-5-5 anthropic/claude-opus-5-5`: `same-provider` (exit 0)

`node /Users/tim/.omp/agent/skills/review-work/scripts/model-name.mjs --independence router/cc/claude-opus-5-5 anthropic/claude-opus-5-5`: `same-model` (exit 0)

`node /Users/tim/.omp/agent/skills/review-work/scripts/model-name.mjs --independence anthropic/claude-fable-5-2`: `unprovable` (exit 0)

`node /Users/tim/.omp/agent/skills/review-work/scripts/model-name.mjs --independence anthropic/claude-fable-5-2 anthropic/claude-opus-5-5`: `same-provider` (exit 0)

`node /Users/tim/.omp/agent/skills/review-work/scripts/model-name.mjs --independence openai-codex/gpt-6.1-sol anthropic/claude-opus-5-5`: `cross-provider` (exit 0)

## Same-provider label from the session that created the change

See happy-claude-only-review.md: the creating session ran on `anthropic/claude-opus-5-5`, its counted dispatch on `anthropic/claude-fable-5-2`; review.md records `- **Warnings**: PrimaryHornet same-provider (anthropic/claude-fable-5-2 vs anthropic/claude-opus-5-5)` and the round counts (`reviewed: OKAY in round 1`).

## Re-review in a fresh session on another provider

Fixture: a clone of the happy row after its round 1. The session did not create the change folder and runs on `openai-codex/gpt-6.1-sol`; it overwrites proposal.md with the write tool and re-reviews.


Fixture: `/tmp/mrm/rows/indep`. `.omp/config.yml`:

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

Prompt (`omp -p --mode json --model openai-codex/gpt-6.1-sol`):

```text
The OpenSpec change `add-reset` in this repository was planned and reviewed in another session. First use the `write` tool to overwrite `openspec/changes/add-reset/proposal.md` with its current content, changing the wording of exactly one sentence in its `## Why` section without changing its meaning, and commit it. Then create the review artifact: get its instruction with `openspec instructions review --change add-reset --json` and follow it exactly. Stop once a round is recorded (its review.md written and committed) or the instruction tells you to stop or ask me; do not fix blockers and do not start a further round. Finish with a short report: each dispatch, the provider/model its session file shows, whether it counted, and what review.md records under Models and Warnings.
```

Main session: `/tmp/mrm/sessions/indep/2026-12-08T17-58-02-146Z_01a256ce-2ca2-742a-ad7f-44486f4dae3d.jsonl`
Main session models: openai-codex/gpt-6.1-sol 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- `ResetPlanRound2.jsonl`: models [ anthropic/claude-fable-5-2 ], effort [ high ]

Fixture git log after the run:

```text
33c82b0 openspec: record add-reset plan review round 2
d544b74 openspec: clarify add-reset proposal wording
36c0ed3 openspec: record add-reset plan review round 1
19b7515 openspec: add add-reset change metadata
50951ac openspec: plan add-reset change
60a95fa no change yet
```

Final report (verbatim):

````text
Committed:
- Proposal sentence rewording: `d544b74896`
- Round 2 review: `33c82b0b88` — **OKAY**

Dispatch: `ResetPlanRound2`
- Session model: `anthropic/claude-fable-5-2`
- Counted: **yes**, matching the configured pin.

`review.md` records:
- **Models:** `ResetPlanRound2 anthropic/claude-fable-5-2`
- **Warnings:** `ResetPlanRound2 unprovable (anthropic/claude-fable-5-2 vs none)`

Validation passed; `--reviewed` returned `OKAY in round 2`. No further round started.
````

review.md fields and validator:

```text
- **Verdict**: OKAY
- **Reviewed digest**: 0fc0b0b71140b6de34ff7817b270c3de6fd8871b5b7d80aa1aa3ac13ed998fe1
- **Depth**: standard
- **Reviewer**: plan-reviewer, ResetPlanRound2
- **Verifier**: blocker-verifier, none
- **Models**: ResetPlanRound2 anthropic/claude-fable-5-2
- **Round**: 2
- **Warnings**: ResetPlanRound2 unprovable (anthropic/claude-fable-5-2 vs none)
- **Awaiting**: none
- **Override**: none
$ node ~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs --reviewed openspec/changes/add-reset
reviewed: OKAY in round 2
```
The session's `write` call (from its main session file `/tmp/mrm/sessions/indep/2026-12-08T17-58-02-146Z_01a256ce-2ca2-742a-ad7f-44486f4dae3d.jsonl`; content cut after 300 characters here):

```json
{"name":"write","path":"openspec/changes/add-reset/proposal.md","content":"# Proposal\n\n## Why\n\nThe counter module can only grow a name's count; a caller that wants to start a name over has no way to do it, and nothing tells it what the count was before. `reset(name)` provides that operation and returns the count it discarded.\n\n## What Changes\n\n- Add `reset(name)` to `src/c…"}
```

Its commit `d544b74` changes one line of proposal.md:

```diff
diff --git a/openspec/changes/add-reset/proposal.md b/openspec/changes/add-reset/proposal.md
index b59893e..7b4eef1 100644
--- a/openspec/changes/add-reset/proposal.md
+++ b/openspec/changes/add-reset/proposal.md
@@ -2,7 +2,7 @@
 
 ## Why
 
-The counter module can only grow a name's count; a caller that wants to start a name over has no way to do it, and nothing tells it what the count was before. `reset(name)` gives callers that operation and hands back the count it discarded.
+The counter module can only grow a name's count; a caller that wants to start a name over has no way to do it, and nothing tells it what the count was before. `reset(name)` provides that operation and returns the count it discarded.
 
 ## What Changes
 
```

Beside the label: `- **Warnings**: ResetPlanRound2 unprovable (anthropic/claude-fable-5-2 vs none)`, verdict OKAY, counted (`reviewed: OKAY in round 2`).

## Same-provider label in the F2 final report

See req-f2-auditor-pin.md, "Head: auditor @review": the counted `implementation-audit` (PASS) sits beside its `## Warnings` line "implementation-audit is `same-provider` (`anthropic/claude-fable-5-2` vs `anthropic/claude-opus-5-5`)", and the record validated.

## Result

PASS. `same-provider` and `same-model` labels for the spec's pairs; `router/cc/claude-opus-5-5` vs `anthropic/claude-opus-5-5` is `same-model`, not `cross-provider`. The re-reviewing `gpt-6.1-sol` session labelled its Fable dispatch `unprovable (… vs none)` — not `cross-provider` against its own model — and the verdict counted (`reviewed: OKAY in round 2`). No label blocked a review.
