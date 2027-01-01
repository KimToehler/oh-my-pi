# Spec Delta

## MODIFIED Requirements

### Requirement: Accept eligibility is the negation of the blocking threshold

The definition SHALL make a blocker Accept-eligible only when it misses both limbs of the blocking threshold in the review-work reviewer briefs and no exclusion applies; a severity label, the lens, the wording or any other predicate SHALL never make it eligible, and exclusions take precedence. A gap in proof SHALL meet the threshold only in the four cases that `post-implementation-review` names under "Proof defects block in four cases".

#### Scenario: Weaker proof of an unaffected path

- **WHEN** a blocker's stated consequence is a gap in how evidence is bound, worded or kept outside the gate record, a stale cross-reference, or bookkeeping, and no existing consumer or protected asset is in its path
- **THEN** it is Accept-eligible and the instruction may recommend Accept for it

#### Scenario: Partial proof of a criterion

- **WHEN** a blocker says a criterion covers creation and deletion, no test can fail when deletion breaks, and the deletion code is correct
- **THEN** it is Accept-eligible, and the instruction directs the orchestrator to add the test as a proof repair instead of asking for an Accept

#### Scenario: Unproven guard of a protected asset

- **WHEN** a blocker says no test can fail when one user reads another user's records
- **THEN** it is not Accept-eligible, because the unproven behaviour guards a protected asset

#### Scenario: Minor label on a consumer break

- **WHEN** a blocker is labelled minor or process-only but its stated consequence breaks an existing consumer
- **THEN** it is not Accept-eligible

#### Scenario: Negative control

- **WHEN** an instruction makes a blocker eligible because of a severity word, a lens identity, or a predicate of its own that is not the blocking threshold
- **THEN** review of that instruction MUST fail

### Requirement: Fixes add no unrequested mechanism

The definition SHALL forbid answering an Accept-eligible blocker by adding a mechanism, script, procedure or check the proposal did not ask for; such a blocker SHALL go to the user as Accept, or become its own plan. After implementation, adding the missing test a blocker names, or repairing the existing test, QA script, fixture or evidence it names, SHALL count as a proof repair and not as such a mechanism; a new checker, evidence binding, process step or subsystem stays one. A blocker that is not Accept-eligible SHALL be fixed with whatever the correct fix needs, including a new check, and the existing rule that a fix adding a subsystem becomes its own plan SHALL stay in force.

#### Scenario: Evidence blocker that asks for a new checker

- **WHEN** an Accept-eligible blocker requires a new verification script, evidence binding or process step the proposal does not contain
- **THEN** the instruction directs the orchestrator to present Accept or a separate plan, not to add that mechanism to the plan under review

#### Scenario: Missing regression test after implementation

- **WHEN** an Accept-eligible blocker of an implemented change names a missing test over correct code, and the proposal did not ask for that test
- **THEN** the instruction directs the orchestrator to add the test as a proof repair

#### Scenario: Missing authorization check

- **WHEN** a blocker says the planned behaviour needs an authorization or input-validation check that the proposal did not name
- **THEN** it is not Accept-eligible and the fix adds that check inside the current plan

#### Scenario: Negative control

- **WHEN** an instruction permits adding an unrequested mechanism for an Accept-eligible blocker because it is small, counts a new checker as a proof repair, or refuses a check needed to fix a blocking defect
- **THEN** review of that instruction MUST fail

### Requirement: Security, gate and consumer blockers are never eligible

The definition SHALL state that a blocker is never Accept-eligible when it names a security or privacy path, a protected asset, a merge-gate criterion broken with a consequence that meets the threshold, an existing consumer or the audit trail (gate record, trailers, QA artifacts the validator binds), whatever its immediate observer.

#### Scenario: Review or release mechanism as the subject

- **WHEN** a blocker says the change under review alters a review, gate or release mechanism so that it would admit unreviewed or failing work
- **THEN** it is not Accept-eligible, because that mechanism is an existing consumer of the change

#### Scenario: Gate-record evidence

- **WHEN** a blocker says the gate record, a trailer or a QA artifact the validator binds is not bound to the reviewed bytes
- **THEN** it is not Accept-eligible, because the audit trail is a protected asset

#### Scenario: Criterion broken by a passing display error

- **WHEN** a blocker says a confirmation shows for a moment too long when a second device changes the same item, a requirement says it never does, and no stored data is wrong
- **THEN** no exclusion names it, and it is Accept-eligible because it misses the threshold

#### Scenario: Other mechanical check

- **WHEN** a checks-lens blocker under CHECK 5 says an input outside the gate record, such as a measurement file, is not digest-bound, and no criterion, consumer or protected asset is in its path
- **THEN** it is Accept-eligible

#### Scenario: Negative control

- **WHEN** an instruction recommends recording an excluded blocker as an accepted residual risk because a round found nothing else, or because its damage is reversible
- **THEN** review of that instruction MUST fail

### Requirement: Security sources and gate classification are never eligible

The exclusions SHALL also cover every blocker whose area names review_scope item 4 or CHECK 1, every blocker from a `security_delta: yes` trailer, every blocker on a change whose mandatory class is `auth-secrets-pii`, `schema-migration` or `wire-contract-api` unless it concerns only that change's verification (`Change verification` in `review-work`) and misses both threshold limbs, and every blocker that disputes the plan's Mandatory class, Risk tier, reviewer set or whole-diff-review decision.

#### Scenario: Bookkeeping blocker from a security source

- **WHEN** a blocker reads as evidence bookkeeping but is filed under review_scope item 4 or CHECK 1, or comes from a `security_delta: yes` trailer
- **THEN** it is not Accept-eligible, because the exclusion takes precedence over the threshold test

#### Scenario: Delivered-change blocker under a mandatory class

- **WHEN** a change's mandatory class is `schema-migration` and a blocker's stated consequence is a stale cross-reference in the delivered design of the migration, while every behaviour stays proven
- **THEN** it is not Accept-eligible, because it concerns the delivered change

#### Scenario: Concurrency change

- **WHEN** a change's mandatory class is `concurrency-state` and one blocker names a lost write, another a list that flickers when two answers overlap
- **THEN** the class excludes neither: the lost write is not eligible because it meets the threshold, and the flicker is eligible because it misses it

#### Scenario: Verification-only evidence gap under a mandatory class

- **WHEN** a change's mandatory class is `schema-migration` and a blocker's stated consequence is that one F1 scenario's evidence path is named differently in tasks.md and design.md, while that scenario still runs, retains its outputs and every behaviour stays proven by a check that can fail, and no other exclusion applies
- **THEN** it is Accept-eligible and the instruction may recommend Accept for it

#### Scenario: Verification blocker that leaves material behaviour unproven

- **WHEN** a change's mandatory class is `auth-secrets-pii`, a blocker says the planned F1 run cannot fail when token refresh fails, and the user asks to accept it anyway or a `gate.md` Accepted residual risks entry names that gap
- **THEN** it stays excluded although it concerns only verification: it is not Accept-eligible, the entry does not cover it, no `gate.md` entry is written for the user's request, and the options are fix, re-plan or stop

#### Scenario: Verification blocker that names a credential

- **WHEN** a change's mandatory class is `auth-secrets-pii` and a blocker says a planned QA step copies the provider key into a committed evidence file
- **THEN** it is not Accept-eligible, because it names a security path and a protected asset

#### Scenario: Mixed or unclear subject under a mandatory class

- **WHEN** a change's mandatory class is `wire-contract-api` and a blocker names both a QA fixture and a delivered code or design path, or its stated consequence leaves open which of the two it concerns
- **THEN** it stays excluded and is not Accept-eligible

#### Scenario: Disputed gate classification

- **WHEN** a blocker says the plan's Mandatory class, Risk tier, reviewer set or whole-diff-review decision is wrong
- **THEN** it is not Accept-eligible, because it decides how much review the change gets, even though it reads as wording of a `gate.md` field

#### Scenario: Negative control

- **WHEN** an instruction treats a blocker from one of these sources, or a dispute of the plan's gate classification, as bookkeeping, or, on a change whose mandatory class is `auth-secrets-pii`, `schema-migration` or `wire-contract-api`, treats as eligible, coverable or acceptable on request a blocker that concerns the delivered change, concerns both, leaves its subject unclear or breaks the blocking threshold
- **THEN** review of that instruction MUST fail

## REMOVED Requirements

### Requirement: Post-implementation lanes keep blocking on the plan's proof

**Reason**: It made every weak test or checker a blocker after implementation, and three quarters of the measured blockers were of that kind. The predecessor kept it because a check that cannot fail lets a broken feature merge. That case stays covered: a reviewer who finds the code wrong reports the code, and the four proof defects in `post-implementation-review` still block.
**Migration**: `post-implementation-review`, "A blocker after implementation needs lasting harm", "Proof defects block in four cases" and "A proof repair needs no review round".

#### Scenario: Negative control

- **WHEN** a post-implementation brief or the reviewer prompt still says that every Verify command, checker or test that cannot fail on its failure is a blocker
- **THEN** review of that instruction MUST fail
