# Proposal

## Why

A goal run keeps patching the same place when the real fix is a different structure. In the onara slice `kmp-tagesrhythmus-meal-day` (December 2026) the app guessed whether a planned meal was still the one it had drawn, while the server's `updateStatus` and `delete` act on a row id alone. Only the server can decide that. The client grew one revision counter after another; when the owner named the cause in fix row 7.96, 34 further rows followed, by our estimate about 24 of them on the same question.

Restructuring inside a slice did happen there. What stopped the run was the rule that another approach always goes to the owner, together with a slice scope that excluded the server. Reviewers reported each symptom, and no text asks them for the structure behind it.

## What Changes

- When rejections return to the same part, the run asks where the thing can be decided at all. Restructuring code and data, also code the change found as it is, is then an ordinary fix.
- Who decides follows from what the restructuring reaches, not from its size. The run does it at once while requirements and contracts stay and no new subsystem is needed. It puts it first as a slice of its own when another open slice builds on that code. A change to a contract, a database schema or a requirement, or a new subsystem, goes to the owner with a worked-out proposal, and the run stops patching that part.
- The design's approach is no longer the owner's by itself. Requirements, contracts, new subsystems and accepting a defect stay the owner's. What a new subsystem is gets one definition for the run and the reviewer: the reviewer's present list, which ends with "another independently testable mechanism".
- A reviewer with a proven blocker that comes from where state is held or decided also names the restructuring that rules out that kind of defect, also outside the delta. That is advice and no further blocker.
- A design that acts on state others can also change says who can decide that state, and which simpler structure would rule the fault out.
- The roadmap skill and its template carry the same division. The rule that a race fix lists every read and write of the state gives way to naming who can decide it.

No script, validator, counter, number of rounds or mandatory document is added. Existing sentences are replaced where there is one. What blocks a merge stays as it is.

## Not changed

- How often and how widely checks run. That is a plan of its own.
- The run's own decision at a second REJECT on a fix delta. It also covers a restructuring that is rejected, however often. The plan had an exception that sent a question returning after a restructuring to the owner; the owner withdrew it during the plan review and accepted that the run can keep amending within one F2 wave (gate.md, residual risks).
- `gate-convergence` and its STOPs, budgets, and which asks a standing answer covers. A STOP marked as the owner's still goes to the owner.
- `integration-review`. Its on-demand brief already asks for simplification across slices.
- Roadmaps already written. A running roadmap that sends every other approach to the owner keeps doing so until its owner edits it, and the new text lets that instruction go first.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `goal-run-standing-answers`: a run restructures where patches keep returning; a repeating answer covers another approach while requirements and contracts stay.
- `goal-run-authoring`: a roadmap gives the run that choice and asks a race fix who can decide the state.
- `post-implementation-review`: a reviewer names the restructuring behind a proven blocker.
- `openspec-design-adoption`: a design that acts on shared state says who decides it.

## Impact

- `team-config/agent/skills/review-work/references/standing-answers.md`, `fix-waves.md`, `phase-2-briefs.md`
- `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml` (this repository's `openspec/schemas/omp-gated` links to it)
- `team-config/agent/rules/plan-review-process.md`
- `team-config/agent/skills/goal-roadmap/SKILL.md`, `references/template.md`
- `packages/coding-agent/src/prompts/agents/plan-reviewer.md` and the package's changelog. The team-config install also copies it to the agent directory; other omp users get it with the next release.
- Other repositories get the schema text when their owner updates their workflow copy.

## Follow-ups destination

`docs/follow-ups/`
