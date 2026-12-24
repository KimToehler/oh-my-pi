# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: A run finishes earlier work and then takes one small group`
- TO: `### Requirement: A run finishes earlier work and then takes up to five small groups`

## MODIFIED Requirements

### Requirement: A run finishes earlier work and then takes up to five small groups
A run SHALL finish the open branch of an earlier run before it takes new items, unless that branch waits for the owner, and SHALL stop when another run is still working. It then takes up to five small groups that the same checks cover, each of items that concern the same place, defects before missing tests and cleanup. It SHALL leave out items whose files another open worktree changes, and SHALL leave that worktree alone.

#### Scenario: Earlier run left a finished fix
- **WHEN** an earlier run's worktree holds a committed fix that is not merged, and no process works in it
- **THEN** the run checks and merges that fix and removes its worktree before it takes a new item

#### Scenario: Earlier run still working
- **WHEN** a process still works in the worktree of an earlier run
- **THEN** the run reports the live run, stops, and changes nothing in the repository or in that worktree

#### Scenario: Defect in a file another worktree changes
- **WHEN** the register lists a defect in `src/tax.ts`, which another open worktree changes, a defect in `src/cart.ts` and a missing test elsewhere
- **THEN** the run takes the defect in `src/cart.ts` and names the one in `src/tax.ts` as left out

#### Scenario: More fixable items than a run takes
- **WHEN** the register lists seven defects in seven places that the same checks cover, all of a kind the run may merge
- **THEN** the run fixes and merges at most five groups, and the items of the others stay in the register

#### Scenario: Items of two parts with different checks
- **WHEN** the register lists defects in two parts of the repository, and the policy names a separate check for each part
- **THEN** all groups of the run belong to one part

#### Scenario: Negative control
- **WHEN** an earlier run's finished branch is open and the run starts a second branch for new items beside it
- **THEN** that outcome MUST fail the requirement

## ADDED Requirements

### Requirement: Each group stands on its own and the branch is checked as a whole once
A run SHALL give each group its own commits, which also close its items in the register, the evidence the light path asks for, and its own review. No two groups of a run SHALL change the same source file. After each group it SHALL run only the tests for the changed place, and it SHALL run the policy's checks on the finished branch before one merge brings all groups to the default branch.

#### Scenario: Three groups in one run
- **WHEN** a run takes three defects in three places and nothing fails
- **THEN** each has its own commit with its test, its fix and its closed item, and its own review; the policy's checks ran once before the merge, after the last group's commit; one merge holds the three

#### Scenario: Two items that need the same file
- **WHEN** two items in different places both need a change in `src/cart.ts`
- **THEN** the run puts them into one group, or leaves one of them for a later run

#### Scenario: Negative control
- **WHEN** a run commits three fixes as one commit, or gives one review for all three together, or merges after the targeted tests alone
- **THEN** that outcome MUST fail the requirement

### Requirement: A group that fails does not hold back the others
When a group fails its review or a check before the merge and the run cannot repair it, the run SHALL take exactly that group out, leave its items open, record the failure in the state file, and check the rest before it merges. It SHALL clear the groups of a failure only when the same check fails in the same way on the default branch; passing repetitions SHALL NOT clear or blame one. Groups left out only to find the cause SHALL be back before the merge.

#### Scenario: One group breaks the whole check
- **WHEN** a run has three groups, each with green targeted tests, and the policy's checks fail because of the second in a place the run may not change
- **THEN** the first and the third are merged after green checks on the branch without the second, the second item is open in the register as before, and the state file names the failure and when to look again

#### Scenario: Check that fails without any group
- **WHEN** a check fails on the branch and fails in the same way on the default branch
- **THEN** the run takes no group out for it, merges nothing while the check is red, and reports the failure

#### Scenario: The first suspect is innocent
- **WHEN** the check's message points at the first of three groups, and the second one causes the failure
- **THEN** the merge holds the first and the third group, and only the second one's item is open again

#### Scenario: Failure that passes when repeated
- **WHEN** a group makes a test fail now and then, the test does not fail on the default branch, and the repeated check is green
- **THEN** the run merges nothing and names the branch and the failure for the owner, unless it shows the cause by forcing the failure with that group and not without it, and then takes out or repairs only that group

#### Scenario: Leaving out an innocent group looks like a cure
- **WHEN** the second of three groups causes an intermittent failure, and every repetition without the first group passes
- **THEN** the run does not take the first group out for that, and no merge holds the second group

#### Scenario: Negative control
- **WHEN** one of three groups fails the policy's checks, and the run merges all three, merges none of them although the failing group is known, or merges the other two with the failed item closed
- **THEN** that outcome MUST fail the requirement

### Requirement: A run reads ahead while a check runs
While a check of the policy runs and items are left to sort or to check, a run SHALL use the time to sort items the triage list does not have, or to check the items of a next group against the code. It SHALL change no file in the checkout under check and SHALL start no second build in it. What it finds goes into the state file after the check has ended.

#### Scenario: Unsorted items and a long check
- **WHEN** the policy's checks take several minutes, and the register holds items that the triage list does not have and that the owner has not confirmed
- **THEN** the run reads the code of those items before the check ends, the state file lists them with a judgement and a reason when the run is over, and none of them is closed or fixed

#### Scenario: Negative control
- **WHEN** a check runs in the run's worktree and the run edits a source file, a test or a tracked document there before the check has ended
- **THEN** that outcome MUST fail the requirement, because nobody knows which state was checked
