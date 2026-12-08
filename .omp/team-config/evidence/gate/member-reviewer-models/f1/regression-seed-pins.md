# Seed-shaped configuration resolves to main's pins

Deployed head: `2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` (`scripts/deploy-local.sh 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31` → `==> Deployed 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2ac5ba1f5c1e0f5c8f2dc4511b9b9748897f2d31 2026-12-08T18:53:20+0100`; `diff -r team-config/agent/skills/review-work ~/.omp/agent/skills/review-work` exit 0; binary `omp/19.4.9`). Minimum row: regression. The member's own configuration in the main checkout, no fixture overlay.

cwd: `/Users/tim/git/oh-my-pi` (main checkout, HEAD `7bbf089f73`), no `.omp/config.yml` override for these keys: `none`

`omp config get task.agentModelOverrides --json | jq -c .value`: `{"reviewer":"@review","plan-reviewer":"openai-codex/gpt-6.1-sol:high"}`

main's lookup (override, else the deployed definition's model line; `git diff --quiet main 2ac5ba1f5c -- team-config/agent/agents` exit 0):
```text
blocker-verifier: model: openai-codex/gpt-6.1-sol:medium
architecture-oracle: model: anthropic/claude-fable-5-2:high
auditor: model: openai-codex/gpt-6.1-sol:high
```
`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs plan-reviewer`:
```text
{"agent":"plan-reviewer","pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["task.agentModelOverrides.plan-reviewer"]}
exit 0
```
`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs blocker-verifier`:
```text
{"agent":"blocker-verifier","pin":"openai-codex/gpt-6.1-sol:medium","model":"gpt-6.1-sol","effort":"medium","source":["/Users/tim/.omp/agent/agents/blocker-verifier.md"]}
exit 0
```
`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs architecture-oracle`:
```text
{"agent":"architecture-oracle","pin":"anthropic/claude-fable-5-2:high","model":"claude-fable-5-2","effort":"high","source":["/Users/tim/.omp/agent/agents/architecture-oracle.md"]}
exit 0
```
`node /Users/tim/.omp/agent/skills/review-work/scripts/reviewer-pin.mjs auditor`:
```text
{"agent":"auditor","pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["/Users/tim/.omp/agent/agents/auditor.md"]}
exit 0
```

## Result

PASS. The deployed resolver prints the pins `main`'s lookup (override, else definition) gives: `plan-reviewer` from the member's override `openai-codex/gpt-6.1-sol:high`; `blocker-verifier` `openai-codex/gpt-6.1-sol:medium`, `architecture-oracle` `anthropic/claude-fable-5-2:high` and `auditor` `openai-codex/gpt-6.1-sol:high` from their definitions, which the head leaves unchanged.
