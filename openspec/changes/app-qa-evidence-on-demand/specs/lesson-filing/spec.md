## MODIFIED Requirements

### Requirement: Kept trigger rules keep their behaviour
The rules `destructive-git-consent` and `evidence-discipline`, and the agent definition `blocker-verifier`, SHALL stay byte-equal to `main`, and the trigger tests of `destructive-git-consent` SHALL pass on the head.

#### Scenario: Trigger tests on the head
- **WHEN** `team-config/tests/destructive-git-consent.test.ts` runs on the head
- **THEN** it passes, as it did on the unchanged code

#### Scenario: Negative control
- **WHEN** any of the three files differs from `main`
- **THEN** the byte-equality check of the final task MUST fail and name the file
