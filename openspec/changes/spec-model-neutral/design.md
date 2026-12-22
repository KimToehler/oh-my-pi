# Design

## Context

See proposal.md, Why. The pins live in `team-config/seed/config.yml` (`modelRoles`, `task.agentModelOverrides.plan-reviewer`) and in `team-config/agent/agents/*.md` (`model`). `checkShippedSelectors` already refuses an unknown model or an unsupported effort before any write, but accepts a selector without an effort and an `@role`, so it does not prove the three rules.

## Goals / Non-Goals

**Goals:**
- A model update that keeps the efforts touches no spec.
- The eight example-only requirements keep their meaning word for word apart from the model names.

**Non-Goals:**
- A "latest model of a class" selector. A catalog update could then switch the model in the middle of a change, with an effort nobody measured for it.
- Renaming models in tests, fixtures, archived changes, evidence or the README's descriptions of today's configuration.

## Decisions

- **Neutral names keep the vendor prefix** (`claude-a`, `gpt-a`). The independence label reads the vendor from the model name (`MODEL_VENDORS` in `team-config/agent/skills/review-work/scripts/model-name.mjs`), so a name like `model-a` would turn a `same-provider` example into `unprovable`. Names such as `claude-opus` were rejected: they look like a usable selector and match no model.
- **One fixed name map**, applied to the eight example-only requirements: `gpt-6.1-sol` to `gpt-a`, `gpt-6.1-terra` to `gpt-b`, `gpt-6.1-sool` to `gpt-unknown`, `claude-opus-5-5` to `claude-a`, `claude-sonnet-5-5` to `claude-b`, `claude-fable-5-2` to `claude-c`, `claude-opus-5` to `claude-d`. One phrase differs: in "A consultation counts only on its pinned model", "can reach `claude-fable-5-2`" becomes "can reach the model the agent's definition names", because that scenario relies on the shipped definition. A fixed map lets a script prove that nothing else changed.
- **The efforts stay in the spec.** `medium` comes from the S2 calibration (`docs/roadmap-unhobbling/s2-effort.md`); dropping it would let an update lose the measured effort unnoticed.
- **The check for the three rules is a permanent test, the text comparison is not.** The rules guard every later model update. The comparison only proves this change's edit, so `check-specs.ts` lives in the evidence directory and is not wired into any suite.

`check-specs.ts` (`.omp/team-config/evidence/gate/spec-model-neutral/check-specs.ts`) reads the base specs at `git merge-base HEAD main` and this change's delta specs, and prints one `PASS` or `FAIL` line per requirement:

- every base requirement that names a versioned model (`claude-<class>-<digit>`, `gpt-<digit>`, or a class name followed by a number) in any spec is in the delta, and the delta holds no other requirement;
- each of the eight example-only requirements equals its base text after the name map, byte for byte;
- no delta requirement names a versioned model.

`--selftest` runs the same comparison on fixtures and must refuse an example-only requirement with one altered word, a missing requirement, an extra requirement and a leftover version, and accept a correct delta.

The new test block "shipped pins" in `scripts/install-team-config.test.ts` installs the repository's team config into a temporary agent directory, reads the seeded `config.yml` and the installed `architecture-oracle.md`, and returns one problem per pin that breaks a rule. Fixtures prove it reports each broken form in the three negative controls, and accepts the same roles on another model with the efforts kept.

## Verification plan

- No expensive level: the three rule requirements are shown by the "shipped pins" tests, and the eight example-only requirements by `check-specs.ts` (their text is unchanged apart from the names) plus the existing suites `bun run test:team-config` runs; all are named in tasks.md.

## Risks / Trade-offs

- [The specs no longer say which model reviews, so a weaker pin passes the spec] → The pin still changes only through a reviewed edit of the seed or the definition, and `git log` on those files shows it.
- [Another branch modifies one of these requirements before the merge] → No open branch does today. `check-specs.ts` compares with the merge base, so it fails after such a merge until the delta is rebuilt.

## Migration Plan

None: no installed file's behaviour changes. The README is not installed. Rollback is a revert.
