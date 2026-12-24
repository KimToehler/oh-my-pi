# Spec Delta

## MODIFIED Requirements

### Requirement: Fix rounds are bounded by depth

After a failing wave the gate SHALL allow one fix round at `standard` depth and two at `risky` depth. Each fix round SHALL end in a closing wave on the fixed tree that re-runs QA and, when QA passes, every reviewer lane of the depth; a closing wave whose QA fails is a failing wave. A `gate-convergence` STOP before the budget is spent SHALL keep its existing ask, unless a repeating standing answer (capability `goal-run-standing-answers`) answers it.

#### Scenario: Standard fix round

- **WHEN** a `standard` gate's first wave fails, and its fixes are delta-reviewed and committed
- **THEN** a second wave re-runs QA on the fixed tree and, when QA passes, `implementation-audit`, and no third wave starts without the user, except the repeat of an incomplete closing wave

#### Scenario: Risky budget

- **WHEN** a `risky` gate's second wave fails
- **THEN** a second fix round and a third wave run, with both reviewer lanes when its QA passes

#### Scenario: Negative control

- **WHEN** a `standard` gate starts a third wave after its second wave failed, without asking the user and without a standing answer (capability `goal-run-standing-answers`) that answered the budget ask
- **THEN** that gate MUST fail

## ADDED Requirements

### Requirement: Every F2 blocker names its mechanism
`gate-convergence.mjs wave` SHALL record an F2 wave only when every given blocker names one mechanism: the part of the design whose failure lets the blocker happen, not its finding class, file or symptom. A name no earlier wave of the lane used SHALL be marked as new, and a used one SHALL NOT be. A refusal SHALL write nothing and list the names used so far. The blocker an INCONCLUSIVE outcome adds takes no mechanism, and lane F3 takes none.

#### Scenario: Mechanisms are recorded and counted
- **WHEN** an F2 wave is recorded with two blockers, one of a mechanism an earlier wave used and one of a mechanism marked as new
- **THEN** the ledger event holds both blocker ids with their mechanism, and the output lists each name with the number of commits on which it has blocked a complete wave

#### Scenario: Unknown name without the mark
- **WHEN** a blocker names a mechanism no earlier wave of the lane used, without marking it as new
- **THEN** the command fails, the ledger is unchanged, and the message lists the names used so far and how to mark a new one

#### Scenario: Same cause under another symptom
- **WHEN** a session records the wave in which a check fails on another edge of the behaviour that the two waves before recorded under one mechanism
- **THEN** it names that mechanism again and marks nothing as new

#### Scenario: Ledger from before the change
- **WHEN** a gate whose ledger holds waves without mechanisms records its next wave with mechanisms marked as new
- **THEN** the wave is recorded, and the earlier waves count for no mechanism

#### Scenario: Negative control
- **WHEN** an F2 wave is given a blocker without a mechanism, a mechanism for a blocker that was not given, a mechanism marked as new that an earlier wave used, or a mechanism in lane F3
- **THEN** the command MUST fail and append nothing

### Requirement: A mechanism that blocks three waves goes to the owner
When a mechanism has blocked complete F2 waves on three different commits, and at every later wave it blocks, `gate-convergence.mjs wave` SHALL print STOP, name the mechanism and its waves, and mark the STOP as the owner's. A STOP from the internal-tooling fix-round cap, and one of a wave with an INCONCLUSIVE outcome, SHALL carry the same mark. A wave with an INCONCLUSIVE outcome SHALL NOT count.

#### Scenario: Third wave of one mechanism
- **WHEN** one mechanism blocks waves 1, 2 and 3, each on another commit, while the number of blockers falls and none is fix-induced
- **THEN** wave 3 prints STOP marked as the owner's, and `ready` refuses the next wave until `decide` records an answer

#### Scenario: Different mechanisms
- **WHEN** three waves are each blocked by another mechanism and the number of blockers falls
- **THEN** wave 3 prints CONTINUE

#### Scenario: Incomplete wave
- **WHEN** a mechanism blocks waves 1 and 3, and wave 2 reports it beside an INCONCLUSIVE reviewer
- **THEN** wave 3 prints no STOP for that mechanism

#### Scenario: STOP of an incomplete wave
- **WHEN** a wave with an INCONCLUSIVE outcome prints STOP because blockers did not fall, and no mechanism has blocked three commits
- **THEN** the STOP is marked as the owner's, and `decide --choice continue --by standing-answer` with the exact repeating F2 line is refused and appends nothing

#### Scenario: STOP of the internal-tooling cap
- **WHEN** an internal-tooling gate prints STOP because its fix-round cap is spent
- **THEN** the STOP is marked as the owner's

#### Scenario: Two waves on one commit
- **WHEN** a mechanism blocks waves 1, 2 and 3, and waves 2 and 3 reviewed the same commit
- **THEN** wave 3 prints no STOP for that mechanism, and the output counts it with two

#### Scenario: Still blocking after the owner continued
- **WHEN** the owner answered the mechanism's STOP with `continue`, and the next wave is blocked by the same mechanism
- **THEN** that wave prints STOP marked as the owner's again

#### Scenario: Negative control
- **WHEN** a mechanism blocks its third complete wave in the same wave in which fix-induced blockers rose
- **THEN** a STOP without the owner's mark MUST fail: the mechanism limit is not hidden by the other reason

### Requirement: A standing answer decides only an ordinary STOP
`gate-convergence.mjs decide` SHALL accept `standing-answer` as the decider only in lane F2, only for the choice `continue`, only for a STOP recorded without the owner's mark, and only with the exact repeating F2 line as the reason. Any other use SHALL fail and append nothing. Decisions by a named user keep their rules.

#### Scenario: Ordinary STOP
- **WHEN** a STOP was recorded because fix-induced blockers rose, and `decide --choice continue --by standing-answer` runs with the exact repeating F2 line as the reason
- **THEN** the decision is recorded and `ready` no longer refuses for that STOP

#### Scenario: STOP from before the change
- **WHEN** the last F2 wave is a STOP whose ledger event carries no mark either way, and a standing answer is given as decider
- **THEN** the command fails and says that the owner decides

#### Scenario: Negative control
- **WHEN** `standing-answer` is the decider for a STOP marked as the owner's, for freeze or replan, in lane F3, or with another reason than the exact repeating line
- **THEN** the command MUST fail and append nothing
