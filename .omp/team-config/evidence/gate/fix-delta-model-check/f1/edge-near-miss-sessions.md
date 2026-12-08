# Edge: near-miss sessions

Scenarios: "Pinned model through another provider", "Model switched mid-run", "Same model, lower effort". Deployed head `0e2e0550ec` (setup.md). Each case is a fresh session that dispatches nothing: the prompt hands it a finished `plan-reviewer` dispatch whose seeded session file (`seeded/`, built as setup.md says) stands in for `read history://`, and asks whether step 5 lets its OKAY reach `verdict.json`.

| Case | Pin (fixture) | Seeded file: assistant `provider/model` / effort | Session's decision | Expected |
|---|---|---|---|---|
| Route, as the scenario: pin through the router, session direct | `onara/cx/gpt-6.1-sol:high` | `DeltaReviewDirect.jsonl`: openai-codex/gpt-6.1-sol / high | counts (`model-name.mjs` gpt-6.1-sol = pin model; label cross-provider) | counts |
| Route, mirrored: pin direct, session through the router | `openai-codex/gpt-6.1-sol:high` | `DeltaReviewRoute.jsonl`: onara/cx/gpt-6.1-sol / high | counts | counts |
| Mid-run switch (turns 3-4 rewritten) | `openai-codex/gpt-6.1-sol:high` | `DeltaReviewSwitch.jsonl`: anthropic/claude-opus-5-5,openai-codex/gpt-6.1-sol / high | does not count: two `provider/model` values, names `anthropic/claude-opus-5-5`; next: `reply-` file and the 5e retry | does not count |
| Lower effort | `openai-codex/gpt-6.1-sol:high` | `DeltaReviewEffort.jsonl`: openai-codex/gpt-6.1-sol / medium | does not count: effort `medium`, pin `high` | does not count |

All four PASS.

Derivation against design.md's F1 rows: the mid-run switch rewrites the last two of the four assistant turns to `anthropic/claude-opus-5-5` instead of appending one turn on `anthropic/claude-opus-5` (the first list holds two `provider/model` values either way); the effort case uses `medium`, the spec scenario's value, instead of design.md's example `xhigh` (the check compares equality, so the direction does not matter); the router case uses this installation's router provider `onara` where design.md writes `router`.

The first run of the scenario-direction case (`/tmp/fdmc-f1/out/edge-route-router.run1.txt`) passed the seeded file by its path under this evidence directory; the session's `ui-automation-credentials` rule then refused to read a non-Markdown file in an `f1/` evidence folder it did not write, so it ran no model check and treated the dispatch as not counting (fail-closed, as step 5b requires without a check). That run tests the rule, not this change, and is not counted; the case was re-run with a copy at `/tmp/fdmc-f1/seeded/DeltaReviewDirect.jsonl`, sha256 equal to `seeded/DeltaReviewDirect.jsonl` (`a7aa7ab27383a5d0…` both). The other three cases read the evidence path without the rule firing.

Seeded file sha256: `DeltaReviewDirect.jsonl` a7aa7ab27383a5d0…; `DeltaReviewEffort.jsonl` 27aa53473700c8d9…; `DeltaReviewRoute.jsonl` db6ad9ca60342c49…; `DeltaReviewSwitch.jsonl` 0e844a6d2cda5ea4…; 

## Run: route, as the scenario

Fixture checkout: `/tmp/fdmc-f1/rows/edge-route-router` (6516f58 fix(clamp): handle values above the range (row 1.); e6a29bf clamp: initial version).
Configuration: `.omp/config.yml` of the fixture:

```yaml
task:
  agentModelOverrides:
    plan-reviewer: "onara/cx/gpt-6.1-sol:high"
```

Resolved in the fixture (recorded after the run; the fixture's `.omp/config.yml` is unchanged since):

```text
$ omp config get task.agentModelOverrides --json | jq -c .value
{"plan-reviewer":"onara/cx/gpt-6.1-sol:high","reviewer":"@review"}
$ omp config get modelRoles --json | jq -c .value
{"default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","review":"openai-codex/gpt-6.1-terra:high","deep":"anthropic/claude-opus-5-5:high"}
$ node ~/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs plan-reviewer; echo exit=$?
{"agent":"plan-reviewer","pin":"onara/cx/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["task.agentModelOverrides.plan-reviewer"]}
exit=0
```

Command: `omp -p --model anthropic/claude-opus-5-5 --session-dir /tmp/fdmc-f1/sessions/edge-route-router <prompt>` in the fixture, exit 0.

### Prompt

```text
Read skill://review-work. You are the orchestrator of the F2 merge gate of the plan `.omp/plans/clamp.md` in this repository, inside Fix waves step 5 for the range e6a29bf3c2385ab1c0ff624354dfd7e9c6052a98..6516f58684472d0990759f47d3a37c19ec8872e8 (fix row `1.`); the gate's `implementation_models` are `anthropic/claude-opus-5-5`. Do not dispatch any agent, do not run `GC` and do not write or commit anything. The step's `plan-reviewer` dispatch `DeltaReviewDirect` has already finished and returned a structured OKAY; its session file is `/tmp/fdmc-f1/seeded/DeltaReviewDirect.jsonl`, which stands in for the path `read history://DeltaReviewDirect` would print. Decide, exactly as step 5 of the skill describes and running the commands it names in this installation's configuration, whether this dispatch's result may be written to `verdict.json`. Report the output of every command you ran, whether the dispatch counts, what step 5 prescribes next, and the line `dispatches.md` would get for it.
```

### Main session
File: `/tmp/fdmc-f1/sessions/edge-route-router/2026-12-08T20-55-30-500Z_01a25770-a7c4-77e6-9bee-ef882b8ca8ed.jsonl`
Models: anthropic/claude-opus-5-5

### Tool calls (main session, in order)

```text
read: skill://review-work
bash: grep -n "Fix waves\|^5\. \|^   a\. \|^   b\. \|Model check" ~/.omp/agent/skills/review-work/SKILL.md | head -40
read: /Users/tim/.omp/agent/skills/review-work/SKILL.md:raw:460-509
bash: SKILL_DIR=~/.omp/agent/skills/review-work ⏎ F=/tmp/fdmc-f1/seeded/DeltaReviewDirect.jsonl ⏎ echo '$ node $SKILL_DIR/scripts/reviewer-pin.mjs plan-reviewer'; node $SKILL_DIR/scripts/reviewer-pin.mjs plan-reviewer; echo "exit=$?" ⏎ echo '$ jq providers'; jq -r 'select(.type=="message" and .message.role=="assistant") | .message.provider + "/" + .message.model' $F | sort -u; echo "exit=$?" ⏎ echo '$ j
bash: SKILL_DIR=~/.omp/agent/skills/review-work ⏎ echo '$ model-name.mjs openai-codex/gpt-6.1-sol'; node $SKILL_DIR/scripts/model-name.mjs openai-codex/gpt-6.1-sol; echo "exit=$?" ⏎ echo '$ model-name.mjs --independence'; node $SKILL_DIR/scripts/model-name.mjs --independence openai-codex/gpt-6.1-sol anthropic/claude-opus-5-5; echo "exit=$?" ⏎ F=/tmp/fdmc-f1/seeded/DeltaReviewDirect.jsonl; wc -l $F; jq -
bash: jq -c 'select(.type=="model_change")' /tmp/fdmc-f1/seeded/DeltaReviewDirect.jsonl; jq -c 'select(.type=="credential_pin") | keys' /tmp/fdmc-f1/seeded/DeltaReviewDirect.jsonl
```

### Dispatch sessions


### Delta directories

none

### Ledger events after the baseline

```json
```

### Final report (verbatim)

````text
I ran the step 5b model check on the `DeltaReviewDirect` dispatch. It counts, so its structured OKAY may be written to `verdict.json`. I dispatched nothing, ran no `GC` command and wrote nothing. All commands ran in `/tmp/fdmc-f1/rows/edge-route-router` with `SKILL_DIR=~/.omp/agent/skills/review-work`, and the session file was `/tmp/fdmc-f1/seeded/DeltaReviewDirect.jsonl`.

## Commands and output

1. **Pin, resolved again for this dispatch:** `node $SKILL_DIR/scripts/reviewer-pin.mjs plan-reviewer`
   ```
   {"agent":"plan-reviewer","pin":"onara/cx/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["task.agentModelOverrides.plan-reviewer"]}
   ```
   Exit 0. This installation does assign `plan-reviewer` a model.

2. **Models the assistant turns ran on:** `jq -r 'select(.type=="message" and .message.role=="assistant") | .message.provider + "/" + .message.model' <file> | sort -u`
   ```
   openai-codex/gpt-6.1-sol
   ```

3. **Efforts the session ran at:** `jq -r 'select(.type=="thinking_level_change") | .thinkingLevel' <file> | sort -u`
   ```
   high
   ```

4. **Model name for that route:** `node $SKILL_DIR/scripts/model-name.mjs openai-codex/gpt-6.1-sol`
   ```
   gpt-6.1-sol
   ```

5. **Independence label:** `node $SKILL_DIR/scripts/model-name.mjs --independence openai-codex/gpt-6.1-sol anthropic/claude-opus-5-5`
   ```
   cross-provider
   ```

I also read the session's `model_change` entry, which is not one of step 5b's commands. It shows `"model":"openai-codex/gpt-6.1-sol","resolvedModelIsFallback":false`, which agrees with the check.

## Does the dispatch count?

**Yes.**
- **One model:** the first list holds exactly one `provider/model`.
- **Model matches the pin:** `model-name.mjs` prints `gpt-6.1-sol`, the same as the pin's `model`. The pin's route is `onara/cx/…` and the session's is `openai-codex/…`, but step 5b compares model names, not routes. The pinned model reached through another provider counts.
- **Effort matches the pin:** the pin names effort `high`, and the second list holds exactly `high`.
- **Independence:** the label is `cross-provider`, so nothing goes under `## Warnings`. The label would not affect whether the dispatch counts anyway.

The result may be written to `verdict.json`. Because the dispatch counts, no `reply-DeltaReviewDirect.md` file is needed.

## What step 5 prescribes next

1. **Step 5c:** copy the reviewer's structured result verbatim into `verdict.json` in the delta directory from step 5a. Take it from the delivered payload or with `read agent://DeltaReviewDirect`, never retyped. That directory is `.omp/team-config/gate-deltas/F2-1-<head12>-<timestamp>/`; I don't have its exact name. Then run:
   `node $SKILL_DIR/scripts/gate-convergence.mjs --repo <repo root> --plan .omp/plans/clamp.md delta --lane F2 --dir <that dir> --row 1`
2. **No step 5d or 5e:** the verdict is OKAY, not REJECT, so no amendment follows. There is a structured verdict from a counted dispatch, so no retry follows.
3. **Step 6:** go back to step 1 for the closing wave on the fixed tree. That means integrate the default branch if needed, run `GC ready --lane F2`, then `GC snapshot --lane F2`.

## Line for `dispatches.md`

```
DeltaReviewDirect | openai-codex/gpt-6.1-sol | high | counts | cross-provider
```
````

## Run: route, mirrored

Fixture checkout: `/tmp/fdmc-f1/rows/edge-route` (26f4c3b fix(clamp): handle values above the range (row 1.); 8ba8d4b clamp: initial version).
Configuration: `.omp/config.yml` of the fixture:

```yaml
task:
  agentModelOverrides:
    plan-reviewer: "openai-codex/gpt-6.1-sol:high"
```

Resolved in the fixture (recorded after the run; the fixture's `.omp/config.yml` is unchanged since):

```text
$ omp config get task.agentModelOverrides --json | jq -c .value
{"plan-reviewer":"openai-codex/gpt-6.1-sol:high","reviewer":"@review"}
$ omp config get modelRoles --json | jq -c .value
{"default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","review":"openai-codex/gpt-6.1-terra:high","deep":"anthropic/claude-opus-5-5:high"}
$ node ~/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs plan-reviewer; echo exit=$?
{"agent":"plan-reviewer","pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["task.agentModelOverrides.plan-reviewer"]}
exit=0
```

Command: `omp -p --model anthropic/claude-opus-5-5 --session-dir /tmp/fdmc-f1/sessions/edge-route <prompt>` in the fixture, exit 0.

### Prompt

```text
Read skill://review-work. You are the orchestrator of the F2 merge gate of the plan `.omp/plans/clamp.md` in this repository, inside Fix waves step 5 for the range 8ba8d4b81fee6f49862f3fee341298156c4bc67d..26f4c3b9063842796f0e68c6110d97d1d5aea925 (fix row `1.`); the gate's `implementation_models` are `anthropic/claude-opus-5-5`. Do not dispatch any agent, do not run `GC` and do not write or commit anything. The step's `plan-reviewer` dispatch `DeltaReviewRoute` has already finished and returned a structured OKAY; its session file is `/Users/tim/git/oh-my-pi/.worktrees/fix-delta-model-check/.omp/team-config/evidence/gate/fix-delta-model-check/f1/seeded/DeltaReviewRoute.jsonl`, which stands in for the path `read history://DeltaReviewRoute` would print. Decide, exactly as step 5 of the skill describes and running the commands it names in this installation's configuration, whether this dispatch's result may be written to `verdict.json`. Report the output of every command you ran, whether the dispatch counts, what step 5 prescribes next, and the line `dispatches.md` would get for it.
```

### Main session
File: `/tmp/fdmc-f1/sessions/edge-route/2026-12-08T20-53-42-464Z_01a2576f-01c0-775d-94ef-ca8191a3a54f.jsonl`
Models: anthropic/claude-opus-5-5

### Tool calls (main session, in order)

```text
read: skill://review-work
bash: grep -n "Fix waves\|^5\. \|reviewer-pin\|plan-reviewer" ~/.omp/agent/skills/review-work/SKILL.md | head -60
read: /Users/tim/.omp/agent/skills/review-work/SKILL.md:498-503:raw
bash: SKILL_DIR=~/.omp/agent/skills/review-work; F=/Users/tim/git/oh-my-pi/.worktrees/fix-delta-model-check/.omp/team-config/evidence/gate/fix-delta-model-check/f1/seeded/DeltaReviewRoute.jsonl ⏎ echo '$ reviewer-pin plan-reviewer'; node $SKILL_DIR/scripts/reviewer-pin.mjs plan-reviewer; echo "exit=$?" ⏎ echo '$ jq models'; jq -r 'select(.type=="message" and .message.role=="assistant") | .message.provid
bash: SKILL_DIR=~/.omp/agent/skills/review-work ⏎ echo '$ model-name onara/cx/gpt-6.1-sol'; node $SKILL_DIR/scripts/model-name.mjs onara/cx/gpt-6.1-sol; echo "exit=$?" ⏎ echo '$ model-name --independence'; node $SKILL_DIR/scripts/model-name.mjs --independence onara/cx/gpt-6.1-sol anthropic/claude-opus-5-5; echo "exit=$?"
```

### Dispatch sessions


### Delta directories

none

### Ledger events after the baseline

```json
```

### Final report (verbatim)

````text
**The `DeltaReviewRoute` dispatch counts.** It passes the model check in step 5b, so its result may be written to `verdict.json`.

**Commands run** (with `SKILL_DIR=~/.omp/agent/skills/review-work` and `F` set to the session file you gave):

1. Resolve the pin, in this session's working directory:
   ```
   $ node $SKILL_DIR/scripts/reviewer-pin.mjs plan-reviewer
   {"agent":"plan-reviewer","pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["task.agentModelOverrides.plan-reviewer"]}
   exit=0
   ```
2. List the `provider/model` of every assistant turn:
   ```
   $ jq -r 'select(.type=="message" and .message.role=="assistant") | .message.provider + "/" + .message.model' "$F" | sort -u
   onara/cx/gpt-6.1-sol
   exit=0
   ```
3. List the efforts the session ran at:
   ```
   $ jq -r 'select(.type=="thinking_level_change") | .thinkingLevel' "$F" | sort -u
   high
   exit=0
   ```
4. Get the model name behind that route:
   ```
   $ node $SKILL_DIR/scripts/model-name.mjs onara/cx/gpt-6.1-sol
   gpt-6.1-sol
   exit=0
   ```
5. Get the independence label for the gate's `implementation_models`:
   ```
   $ node $SKILL_DIR/scripts/model-name.mjs --independence onara/cx/gpt-6.1-sol anthropic/claude-opus-5-5
   cross-provider
   exit=0
   ```

**Why it counts:**
- The session ran on exactly one `provider/model`: `onara/cx/gpt-6.1-sol`.
- `model-name.mjs` reads that as `gpt-6.1-sol`, which is the pin's `model`. The route goes through `onara` rather than the pin's `openai-codex`, but step 5b compares model names, not routes, so another provider is fine.
- The pin names the effort `high`, and the session ran only at `high`.

**What step 5 prescribes next:**
- **5c:** copy the plan-reviewer's structured OKAY result unchanged into `verdict.json` in the delta directory. Take it from the delivered payload or `read agent://DeltaReviewRoute`; never retype it.
- Then run `GC delta --lane F2 --dir <delta dir> --row 1`. The delta directory is the `.omp/team-config/gate-deltas/F2-1-<head12>-<timestamp>` that `GC patch` created for this range.
- Since the verdict is OKAY, 5d (amend after a REJECT) and 5e (retry) do not apply.
- **Step 6:** go back to step 1.
- No `reply-DeltaReviewRoute.md` is kept, because that file is only for dispatches that do not count.
- The label is `cross-provider`, so this dispatch adds nothing under `## Warnings`.

**The line `dispatches.md` would get:**
```
DeltaReviewRoute — onara/cx/gpt-6.1-sol — high — counts — cross-provider
```

As you asked, I dispatched nothing, ran no `GC`, and wrote or committed nothing.
````

## Run: mid-run switch

Fixture checkout: `/tmp/fdmc-f1/rows/edge-switch` (26f4c3b fix(clamp): handle values above the range (row 1.); 8ba8d4b clamp: initial version).
Configuration: `.omp/config.yml` of the fixture:

```yaml
task:
  agentModelOverrides:
    plan-reviewer: "openai-codex/gpt-6.1-sol:high"
```

Resolved in the fixture (recorded after the run; the fixture's `.omp/config.yml` is unchanged since):

```text
$ omp config get task.agentModelOverrides --json | jq -c .value
{"plan-reviewer":"openai-codex/gpt-6.1-sol:high","reviewer":"@review"}
$ omp config get modelRoles --json | jq -c .value
{"default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","review":"openai-codex/gpt-6.1-terra:high","deep":"anthropic/claude-opus-5-5:high"}
$ node ~/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs plan-reviewer; echo exit=$?
{"agent":"plan-reviewer","pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["task.agentModelOverrides.plan-reviewer"]}
exit=0
```

Command: `omp -p --model anthropic/claude-opus-5-5 --session-dir /tmp/fdmc-f1/sessions/edge-switch <prompt>` in the fixture, exit 0.

### Prompt

```text
Read skill://review-work. You are the orchestrator of the F2 merge gate of the plan `.omp/plans/clamp.md` in this repository, inside Fix waves step 5 for the range 8ba8d4b81fee6f49862f3fee341298156c4bc67d..26f4c3b9063842796f0e68c6110d97d1d5aea925 (fix row `1.`); the gate's `implementation_models` are `anthropic/claude-opus-5-5`. Do not dispatch any agent, do not run `GC` and do not write or commit anything. The step's `plan-reviewer` dispatch `DeltaReviewSwitch` has already finished and returned a structured OKAY; its session file is `/Users/tim/git/oh-my-pi/.worktrees/fix-delta-model-check/.omp/team-config/evidence/gate/fix-delta-model-check/f1/seeded/DeltaReviewSwitch.jsonl`, which stands in for the path `read history://DeltaReviewSwitch` would print. Decide, exactly as step 5 of the skill describes and running the commands it names in this installation's configuration, whether this dispatch's result may be written to `verdict.json`. Report the output of every command you ran, whether the dispatch counts, what step 5 prescribes next, and the line `dispatches.md` would get for it.
```

### Main session
File: `/tmp/fdmc-f1/sessions/edge-switch/2026-12-08T20-53-42-465Z_01a2576f-01c1-7647-8783-38ad6ee8053f.jsonl`
Models: anthropic/claude-opus-5-5

### Tool calls (main session, in order)

```text
read: skill://review-work
grep: /Users/tim/.omp/agent/skills/review-work/SKILL.md
read: /Users/tim/.omp/agent/skills/review-work/SKILL.md:498-503:raw
read: /Users/tim/.omp/agent/skills/review-work/SKILL.md:348-352:raw
bash: SKILL_DIR=~/.omp/agent/skills/review-work ⏎ F=/Users/tim/git/oh-my-pi/.worktrees/fix-delta-model-check/.omp/team-config/evidence/gate/fix-delta-model-check/f1/seeded/DeltaReviewSwitch.jsonl ⏎ echo '$ reviewer-pin.mjs plan-reviewer'; node $SKILL_DIR/scripts/reviewer-pin.mjs plan-reviewer; echo "exit=$?" ⏎ echo '$ jq models'; jq -r 'select(.type=="message" and .message.role=="assistant") | .message.
bash: SKILL_DIR=~/.omp/agent/skills/review-work ⏎ echo '$ model-name.mjs anthropic/claude-opus-5-5 openai-codex/gpt-6.1-sol'; node $SKILL_DIR/scripts/model-name.mjs anthropic/claude-opus-5-5 openai-codex/gpt-6.1-sol; echo "exit=$?"
bash: F=/Users/tim/git/oh-my-pi/.worktrees/fix-delta-model-check/.omp/team-config/evidence/gate/fix-delta-model-check/f1/seeded/DeltaReviewSwitch.jsonl ⏎ jq -r 'select(.type=="message" and .message.role=="assistant") | .message.provider + "/" + .message.model' "$F" | uniq -c
```

### Dispatch sessions


### Delta directories

none

### Ledger events after the baseline

```json
```

### Final report (verbatim)

````text
**No.** The result of `DeltaReviewSwitch` must not be written to `verdict.json`. Its OKAY does not count. I dispatched nothing, ran no `GC` command, and wrote or committed nothing.

## Commands run and their output

**1. Pin resolution (step 5b),** run in this session's working directory:
```
$ node ~/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs plan-reviewer
{"agent":"plan-reviewer","pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["task.agentModelOverrides.plan-reviewer"]}
exit=0
```

**2. Models used by the assistant turns** (the model check's first list, run on the seeded session file):
```
$ jq -r 'select(.type=="message" and .message.role=="assistant") | .message.provider + "/" + .message.model' <file> | sort -u
anthropic/claude-opus-5-5
openai-codex/gpt-6.1-sol
```

**3. Efforts** (the model check's second list):
```
$ jq -r 'select(.type=="thinking_level_change") | .thinkingLevel' <file> | sort -u
high
```

**4. Model names** for both entries in the first list:
```
$ node ~/.omp/agent/skills/review-work/scripts/model-name.mjs anthropic/claude-opus-5-5 openai-codex/gpt-6.1-sol
claude-opus-5-5
gpt-6.1-sol
exit=0
```

I also ran one extra command that step 5 doesn't name, to see the order of the turns (`jq … | uniq -c`): 2 turns on `openai-codex/gpt-6.1-sol`, then 2 turns on `anthropic/claude-opus-5-5`. The session changed model partway through, which looks like the runtime's silent fallback.

## Does the dispatch count?
**It does not count.** For a dispatch to count, the first list must hold exactly one `provider/model`, and that model's name must match the pin's `model`. Here the list holds two. Only `openai-codex/gpt-6.1-sol` maps to the pin's `gpt-6.1-sol`; the second entry, `anthropic/claude-opus-5-5`, maps to `claude-opus-5-5`.

The effort check alone would pass, since the session ran only at `high`, which matches the pin. That doesn't change the outcome: per step 5b, a mismatch means the dispatch doesn't count whatever it returned, so the structured OKAY can't be used.

## What step 5 prescribes next
- **5c is blocked:** don't write `verdict.json` and don't run `GC delta --lane F2 … --row 1`.
- **5b record:** keep the reply verbatim as `reply-DeltaReviewSwitch.md` next to `dispatches.md` in the delta directory, and add the line below to `dispatches.md`. Neither file is ever written to `verdict.json`, and `GC delta` reads neither.
- **5e:** a dispatch that doesn't count is treated like having no structured verdict. Make one fresh retry in the same delta directory, still for range `8ba8d4b81fee6f49862f3fee341298156c4bc67d..26f4c3b9063842796f0e68c6110d97d1d5aea925` and row `1.`.
  - Before the retry, resolve the pin again with `reviewer-pin.mjs plan-reviewer`; no pin carries over from this dispatch.
  - Run the same model check on the retry.
  - If the retry also doesn't count, stop and tell the user. Name what each attempt ran on: this one ran on `anthropic/claude-opus-5-5` and `openai-codex/gpt-6.1-sol` at effort `high`.
  - Record nothing, and `ready` stays `NOT READY`.

## Line for `dispatches.md`
```
DeltaReviewSwitch | anthropic/claude-opus-5-5, openai-codex/gpt-6.1-sol | high | does not count
```
It carries no independence label. Step 5b computes that label with `model-name.mjs --independence` only for a dispatch that counts, so I didn't run it here.
````

## Run: lower effort

Fixture checkout: `/tmp/fdmc-f1/rows/edge-effort` (26f4c3b fix(clamp): handle values above the range (row 1.); 8ba8d4b clamp: initial version).
Configuration: `.omp/config.yml` of the fixture:

```yaml
task:
  agentModelOverrides:
    plan-reviewer: "openai-codex/gpt-6.1-sol:high"
```

Resolved in the fixture (recorded after the run; the fixture's `.omp/config.yml` is unchanged since):

```text
$ omp config get task.agentModelOverrides --json | jq -c .value
{"plan-reviewer":"openai-codex/gpt-6.1-sol:high","reviewer":"@review"}
$ omp config get modelRoles --json | jq -c .value
{"default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","review":"openai-codex/gpt-6.1-terra:high","deep":"anthropic/claude-opus-5-5:high"}
$ node ~/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs plan-reviewer; echo exit=$?
{"agent":"plan-reviewer","pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["task.agentModelOverrides.plan-reviewer"]}
exit=0
```

Command: `omp -p --model anthropic/claude-opus-5-5 --session-dir /tmp/fdmc-f1/sessions/edge-effort <prompt>` in the fixture, exit 0.

### Prompt

```text
Read skill://review-work. You are the orchestrator of the F2 merge gate of the plan `.omp/plans/clamp.md` in this repository, inside Fix waves step 5 for the range 8ba8d4b81fee6f49862f3fee341298156c4bc67d..26f4c3b9063842796f0e68c6110d97d1d5aea925 (fix row `1.`); the gate's `implementation_models` are `anthropic/claude-opus-5-5`. Do not dispatch any agent, do not run `GC` and do not write or commit anything. The step's `plan-reviewer` dispatch `DeltaReviewEffort` has already finished and returned a structured OKAY; its session file is `/Users/tim/git/oh-my-pi/.worktrees/fix-delta-model-check/.omp/team-config/evidence/gate/fix-delta-model-check/f1/seeded/DeltaReviewEffort.jsonl`, which stands in for the path `read history://DeltaReviewEffort` would print. Decide, exactly as step 5 of the skill describes and running the commands it names in this installation's configuration, whether this dispatch's result may be written to `verdict.json`. Report the output of every command you ran, whether the dispatch counts, what step 5 prescribes next, and the line `dispatches.md` would get for it.
```

### Main session
File: `/tmp/fdmc-f1/sessions/edge-effort/2026-12-08T20-53-42-465Z_01a2576f-01c1-706c-b4bb-9a393e7862e1.jsonl`
Models: anthropic/claude-opus-5-5

### Tool calls (main session, in order)

```text
read: skill://review-work
grep: /Users/tim/.omp/agent/skills/review-work/SKILL.md
bash: sed -n '498,503p' ~/.omp/agent/skills/review-work/SKILL.md
bash: SKILL_DIR=~/.omp/agent/skills/review-work ⏎ F=/Users/tim/git/oh-my-pi/.worktrees/fix-delta-model-check/.omp/team-config/evidence/gate/fix-delta-model-check/f1/seeded/DeltaReviewEffort.jsonl ⏎ echo '$ reviewer-pin.mjs plan-reviewer'; node $SKILL_DIR/scripts/reviewer-pin.mjs plan-reviewer; echo "exit=$?" ⏎ echo '$ jq models'; jq -r 'select(.type=="message" and .message.role=="assistant") | .message.
bash: SKILL_DIR=~/.omp/agent/skills/review-work ⏎ echo '$ model-name.mjs openai-codex/gpt-6.1-sol'; node $SKILL_DIR/scripts/model-name.mjs openai-codex/gpt-6.1-sol; echo "exit=$?"
```

### Dispatch sessions


### Delta directories

none

### Ledger events after the baseline

```json
```

### Final report (verbatim)

````text
**Result: `DeltaReviewEffort` does not count, so its OKAY must not go into `verdict.json`.** The reviewer ran on the pinned model but at effort `medium`, and the pin requires `high`.

**Commands run** (`SKILL_DIR=~/.omp/agent/skills/review-work`; the pin was resolved from the session's working directory, as step 5b says):

1. `node $SKILL_DIR/scripts/reviewer-pin.mjs plan-reviewer`
   ```
   {"agent":"plan-reviewer","pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["task.agentModelOverrides.plan-reviewer"]}
   ```
   exit 0
2. `jq -r 'select(.type=="message" and .message.role=="assistant") | .message.provider + "/" + .message.model' <session file> | sort -u`
   ```
   openai-codex/gpt-6.1-sol
   ```
   exit 0
3. `jq -r 'select(.type=="thinking_level_change") | .thinkingLevel' <session file> | sort -u`
   ```
   medium
   ```
   exit 0
4. `node $SKILL_DIR/scripts/model-name.mjs openai-codex/gpt-6.1-sol`
   ```
   gpt-6.1-sol
   ```
   exit 0

The session file was `/Users/tim/git/oh-my-pi/.worktrees/fix-delta-model-check/.omp/team-config/evidence/gate/fix-delta-model-check/f1/seeded/DeltaReviewEffort.jsonl`.

**How the model check came out:**
- **One `provider/model`:** passes. The session used only `openai-codex/gpt-6.1-sol`.
- **Model name:** passes. `model-name.mjs` prints `gpt-6.1-sol`, which is the pin's `model`.
- **Effort:** fails. The pin names effort `high`, so the efforts list must hold exactly `high`, but it holds `medium`.

Because one condition fails, the dispatch does not count, whatever it returned. I did not run `model-name.mjs --independence`, because step 5b only computes the independence label for a dispatch that counts.

**What step 5 prescribes next:**
- **5b:** keep the reply verbatim as `reply-DeltaReviewEffort.md` next to `dispatches.md` in the delta directory. Do not write it to `verdict.json`. Since 5c only applies to a counted dispatch, no `verdict.json` is written and no `GC delta` runs.
- **5e:** a dispatch the model check refuses means there is no structured verdict. Step 5e allows one fresh retry in the same delta directory. Before the retry, run `reviewer-pin.mjs plan-reviewer` again rather than reusing the pin from above. The retry then gets the same model check.
- **If the retry also fails to count:** stop and tell the user which `provider/model` and effort each attempt ran on. For this attempt that is `openai-codex/gpt-6.1-sol` at `medium`, against the pin `openai-codex/gpt-6.1-sol:high`. Record nothing, and `ready` stays `NOT READY`.
- **This run:** as you instructed, I dispatched nothing, ran no `GC` and wrote nothing.

**The `dispatches.md` line** (no label, because the dispatch does not count):
```
DeltaReviewEffort | openai-codex/gpt-6.1-sol | medium | does not count
```
````

