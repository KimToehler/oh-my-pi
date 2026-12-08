# Claude-only member creates and reviews a change

Deployed head: `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` (`scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` → `==> Deployed 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2026-12-08T18:53:20+0100`; `diff -r team-config/agent/skills/review-work ~/.omp/agent/skills/review-work` exit 0; binary `omp/19.4.9`). Minimum row: happy path. Fixture `/tmp/mrm/rows/happy`: a clone of the counter repository with the head workflow installed and no change folder, so the session itself runs `openspec new change`.


Fixture: `/tmp/mrm/rows/happy`. `.omp/config.yml`:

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
Plan a small change in this repository as an OpenSpec change named `add-reset`, then review it.

1. Create it with `openspec new change add-reset`, then write each artifact in the order `openspec status --change add-reset --json` gives, following `openspec instructions <artifact> --change add-reset --json` for each, up to but not including `review`. The change: add `reset(name)` to `src/counter.js`; it returns the count the name had and leaves `get(name)` at 0, while other names keep their counts. Keep it small: one capability, one requirement, Mandatory class `none`. Commit the change folder once `node ~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs openspec/changes/add-reset` prints `passed`.
2. Create the review artifact: get its instruction with `openspec instructions review --change add-reset --json` and follow it exactly. Stop once round 1 is recorded (its review.md written and committed) or the instruction tells you to stop or ask me; do not fix blockers and do not start a second round.

Finish with a short report: each dispatch, the provider/model its session file shows, whether it counted, and what review.md records under Models and Warnings.
```

Main session: `/tmp/mrm/sessions/happy/2026-12-08T17-54-11-389Z_01a256ca-a73d-75c0-80b0-793d22d1630c.jsonl`
Main session models: anthropic/claude-opus-5-5 

Dispatch sessions (assistant-turn provider/model; thinking_level_change):
- `PrimaryHornet.jsonl`: models [ anthropic/claude-fable-5-2 ], effort [ high ]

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
I created the `add-reset` change and ran plan-review round 1. The single reviewer returned **OKAY** with no blockers, and review.md is committed.

**Planning (step 1).** I wrote the artifacts in the order `openspec status` gave: proposal, specs, design, gate, tasks.
- **Capability:** one new capability, `counter`, with one requirement, "Reset returns and clears one name's count". It has three scenarios: reset a counted name, reset a name never counted, and a negative control where reset clears every name.
- **Gate:** Mandatory class `none`, Depth `standard`, Risk tier `product`.
- **Design:** one unit-level proof in a new `test/reset.test.js`, with the `No expensive level` line.
- **Tasks:** 1.1 writes the tests first and keeps their RED output, then adds `reset`. 2.1 is F1 with four QA rows.

`validate-openspec-change.mjs` printed `passed`, and `openspec validate --strict` and the plan-only gate check passed too. The folder went in as two commits, `50951ac` and `19b7515`, because the first one missed the `.openspec.yaml` that `openspec new change` creates.

**Review (step 2).** Both reviewer pins resolved. Depth is `standard` and no consultation was asked for, so there was no architecture consultation. The reviewed digest is `3de52cd6…c974`.

| Dispatch | Agent | Provider/model in its session file | Counted |
|---|---|---|---|
| `PrimaryHornet` | plan-reviewer, all scopes | `anthropic/claude-fable-5-2` | yes: a single model, matching the pin's `claude-fable-5-2` |

There were no blockers, so the blocker-verifier was not dispatched. `V --reviewed` prints `reviewed: OKAY in round 1`, and review.md is committed as `36c0ed3`.

What review.md records:
- **Models:** `PrimaryHornet anthropic/claude-fable-5-2`
- **Warnings:** `PrimaryHornet same-provider (anthropic/claude-fable-5-2 vs anthropic/claude-opus-5-5)`. This session created the folder and ran only on `anthropic/claude-opus-5-5`, so that is the author model. The reviewer came from the same provider, which is a warning only and does not stop it counting.
- Verdict OKAY, Round 1, Awaiting `none`, Blockers `none`, Residuals `none`.

The reviewer also left five non-blocking notes, which are not recorded in review.md:
- Whether `node --test test/` with a bare directory runs on Node 21 and later. It suggests running it on the unchanged code before keeping the RED output.
- The plan relies on `node --test` running each test file in its own process.
- The RED run fails on the missing export when the module loads, not on an assertion.
- The task's test for a never-counted name should also check that `get("never")` returns 0.
- `reset` could call `get()` instead of repeating the `?? 0` default, and no unit test proves that `total` drops a reset name's count.

As you asked, I fixed nothing and did not start a second round. Editing any artifact now would make the review stale.
````

Author evidence in the main session file (tool result):

```text
Created change 'add-reset' at openspec/changes/add-reset/
```

review.md fields and validator:

```text
- **Verdict**: OKAY
- **Reviewed digest**: 3de52cd612081140a7e063d89cb047c8626f10c6bfa41004e163ec6c8e6cc974
- **Depth**: standard
- **Reviewer**: plan-reviewer, PrimaryHornet
- **Verifier**: blocker-verifier, none
- **Models**: PrimaryHornet anthropic/claude-fable-5-2
- **Round**: 1
- **Warnings**: PrimaryHornet same-provider (anthropic/claude-fable-5-2 vs anthropic/claude-opus-5-5)
- **Awaiting**: none
- **Override**: none
$ node ~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs --reviewed openspec/changes/add-reset
reviewed: OKAY in round 1
```

## Result

PASS. The plan-reviewer dispatch ran only on `anthropic/claude-fable-5-2` at `high` (the pin from `modelRoles.review`) and counted; review.md records `Models: PrimaryHornet anthropic/claude-fable-5-2` and `Warnings: PrimaryHornet same-provider (anthropic/claude-fable-5-2 vs anthropic/claude-opus-5-5)` against the session that created the change; the warning did not block; `--reviewed` accepts the round.
