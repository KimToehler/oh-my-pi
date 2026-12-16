# Proposal

## Why

`/opsx-archive` step 5 routes a change's follow-ups without a question only when exactly one document `proposal.md` names has a `## Follow-ups` section (`review-follow-ups`, "Follow-ups go to the plan or roadmap the proposal names"). Proposals name documents for other reasons: the files they change, references, the source document of a slice. So the archive asks often, and it asks in a later session, when the user no longer has the change's program in mind. Counted on the proposals archived since the step landed (2026-11-06): oh-my-pi 7 of 28 name no document with the section; onara 6 of 90 name none and 34 name several, so 40 of 90 archives ask whenever there are follow-ups. In oh-my-pi, `instruction-writing-guidance` (2026-12-16) belonged to `docs/roadmap-unhobbling.md`, which has the section, but its proposal named only the slice's source document `docs/roadmap-unhobbling/s6-audit.md`, so the archive had to ask.

The planner knows the program when it writes the proposal: the request names the roadmap, its slice, or a document the roadmap links. Recording the destination then, in the proposal, moves the decision to the moment the knowledge is there and puts it under plan review.

## What Changes

- `/opsx-propose` gains a team step: the proposal ends with a `## Follow-ups destination` section that holds one repository path or `none (<reason>)`. The path is a document the user names as the follow-up destination; else the one plan or roadmap the change is a slice of that has a `## Follow-ups` section (named by the request or project context, or linking a document the request names); else the one document the proposal names that has the section. Two or more candidates at either step, or none, give `none`. No document without the section is chosen unless the user named it.
- `/opsx-propose` also reads the `## Follow-ups` section of the document it picks, so its matching items are taken into the change like those of a named roadmap.
- `/opsx-archive` step 5 routes to the declared path without asking, adding `## Follow-ups` at its end if the section is missing. With `none`, or a proposal written before this change, it applies today's rule unchanged (one named document with the section, else ask).
- `team-config/README.md`, `Bumping OpenSpec`, names the new step among the team additions and the `diff -r` of the generated 1.15.0 commands against the team's, which shows every addition.
- No fixed per-repository fallback document (rejected in `follow-up-routing` design D3, still valid), no change to the gate record, the validator or what step 5 collects.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review-follow-ups`: the archive's destination comes from the proposal's declaration when one is present; propose declares the destination and reads its follow-ups; the bump procedure names the new team addition.

## Impact

- `team-config/agent/commands/opsx-propose.md`: a new bullet in step 6a, the `Take matching follow-ups` bullet reads the picked document too, plus one Output line.
- `team-config/agent/commands/opsx-archive.md`: the `Destination:` paragraph of step 5.
- `team-config/README.md`: `Bumping OpenSpec`.
- Deployed by `scripts/install-team-config.ts` to every agent dir that carries the team config; affects every project that proposes or archives OpenSpec changes with these commands. Projects whose roadmaps have no `## Follow-ups` section (weaver keeps a table register in `docs/FOLLOW-UPS.md`) get `none` and behave as today.

## Follow-ups destination

`team-config/README.md`
