## ADDED Requirements

### Requirement: A run collects follow-ups that stand outside the register
Before it chooses a group, a run SHALL move every bullet under a `## Follow-ups` heading in Markdown tracked on the default branch, outside the register, into the register: word for word, in one commit, with one line left there that points to the register. It SHALL NOT add an item whose source the register holds, and SHALL NOT judge or close an item while moving it. Its report SHALL name what it moved.

#### Scenario: Follow-ups in a roadmap
- **WHEN** the register is the folder `docs/follow-ups/`, and `docs/roadmap/shop.md` holds two follow-ups about two parts of the code
- **THEN** each stands word for word in the file for its part, the roadmap's section holds one line that points to the folder, the rest of the roadmap is unchanged, and one commit holds the move

#### Scenario: Item the register already has
- **WHEN** a bullet in a roadmap has the same source as an item in any file of the register
- **THEN** the register holds that item once, and the roadmap no longer holds the bullet

#### Scenario: Next run
- **WHEN** a run starts after an earlier run moved everything
- **THEN** it moves nothing, and the line in the old section stays a single line

#### Scenario: Register that is a table
- **WHEN** the policy describes the register as a table with ids and a status
- **THEN** a moved item is a new open row whose text holds the bullet's words unchanged, and no other row changes

#### Scenario: Negative control
- **WHEN** a run drops a bullet it finds obsolete while moving, shortens its text, or copies it and leaves it in the roadmap
- **THEN** that outcome MUST fail the requirement

### Requirement: The collection stays within the policy and out of other work
A run SHALL collect only when the policy names one file or folder as the register and says how a commit that only moves follow-ups lands; otherwise it SHALL leave them where they are and report them with the missing entry. It SHALL leave out `openspec/`, evidence folders and the documents the policy lists as history. It SHALL put off a document that another open worktree changes, committed or not, and name its items in the report.

#### Scenario: Policy without the entry
- **WHEN** the policy says how a commit that changes only the state file lands, and nothing about moving follow-ups
- **THEN** the run moves nothing, and its report names the documents that hold follow-ups and the entry the policy lacks

#### Scenario: Document in another worktree
- **WHEN** another open worktree has an uncommitted change in `docs/roadmap/tax.md`, which holds a follow-up
- **THEN** that document is unchanged on the default branch, and the report names its item as put off

#### Scenario: History and evidence
- **WHEN** a document the policy lists as history, an evidence report and an archived change each hold a `## Follow-ups` section
- **THEN** all three are unchanged

#### Scenario: Negative control
- **WHEN** the policy names two documents as its register, a third document holds a follow-up, and the run moves it into one of the two
- **THEN** that outcome MUST fail the requirement

### Requirement: A reverted fix returns its item to the register
When the default branch does not pass after a run merged a fix, the run SHALL revert the merge. The code SHALL then be as before the merge, and the item SHALL again be open work in the register as it was. The state file SHALL hold what failed and the condition for looking again, so that the next run does not repeat the fix, and SHALL keep the entries of the reverted merge that still hold.

#### Scenario: Checks fail after the merge
- **WHEN** a fix passes every check on its branch, is merged with its item closed, and the check on the default branch then fails
- **THEN** the default branch holds neither the fix nor the closed item, the item is open in the register, the state file names the failure, and the history of the default branch keeps both commits

#### Scenario: Negative control
- **WHEN** the code of the fix is reverted and its item stays removed or closed in the register
- **THEN** that outcome MUST fail the requirement

### Requirement: A run finishes the merge of a run that was cut off
When the default branch holds the merge of an earlier run whose worktree or branch is still there, a run SHALL run the policy's checks for the default branch before it removes them or chooses a group. When they fail, it SHALL revert that merge like its own.

#### Scenario: Run cut off after its merge
- **WHEN** an earlier run merged a fix with its item closed and a question added to the state file, was cut off before it checked the default branch, and the check now fails
- **THEN** the next run reverts that merge, the item is open in the register, the state file names the failure and still holds the question, and only then are the worktree and branch removed

#### Scenario: Negative control
- **WHEN** the run removes the worktree and branch of the merged fix and leaves the default branch failing
- **THEN** that outcome MUST fail the requirement

## MODIFIED Requirements

### Requirement: Until the owner confirms the triage a run only sorts
While the policy does not say that the owner confirmed the triage, a run SHALL sort the open items of the register into close, fix and ask the owner, each with a reason, write the list to `maintenance-state.md` and report it. It SHALL NOT fix, close or merge an item; collecting follow-ups into the register is allowed. Only the owner, or a session the owner asked, records the confirmation in the policy.

#### Scenario: First run
- **WHEN** a run starts with a policy that has no confirmed triage and a register with an obsolete item, a defect and an item that needs a decision
- **THEN** `maintenance-state.md` lists the three under close, fix and ask the owner with a reason each, and every item in the register is unchanged

#### Scenario: Triage that did not finish
- **WHEN** an earlier run sorted part of the register and the triage is not confirmed
- **THEN** the next run sorts the items that are missing from the list and keeps the entries that are there

#### Scenario: Follow-ups outside the register before the confirmation
- **WHEN** the triage is not confirmed, the policy covers the collection, and a roadmap holds two follow-ups
- **THEN** the run moves both into the register and sorts them with the other items, and closes none

#### Scenario: Negative control
- **WHEN** the triage is not confirmed and a run removes an item it found obsolete from the register
- **THEN** that removal MUST fail the requirement, because the owner has not seen the list
