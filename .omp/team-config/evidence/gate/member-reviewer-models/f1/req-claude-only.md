# README Claude-only block resolved by the deployed CLI

Deployed head: `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` (`scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` → `==> Deployed 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2026-12-08T18:53:20+0100`; `diff -r team-config/agent/skills/review-work ~/.omp/agent/skills/review-work` exit 0; binary `omp/19.4.9`). Requirement: reviewer-model-pins / Members signed in only to Anthropic (documented configuration). The `.omp/config.yml` below is the yaml block of team-config/README.md "Members signed in only to Anthropic" at the deployed head, byte for byte (`diff <(awk ... README block) .omp/config.yml`: exit 0).

### claude-only

`.omp/config.yml`:
```yaml
modelRoles:
  review: anthropic/claude-fable-5-2:high
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: "@review"
```

`omp config get task.agentModelOverrides --json | jq -c .value`: `{"plan-reviewer":"@review","blocker-verifier":"@review:medium","auditor":"@review","reviewer":"@review"}`

`omp config get modelRoles --json | jq -c .value`: `{"review":"anthropic/claude-fable-5-2:high","default":"anthropic/claude-opus-5-5:high","slow":"anthropic/claude-opus-5-5:xhigh","plan":"anthropic/claude-opus-5-5:xhigh","task":"anthropic/claude-sonnet-5-5:medium","smol":"openai-codex/gpt-6-luna:low","tiny":"anthropic/claude-haiku-5-5","commit":"anthropic/claude-haiku-5-5","judge":"anthropic/claude-haiku-5-5","advisor":"openai-codex/gpt-6.1-terra:medium","oracle":"openai-codex/gpt-6.1-sol:xhigh","deep":"anthropic/claude-opus-5-5:high"}`

`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs plan-reviewer`:
```text
{"agent":"plan-reviewer","pin":"anthropic/claude-fable-5-2:high","model":"claude-fable-5-2","effort":"high","source":["task.agentModelOverrides.plan-reviewer","modelRoles.review"]}
exit 0
```
`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs blocker-verifier`:
```text
{"agent":"blocker-verifier","pin":"anthropic/claude-fable-5-2:medium","model":"claude-fable-5-2","effort":"medium","source":["task.agentModelOverrides.blocker-verifier","modelRoles.review"]}
exit 0
```
`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs architecture-oracle`:
```text
{"agent":"architecture-oracle","pin":"anthropic/claude-fable-5-2:high","model":"claude-fable-5-2","effort":"high","source":["/Users/tim/.omp/agent/agents/architecture-oracle.md"]}
exit 0
```
`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs auditor`:
```text
{"agent":"auditor","pin":"anthropic/claude-fable-5-2:high","model":"claude-fable-5-2","effort":"high","source":["task.agentModelOverrides.auditor","modelRoles.review"]}
exit 0
```

## Result

PASS. All four gate agents resolve to `anthropic/claude-fable-5-2`: plan-reviewer and auditor at `high` through `modelRoles.review`, blocker-verifier at `medium` through `@review:medium`, architecture-oracle from its deployed definition.
