# Design

## Context

See proposal.md, Why. What the approach builds on:

- `packages/coding-agent/src/task/agents.ts` bundles `src/prompts/agents/plan-reviewer.md`, frontmatter included; the file uses no Handlebars placeholder. Agent discovery ranks `<agentDir>/agents/*.md` above bundled agents of the same name.
- omp resolves an agent's model in this order: a model given by the caller, `task.agentModelOverrides.<agent>`, the definition's `model` (`resolveEffectiveAgentModelSelection` in `src/config/model-resolver.ts`). Plan mode passes the entry it picked from `plan.review.models` as the caller's model, so the definition's model does not affect it.
- `reviewer-pin.mjs` resolves a gate pin from the override, else from `<agentDir>/agents/<agent>.md`. It never sees bundled agents, which is why the seed has to set `plan-reviewer` today.
- `installTeamConfig` mirrors `team-config/agent/**`. `checkShippedSelectors` and `checkShippedSettingReferences` scan the same tree and refuse the whole run before any write.
- Two values were ever seeded for the key: `onara/cx/gpt-6.1-sol:high` and `openai-codex/gpt-6.1-sol:high` (`git log --all -- team-config/seed/config.yml`).

## Goals / Non-Goals

**Goals:**

- One prompt file, one place that names the team's reviewing model.
- A team model update reaches existing installations; a member's own choice still wins.

**Non-Goals:**

- Installing any other built-in agent, or a general mechanism for it.
- Editing a member's `config.yml`.

## Decisions

### The built-in file is the source, the installer copies it

`scripts/team-config-models.ts` exports the one mapping: target `agents/plan-reviewer.md`, source `packages/coding-agent/src/prompts/agents/plan-reviewer.md`. The installer adds it to the managed sources it reads in phase 1; from there hashing, mode, backup, manifest and removal are the existing code. Both checks read the same mapping and name problems by the source's repository path. Phase 0 adds a refusal, next to the two existing ones, when the source is missing or not a regular file, or when `team-config/agent/agents/plan-reviewer.md` exists.

Alternatives:

- A second copy under `team-config/agent/agents/` with a test that compares both: the prompt would be edited in two places, which the owner ruled out.
- A symlink in `team-config/agent/agents/`: the installer refuses links in its source by design, and Git on Windows may check one out as a text file.
- Moving the file to `team-config/` and importing it from there: the published `packages/coding-agent` would depend on a file outside its package.
- `reviewer-pin.mjs` falling back to the bundled definition: the resolver would have to find and read the omp binary's own files, and gate behaviour would change.

### The model line lives in the built-in definition

The definition says `model: openai-codex/gpt-6.1-sol:high`, so the installed file stays byte-identical to the source. Replacing the line during the install would need a second place that names the model and a rewritten file. The cost is that a dispatch without the team config no longer follows the `advisor` role; the changelog says so and names the override.

### The seed entry goes, the notice compares exact values

The seed drops `task.agentModelOverrides.plan-reviewer`. After an install, the installer reads the directory's `config.yml` once for both notices and prints the new one only when the value is one of the two seeded strings above. Any other value is the member's own. The text names the file, the key and the value, says that removing the line makes the agent follow `agents/plan-reviewer.md` and later team updates, and says to keep it when the provider is a deliberate choice: a member on a router may need it.

An override that merely equals the current definition is not the criterion: once the team moves to another model, the old seed value would stop matching exactly when the notice matters. Editing `config.yml` automatically was ruled out by the owner.

### Tests

- The fixture repository of `scripts/install-team-config.test.ts` (`setup`) always writes a small built-in definition, because an install without one now fails. Existing assertions that list the whole agent directory gain that file; no other assertion changes meaning.
- The installed definition is checked through omp's own code: `discoverAgents` on the installed directory returns `plan-reviewer` with source `user` and the same tools, output schema and `structured` flag as `getBundledAgent`, and `resolveEffectiveAgentModelSelection` with no settings returns the definition's model.
- `shippedPinProblems` reads the plan-reviewer pin from the installed definition with the same rule as `architecture-oracle`, and reports a seed that sets the override. It refuses a YAML list even with one entry and prints an empty tool list as a problem (the two follow-ups taken).
- `reviewer-pin.test.ts` resolves README examples with the real `reviewer-pin.mjs`. Both README tests take `plan-reviewer` from the built-in source. The new one merges the example over the seed's `modelRoles` and `task.agentModelOverrides` and compares each agent's pin with the value the example assigns, with roles expanded; the same helper runs on three broken examples.

### README

A section `### Choose your own review models` precedes `### Members signed in only to Anthropic`, which stays as the ready-made case. It holds one YAML example for all four agents (three through the `review` role, one direct), and states: an override wins over the team definition and hides later team updates until removed; a single model with an effort, no list; `review` also drives the generic `reviewer`; the gate records `same-provider` and `same-model` as warnings and does not block. The example avoids the two retired values, which would trigger the notice. The update paragraph, the paragraph on moving to a newer model, the table of targets, the paragraph on install checks and the plan-review paragraph that says "the team seed pins" are corrected to the new source.

## Verification plan

- No expensive level: every requirement is shown by integration tests named in tasks.md, against temporary agent directories, the real installer CLI and the real pin resolver.

## Risks / Trade-offs

- [A tree that has `team-config/` but not the built-in file cannot install] -> The refusal names the file; `deploy-local.sh` always installs from a full worktree of the deployed ref.
- [An open omp session keeps its loaded definition] -> The README already asks for a restart after each deploy.
- [An upstream merge touches the built-in agents] -> `plan-reviewer.md` exists only in this fork.

## Migration Plan

The next `scripts/deploy-local.sh` adds `agents/plan-reviewer.md` to every managed agent directory. Members who see the notice remove one line when they want the team's model. Rollback is a deploy of an earlier commit: it removes the installed file, and a member who already removed the override gets the existing gate pin warning and restores the line.
