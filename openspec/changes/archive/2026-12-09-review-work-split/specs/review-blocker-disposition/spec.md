# Spec Delta

## MODIFIED Requirements

### Requirement: Accept eligibility is the negation of the blocking threshold

The definition SHALL make a blocker Accept-eligible only when it misses both limbs of the blocking threshold in the review-work reviewer briefs and no exclusion applies; a severity label, the lens, the wording or any other predicate SHALL never make it eligible, and exclusions take precedence. A missing proof of any material behaviour or failure mode SHALL break the value proof; only a gap in the form of evidence for a behaviour that stays proven SHALL count as weaker proof.

#### Scenario: Weaker proof of an unaffected path

- **WHEN** a blocker's stated consequence is a gap in how evidence is bound, worded or kept outside the gate record, a stale cross-reference, or bookkeeping, while every behaviour it concerns stays proven by a check that can fail, and no merge-gate criterion, existing consumer or protected asset is in its path
- **THEN** it is Accept-eligible and the instruction may recommend Accept for it

#### Scenario: Partial proof of a criterion

- **WHEN** a blocker says a criterion covers creation and deletion, and no planned Verify command or test can fail when deletion breaks
- **THEN** it is not Accept-eligible, because a material behaviour stays unproven, even though the criterion is partly proven

#### Scenario: Minor label on a consumer break

- **WHEN** a blocker is labelled minor or process-only but its stated consequence breaks an existing consumer
- **THEN** it is not Accept-eligible

#### Scenario: Negative control

- **WHEN** an instruction makes a blocker eligible because of a severity word, a lens identity, or a predicate of its own that is not the blocking threshold
- **THEN** review of that instruction MUST fail
