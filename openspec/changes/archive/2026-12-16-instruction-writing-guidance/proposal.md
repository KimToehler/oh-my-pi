# Proposal

## Why

The unhobbling roadmap's S6 audit (`docs/roadmap-unhobbling/s6-audit.md`) showed what helps current models: a goal, its reason and the forces pulling against each other. It also showed what hurts them: unexplained all-caps obligations, fixed procedures, and numbers. Finding A-02 records that Opus 5.5 follows a numeric cap literally and drops whatever lies past it. That lesson lives only in the audit record and in a checker inside the archived `instruction-audit` change. Nothing reaches an author who writes a new skill, rule, agent definition, AGENTS.md section or roadmap, so the next text can bring back the doctrine S6 removed. The longer this goes on, the tighter the constraints we put on models that keep getting more capable.

A measurement on 2026-12-16 across three goal runs (onara KMP serial, weaver M4a with many open slices, oh-my-pi unhobbling with two slices ahead) points the same way. The right amount of parallel work depended on file overlap and shared resources. A fixed bound would have been wrong for at least one of them. The `goal-roadmap` rework that follows from it is a separate change and will be the first text written under this guidance.

## What Changes

- **Guidance rule for instruction text.** A new team rule loads when a session writes agent instruction text: `SKILL.md` files, rules, agent definitions, `AGENTS.md` and roadmap documents. It is written in the voice it asks for. It asks authors to:
  - describe the goal, the reason and the trade-offs, and leave the how to the model;
  - keep numbers for cases where the number itself is the point, such as a measured threshold, and describe the trade-off elsewhere;
  - reserve hard words for boundaries (irreversible actions, credentials, things that broke before), each saying when it applies and why;
  - look at how runs actually went before adding or removing structure.
- **The S6 check becomes permanent.** Check 4 (`kept`) of `openspec/changes/archive/2026-12-16-instruction-audit/check-audit.ts` moves into `team-config/tests`: every fork-owned all-caps `MUST` or `NEVER` states in its section when it applies and why. The test then covers new text, not only the text the audit saw.
- **Managed skills and lessons.** `manage_skill` and `learn` write without a file edit, so a glob rule may never load for them. The change gives that path the guidance through one of two options, decided in design:
  - a rule scoped to those tools (`scope: tool:manage_skill`), which costs one interrupt per session;
  - one line in `team-config/agent/AGENTS.md`, which costs a few tokens in every request.

  design.md, Decision 1, takes the first, folded into the guidance rule itself.
- **Retrofit through review.** `context-review` uses the guidance as its yardstick, so existing text moves toward it where it is still relevant, at the pace of the monthly review rather than in one sweep.

Not changed: the boundary rules `destructive-git-consent`, `ui-automation-credentials`, `worktrees` and `merge-gate-proof` (byte-identical, as in S6); upstream-owned prompts and tool text in `packages/`; normative `SHALL`/`MUST` in OpenSpec specs; the `goal-roadmap` skill (next change).

## Capabilities

### New Capabilities

### Modified Capabilities
- `team-instruction-text`: the obligation check is no longer bound to the S6 audit record; it holds for all fork-owned instruction text through a team-config test. New requirements: the guidance reaches whoever writes instruction text (file edits and the `manage_skill`/`learn` path), and `context-review` judges loaded instruction text against it. The capability is on `main` since `instruction-audit` was archived (2026-12-16, `f6d403e193`).

## Impact

- `team-config/agent/rules/`: one new rule. design.md, Decision 1, makes it a TTSR rule scoped to instruction-file writes and to `manage_skill` and `learn`, so it is not listed and costs nothing against the `lesson-filing` budget (at most 3,900 characters for rules listed in every request).
- `team-config/tests/`: two new tests (the obligation check with its negative fixtures and its ledger `obligations.md`, and the guidance rule's trigger test).
- `team-config/agent/skills/context-review/SKILL.md`: a pointer to the guidance in its review criteria.
- No `team-config/agent/AGENTS.md` line: the same rule's tool scope covers the `manage_skill`/`learn` path (design.md, Decision 1).
- Fork-owned text that the permanent test finds without a condition or reason gets one in this change. S6 left none in its scope, so this covers only text added since 2026-12-12.
- Base: `openspec/specs/team-instruction-text/spec.md` on `main` (archive of `instruction-audit`, `f6d403e193`). Its requirement "Obligations state their condition and reason" is bound to the audit record today; this change generalises it.
- Personal skills outside `team-config` (for example a `rules-review` skill in a personal skill directory) are not changed here.
