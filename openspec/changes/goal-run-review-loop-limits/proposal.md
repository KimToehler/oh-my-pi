# Proposal

## Why

The onara goal run `tagesrhythmus` (28 to 30 December 2026) worked without a pause and still merged nothing for 22 hours. Six slices went through 96 review dispatches and 47 fix dispatches in under twelve hours, and 37 of the 104 fix commits changed product code. Carrying fixes into 23 later branches ran nearly the full suite on each of them and took seven and a half hours.

The `goal-roadmap` skill and the standing answers have no text for what led there:

- The skill's list of asks for the owner leaves out the second REJECT on a fix delta, which `review-work` reserves for the owner.
- The owner wrote "follow your recommendation" before an absence. No rule says what such a message covers, so the run read it as an answer to every repeated REJECT.
- The stop rules name obstacles. None names work that goes in circles.
- The skill knows acceptance per slice only. The run invented an acceptance per area for many small UI slices, with a rule for the full suite but none for moving fixes forward or for how far to build ahead.

## What Changes

- **Second REJECT.** The roadmap's list of asks for the owner names the second REJECT on a fix delta.
- **Absence of the owner.** An absence answer gets a source, an end and a bound. With a number it allows that many REJECTs on a fix delta before the owner has to decide; without a number it allows none beyond today's rule. It never accepts, freezes, overrides or re-plans.
- **Waiting asks.** While the owner is away, a slice with an open ask is set aside and independent slices go on. The goal pauses once nothing else can go on, and the open asks come in one message.
- **Limits for work without a merge.** Each roadmap names a time without a merged slice and a number of rejected reviews in a row, with the reason from its own slices, and what the run does at the limit.
- **Acceptance per area.** A roadmap may accept consecutive slices together: one change, review and gate record per slice; one full suite and one set of device rows on the area's last branch; targeted checks when a fix moves forward; at most the next area built ahead; the slices merge together.

Not changed:

- What blocks a review, who reviews, and the validators and `gate-convergence.mjs`.
- The four standing-answer lines and their limits.
- The cadence rule for full-stack runs (`verification-plan`), which already speaks of slices that merge together.
- Roadmaps already written. The owner gave the onara run its rules in a message.

## Capabilities

### New Capabilities

### Modified Capabilities
- `goal-run-authoring`: the execution policy allows a chain of branches inside an area; the asks for the owner name the second REJECT and an absence; new requirements for limits on work without a merge and for areas accepted together.
- `goal-run-standing-answers`: new requirements for a bounded absence answer and for asks that wait while independent slices go on.

## Impact

- `team-config/agent/skills/goal-roadmap/SKILL.md` and `references/template.md`.
- `team-config/agent/skills/review-work/references/standing-answers.md` and step 5d of `references/fix-waves.md`.
- The sentence on `goal-roadmap` in `team-config/README.md`.
- Reaches sessions through the team-config install. A running goal session keeps the old text until a new session starts.

## Follow-ups destination

`docs/follow-ups/`
