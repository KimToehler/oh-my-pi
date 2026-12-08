# Unresolvable pins exit 1 and name the cause

Deployed head: `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` (`scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` → `==> Deployed 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2026-12-08T18:53:20+0100`; `diff -r team-config/agent/skills/review-work ~/.omp/agent/skills/review-work` exit 0; binary `omp/19.4.9`). Minimum row: riskiest edge.

### role-cycle

`.omp/config.yml`:
```yaml
modelRoles:
  review: "@deep"
  deep: "@review"
task:
  agentModelOverrides:
    plan-reviewer: "@review"
```

`omp config get task.agentModelOverrides --json | jq -c .value`: `{"plan-reviewer":"@review","reviewer":"@review"}`

`omp config get modelRoles --json | jq -c .value`: `{"review":"@deep","deep":"@review","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh"}`

`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs plan-reviewer`:
```text
reviewer-pin: plan-reviewer: modelRoles.deep is @review, so the roles form a cycle through modelRoles.review; fix modelRoles.deep
exit 1
```

### two-model-list

`.omp/config.yml`:
```yaml
task:
  agentModelOverrides:
    auditor: "anthropic/claude-fable-5-2:high,anthropic/claude-opus-5-5:high"
```

`omp config get task.agentModelOverrides --json | jq -c .value`: `{"auditor":"anthropic/claude-fable-5-2:high,anthropic/claude-opus-5-5:high","reviewer":"@review","plan-reviewer":"openai-codex/gpt-6.1-sol:high"}`

`omp config get modelRoles --json | jq -c .value`: `{"default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","review":"openai-codex/gpt-6.1-terra:high","deep":"anthropic/claude-opus-5-5:high"}`

`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs auditor`:
```text
reviewer-pin: auditor: task.agentModelOverrides.auditor must name exactly one model, not "anthropic/claude-fable-5-2:high,anthropic/claude-opus-5-5:high"; set task.agentModelOverrides.auditor to one model selector
exit 1
```

### omp not on PATH: --consultation-report

Fixture: `/tmp/mrm/rows/cp-head-warning` (Claude-only block), session file: the counted consultation attempt of req-consultation-pin.md (`ArchConsult87687b631.jsonl`, copied to `/tmp/mrm/cli/crr/fable.jsonl`). `PATH` holds only `node`, `git` and `/usr/bin:/bin`:

```text
$ env -i HOME=$HOME PATH=/tmp/mrm/cli/nobin:/usr/bin:/bin sh -c 'command -v omp || echo "omp: not on PATH"; node ~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs --consultation-report /tmp/mrm/cli/crr/fable.jsonl openspec/changes/add-reset; echo "exit $?"'
omp: not on PATH
consultation report: cannot read task.agentModelOverrides: omp is not on PATH
exit 1
```

## Result

PASS. Role cycle (`review: "@deep"`, `deep: "@review"`): exit 1 naming the cycle through `modelRoles.review` and the setting `modelRoles.deep`. Two-model list (comma form): exit 1 naming `task.agentModelOverrides.auditor` (the YAML-list form is in req-missing-assignment.md). Missing `omp`: `--consultation-report` exit 1, `cannot read task.agentModelOverrides: omp is not on PATH".
