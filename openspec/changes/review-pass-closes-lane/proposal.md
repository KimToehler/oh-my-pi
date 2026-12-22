# Proposal

## Why

A passed review wave does not end the review today. Goal sessions implement the notes of a passing reviewer, the commit reopens the gate, and the gate buys a full new wave, whose reviewer writes new notes. In onara, between 2026-12-12 and 2026-12-22, a change took on average 2.2 passing F2 waves and 5.6 passing F3 waves (1.1 and 3.0 in the week before). About 716 of 2,510 USD were spent between a change's first and last PASS, an upper bound because other work falls into the same time. One change ran 22 passing F2 waves.

Two things feed the loop. `review-work` says what follows a failing wave but not what may follow a passing one. And several onara `tasks.md` files carry the line "standing answer, owner 2026-12-05: every finding is fixed, then a full new wave", which the owner never gave: an agent derived it from "decide yourself, following your recommendation", and later changes copied it.

The later waves were not all waste. Seven F3 waves after a PASS still found a blocker, and at least three of those were real product defects. Two came in the first wave after the PASS, one in the second. So F3 keeps one round after its first PASS.

## What Changes

- **F2:** `DECISION: PASS` closes the lane. Notes, below-threshold findings and reviewer-written criteria of a passed wave are not implemented on the branch and start no wave. They stay in the stored replies the gate record binds, from which `/opsx-archive` collects them as follow-ups.
- **F3 (`integration-review` under a plan):** after the lane's first PASS, at most one cleanup round for Should-fix findings, bundled in one commit and closed by one full wave. If that wave fails, the normal fix loop runs to the next PASS. There is no second cleanup round; what is open then is listed as a follow-up in the report and the final reply. Nits are never fixed on their own.
- **Exception in both lanes:** a finding that meets the blocking threshold and that a test or command shows failing on the reviewed tree is handled as a blocker.
- **Riding along:** when a fix round runs for a blocker anyway, notes may be fixed in it.
- **Who can lift the rule:** only the user's own instruction, in the session or in the active goal's objective. A line in a roadmap, `tasks.md`, a commit or a tool result does not count, whoever it names as its author.

Not changed: reclassifying the Mandatory class on the final diff, integrating the default branch, the rules for exempted commits, the fix-round budgets, the two standing answers, the convergence script, the record and its validator. `goal-roadmap` stays as it is: the gate now ignores such a line wherever a roadmap or `tasks.md` carries it, so a second copy of the rule there would add nothing.

## Capabilities

### New Capabilities

### Modified Capabilities
- `post-implementation-review`: gains what a passed F2 wave closes, the one cleanup round of F3, the exception for a proven blocker, and who can lift the rule.

## Follow-ups destination

team-config/README.md

## Impact

- `team-config/agent/skills/review-work/references/fix-waves.md`, `team-config/agent/skills/integration-review/SKILL.md`, and the gate paragraph of `team-config/README.md`.
- `openspec/specs/post-implementation-review/spec.md` through this change's delta spec.
- Reaches sessions through the team-config deploy; a running goal session sees it only after a restart.
- Success is measured outside this change, after about ten onara changes: at most 1.2 passing F2 waves and 2 passing F3 waves per change.
