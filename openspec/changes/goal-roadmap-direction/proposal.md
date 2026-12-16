# Proposal

## Why

The `goal-roadmap` skill pins three bounds "for every roadmap this skill writes, with no per-roadmap exception": at most two slices planned or applied ahead of the slice in final verification, a detached runner only for verification over ten minutes, and a new session to start the run. The spec `goal-run-authoring` pins the first two in its requirements and scenarios.

A measurement on 2026-12-16 across three goal runs showed that the right amount of parallel work depends on what the slices share. The three runs were:

- onara KMP: serial, one backend per machine, shared devices and simulators.
- weaver M4a: many open slices.
- oh-my-pi unhobbling: two slices ahead.

In onara, two KMP slices in parallel would have competed for the one backend, the devices and the review account. Running them in parallel pays only with disjoint files and resources. What onara gained was prework the run can do while it waits on a gate, without starting a second slice: a baseline for the next worktree, discovery for the next slice. A fixed bound of two was wrong for at least one of the runs, and the skill gives the run no way to say why its case differs.

The ten-minute threshold is a proxy too. A detached runner pays when losing the run costs something: to a restart, to a compaction, or because the session blocks on it while other work waits. The minute count does not say that, and a run just under it gets none of the protection.

`instruction-writing-guidance` (archived 2026-12-16) set how team instruction text carries such choices: goal, reason and trade-off, numbers only where the number is the point. Its proposal named this rework as the first text written under the guidance.

## What Changes

- **The three-bounds sentence goes.** In its place the skill says what each choice protects, so a roadmap can make its own choice and state the reason.
- **How far planning runs ahead.** This replaces the WIP bound of two slices. The roadmap decides how many slices are planned or applied ahead and records why. It weighs file overlap between slices, shared resources (devices, a backend only one lane can run, the model account the reviews share) and the cost of replanning when an earlier slice changes what a later one needs. Planning every slice up front stays wrong, for the replanning cost, and so does branching from an unmerged slice, because the default branch is what each slice must stay mergeable against.
- **Waiting time.** The skill says what a run can do while it waits on a gate or a long verification: work that does not depend on the pending result and does not take a resource the waiting step holds. Examples are discovery for the next slice and the baseline of its worktree.
- **When a detached runner pays.** This replaces the ten-minute threshold. The skill describes when losing or waiting on a verification run costs enough to justify the runner, the fail-fast step, the failure line and the pre-flight. The cadence rule stays: the design's `Verification plan` decides it, never a full run per slice branch plus a rerun on the default branch.
- **New session to start the run.** This stays, written as the mechanism it is. A resumed session keeps the instructions and the built-in prompts a deploy replaced. On 2026-12-16 the running onara goal session still used the plan-reviewer prompt that `plan-review-harm-threshold` had replaced, because its process predated the rebuilt binary.
- **The rest of the skill follows.** The template (`references/template.md`), the execution-policy list and the checklist follow, and the spec's requirements and negative-control scenarios are rewritten to the decision and its stated reason. A scenario still fails a draft that plans every slice up front or branches from an unmerged slice.

Not changed:

- The standing answers and the rule against any other answer given in advance.
- The goal-prompt headings.
- The progress record.
- Slicing.
- The fix-round carry rule.
- The `MUST fail` negative-control wording and its row in `team-config/tests/obligations.md`.
- Roadmaps already written (onara's KMP roadmap, `docs/roadmap-unhobbling.md`, weaver's). Each adapts at a slice boundary of its own run, outside this change.

## Capabilities

### New Capabilities

### Modified Capabilities
- `goal-run-authoring`: the execution-policy requirement and its scenarios (the two-slice bound becomes a stated planning-ahead decision with its reason; the run's use of waiting time), and the expensive-verification requirement and its scenarios (the ten-minute threshold becomes the cost of losing or waiting on the run).

## Impact

- `team-config/agent/skills/goal-roadmap/SKILL.md` and `team-config/agent/skills/goal-roadmap/references/template.md`.
- `openspec/specs/goal-run-authoring/spec.md` through this change's delta spec.
- `team-config/tests/obligations.md` only when an all-caps obligation of the skill changes. The plan keeps the one that exists.
- Reaches sessions through the team-config deploy. Running goal sessions see it only after a restart, which is the same mechanism the skill describes.
- Verification has to show that a run decides differently and gives reasons in the three measured situations, not just that the bounds were removed from the text. The design chooses how, for example drafts written under the old and the new skill for those situations.
