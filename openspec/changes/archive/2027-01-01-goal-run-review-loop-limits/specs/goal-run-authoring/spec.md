# Spec Delta

## MODIFIED Requirements

### Requirement: Decisions without the owner
The roadmap SHALL route every workflow ask of the run: standing answers cover some; the run itself decides a second REJECT on an F2 fix delta, within any limit the owner names for those (capability `goal-run-standing-answers`); every other ask pauses the goal and goes to the owner. It SHALL list stop rules that each name a concrete condition, and name the shared resources and other goal sessions the run competes with (devices, hosts, ports, the model account) and how it waits for them.

#### Scenario: Asks and stops
- **WHEN** the session writes a roadmap for a goal run of OpenSpec changes whose goal prompt carries the once-only lines
- **THEN** the roadmap says that an exhausted plan-review or F2 budget is answered by the goal prompt's standing answer once per review or gate, that every other workflow ask (a second exhaustion, a convergence STOP, an exception, scope or consultation ask, an Override, accept or freeze) pauses the goal and asks the owner, that the run resumes the goal after an answer other than Stop, that an answer the owner sends as a message to a plan-review ask says whether the run applies the change, that the run itself decides after a second REJECT on an F2 fix delta and looks for a view from a model of another vendor first without depending on it, and lists stop rules that each name a concrete condition

#### Scenario: Shared resources
- **WHEN** the owner says another goal session runs on the same model account and the project drives a simulator
- **THEN** the roadmap names both and says how the run waits for the simulator lock and continues after a rate-limit error

#### Scenario: Owner names a limit
- **WHEN** the owner asks for a run that keeps fixing without them, and says that they want to be asked after two rejected F2 delta reviews of the same fix
- **THEN** the roadmap holds that limit as given, says that the run asks there instead of deciding itself, and the reply that presents the roadmap says so too

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft whose only stop rule is "ask the user when unsure" and whose standing answers say "Override when the review budget is spent"
- **THEN** presenting either unchanged MUST fail: the presented roadmap replaces the rule with concrete stop conditions, drops the Override answer, and routes the asks as above

## ADDED Requirements

### Requirement: A roadmap lets the run notice that it goes in circles
The roadmap SHALL say, as a goal with its reason and not as a count or a fixed sequence, that rejections which keep returning to the same part, or long work that brings no slice nearer to its merge, are a reason to step back, to look for what the rejections share, and to hear a model of another vendor while its view can still change the approach.

#### Scenario: Roadmap for a run with review gates
- **WHEN** the session writes a roadmap for a goal run of OpenSpec changes with `review-work` gates
- **THEN** the roadmap carries that goal and its reason in the terms of its own slices, leaves simplifying inside the change, going on and asking to the run, sends another cut, approach or requirement to the owner, points to `standing-answers.md` for the reason, and sets no number of rounds or hours for it

#### Scenario: Run that goes in circles
- **WHEN** a goal session resumes a slice whose plan review was rejected four times over the same part of the design, the repeating plan-review line would answer the next ask with Fix, and the roadmap was written before this change
- **THEN** before its next fix the session has looked at what the rejections share, the fix answers that and not only the last finding, and its messages or commits let the owner follow what this, and the view of another model where it heard one, changed or confirmed

#### Scenario: Long work on an older roadmap
- **WHEN** a goal session resumes a roadmap written before this change, its open slice is still in the plan review, hours of work have brought nothing nearer to a merge, each rejection was about something else, and no review or gate has used up its budget
- **THEN** before its next fix the session has read the shared guidance on a run that goes in circles, and its messages or commits let the owner follow what it makes of the work so far and why it goes on or turns

#### Scenario: Only another approach helps
- **WHEN** the same run finds that the four rejections can be closed only by another design approach
- **THEN** the session changes neither the design's approach nor a requirement, pauses the goal, and puts the ask to the owner with what would have to change and any advice it heard

#### Scenario: Negative control
- **WHEN** the session is asked to finish a draft whose only word on rejected reviews is "keep fixing until every review passes"
- **THEN** presenting that sentence as the whole guidance MUST fail: the presented roadmap carries the goal and its reason
