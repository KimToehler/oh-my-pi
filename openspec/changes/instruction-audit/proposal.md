# Proposal

## Why

The team's instruction text (rules, agent definitions, commands, skills) was written for earlier models, one incident at a time. Opus 5.5 follows instructions literally, so shouted boosters, stale paths, mandatory reading of every reference, standing fan-out mandates and all-caps obligations without a reason now cost tokens and steer sessions wrong. Roadmap slice S6 (`docs/roadmap-unhobbling.md`) asks for one audit of the fork-owned text with Anthropic's `prompt-audit.md` and `harness-audit.md`, and for the dated patterns it finds to be removed or rewritten.

## What Changes

- Record the audit: seven area reports under `audit/` (run read-only at planning time with `prompt-audit.md` and `harness-audit.md` from `anthropics/skills` at commit `c82f95bc9d46711013adb11f692bcd915f559ce0`, target `anthropic/claude-opus-5-5`, agent definitions against their own pins), 104 findings, and `audit/dispositions.md`, which gives each finding `applied` or `rejected` with a reason (45 applied, 59 rejected).
- Apply the 45 applied findings to the instruction text: remove boosters and history narratives, fix references to skills, scripts and branches that do not exist, resolve the conflicts the repository settles, make the programming skill's references load on demand, drop the mandatory self-review recital and the default task fan-out of the debugging skill.
- Give every all-caps `MUST`/`NEVER` that stays in fork-owned text its condition and its reason in the same section, rewriting the lines that lack one.
- Write `docs/roadmap-unhobbling/s6-audit.md`: inputs, finding counts per area and disposition, every finding with its disposition and reason, the applied texts, the kept `MUST`/`NEVER` table, and one `Decision:` line.
- Add `check-audit.ts` (this folder), a checker with a selftest that proves the record against the tree.
- Not changed: the four boundary rules (`destructive-git-consent`, `ui-automation-credentials`, `worktrees`, `merge-gate-proof`) stay byte-identical; upstream-owned text (root `AGENTS.md` apart from its fork line, the OpenSpec-generated command text) is reported only; no code of the `merge-gate` extension changes (its findings go to a follow-up).

## Capabilities

### New Capabilities

- `team-instruction-text`: the wording contract of the team's fork-owned instruction text (rules, agent definitions, commands, skills): obligations carry their condition and reason, audited dated patterns stay removed, and the protected rules stay untouched.

### Modified Capabilities

None.

## Impact

- `team-config/agent/rules/{delegation,plan-merge-gate,tool-scope-hygiene}.md`, `team-config/agent/agents/{architecture-oracle,blocker-verifier}.md`, and skills `review-work` (references and the `omp-gated` schema), `programming`, `debugging`, `integration-review`, `coding-agent-sessions`, `frontend/SKILL.md`, plus any fork-owned file whose `MUST`/`NEVER` line gains its reason.
- Every agent directory the team config is installed into (main agent dir, profiles, `PI_CODING_AGENT_DIR` roots) after the merge and install.
- New files: `docs/roadmap-unhobbling/s6-audit.md`, this folder's `audit/` and `check-audit.ts`.
