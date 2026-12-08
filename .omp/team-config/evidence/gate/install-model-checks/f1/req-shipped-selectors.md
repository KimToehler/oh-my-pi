# F1 row 4: req-shipped-selectors

Head e9f83c9dbb. Each run: a scratch copy of the head with one change, the CLI with `--with-profiles` in a scratch home whose `.omp/agent` and `.omp/profiles/p/agent` main's installer built; `PATH=/usr/bin:/bin`. The hash list of the whole scratch home is compared before and after.

Every installer run: `env` cleared to `HOME`, `PATH` (and `PI_CODING_AGENT_DIR` where named) plus `BUN_RUNTIME_TRANSPILER_CACHE_PATH=0`, so Bun's own transpiler cache does not land in the scratch home.

## 1. class unknown model (modelRoles.default)
exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  seed/config.yml modelRoles.default: openai-codex/gpt-6.1-sool:high: unknown model "openai-codex/gpt-6.1-sool" (not in the bundled catalog)
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-0/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-0/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: class unknown model (modelRoles.default): exit non-zero
- PASS: class unknown model (modelRoles.default): error names `seed/config.yml modelRoles.default: openai-codex/gpt-6.1-sool:high: unknown model "openai-codex/gpt-6.1-sool"`
- PASS: class unknown model (modelRoles.default): scratch home unchanged

## 2. class unsupported effort (modelRoles.default: anthropic/claude-fable-5:minimal)
exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  seed/config.yml modelRoles.default: anthropic/claude-fable-5:minimal: effort "minimal" not supported by anthropic/claude-fable-5 (supports: low, medium, high, xhigh, max)
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-1/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-1/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: class unsupported effort (modelRoles.default: anthropic/claude-fable-5:minimal): exit non-zero
- PASS: class unsupported effort (modelRoles.default: anthropic/claude-fable-5:minimal): error names `seed/config.yml modelRoles.default: anthropic/claude-fable-5:minimal: effort "minimal" not supported by anthropic/claude-fable-5 (supports:`
- PASS: class unsupported effort (modelRoles.default: anthropic/claude-fable-5:minimal): scratch home unchanged

## 3. class unset role (task.agentModelOverrides.reviewer: @nosuchrole)
exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  seed/config.yml task.agentModelOverrides.reviewer: @nosuchrole: modelRoles.nosuchrole is not set in the seed
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-2/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-2/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: class unset role (task.agentModelOverrides.reviewer: @nosuchrole): exit non-zero
- PASS: class unset role (task.agentModelOverrides.reviewer: @nosuchrole): error names `seed/config.yml task.agentModelOverrides.reviewer: @nosuchrole: modelRoles.nosuchrole is not set in the seed`
- PASS: class unset role (task.agentModelOverrides.reviewer: @nosuchrole): scratch home unchanged

## 4. class role cycle (modelRoles.a: @b, b: @a)
exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  seed/config.yml modelRoles.a: @b: roles form a cycle through modelRoles.b
  seed/config.yml modelRoles.b: @a: roles form a cycle through modelRoles.a
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-3/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-3/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: class role cycle (modelRoles.a: @b, b: @a): exit non-zero
- PASS: class role cycle (modelRoles.a: @b, b: @a): error names `seed/config.yml modelRoles.a: @b: roles form a cycle`
- PASS: class role cycle (modelRoles.a: @b, b: @a): error names `seed/config.yml modelRoles.b: @a: roles form a cycle`
- PASS: class role cycle (modelRoles.a: @b, b: @a): scratch home unchanged

## 5. class no provider (modelRoles.default: claude-opus-5-5:high)
exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  seed/config.yml modelRoles.default: claude-opus-5-5:high: no provider (expected provider/model)
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-4/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-4/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: class no provider (modelRoles.default: claude-opus-5-5:high): exit non-zero
- PASS: class no provider (modelRoles.default: claude-opus-5-5:high): error names `seed/config.yml modelRoles.default: claude-opus-5-5:high: no provider (expected provider/model)`
- PASS: class no provider (modelRoles.default: claude-opus-5-5:high): scratch home unchanged

## 6. source modelRoles value
exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  seed/config.yml modelRoles.smol: openai-codex/gpt-6.1-sool: unknown model "openai-codex/gpt-6.1-sool" (not in the bundled catalog)
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-5/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-5/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: source modelRoles value: exit non-zero
- PASS: source modelRoles value: error names `seed/config.yml modelRoles.smol: openai-codex/gpt-6.1-sool: unknown model`
- PASS: source modelRoles value: scratch home unchanged

## 7. source task.agentModelOverrides value
exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  seed/config.yml task.agentModelOverrides.plan-reviewer: openai-codex/gpt-6.1-sool:high: unknown model "openai-codex/gpt-6.1-sool" (not in the bundled catalog)
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-6/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-6/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: source task.agentModelOverrides value: exit non-zero
- PASS: source task.agentModelOverrides value: error names `seed/config.yml task.agentModelOverrides.plan-reviewer: openai-codex/gpt-6.1-sool:high: unknown model`
- PASS: source task.agentModelOverrides value: scratch home unchanged

## 8. source retry.fallbackChains key
exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  seed/config.yml retry.fallbackChains: openai-codex/gpt-6.1-sool: unknown model "openai-codex/gpt-6.1-sool" (not in the bundled catalog)
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-7/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-7/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: source retry.fallbackChains key: exit non-zero
- PASS: source retry.fallbackChains key: error names `seed/config.yml retry.fallbackChains: openai-codex/gpt-6.1-sool: unknown model`
- PASS: source retry.fallbackChains key: scratch home unchanged

## 9. source retry.fallbackChains entry
exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  seed/config.yml retry.fallbackChains.openai-codex/gpt-6.1-sol: openai-codex/gpt-6.1-sool: unknown model "openai-codex/gpt-6.1-sool" (not in the bundled catalog)
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-8/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-8/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: source retry.fallbackChains entry: exit non-zero
- PASS: source retry.fallbackChains entry: error names `seed/config.yml retry.fallbackChains.openai-codex/gpt-6.1-sol: openai-codex/gpt-6.1-sool: unknown model`
- PASS: source retry.fallbackChains entry: scratch home unchanged

## 10. source agent model string
exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  agent/agents/auditor.md model: openai-codex/gpt-6.1-sool:high: unknown model "openai-codex/gpt-6.1-sool" (not in the bundled catalog)
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-9/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-9/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: source agent model string: exit non-zero
- PASS: source agent model string: error names `agent/agents/auditor.md model: openai-codex/gpt-6.1-sool:high: unknown model`
- PASS: source agent model string: scratch home unchanged

## 11. source agent model comma list
exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  agent/agents/auditor.md model: openai-codex/gpt-6.1-sool: unknown model "openai-codex/gpt-6.1-sool" (not in the bundled catalog)
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-10/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-10/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: source agent model comma list: exit non-zero
- PASS: source agent model comma list: error names `agent/agents/auditor.md model: openai-codex/gpt-6.1-sool: unknown model`
- PASS: source agent model comma list: scratch home unchanged

## 12. source agent model YAML list
exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  agent/agents/auditor.md model: openai-codex/gpt-6.1-sool: unknown model "openai-codex/gpt-6.1-sool" (not in the bundled catalog)
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-11/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-11/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: source agent model YAML list: exit non-zero
- PASS: source agent model YAML list: error names `agent/agents/auditor.md model: openai-codex/gpt-6.1-sool: unknown model`
- PASS: source agent model YAML list: scratch home unchanged

## 13. all five classes in one seed
exit 1

```
stdout:

stderr:
426 | 
427 | 	// Phase 0: a shipped model selector that names no bundled model, an unsupported effort or an unset role refuses the
428 | 	// whole install before anything is read from or written to the agent dir.
429 | 	const problems = await checkShippedSelectors(options.repoDir);
430 | 	if (problems.length > 0)
431 | 		throw new Error(
                  ^
error: The team config ships model selectors that do not resolve, so nothing was installed:
  seed/config.yml modelRoles.default: openai-codex/gpt-6.1-sool:high: unknown model "openai-codex/gpt-6.1-sool" (not in the bundled catalog)
  seed/config.yml modelRoles.slow: anthropic/claude-fable-5:minimal: effort "minimal" not supported by anthropic/claude-fable-5 (supports: low, medium, high, xhigh, max)
  seed/config.yml modelRoles.plan: claude-opus-5-5:high: no provider (expected provider/model)
  seed/config.yml modelRoles.a: @b: roles form a cycle through modelRoles.b
  seed/config.yml modelRoles.b: @a: roles form a cycle through modelRoles.a
  seed/config.yml task.agentModelOverrides.reviewer: @nosuchrole: modelRoles.nosuchrole is not set in the seed
      at installTeamConfig (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-12/scripts/install-team-config.ts:431:13)
      at async runInstall (/Users/tim/git/oh-my-pi/.worktrees/install-model-checks/.f1/row4-12/scripts/install-team-config.ts:706:24)

Bun v1.4.5 (macOS arm64)
```

- PASS: all five classes in one seed: exit non-zero
- PASS: all five classes in one seed: error names `seed/config.yml modelRoles.default: openai-codex/gpt-6.1-sool:high: unknown model`
- PASS: all five classes in one seed: error names `seed/config.yml modelRoles.slow: anthropic/claude-fable-5:minimal: effort "minimal" not supported`
- PASS: all five classes in one seed: error names `seed/config.yml modelRoles.plan: claude-opus-5-5:high: no provider`
- PASS: all five classes in one seed: error names `seed/config.yml modelRoles.a: @b: roles form a cycle`
- PASS: all five classes in one seed: error names `seed/config.yml task.agentModelOverrides.reviewer: @nosuchrole: modelRoles.nosuchrole is not set in the seed`
- PASS: all five classes in one seed: scratch home unchanged

