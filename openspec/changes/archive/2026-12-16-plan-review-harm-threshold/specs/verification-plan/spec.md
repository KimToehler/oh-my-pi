# Spec Delta

## ADDED Requirements

### Requirement: Apply repairs a proof command under a record

When a task's Verify command cannot run as written or cannot fail on the failure its task names, apply SHALL replace the command in that row and record in `repairs.md` the row, both commands, the reason and a retained run of the new command failing on the broken state, without another review while `--reviewed` passes after it. A repair SHALL change nothing else in the plan, and apply SHALL add no other file to the change folder. The validator's default mode SHALL check every record.

#### Scenario: Wrong flag repaired

- **WHEN** row 3.2's reviewed Verify command passes a flag the test runner does not have, and apply replaces it with a command that fails on the unchanged code and passes after the fix
- **THEN** tasks.md holds the new command in row 3.2 and `repairs.md` holds one entry naming 3.2, both commands, the reason and the retained failing run

#### Scenario: Obligation change is no repair

- **WHEN** apply finds that a row's obligation itself is wrong, such as a scenario the design cannot meet
- **THEN** it edits the plan outside the repair record and the review is stale, as before this change

#### Scenario: Repair after earlier tasks ran

- **WHEN** apply has finished earlier tasks, writing their checker scripts under the change's evidence directory, and then records a repair
- **THEN** `--reviewed` passes, because apply added no file to the change folder

#### Scenario: Repair the review binding refuses

- **WHEN** a plan reviewed before this change writes a checker into its change folder, and apply then records a repair
- **THEN** `--reviewed` fails, so the repair is a plan edit: apply stops and the review is re-run, as before this change

#### Scenario: Negative control

- **WHEN** apply edits a row's Verify command without a `repairs.md` entry, or an entry's new command differs from the row's current command, or its failing-run path does not exist
- **THEN** `--reviewed` MUST fail, and for the last two the default mode MUST fail too

### Requirement: Recorded repairs keep the review bound

`--reviewed` SHALL pass after recorded repairs and ticks only: it SHALL restore every repaired row's reviewed command, leave `repairs.md` out, and compare the digest of the result with the recorded one. A folder without `repairs.md` SHALL keep the digest it had before this change, so reviews recorded earlier stay valid. `--digest` SHALL refuse a folder that holds `repairs.md`.

#### Scenario: Repairs after an OKAY review

- **WHEN** an OKAY review is recorded and apply then ticks rows and records two repairs
- **THEN** `--reviewed` passes and prints the repaired rows

#### Scenario: Review recorded before this change

- **WHEN** a change reviewed under the former validator has no `repairs.md`
- **THEN** its recorded digest still matches and `--reviewed` passes

#### Scenario: Negative control

- **WHEN** apply records a repair and also edits the row's description, a spec scenario or the Verification plan, or an entry's reviewed command is not the text the review saw
- **THEN** `--reviewed` MUST fail with the stale-review error

### Requirement: F2 judges every recorded repair

The F2 implementation-audit brief SHALL ask, for every `repairs.md` entry, whether the new command proves what the row and its Verification plan entry promise and whether the retained run shows it failing on the broken state. A repair that proves less SHALL be a blocker under the merge-gate-criterion limb.

#### Scenario: Equivalent repair

- **WHEN** a repair replaces a wrong test filter with the filter that selects the test named in the Verification plan
- **THEN** F2 reports no blocker about it

#### Scenario: Negative control

- **WHEN** a repair replaces a test command with a grep for a string the code always contains, and the F2 brief does not ask about repairs or lets the auditor pass it
- **THEN** review of that brief MUST fail
