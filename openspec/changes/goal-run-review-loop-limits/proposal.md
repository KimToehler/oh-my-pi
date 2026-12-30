# Proposal

## Why

The onara goal run `tagesrhythmus` (28 to 30 December 2026) worked without a pause and still merged nothing for 22 hours. Six slices went through 96 review dispatches and 47 fix dispatches in under twelve hours, and 37 of the 104 fix commits changed product code. Carrying fixes into 23 later branches ran nearly the full suite on each of them and took seven and a half hours.

The run did not lack a counter. It lacked a reason to step back, and nothing told it that advice is worth most early. It read the owner's "follow your recommendation" as an answer to every repeated REJECT, while the rule for a second REJECT on a fix delta was to ask the owner, who was away.

Two earlier versions of this plan answered with counters, a new progress state and a permission with a fixed syntax. The reviews found gaps in each, and every gap called for another rule. That is the pattern `instruction-writing.md` warns about: a reader who holds a fixed procedure follows it into the case it was not written for. The owner decided for this smaller version.

## What Changes

- **Going in circles.** The text every goal run reads says, as a goal with its reason, that repeated rejections of the same part or long work without a merge are the moment to step back and hear a model of another vendor. New roadmaps say it in the terms of their slices. Simplifying inside the change and going on are then the run's decision.
- **Second REJECT on a fix delta.** In a goal run's merge gate (F2), the session decides itself after such advice, as long as the fix stays inside the change, whichever standing answers its goal carries. Today it has to ask the owner.
- **What counts as outside advice.** A small script, `advice-check.mjs`, says whether a reply is complete, was given for this REJECT and comes from a model of another vendor. What to do with the advice stays with the run.
- **Unchanged boundary, said plainly.** The run never accepts a confirmed defect, freezes a gate, overrides a verdict or weakens a requirement on its own, also not because of a general message of the owner: it would lift the check on its own work.

Not changed:

- Asks at a second REJECT outside a goal run and in the integration review (F3), the asks for budgets and STOPs, the four standing-answer lines, the results of the validators, `gate-convergence.mjs` and the reviewer briefs.
- Acceptance and merge per slice. Acceptance per area becomes its own change once the first area of the onara run shows what holds at the merge.
- Roadmaps already written. Their runs read the new `standing-answers.md` once they start in a new session.

## Capabilities

### New Capabilities

### Modified Capabilities
- `goal-run-authoring`: the run decides a second REJECT after advice; new requirement that a roadmap lets the run notice that it goes in circles.
- `goal-run-standing-answers`: new requirements for the second REJECT in a goal run and for what counts as outside advice; the requirement on repeating answers points to it.

## Impact

- `team-config/agent/skills/goal-roadmap/SKILL.md` and `references/template.md`.
- `team-config/agent/skills/review-work/references/standing-answers.md` and step 5d of `references/fix-waves.md`.
- `team-config/agent/skills/review-work/scripts/advice-check.mjs` with its test, `session-report.mjs` (shared reading taken out of `validate-openspec-change.mjs`), and `test:team-config` in `package.json`.
- Reaches sessions through the team-config install. A running goal session keeps the old text until a new session starts.

## Follow-ups destination

`docs/follow-ups/`
