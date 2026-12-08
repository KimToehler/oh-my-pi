# F1 row 1: happy-deploy

Head e9f83c9dbb. `OMP_BIN_DIR=/tmp/f1/bin scripts/deploy-local.sh feat/install-model-checks` (real deploy: builds in `.worktrees/omp-deploy`, syncs `~/.omp/agent` and every profile with a manifest). Hand runs: `node <dir>/skills/review-work/scripts/reviewer-pin.mjs <agent>` in an empty working directory, `PI_CODING_AGENT_DIR=<dir>`, `OMP_PROFILE`/`PI_PROFILE` unset, `/tmp/f1/bin` first on `PATH` (the binary this deploy built).

## Live binary hashes before and after
```
4027959cc25775f5fa93303e55c0d25ef3a6b38f6ea19d4a04ed9d523da9ce1c  ~/.local/bin/omp
49fc0b11d1a186f60e0249d8a80b081451a5b22328e8f086928ddaf52fd4af62  ~/.local/bin/omp.deployed
4027959cc25775f5fa93303e55c0d25ef3a6b38f6ea19d4a04ed9d523da9ce1c  ~/.local/bin/omp
49fc0b11d1a186f60e0249d8a80b081451a5b22328e8f086928ddaf52fd4af62  ~/.local/bin/omp.deployed
```
- PASS: deploy exit 0
- PASS: live ~/.local/bin/omp and omp.deployed unchanged

Scratch binary: `/tmp/f1/bin/omp --version` → `omp/19.4.9`

## Team config blocks of the deploy (file lists elided)
```
Team config → ~/.omp/agent
  updated (2): …
Team config → ~/.omp/profiles/prp/agent
  updated (2): …
```
- PASS: deploy synced at least ~/.omp/agent

## ~/.omp/agent
Hand runs:
```
$ reviewer-pin.mjs plan-reviewer → exit 0
{"agent":"plan-reviewer","pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["task.agentModelOverrides.plan-reviewer"]}
$ reviewer-pin.mjs blocker-verifier → exit 0
{"agent":"blocker-verifier","pin":"openai-codex/gpt-6.1-sol:medium","model":"gpt-6.1-sol","effort":"medium","source":["/Users/tim/.omp/agent/agents/blocker-verifier.md"]}
$ reviewer-pin.mjs architecture-oracle → exit 0
{"agent":"architecture-oracle","pin":"anthropic/claude-fable-5-2:high","model":"claude-fable-5-2","effort":"high","source":["/Users/tim/.omp/agent/agents/architecture-oracle.md"]}
$ reviewer-pin.mjs auditor → exit 0
{"agent":"auditor","pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["/Users/tim/.omp/agent/agents/auditor.md"]}
```
Deploy warnings: none
- PASS: ~/.omp/agent: deploy warnings equal the hand-run failures (0 vs 0)

## ~/.omp/profiles/prp/agent
Hand runs:
```
$ reviewer-pin.mjs plan-reviewer → exit 0
{"agent":"plan-reviewer","pin":"onara/cx/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["task.agentModelOverrides.plan-reviewer"]}
$ reviewer-pin.mjs blocker-verifier → exit 0
{"agent":"blocker-verifier","pin":"openai-codex/gpt-6.1-sol:medium","model":"gpt-6.1-sol","effort":"medium","source":["/Users/tim/.omp/profiles/prp/agent/agents/blocker-verifier.md"]}
$ reviewer-pin.mjs architecture-oracle → exit 0
{"agent":"architecture-oracle","pin":"anthropic/claude-fable-5-2:high","model":"claude-fable-5-2","effort":"high","source":["/Users/tim/.omp/profiles/prp/agent/agents/architecture-oracle.md"]}
$ reviewer-pin.mjs auditor → exit 0
{"agent":"auditor","pin":"openai-codex/gpt-6.1-sol:high","model":"gpt-6.1-sol","effort":"high","source":["/Users/tim/.omp/profiles/prp/agent/agents/auditor.md"]}
```
Deploy warnings: none
- PASS: ~/.omp/profiles/prp/agent: deploy warnings equal the hand-run failures (0 vs 0)
