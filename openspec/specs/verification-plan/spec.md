# verification-plan Specification

## Purpose

Defines the verification plan an `omp-gated` design carries: which level shows each requirement's failure, what proves it at apply, when a real-surface or full-stack run is justified, and how the team validator enforces the plan for changes under the new schema version.

## Requirements

### Requirement: A design maps every requirement to its cheapest level

The `design.md` of an `omp-gated` change SHALL hold a `## Verification plan` section that names every requirement of the change's specs, the cheapest level that can show its failure (`unit`, `integration` or `real-surface`), and the test that proves it at apply, seen failing before the code it covers, its failing output kept under the change's evidence directory at a path the task names. Only a `standard` change with no expensive level MAY say so in one line.

#### Scenario: Requirement shown by a unit test

- **WHEN** a requirement's failure is visible in a function's output
- **THEN** the plan names `unit` and a test that is written and seen failing before the code it covers

#### Scenario: Standard change without an expensive level

- **WHEN** a `standard` change proves every requirement with unit or integration tests
- **THEN** one line of the plan states that, and no per-requirement entry names `real-surface`

#### Scenario: Risky change with one line

- **WHEN** a change whose Depth is `risky` or whose class is not `none` states only that no expensive level exists
- **THEN** the validator refuses the one-line form and asks for per-requirement entries

#### Scenario: Negative control

- **WHEN** a plan names a requirement's level but no test that proves it at apply
- **THEN** the validator MUST fail

### Requirement: Plan entries are unambiguous and honest about their evidence

Every requirement and scenario in the plan SHALL be identified by its capability (the spec's folder below `specs/`) and name, so equal names in two specs stay distinct. A duplicate entry, or repeated conflicting `Level` or `Proof` fields in one entry, SHALL be refused. A scenario that preserves existing behaviour, which the unchanged code already passes, SHALL name a retained baseline-pass run on the unchanged code and say so, never a RED claim.

#### Scenario: Equal names in two capabilities

- **WHEN** two specs of the change each hold a requirement and a scenario of the same name with different proofs
- **THEN** the plan holds one entry per capability, and one entry covering both is refused

#### Scenario: Preserved behaviour

- **WHEN** a scenario's test already passes on the unchanged code
- **THEN** its entry names the retained baseline-pass run and a GREEN run, and claims no RED

#### Scenario: Negative control

- **WHEN** a plan holds the same requirement entry twice with different proofs
- **THEN** the validator MUST fail

### Requirement: A real-surface level states why a cheaper level cannot show the failure

Every plan entry that assigns a requirement or scenario to the real surface (full stack, device, live service) SHALL carry a one-line reason why a unit or integration test cannot show that failure. An entry without that reason SHALL be refused, and a plan with a real-surface entry SHALL also state how its expensive runs behave.

#### Scenario: Device behaviour

- **WHEN** a requirement concerns focus handling that only a real device renders
- **THEN** the entry is `real-surface` and its reason names what the device shows that a component test does not

#### Scenario: Negative control

- **WHEN** an entry says `real-surface` with an empty or placeholder reason
- **THEN** the validator MUST fail

### Requirement: A concurrency-state change tests every scenario at apply

For a change whose Mandatory class is `concurrency-state`, the plan SHALL give every scenario its own test. A scenario the change adds or alters has a test written at apply and seen failing before the F2 gate begins; a scenario a modified requirement keeps unchanged has a retained baseline-pass run on the unchanged code and a GREEN run, never a RED claim. A requirement-wide entry without a per-scenario test SHALL NOT satisfy it.

#### Scenario: Race class with one test per interleaving

- **WHEN** a `concurrency-state` requirement adds scenarios for a discard racing a create and an unbounded settlement
- **THEN** the plan names one test per scenario, each seen failing at apply

#### Scenario: Kept scenario of a modified requirement

- **WHEN** a modified `concurrency-state` requirement keeps a scenario unchanged that the unchanged code already passes
- **THEN** its entry names a retained baseline-pass run and a GREEN run, and claims no RED

#### Scenario: Negative control

- **WHEN** a `concurrency-state` plan covers a requirement's scenarios with one shared entry and no per-scenario test
- **THEN** the validator MUST fail

### Requirement: The full-stack regression runs once per merge

The plan SHALL state that a project's full-stack regression runs once per merge and that its capture stands for the tree that merges: a run on a head whose tree equals the merged default branch, or an earlier capture carried under the existing carry rule because the merged diff cannot change what it observed. No second run on the default branch SHALL be required.

#### Scenario: Head equals merged tree

- **WHEN** the work branch head's tree equals the tree the merge produces
- **THEN** the head's regression run counts and no run on the default branch follows

#### Scenario: Capture carried across an unrelated merge

- **WHEN** the regression was captured on the head and the default branch then merges in only documentation changes the capture cannot observe
- **THEN** the capture is carried with its one-line reason and the regression is not run again

#### Scenario: Negative control

- **WHEN** a plan requires a second full-stack run on the default branch after a head capture of the merging tree
- **THEN** review of that plan MUST fail

### Requirement: Plan review blocks redundant full-stack runs

Plan review SHALL treat as blocking a full-stack run required for each of several slices that merge together. One head run per independently merged slice SHALL NOT be blocked.

#### Scenario: Independently merged slices

- **WHEN** a plan requires one head full-stack run for each of two slices that merge separately
- **THEN** plan review accepts it

#### Scenario: Negative control

- **WHEN** a plan requires a full-stack run for each of two slices that merge together
- **THEN** review of that plan MUST fail

### Requirement: Expensive runs fail fast and classify failures

The plan SHALL state, for its expensive runs, that a run stops at its first failing step unless a step is declared independent, and that a harness or proof-script failure is classified apart from a product failure. Plan review SHALL treat a run that continues past an undeclared failing step, or a full-stack task row without an `Expensive runs` bullet, as blocking.

#### Scenario: Failing first step

- **WHEN** the first step of a full-stack run fails and no step is declared independent
- **THEN** the run stops there and its report classifies the failure as harness or product

#### Scenario: Negative control

- **WHEN** a plan lets an expensive run continue past a failing step that no declaration marks independent
- **THEN** review of that plan MUST fail

### Requirement: The validator and the gate enforce the plan

The change validator and the F2 gate-record validator SHALL refuse a `Verification plan` that omits a requirement, holds an entry without a valid level or proof, a real-surface entry without a reason, or an ambiguous entry (a duplicate, or repeated conflicting `Level` or `Proof` fields), whenever `design.md` has one, and SHALL refuse its absence when the project's installed `omp-gated` schema is version 2 or later. An older or missing schema file keeps the former checks.

#### Scenario: Complete plan accepted

- **WHEN** a change under schema version 2 lists every requirement with a level and proof, and each real-surface entry has a reason
- **THEN** the validator passes

#### Scenario: Change in flight under an older install

- **WHEN** the project's installed schema is version 1 and `design.md` has no `Verification plan`
- **THEN** the validator passes as before

#### Scenario: Malformed section under an older install

- **WHEN** the installed schema is version 1 and `design.md` has a `Verification plan` that omits a requirement
- **THEN** the validator refuses it

#### Scenario: Plan removed before the gate

- **WHEN** a version 2 change loses its `Verification plan` after apply started and reaches the F2 gate record check
- **THEN** the gate refuses it

#### Scenario: Negative control

- **WHEN** a change under schema version 2 has a requirement that the plan does not name
- **THEN** the validator MUST fail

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
