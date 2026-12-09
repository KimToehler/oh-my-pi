## MODIFIED Requirements

### Requirement: Kept trigger rules keep their behaviour
The rules `destructive-git-consent`, `app-qa-evidence` and `evidence-discipline`, and the agent definition `blocker-verifier`, SHALL stay byte-equal to `main`, and their trigger tests SHALL pass on the head.

#### Scenario: Trigger tests on the head
- **WHEN** `team-config/tests/destructive-git-consent.test.ts` and `team-config/tests/qa-rule-triggers.test.ts` run on the head
- **THEN** both pass, as they did on the unchanged code

#### Scenario: Negative control
- **WHEN** any of the four files differs from `main`
- **THEN** the byte-equality check of the final task MUST fail and name the file
