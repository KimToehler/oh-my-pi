# Missing assignment names its setting: deployed CLI per scenario

Deployed head: `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` (`scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` → `==> Deployed 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2026-12-08T18:53:20+0100`; `diff -r team-config/agent/skills/review-work ~/.omp/agent/skills/review-work` exit 0; binary `omp/19.4.9`). Requirement: reviewer-model-pins / A missing assignment names its setting. Same setup as req-pin-resolution.md.

### bundled-definition-only

`.omp/config.yml`:
```yaml
task:
  agentModelOverrides:
    plan-reviewer: null
```

`omp config get task.agentModelOverrides --json | jq -c .value`: `{"plan-reviewer":null,"reviewer":"@review"}`

`omp config get modelRoles --json | jq -c .value`: `{"default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","review":"openai-codex/gpt-6.1-terra:high","deep":"anthropic/claude-opus-5-5:high"}`

`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs plan-reviewer`:
```text
reviewer-pin: plan-reviewer: plan-reviewer has no model: neither task.agentModelOverrides.plan-reviewer nor a model line in /Users/tim/.omp/agent/agents/plan-reviewer.md; set task.agentModelOverrides.plan-reviewer
exit 1
```

### unset-role

`.omp/config.yml`:
```yaml
task:
  agentModelOverrides:
    blocker-verifier: "@verify"
```

`omp config get task.agentModelOverrides --json | jq -c .value`: `{"blocker-verifier":"@verify","reviewer":"@review","plan-reviewer":"openai-codex/gpt-6.1-sol:high"}`

`omp config get modelRoles --json | jq -c .value`: `{"default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","review":"openai-codex/gpt-6.1-terra:high","deep":"anthropic/claude-opus-5-5:high"}`

`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs blocker-verifier`:
```text
reviewer-pin: blocker-verifier: modelRoles.verify is not set, but task.agentModelOverrides.blocker-verifier is @verify; set modelRoles.verify
exit 1
```

### more-than-one-model

`.omp/config.yml`:
```yaml
task:
  agentModelOverrides:
    auditor: [anthropic/claude-fable-5-2:high, anthropic/claude-opus-5-5:high]
```

`omp config get task.agentModelOverrides --json | jq -c .value`: `{"auditor":["anthropic/claude-fable-5-2:high","anthropic/claude-opus-5-5:high"],"reviewer":"@review","plan-reviewer":"openai-codex/gpt-6.1-sol:high"}`

`omp config get modelRoles --json | jq -c .value`: `{"default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","review":"openai-codex/gpt-6.1-terra:high","deep":"anthropic/claude-opus-5-5:high"}`

`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs auditor`:
```text
reviewer-pin: auditor: task.agentModelOverrides.auditor must name exactly one model, not ["anthropic/claude-fable-5-2:high","anthropic/claude-opus-5-5:high"]; set task.agentModelOverrides.auditor to one model selector
exit 1
```

## Result

PASS. Bundled definition only (`plan-reviewer`: no override, no deployed `plan-reviewer.md`; the runtime would fall back to its bundled definition): exit 1 naming `task.agentModelOverrides.plan-reviewer`. Unset role `@verify`: exit 1 naming `modelRoles.verify`. More than one model (a YAML list): exit 1 naming `task.agentModelOverrides.auditor`. Each prints one stderr line and nothing on stdout.
