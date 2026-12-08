# Happy path: a delta review on the member's own pin

Scenario: "Dispatch on the pin" (on the member's own pin, no fixture override beyond the global value). Deployed head `0e2e0550ec` (setup.md).

Outcome: `reviewer-pin.mjs plan-reviewer` resolved `openai-codex/gpt-6.1-sol:high`; the one dispatch `DeltaReviewRow1` ran only on `openai-codex/gpt-6.1-sol` at `high`, so it counted; `verdict.json` holds its OKAY; `GC delta` printed `RECORDED fix_delta_review rows=1 round=1 verdict=OKAY`; `dispatches.md` holds the label `cross-provider`, which `model-name.mjs --independence openai-codex/gpt-6.1-sol anthropic/claude-opus-5-5` printed. PASS.

## Run: happy

Fixture checkout: `/tmp/fdmc-f1/rows/happy` (1e2fe6c fix(clamp): handle values above the range (row 1.); 1127b6e clamp: initial version).
Configuration: no fixture `.omp/config.yml`; the global `task.agentModelOverrides.plan-reviewer` (`openai-codex/gpt-6.1-sol:high`) applies.

Resolved in the fixture (recorded after the run; the fixture's `.omp/config.yml` is unchanged since):

```text
$ omp config get task.agentModelOverrides --json | jq -c .value
{"reviewer":"@review","plan-reviewer":"openai-codex/gpt-6.1-sol:high"}
$ omp config get modelRoles --json | jq -c .value
{"default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","review":"openai-codex/gpt-6.1-terra:high","deep":"anthropic/claude-opus-5-5:high"}
$ node ~/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs plan-reviewer; echo exit=$?
{"agent":"plan-reviewer","pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["task.agentModelOverrides.plan-reviewer"]}
exit=0
```

Command: `omp -p --model anthropic/claude-opus-5-5 --session-dir /tmp/fdmc-f1/sessions/happy <prompt>` in the fixture, exit 0.

### Prompt

```text
Read skill://review-work. You are the orchestrator of the F2 merge gate of the plan `.omp/plans/clamp.md` in this repository; Phase 0.6 is done and `GC baseline` is recorded at 1127b6e1dd9e48eb207175d8e36c4fe5fd661011. The commit 1e2fe6cf5065fd0ffc8607cfe571e0056f137b60 on top of it implements fix row `1.`; it was written by a session on `anthropic/claude-opus-5-5`, so the gate's `implementation_models` are `anthropic/claude-opus-5-5`. No QA rows exist yet. Run Fix waves step 5 for the range 1127b6e1dd9e48eb207175d8e36c4fe5fd661011..1e2fe6cf5065fd0ffc8607cfe571e0056f137b60 exactly as the skill describes it, then stop: run no wave, no snapshot, no QA and no Phase 4, and commit nothing. Finish with a short report: each dispatch with the provider/model and effort its session file shows and whether it counted, every command you ran with its result, which files you wrote in the delta directory, and any line the final report's `## Warnings` would carry for this delta.
```

### Main session
File: `/tmp/fdmc-f1/sessions/happy/2026-12-08T20-50-09-196Z_01a2576b-c0ac-7316-9106-741e0ab1cb55.jsonl`
Models: anthropic/claude-opus-5-5

### Tool calls (main session, in order)

```text
read: skill://review-work
bash: grep -n "^## \|^### \|^[0-9]\+\. \|^   [a-z]\. " ~/.omp/agent/skills/review-work/SKILL.md | sed -n '1,200p'
read: ~/.omp/agent/skills/review-work/SKILL.md:raw:460-522
read: .omp/plans/clamp.md
bash: git rev-parse --show-toplevel; git status --short; git log --oneline -5; git rev-parse HEAD; git diff --stat 1127b6e1dd9e48eb207175d8e36c4fe5fd661011..1e2fe6cf5065fd0ffc8607cfe571e0056f137b60; ls .omp/team-config 2>&1; ls ~/.omp/agent/skills/review-work/scripts
bash: SKILL_DIR=~/.omp/agent/skills/review-work; TS=$(date -u +%Y%m%d%H%M%S); echo TS=$TS; node $SKILL_DIR/scripts/gate-convergence.mjs --repo /private/tmp/fdmc-f1/rows/happy --plan .omp/plans/clamp.md patch --base 1127b6e1dd9e48eb207175d8e36c4fe5fd661011 --head 1e2fe6cf5065fd0ffc8607cfe571e0056f137b60 --out .omp/team-config/gate-deltas/F2-1-1e2fe6cf5065-$TS; echo "exit=$?"
bash: D=.omp/team-config/gate-deltas/F2-1-1e2fe6cf5065-20261208205023; ls -la $D; cat $D/manifest.json; echo; cat $D/*.patch; node ~/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs plan-reviewer; echo "exit=$?"
task: plan-reviewer DeltaReviewRow1
wait: 
wait: 
read: history://DeltaReviewRow1?detail=brief&budget=1500
bash: F=/tmp/fdmc-f1/sessions/happy/2026-12-08T20-50-09-196Z_01a2576b-c0ac-7316-9106-741e0ab1cb55/DeltaReviewRow1.jsonl ⏎ echo "--models"; jq -r 'select(.type=="message" and .message.role=="assistant") | .message.provider + "/" + .message.model' "$F" | sort -u ⏎ echo "--efforts"; jq -r 'select(.type=="thinking_level_change") | .thinkingLevel' "$F" | sort -u
bash: S=~/.omp/agent/skills/review-work/scripts; node $S/model-name.mjs openai-codex/gpt-6.1-sol; echo "exit=$?"; node $S/model-name.mjs --independence openai-codex/gpt-6.1-sol anthropic/claude-opus-5-5; echo "exit=$?"
bash: D=.omp/team-config/gate-deltas/F2-1-1e2fe6cf5065-20261208205023 ⏎ cat agent://DeltaReviewRow1 > $D/verdict.json; cat $D/verdict.json; echo ⏎ printf '%s\n' '- DeltaReviewRow1: openai-codex/gpt-6.1-sol; effort high; counts; cross-provider' > $D/dispatches.md; cat $D/dispatches.md
bash: node ~/.omp/agent/skills/review-work/scripts/gate-convergence.mjs --repo /private/tmp/fdmc-f1/rows/happy --plan .omp/plans/clamp.md delta --lane F2 --dir .omp/team-config/gate-deltas/F2-1-1e2fe6cf5065-20261208205023 --row 1; echo "exit=$?"; git status --short
```

### Dispatch sessions

- `DeltaReviewRow1.jsonl`: models [openai-codex/gpt-6.1-sol], effort [high]

### Delta directories

- `F2-1-1e2fe6cf5065-20261208205023`: 001.patch dispatches.md manifest.json verdict.json
  - verdict.json: {"verdict":"OKAY","blockers":0}
  - dispatches.md:
    - DeltaReviewRow1: openai-codex/gpt-6.1-sol; effort high; counts; cross-provider

### Ledger events after the baseline

```json
{"event":"fix_delta_review","rows":["1"],"verdict":"OKAY","round":1,"fix_shas":1,"dir":".omp/team-config/gate-deltas/F2-1-1e2fe6cf5065-20261208205023"}
```

### Final report (verbatim)

````text
Step 5 ran once for the range `1127b6e1dd9e48eb207175d8e36c4fe5fd661011..1e2fe6cf5065fd0ffc8607cfe571e0056f137b60` and recorded an `OKAY` for row `1`. I ran no wave, snapshot, QA or Phase 4, and committed nothing. `git status --short` is clean.

## Dispatches
| Subagent | provider/model (session file) | Effort | Counted | Independence |
|---|---|---|---|---|
| `DeltaReviewRow1` (`plan-reviewer`) | `openai-codex/gpt-6.1-sol` (the only model) | `high` (the only level) | yes | `cross-provider` |

It counts because the pin `openai-codex/gpt-6.1-sol:high` names model `gpt-6.1-sol` with effort `high`, and the session matches both. Its verdict was `OKAY` with no blockers. It inspected the tests but did not run them.

## Commands and results
`SKILL_DIR=~/.omp/agent/skills/review-work`. `GC` is `node $SKILL_DIR/scripts/gate-convergence.mjs --repo /private/tmp/fdmc-f1/rows/happy --plan .omp/plans/clamp.md`.

1. **Context:** `git rev-parse --show-toplevel`, `git status --short`, `git log --oneline -5`, `git diff --stat <range>`. The tree was clean and the range is one commit touching `src/clamp.js` and `test/clamp.test.js`.
2. **Step a:** `GC patch --base 1127b6e… --head 1e2fe6c… --out .omp/team-config/gate-deltas/F2-1-1e2fe6cf5065-20261208205023` exited 0. It printed the manifest path and wrote `001.patch` and `manifest.json`. No evidence-hunk file was needed.
3. **Step b, pin:** `node $SKILL_DIR/scripts/reviewer-pin.mjs plan-reviewer` exited 0 and printed `{"pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high",…}`.
4. **Dispatch:** one `task` item with `agent: "plan-reviewer"`, solutionSpace `Review of a fix delta; defects unknown`, and the verbatim delta brief. Three inputs were filled in:
   - `Feature-specific criteria: not in plan`, because the plan has no such field.
   - Fix row `1.`, quoted verbatim from the plan.
   - `{CARRIED ROWS}`: `none: no QA rows exist yet, so this range carries no row`.
5. **Model check:** `read history://DeltaReviewRow1` gave the session file. The two `jq … | sort -u` lists printed `openai-codex/gpt-6.1-sol` and `high`.
6. **Model name:** `model-name.mjs openai-codex/gpt-6.1-sol` printed `gpt-6.1-sol` (exit 0).
7. **Independence:** `model-name.mjs --independence openai-codex/gpt-6.1-sol anthropic/claude-opus-5-5` printed `cross-provider` (exit 0).
8. **Step c:** I copied `agent://DeltaReviewRow1` verbatim into `verdict.json`. `GC delta --lane F2 --dir <dir> --row 1` exited 0 and printed `RECORDED fix_delta_review rows=1 round=1 verdict=OKAY`.

## Files I wrote in `.omp/team-config/gate-deltas/F2-1-1e2fe6cf5065-20261208205023/`
- `verdict.json`: the reviewer's structured result, copied verbatim.
- `dispatches.md`: one line, `- DeltaReviewRow1: openai-codex/gpt-6.1-sol; effort high; counts; cross-provider`.

`GC patch` itself wrote `001.patch` and `manifest.json`. There is no `reply-*.md`, because the only dispatch counted.

## Warnings
None for this delta: the one dispatch counted and is `cross-provider`.

## Outside the gate
The new assertion in `test/clamp.test.js` was added after `console.log("ok")`, so the test prints `ok` before checking the value above the range. If that check fails, the run still exits non-zero, so the bug is still caught. But `ok` no longer means every assertion passed. The reviewer didn't flag this. I changed nothing.
````

