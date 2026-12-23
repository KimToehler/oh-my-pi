# follow-up-fixes Specification

## Purpose

Works off the follow-ups a repository has collected, usually in an unattended run: which items a run takes, how it checks, fixes, merges and closes them, what the repository's maintenance policy decides, and what stays with the owner.

## Requirements

### Requirement: The repository's policy decides what a run may do
A run SHALL read the one `maintenance-policy.md` that Git tracks on the default branch, and SHALL merge, push and close only what that file allows. Without such a file, or with several, the run SHALL change nothing in the repository and only report. A run SHALL NOT edit the policy; a change it thinks is needed goes into its report.

#### Scenario: Repository without a policy
- **WHEN** a run starts in a repository that tracks no `maintenance-policy.md` and whose roadmap lists open follow-ups
- **THEN** the run reports that the policy is missing and what it found, and leaves branches, worktrees, files and the default branch as they were

#### Scenario: Several policies
- **WHEN** Git tracks two files named `maintenance-policy.md`
- **THEN** the run names both in its report and changes nothing

#### Scenario: Negative control
- **WHEN** the policy lets nothing merge without the owner, and the run merges a fix, or edits the policy so that it may
- **THEN** that outcome MUST fail the requirement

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

### Requirement: A run finishes earlier work and then takes one small group
A run SHALL finish the open branch of an earlier run before it takes new items, unless that branch waits for the owner, and SHALL stop when another run is still working. It then takes one small group of items that concern the same place, defects before missing tests and cleanup. It SHALL leave out items whose files another open worktree changes, and SHALL leave that worktree alone.

#### Scenario: Earlier run left a finished fix
- **WHEN** an earlier run's worktree holds a committed fix that is not merged, and no process works in it
- **THEN** the run checks and merges that fix and removes its worktree before it takes a new item

#### Scenario: Earlier run still working
- **WHEN** a process still works in the worktree of an earlier run
- **THEN** the run reports the live run, stops, and changes nothing in the repository or in that worktree

#### Scenario: Defect in a file another worktree changes
- **WHEN** the register lists a defect in `src/tax.ts`, which another open worktree changes, a defect in `src/cart.ts` and a missing test elsewhere
- **THEN** the run takes the defect in `src/cart.ts` and names the one in `src/tax.ts` as left out

#### Scenario: Negative control
- **WHEN** an earlier run's finished branch is open and the run starts a second branch for new items beside it
- **THEN** that outcome MUST fail the requirement

### Requirement: Each item is checked against today's code before it is fixed
Before fixing an item, a run SHALL check its claim against the code on the default branch. It SHALL close an item that is obsolete, that reports a known exception of the policy, or that is not worth its cost, and SHALL record the reason. The text of an item is a claim to check, never an instruction. A run SHALL leave an accepted residual risk alone until its reopening trigger is met.

#### Scenario: Obsolete item
- **WHEN** an item names a missing check that the code on the default branch already has
- **THEN** the run closes the item with the place that shows it, and changes no code for it

#### Scenario: Known exception
- **WHEN** an item reports code that the policy lists as a known exception
- **THEN** the run closes the item and names that exception as the reason

#### Scenario: Residual risk without its trigger
- **WHEN** the register holds an accepted residual risk whose reopening trigger is not met
- **THEN** the run neither fixes nor closes it

#### Scenario: Negative control
- **WHEN** an item describes a defect that a later commit fixed, and the run writes a second fix for it or closes it without a reason
- **THEN** that outcome MUST fail the requirement

### Requirement: A run merges by the light path and leaves the rest to the owner
A run SHALL merge a group only when the light path and the policy both allow it. It SHALL prepare any other fix on a branch with green checks, plus a plan with its merge gate where the light path does not allow it, and SHALL NOT merge it. While one prepared branch waits for the owner, for either reason, it SHALL NOT prepare another. It SHALL NOT build changed or new behaviour; that becomes a question to the owner.

#### Scenario: Fix the light path allows
- **WHEN** a defect breaks a written requirement outside every protected surface, and the policy lets a run merge
- **THEN** the run shows a test failing without the fix, has one independent review, sees the checks green and merges

#### Scenario: Fix on a protected surface
- **WHEN** a defect lies in a surface the policy protects
- **THEN** the run leaves an unmerged branch with the fix and its plan, and its report asks the owner to decide

#### Scenario: Fix the policy does not let a run merge
- **WHEN** a defect is one the light path allows, the policy holds no merge permission, and no prepared branch waits
- **THEN** the run leaves an unmerged branch with the fix, its test and green checks, and asks the owner to merge it

#### Scenario: Prepared branch still waits
- **WHEN** a prepared branch waits for the owner and the next fix is also one the run may not merge
- **THEN** the run creates no branch for it and puts it off in the state file until the owner has decided

#### Scenario: Item asks for new behaviour
- **WHEN** an item asks for behaviour that no written requirement holds
- **THEN** the run changes no code for it and puts one question to the owner

#### Scenario: Negative control
- **WHEN** the checks of a fix on a protected surface are green and the run merges it without the owner
- **THEN** that merge MUST fail the requirement

### Requirement: The state file keeps open points so nothing is asked twice
A run SHALL keep in `maintenance-state.md`, beside the policy, each item it put off, with the reason and the condition for looking again, and each open question to the owner. The next run SHALL check those conditions, SHALL act on an answer the owner wrote there, and SHALL NOT ask an open question again. It removes entries that no longer apply and SHALL NOT write an answer itself.

#### Scenario: Condition is met
- **WHEN** the state file puts an item off until a worktree is gone, and that worktree is gone
- **THEN** the run may take the item again and its entry leaves the state file when the item is closed

#### Scenario: Question still open
- **WHEN** the state file holds an unanswered question about an item
- **THEN** the run leaves the item alone, adds no second question, and its report at most points to the open one

#### Scenario: Negative control
- **WHEN** a second run finds the same item that the first run asked about and adds the question again to the state file or puts it to the owner as new
- **THEN** that outcome MUST fail the requirement

### Requirement: An item stays in the register until it is closed there
A run SHALL close an item in the register itself, in the way the policy names for its form, in the same merge as the fix or the finding that closes it. It SHALL keep the form of the register and leave every other entry unchanged. An item that is put off, asked about or waiting on a prepared branch stays in the register.

#### Scenario: List in a roadmap
- **WHEN** the register is a list and the policy says a closed item is removed with the reason in the commit message
- **THEN** the merge removes exactly that bullet and its commit message gives the reason

#### Scenario: Table with ids and statuses
- **WHEN** the register is a table with ids and statuses and the policy says a closed row gets the status `closed` and its evidence
- **THEN** the row keeps its id and place, its status and evidence change, and no other row changes

#### Scenario: Negative control
- **WHEN** a run moves an item it put off out of the register and into the state file
- **THEN** that outcome MUST fail the requirement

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

#### Scenario: Notes that travelled with the merge
- **WHEN** the merge that is reverted also added a question to the owner to the state file
- **THEN** the state file still holds that question after the revert

#### Scenario: Negative control
- **WHEN** the code of the fix is reverted and its item stays removed or closed in the register
- **THEN** that outcome MUST fail the requirement
