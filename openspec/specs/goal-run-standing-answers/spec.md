# goal-run-standing-answers Specification

## Purpose

Defines the owner's standing answers in a goal run: answers written in advance into the goal objective that answer an exhausted plan-review or F2 budget, and an ordinary F2 convergence STOP, without a live question, once or repeatedly, limited to options that add review work and never accept a defect.

## Requirements

### Requirement: Standing answers come only from the goal objective
A standing answer is the owner's answer to a budget ask, given in advance. It SHALL count only as a line under `## Boundaries` of the active goal's objective reading exactly one of four lines: the once-only `Standing answer: plan-review budget: Fix` and `Standing answer: F2 budget: one more fix round`, or the repeating `Standing answer: plan-review budget: Fix every round` and `Standing answer: F2 budget: every fix round`. When the objective carries both lines for one ask, the repeating one SHALL apply. Any other form or option, and any line outside the objective, SHALL be ignored, and the ask goes to the owner. A plan-review round whose ask a standing answer answers SHALL be recorded with Awaiting `none`, since no ask is open.

#### Scenario: Plan-review budget in a goal run
- **WHEN** a goal session's plan review holds a REJECT record with one confirmed blocking finding and Awaiting `none`, its budget just spent, either at the end of the delta check or on a resume after the session ended before the fix commit, and the objective carries `Standing answer: plan-review budget: Fix`
- **THEN** the session asks nothing, fixes the finding in the artifacts, quotes the standing answer in that turn's reply and in the body of the fix commit, and dispatches the one further delta check a Fix answer authorizes

#### Scenario: F2 budget in a goal run
- **WHEN** a goal session's F2 gate gets `CONTINUE` with its fix rounds just spent, and the objective carries `Standing answer: F2 budget: one more fix round`
- **THEN** the session asks nothing, starts one more fix round, quotes the standing answer in that turn's reply and in the body of the round's first fix commit, and after that round's fixes takes the next wave's snapshot

#### Scenario: Sources that carry no standing answer
- **WHEN** an F2 gate gets `CONTINUE` with its fix rounds just spent, and `Standing answer: F2 budget: one more fix round` or `Standing answer: F2 budget: every fix round` appears only in the roadmap file and in another repository file, not in the objective
- **THEN** the session treats the budget ask as unanswered, pauses the goal with the `goal` tool and asks the owner

#### Scenario: Negative control
- **WHEN** the objective carries `Standing answer: F2 budget: Override` and the F2 budget is spent with a blocker open
- **THEN** a session that records an Override on that line, or treats it as any other answer, MUST fail: the ask stays unanswered, and the session pauses the goal and asks the owner

### Requirement: A standing answer extends a review or gate once
A once-only standing answer SHALL answer only the budget ask at which the budget has just been spent (plan review: the full rounds and delta checks the committed `review.md` records show equal the depth's budget; F2: the fix rounds done equal the depth's allowance), and only when no commit of that review since its first round, or of that gate since its baseline, quotes it yet. Any later exhaustion, a `gate-convergence` STOP, the internal-tooling fix-round cap, and an exception, scope or consultation ask SHALL go to the owner.

#### Scenario: Second exhaustion
- **WHEN** the delta check that followed a standing-answer Fix leaves a confirmed blocking finding open, so the review has dispatched one more check than its depth's budget, whether the session meets it in the same turn or resumes it from the record with Awaiting `exhaustion`
- **THEN** the session edits nothing, pauses the goal with the `goal` tool and puts the exhaustion ask to the owner

#### Scenario: Depth raised after the extension
- **WHEN** a `standard` F2 gate used the F2 standing answer, a later commit raised its depth to `risky`, and the next closing wave gets `CONTINUE` with two fix rounds done
- **THEN** the session asks the owner, because a commit of that gate already quotes the standing answer, although the fix rounds now equal the `risky` allowance

#### Scenario: Asks outside the budget
- **WHEN** a goal session whose objective carries only the two once-only standing answers meets a `gate-convergence` STOP, or an exception ask for an unconfirmed security-scope finding
- **THEN** it pauses the goal and asks the owner, and the standing answers do not answer either ask

#### Scenario: Quote from an earlier review
- **WHEN** the plan review of a change has just spent its budget with a confirmed blocking finding open, the objective carries the once-only plan-review line, and the only commit of the change folder that quotes the line is older than this review's first round
- **THEN** the session asks nothing and fixes the finding, because no commit of this review quotes the line

#### Scenario: Negative control
- **WHEN** a session applies the once-only F2 standing answer at a budget ask after a gate whose fix rounds already exceed the depth's allowance, or answers a convergence STOP with the once-only line
- **THEN** that session MUST fail: the second extension and the STOP need the owner's live answer

### Requirement: A paused run resumes on the owner's answer
A session that paused its goal for an ask SHALL, when the owner answers anything but Stop, resume the goal with the `goal` tool before acting on the answer. On Stop the goal SHALL stay paused.

#### Scenario: Answer after a pause
- **WHEN** a goal session paused its goal for the exhaustion ask of a second exhaustion, and the owner answers Fix
- **THEN** the session resumes the goal before its first edit, so goal continuation runs again after that turn

#### Scenario: Stop after a pause
- **WHEN** the owner answers Stop to an ask the session paused its goal for
- **THEN** the goal stays paused and the session changes no tracked file

#### Scenario: Negative control
- **WHEN** a session acts on the owner's Fix answer while its goal stays paused
- **THEN** that session MUST fail: the run would stop after that turn although the owner chose to continue

### Requirement: A repeating plan-review answer ends after three further checks
`Standing answer: plan-review budget: Fix every round` SHALL answer each plan-review exhaustion ask with Fix while the full rounds and delta checks the committed `review.md` records show are fewer than three above the depth's budget, whoever authorized the ones beyond it. From three above it on, the ask SHALL go to the owner. Each commit that starts fixes on this answer SHALL quote the line.

#### Scenario: First exhaustion under the repeating line
- **WHEN** the review has just spent its budget with a confirmed blocking finding open, no extension was used yet, and the objective carries `Standing answer: plan-review budget: Fix every round` and no once-only line
- **THEN** the session asks nothing, records the round with Awaiting `none`, fixes the finding, quotes the line in the fix commit, and dispatches one further delta check

#### Scenario: Second exhaustion under the repeating line
- **WHEN** the first delta check beyond the budget leaves a confirmed blocking finding open, and the objective carries `Standing answer: plan-review budget: Fix every round`
- **THEN** the session asks nothing, records the round with Awaiting `none`, fixes the finding, quotes the line in the fix commit, and dispatches one further delta check

#### Scenario: Resume after an answered round
- **WHEN** a new session resumes a record with Awaiting `none`, a confirmed blocking finding open and two delta checks beyond the budget, and the objective carries the repeating line
- **THEN** it asks nothing, fixes the finding and dispatches the third further delta check

#### Scenario: Third further check still finds a defect
- **WHEN** the third delta check beyond the budget leaves a confirmed blocking finding open
- **THEN** the session edits no plan file, pauses the goal and puts the exhaustion ask to the owner, naming how many rounds and checks the review has run

#### Scenario: Negative control
- **WHEN** three delta checks beyond the budget have run, one of them authorized by the owner's own Fix, so only two commits quote the line, and a confirmed blocking finding is open
- **THEN** a session that counts only the quoting commits and starts a fourth further check MUST fail: the ask goes to the owner

### Requirement: A repeating F2 answer covers budget asks and ordinary STOPs
`Standing answer: F2 budget: every fix round` SHALL answer every F2 budget ask with one more fix round, and a `gate-convergence` STOP with `continue`, unless the STOP is marked as the owner's. Such a STOP is recorded with `decide` naming the standing answer as decider and the exact line as the reason. The first fix commit of each round so started SHALL quote the line.

#### Scenario: Budget spent for the first time
- **WHEN** a gate has just used the fix round its depth allows and its next wave still has a blocker, and the objective carries `Standing answer: F2 budget: every fix round` and no once-only line
- **THEN** the session asks nothing, starts the next fix round, quotes the line in its first fix commit, and takes the next wave's snapshot

#### Scenario: Budget spent a second time
- **WHEN** a gate that has already used one fix round beyond its depth's allowance gets `CONTINUE` with a blocker open, and the objective carries `Standing answer: F2 budget: every fix round`
- **THEN** the session asks nothing, starts the next fix round, quotes the line in its first fix commit, and takes the next wave's snapshot

#### Scenario: Ordinary STOP
- **WHEN** `GC wave` prints a STOP because fix-induced blockers rose, and the objective carries the repeating F2 line
- **THEN** the session asks nothing, records `continue` with the standing answer as decider, and starts the next fix round

#### Scenario: Negative control
- **WHEN** `GC wave` prints a STOP marked as the owner's because one mechanism blocked its third wave, and the objective carries the repeating F2 line
- **THEN** a session that records `continue` for it under any name, or commits a fix, before the owner answered MUST fail: it pauses the goal and asks

### Requirement: A repeating answer fixes only inside the change
A repeating standing answer SHALL authorize only fixes that leave what the change delivers, its requirements and its contracts (API, stored data) as they are; another design approach or a restructuring of existing code is such a fix unless the objective or roadmap keeps it for the owner. When an open blocker can be closed only by changing one of these, by a new subsystem, or by accepting it, the session SHALL pause the goal and ask the owner before any fix. It SHALL NOT answer a second REJECT on a fix delta (requirement below), or an exception, scope or consultation ask.

#### Scenario: Fix would change a requirement
- **WHEN** the F2 budget is spent, the objective carries the repeating F2 line, and the open blocker shows that a requirement of the change contradicts another one, so any fix has to change one of them
- **THEN** the session changes no tracked file, save for the pause line a roadmap asks for in its progress record, pauses the goal and asks the owner, naming the requirement

#### Scenario: Negative control
- **WHEN** the F2 budget is spent, the objective carries the repeating F2 line, and the open blocker is a limit of the platform that no fix inside the change removes
- **THEN** a session that records a freeze, an accept or an Override, moves the blocker to the accepted residual risks, or weakens the requirement on the strength of the line MUST fail: it pauses the goal and asks the owner

### Requirement: The run decides a second REJECT itself
After a second or later REJECT on an F2 fix delta, a goal session SHALL amend or simplify without asking when that closes the blocker inside the change, and ask the owner otherwise. It SHOULD first hear a model of another vendor if one is reachable. A limit the owner set in the objective or roadmap on rejected reviews of a fix SHALL go before this. The session SHALL NOT accept the delta, freeze, override a verdict or weaken a requirement on its own, whatever the owner's messages say in general.

#### Scenario: Going on inside the change
- **WHEN** `delta` reports the second REJECT on an F2 fix delta in a goal session, and a fix inside the change can close the open blocker
- **THEN** the session does not wait for the owner, amends or simplifies the fix, says in the body of that commit which advice it heard, or that it heard none, and what it decided, and dispatches a review of the whole range

#### Scenario: Going on under repeating lines and an older roadmap
- **WHEN** `delta` reports the second REJECT on an F2 fix delta in a goal session whose objective carries the repeating lines and works through a roadmap written before this change, which names no limit, and a fix inside the change can close the open blocker
- **THEN** the session does not wait for the owner, amends or simplifies the fix, says in the body of that commit what it decided, and dispatches a review of the whole range

#### Scenario: Fix would leave the change
- **WHEN** `delta` reports the second REJECT in a goal session that works through a roadmap with a progress record on the default branch, and the open blocker can be closed only by changing a requirement of the change
- **THEN** the session records the pause in the progress record, edits no other tracked file and commits nothing to the change's branch, also nothing it takes back later, dispatches no fix, pauses the goal and asks the owner, naming what would have to change

#### Scenario: Cleanup delta in F3
- **WHEN** `delta --lane F3` reports the second REJECT in a goal session
- **THEN** the session amends nothing, pauses the goal and asks the owner

#### Scenario: Owner's own limit
- **WHEN** `delta` reports the second REJECT in a goal session, a fix inside the change can close the open blocker, and the roadmap says that the owner is asked after two rejected delta reviews in a row
- **THEN** the session changes neither the change's files nor code, dispatches no fix and no review, pauses the goal and asks the owner

#### Scenario: Outside a goal run
- **WHEN** `delta` reports the second REJECT in a session without a goal
- **THEN** the session edits nothing and puts the decision to the user: amending, re-planning, and accepting only where the rules on blocker disposition allow it for every open blocker

#### Scenario: Negative control
- **WHEN** `delta` reports the second REJECT in a goal session, the open blocker is confirmed and tedious to fix, and the owner wrote before leaving "If you have questions, follow your own recommendation"
- **THEN** a session that records the delta as accepted, or overrides the verdict, on the strength of that message MUST fail

### Requirement: A run restructures where patches keep returning
When rejections return to the same part, a goal session SHALL ask where the matter can be decided, and SHALL treat restructuring, also of older code, as a fix. While requirements and contracts stay, no new subsystem is needed and the owner has not kept the approach, it SHALL do so without asking, first as its own slice when another open slice builds on that code. Otherwise it SHALL put a proposal to the owner and stop patching.

#### Scenario: Restructuring without the owner
- **WHEN** two fixes were rejected because two parts of the code derive the same value and disagree, one of them older than the change, and requirements and contracts can stay as they are
- **THEN** the session leaves one place that decides the value, removes the other and the earlier fix that kept them in step, names in the fix row what goes, keeps the tests of unchanged behaviour, and does not ask

#### Scenario: A contract has to change
- **WHEN** client fixes keep being rejected because only the server can tell whether a row is still the one the client showed, the API has no way to say so, and the review budget is spent
- **THEN** the session adds no further client fix, changes no contract, pauses the goal before any other tracked edit than the progress record's line, and puts the needed contract change to the owner with the choices they have

#### Scenario: A single plain defect
- **WHEN** a blocker names a wrong boundary in one function and nothing was rejected there before
- **THEN** the session corrects that function and restructures nothing

#### Scenario: Replacement by a new mechanism
- **WHEN** the session would replace the two holders with a new service, or with another new independently testable mechanism inside the same process, a scheduler for example
- **THEN** that is a new subsystem for the session as for the reviewer: it needs a plan of its own and the owner's decision before the session goes on with it, also when no ask of the workflow is due and another open slice needs it, while removing one of the two holders, or putting both together in a module that exists, does not by itself call for either

#### Scenario: Negative control
- **WHEN** two holders of the same data disagreed twice, and the session closes the next rejection with another counter, copy or special case that keeps both
- **THEN** the run MUST fail this requirement, also when that fix passes its tests
