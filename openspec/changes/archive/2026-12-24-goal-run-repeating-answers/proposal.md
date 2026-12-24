# Proposal

## Why

An unattended goal run still stops for answers its owner gives almost every time. In weaver's M5 run the owner was asked 15 times at an F2 gate and answered "fix" 14 times; one of those waits took almost a day. About half of the asks were `gate-convergence` STOPs, which no standing answer may answer today. In the ledgers of weaver and this repository all 14 F2 STOPs were decided `continue`, and all four completed gates that had a STOP ended in a PASS, after 5 to 10 waves.

The late waves found real defects, such as device keys that were not bound to the signed-in user, so the reviews must stay as strict as they are. What can go is the wait before a fix round that adds review work and accepts nothing.

"Keep fixing" needs an end, though. One private change ran 23 plan-review rounds before its owner stopped it. In weaver's `m1-proof` each edge case of one mechanism was counted as a new problem, so the rule that should have stopped the gate never fired.

## What Changes

- Two new standing-answer lines, valid only under `## Boundaries` of the active goal's objective, beside the two existing ones:
  - `Standing answer: plan-review budget: Fix every round` answers every plan-review exhaustion ask with Fix, until the review has run three delta checks beyond its budget.
  - `Standing answer: F2 budget: every fix round` answers every spent F2 budget with one more fix round, and an ordinary `gate-convergence` STOP with `continue`.
- The two existing lines keep their meaning: one extension per review or gate, and no answer to a STOP.
- The owner still decides everything that is more than another fix round: a fix that changes the change's scope, requirements or approach; accept, freeze, Override and re-plan; every exception, scope and consultation ask; the internal-tooling fix-round cap; and the two limits below.
- F2 waves record which mechanism each blocker belongs to. `gate-convergence.mjs wave` requires a mechanism per F2 blocker, stores it in the ledger and prints the names used so far with their counts. A name the lane has not used must be marked as new, so the same cause does not get a second name by accident.
- When one mechanism blocks an F2 wave on a third commit, `gate-convergence` prints STOP and marks it as the owner's decision. This holds for every gate, with or without a goal.
- `gate-convergence.mjs decide` accepts a standing answer as the decider only for `continue` on a STOP that is not the owner's, and only with the exact F2 line as the reason.
- The `goal-roadmap` skill writes the once-only lines by default and the repeating ones when the owner asks for a run that keeps fixing, and says what each accepts.
- The plan-review once check reads only the commits since the review's first round, which closes the follow-up named below.

The repeating lines work only where an owner puts them into a goal's objective. The mechanism names and the third-time STOP apply to every F2 gate from the deploy on, running goals included. The repeating lines are never a default, because some projects want the owner after two rounds.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `goal-run-standing-answers`: the two repeating lines, what they answer, where they end; the once-only rule is limited to the once-only lines.
- `goal-run-authoring`: which lines a roadmap's goal prompt carries, and how the owner sees what they accept.
- `post-implementation-review`: a STOP can be answered by the repeating line; F2 blockers name their mechanism; a mechanism that blocks three waves goes to the owner.

`openspec-plan-review` keeps its requirements: its exhaustion ask already yields to "a standing answer Fix", and capability `goal-run-standing-answers` decides when one applies. Only its instruction text changes.

## Impact

- `team-config/agent/skills/review-work/scripts/gate-convergence.mjs` and its test: the `wave` and `decide` commands and two optional ledger fields. Old ledgers stay readable. `GC wave` calls for F2 without a mechanism are refused from the deploy on, with the syntax in the message.
- `team-config/agent/skills/review-work/references/standing-answers.md`, `references/fix-waves.md`, `SKILL.md`.
- `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml`: the review instruction's budget-spent and resume text. A project gets it with its next `install-openspec-workflow.mjs`.
- `team-config/agent/skills/goal-roadmap/SKILL.md` and `references/template.md`.
- Not in this change: F2 waves with a deferred or pending QA row, any edit in other repositories, and the deploy.

## Follow-ups taken

- `docs/follow-ups/review-work.md`: - The plan-review once check scopes its history "since its first review round", but its example `git log` has no revision range, so a quote from an earlier round can be matched and cost one unnecessary pause. `team-config/agent/skills/review-work/references/standing-answers.md:16`. Source: `goal-run-playbook` `.omp/team-config/evidence/gate/goal-run-playbook/wave-2/implementation-audit-trailer.txt`, note 1

## Follow-ups destination

`docs/follow-ups/`
