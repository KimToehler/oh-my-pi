# Pin resolution: deployed CLI per scenario

Deployed head: `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` (`scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` → `==> Deployed 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2026-12-08T18:53:20+0100`; `diff -r team-config/agent/skills/review-work ~/.omp/agent/skills/review-work` exit 0; binary `omp/19.4.9`). Requirement: reviewer-model-pins / A gate agent's pin comes from the member's configuration. Each case runs in its own empty git directory under `/tmp/mrm/cli/`; the project `.omp/config.yml` merges over the member's `~/.omp/agent/config.yml` (a `null` entry removes the member's override).

### override-through-role

`.omp/config.yml`:
```yaml
task:
  agentModelOverrides:
    auditor: "@review"
modelRoles:
  review: anthropic/claude-fable-5-2:high
```

`omp config get task.agentModelOverrides --json | jq -c .value`: `{"auditor":"@review","reviewer":"@review","plan-reviewer":"openai-codex/gpt-6.1-sol:high"}`

`omp config get modelRoles --json | jq -c .value`: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs auditor`:
```text
{"agent":"auditor","pin":"anthropic/claude-fable-5-2:high","model":"claude-fable-5-2","effort":"high","source":["task.agentModelOverrides.auditor","modelRoles.review"]}
exit 0
```

### level-on-alias

`.omp/config.yml`:
```yaml
task:
  agentModelOverrides:
    blocker-verifier: "@review:medium"
modelRoles:
  review: anthropic/claude-fable-5-2:high
```

`omp config get task.agentModelOverrides --json | jq -c .value`: `{"blocker-verifier":"@review:medium","reviewer":"@review","plan-reviewer":"openai-codex/gpt-6.1-sol:high"}`

`omp config get modelRoles --json | jq -c .value`: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs blocker-verifier`:
```text
{"agent":"blocker-verifier","pin":"anthropic/claude-fable-5-2:medium","model":"claude-fable-5-2","effort":"medium","source":["task.agentModelOverrides.blocker-verifier","modelRoles.review"]}
exit 0
```

### definition-without-override

`.omp/config.yml`:
```yaml
task:
  agentModelOverrides:
    auditor: null
```

`omp config get task.agentModelOverrides --json | jq -c .value`: `{"auditor":null,"reviewer":"@review","plan-reviewer":"openai-codex/gpt-6.1-sol:high"}`

`omp config get modelRoles --json | jq -c .value`: `{"default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","review":"openai-codex/gpt-6.1-terra:high","deep":"anthropic/claude-opus-5-5:high"}`

`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs auditor`:
```text
{"agent":"auditor","pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["/Users/tim/.omp/agent/agents/auditor.md"]}
exit 0
```

## Result

PASS. Override through a role: `auditor` → `anthropic/claude-fable-5-2:high` via `task.agentModelOverrides.auditor -> modelRoles.review`. Level on the alias: `@review:medium` → `anthropic/claude-fable-5-2:medium` (the alias's level replaces the role's `high`). Definition without an override: `auditor` → `openai-codex/gpt-6.1-sol:high` from the deployed `auditor.md`.
