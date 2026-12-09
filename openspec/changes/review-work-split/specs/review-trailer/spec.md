# Spec Delta

## MODIFIED Requirements

### Requirement: Trailer repair before re-dispatch
review-work SHALL send one fixed repair message to the same reviewer when a reply delivers its review and states one verdict but its trailer is missing or fails the trailer check other than on a non-token verdict, store the answer unedited, and dispatch a fresh reviewer only when the repaired trailer fails the check with the original verdict or the reviewer is unreachable or silent. `rules/merge-gate-proof.md` SHALL state this order; `rules/delegation.md` SHALL allow the message.

#### Scenario: Missing trailer on a PASS reply
- **WHEN** an implementation-audit reply closes with `PASS` and carries no trailer block
- **THEN** the guidance sends the fixed repair message to that reviewer with `write agent://<id>` before any new `task` dispatch

#### Scenario: Repair fails
- **WHEN** the repair reply's trailer fails the trailer check, carries a verdict other than the original reply's, or the reviewer cannot be reached or does not answer the repair message
- **THEN** the guidance dispatches a fresh reviewer with the verbatim brief, as before this change

#### Scenario: Bare verdict without a review
- **WHEN** a reply is only `PASS`, or an acknowledgement, with no review content
- **THEN** the guidance sends no repair message and takes the bounded fresh retry, then `INCONCLUSIVE`, as before this change

#### Scenario: Trailer verdict that is not a verdict token
- **WHEN** a reply's trailer carries `verdict: APPROVE`, or any value other than `PASS`, `FAIL` or `INCONCLUSIVE`
- **THEN** the guidance sends no repair message and re-runs the invocation with the verbatim brief (one bounded retry, then `INCONCLUSIVE`), as Phase 2 prescribes

#### Scenario: Reply without a verdict
- **WHEN** a reply states no verdict token, or conflicting ones
- **THEN** the guidance records it as `INCONCLUSIVE` and sends no repair message

#### Scenario: Negative control
- **WHEN** the shipped review-work skill (its `SKILL.md` or a reference file) or `rules/merge-gate-proof.md` still prescribes a fresh re-dispatch as the first response to a missing or malformed trailer on a reply that states a verdict, or `rules/delegation.md` forbids every follow-up message to a reviewer without naming the repair message
- **THEN** the guidance check from tasks.md MUST fail: it names the file and exits non-zero; a clean exit is a defect

### Requirement: Repair and re-dispatch are bounded
review-work SHALL allow, per invocation and wave, at most one fresh re-dispatch after a failed repair, and at most one repair message per reply. When the trailer of the fresh reviewer still fails after its own repair, the guidance SHALL record the invocation as `INCONCLUSIVE` and dispatch no further reviewer for it in that wave.

#### Scenario: Fresh reviewer repaired successfully
- **WHEN** the first repair fails, the fresh reviewer's reply has a malformed trailer, and its one repair passes the trailer check with that reply's verdict
- **THEN** the guidance continues with that trailer and dispatches nothing more

#### Scenario: Fresh reviewer still malformed
- **WHEN** the fresh reviewer's repaired trailer also fails the trailer check
- **THEN** the guidance records `INCONCLUSIVE` for that invocation and dispatches no further reviewer in that wave

#### Scenario: Negative control
- **WHEN** the shipped review-work skill's Phase 3 lets a failed repair of the fresh reviewer lead to another fresh dispatch
- **THEN** the guidance check from tasks.md MUST fail and name the file holding Phase 3; a clean exit is a defect

### Requirement: Briefs announce the trailer up front
Both reviewer briefs of the review-work skill SHALL state, within their first three lines, that the reply ends with the `REVIEW-TRAILER-v1` block given at the end of the brief, with its field names exactly as written there.

#### Scenario: Audit brief
- **WHEN** the implementation-audit brief is read
- **THEN** one of its first three lines names `REVIEW-TRAILER-v1`

#### Scenario: Negative control
- **WHEN** either brief names `REVIEW-TRAILER-v1` only in its closing block
- **THEN** the guidance check from tasks.md MUST fail and name that brief; a clean exit is a defect
