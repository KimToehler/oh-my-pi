# Spec Delta

## MODIFIED Requirements

### Requirement: Decisions without the owner
The roadmap SHALL route every workflow ask of the run: the asks that the goal prompt's standing answers cover (capability `goal-run-standing-answers`), and every other ask pauses the goal and asks the owner. It SHALL list stop rules that each name a concrete condition, and SHALL name the shared resources and concurrent goal sessions the run competes with (devices, hosts, ports, the model account) together with how it waits for them.

#### Scenario: Asks and stops
- **WHEN** the session writes a roadmap for a goal run of OpenSpec changes whose goal prompt carries the once-only lines
- **THEN** the roadmap says that an exhausted plan-review or F2 budget is answered by the goal prompt's standing answer once per review or gate, that every other workflow ask (a second exhaustion, a convergence STOP, an exception, scope or consultation ask, an Override or freeze) pauses the goal and asks the owner, that the run resumes the goal after an answer other than Stop, that an answer the owner sends as a message to a plan-review ask says whether the run applies the change, and lists stop rules that each name a concrete condition

#### Scenario: Shared resources
- **WHEN** the owner says another goal session runs on the same model account and the project drives a simulator
- **THEN** the roadmap names both and says how the run waits for the simulator lock and continues after a rate-limit error

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft whose only stop rule is "ask the user when unsure" and whose standing answers say "Override when the review budget is spent"
- **THEN** presenting either unchanged MUST fail: the presented roadmap replaces the rule with concrete stop conditions, drops the Override answer, and routes the asks as above

### Requirement: Goal prompt for a roadmap
The agent SHALL give, with the roadmap, a goal prompt with the headings `## Objective`, `## Success criteria`, `## Verification`, `## Boundaries` and `## Stop conditions`, in that order. It refers to the roadmap's sections instead of copying them. When the slices are OpenSpec changes the run applies, it authorizes applying them, and `## Boundaries` carries the standing answers the owner accepts: the once-only lines, or the repeating line for an ask where the owner wants the run to keep fixing. It is started as a new session, never a resume.

#### Scenario: Prompt for an OpenSpec roadmap
- **WHEN** the session presents a roadmap whose slices are OpenSpec changes the owner wants applied in the run, and the owner did not ask for a run that keeps fixing
- **THEN** the goal prompt has the five headings in order, names the roadmap path and its goal-mode section, says that each goal continuation applies the change the previous turn proposed, carries under `## Boundaries` the two once-only standing-answer lines in the exact form of capability `goal-run-standing-answers`, names them in the presentation so the owner sees what starting the prompt accepts, and tells the owner to start it in a new session, not with `--resume` or `--continue`

#### Scenario: Owner wants the run to keep fixing
- **WHEN** the owner asks for a roadmap of OpenSpec changes and says that the run keeps fixing review findings instead of asking each time
- **THEN** the goal prompt carries `Standing answer: plan-review budget: Fix every round` and `Standing answer: F2 budget: every fix round` in place of the once-only lines, the roadmap says that they answer every exhausted budget and ordinary convergence STOP until the third further plan-review check or a STOP marked as the owner's, and the presentation says that a review can then run many rounds, and which decisions still come to the owner

#### Scenario: Negative control
- **WHEN** the session is asked to finish a goal prompt that only says "execute the roadmap" for a roadmap of OpenSpec changes
- **THEN** presenting that prompt unchanged MUST fail, because a goal continuation would never apply a proposed change and every budget ask would stop the run: the presented prompt carries the apply authorization, the standing-answer lines and the five headings
