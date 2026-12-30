# Proposal

## Why

The onara goal run `tagesrhythmus` (28 to 30 December 2026) worked without a pause and still merged nothing for 22 hours. Six slices went through 96 review dispatches and 47 fix dispatches in under twelve hours, and 37 of the 104 fix commits changed product code. Carrying fixes into 23 later branches ran nearly the full suite on each of them and took seven and a half hours.

Three gaps in the text led there:

- The list of asks for the owner in `goal-roadmap` leaves out the second REJECT on a fix delta, which `review-work` reserves for the owner.
- The owner wrote "follow your recommendation" before an absence. `standing-answers.md` ignores such prose, but it speaks of lines in the objective and offers an absent owner nothing to say instead. The run read the message as an answer to every repeated REJECT.
- The stop rules name obstacles. None names work that goes in circles.

The run also invented an acceptance per area for many small slices. The first plan review of this change found that today's gate records cannot carry it, so it becomes a change of its own once the first area of the onara run shows what holds at the merge.

## What Changes

- **Second REJECT.** The roadmap's list of asks for the owner names the second REJECT on a fix delta.
- **Absence of the owner.** The owner can allow further amendments of a rejected fix delta up to a number, until a point they name, in a message or in the goal's objective. The latest statement counts. It answers nothing else, and in doubt the run asks.
- **Limits for work without a merge.** Each roadmap names a time without a merged slice and a number of rejected reviews of one slice, with the reason. At the first hit the run simplifies the failing part once; at the second it pauses and asks, whichever answer stands.

The absence answer and the limits ship together because they decide the same thing, whether another fix round starts: the limit is what bounds an absence answer over several fix ranges.

Not changed:

- Acceptance and merge stay per slice.
- An open ask pauses the goal, as today. The run does not go on with other slices meanwhile.
- What blocks a review, who reviews, the validators and `gate-convergence.mjs`.
- The four standing-answer lines, except that a limit of the roadmap stops a repeating one.
- Roadmaps already written.

## Capabilities

### New Capabilities

### Modified Capabilities
- `goal-run-authoring`: the asks for the owner name the second REJECT and an absence; new requirement for limits on work without a merge.
- `goal-run-standing-answers`: new requirement for a bounded absence answer.

## Impact

- `team-config/agent/skills/goal-roadmap/SKILL.md` and `references/template.md`.
- `team-config/agent/skills/review-work/references/standing-answers.md` and steps 3, 3a and 5d of `references/fix-waves.md`; the review instruction in `openspec/schemas/omp-gated/schema.yaml` (step 5, budget spent) and the repository's installed copy of it.
- The sentence on `goal-roadmap` in `team-config/README.md`.
- Reaches sessions through the team-config install. A running goal session keeps the old text until a new session starts.

## Follow-ups destination

`docs/follow-ups/`
