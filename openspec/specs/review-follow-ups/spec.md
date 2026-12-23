# review-follow-ups Specification

## Purpose
Gives the non-blocking findings of a merged OpenSpec change a tracked destination: `/opsx-archive` records them in the repository's register, or without one in the `## Follow-ups` section of the change's plan or roadmap, `/opsx-propose` takes the matching items into the next change, and archiving that change removes them.

## Requirements

### Requirement: Archive collects the change's follow-ups from its gate record
Before the move, `/opsx-archive` SHALL collect follow-ups only from the output of `validate-gate-record.mjs --follow-ups` on the change's gate record, and SHALL NOT open the record or a file it binds. It collects every printed downgrade, and each non-blocking finding that names a concrete consequence (wrong behaviour, a risk, or a defect a missing test would let through) or concerns a risk the gate accepts. It SHALL name withheld replies and downgrades in the summary, unread.

#### Scenario: Notes and follow-up downgrades from the bound replies
- **WHEN** the record overrides a FAIL `implementation-audit` verdict whose trailer holds blocker B1 and one non-blocking note that names wrong behaviour, and its `downgrades` give B1 `disposition: follow-up`
- **THEN** the archive collects exactly those two items, and no tool call of the session reads, searches, lists, prints or copies the record or the trailer

#### Scenario: Finding only in the whole-diff report
- **WHEN** `whole_diff.run` is true and the bound integration-review report holds a follow-up with its consequence that no trailer or downgrade carries
- **THEN** the archive collects it

#### Scenario: Finding in an area out of scope for blocking
- **WHEN** a bound reply holds a finding that names wrong behaviour in an area the gate's `Out of scope for blocking` names
- **THEN** the archive collects it like a note

#### Scenario: Note without a consequence
- **WHEN** a bound reply holds a note that a helper could have a shorter name and says nothing of what goes wrong otherwise
- **THEN** the archive does not collect it, and lists it in its summary as not recorded

#### Scenario: Finding about an accepted risk
- **WHEN** a bound reply repeats, without a consequence of its own, a risk that the change's `gate.md` names under `Accepted residual risks`
- **THEN** the archive collects it

#### Scenario: No gate record
- **WHEN** no gate record exists for the change at the record path `review-work` prescribes (the change's gate opted out, or the record was never written)
- **THEN** the archive collects nothing and its summary says that no gate record was found

#### Scenario: Negative control
- **WHEN** the record holds a `downgrades` entry with `disposition: residual` for a blocker in an area the gate's `Out of scope for blocking` names, an earlier wave's trailer that the record does not bind carries a note, and a bound reply holds a note without a consequence
- **THEN** routing any of them, supplying the consequence a note does not name, or a tool call that opens the record or a file it binds MUST fail the requirement

### Requirement: Routing leaves the gate record and its evidence unchanged
Collecting, recording and removing follow-ups SHALL only read the gate record, its trailers, QA artifacts and reports; it SHALL write only to destination documents. A finding in a trailer is copied, never moved or edited, so every digest the record pins stays valid.

#### Scenario: Pinned digests unchanged after routing
- **WHEN** the archive has routed two items from a gate record
- **THEN** the SHA-256 of the record and of every artifact it pins equal their values before the archive, and `git status` shows changes only in the destination document, the main specs the sync wrote and the moved change folder

#### Scenario: Negative control
- **WHEN** the archive marks a routed note inside its trailer file (for example appending "routed")
- **THEN** that edit MUST fail the requirement, because the trailer digest in the record no longer matches

### Requirement: Follow-ups go to the plan or roadmap the proposal names
When the repository has no register, the destination SHALL be the path under `proposal.md`'s `## Follow-ups destination`; the archive appends there without asking, adding the section at the document's end when it is missing. With `none` or no such section, it SHALL be the one document outside `openspec/` the proposal names with `## Follow-ups`; with none or several, the archive SHALL ask, offering the named documents, an entered path and skip. It SHALL never write elsewhere unasked.

#### Scenario: One named roadmap with the section
- **WHEN** `proposal.md` has no `## Follow-ups destination`, names `docs/roadmap/x.md`, which has `## Follow-ups`, and no other named document has the section
- **THEN** the items are appended to that section without a question

#### Scenario: Declared destination among several named documents
- **WHEN** `proposal.md` declares `docs/roadmap/w.md` and also names `docs/ref.md`; both have `## Follow-ups`
- **THEN** the items are appended to `docs/roadmap/w.md` without a question, and `docs/ref.md` is unchanged

#### Scenario: Declared destination without the section
- **WHEN** `proposal.md` declares `docs/follow-ups.md`, which has no `## Follow-ups` section
- **THEN** the archive adds `## Follow-ups` at the end of `docs/follow-ups.md` with the items, without a question

#### Scenario: Declared none
- **WHEN** `proposal.md` declares `none (no roadmap)` and names exactly one document with `## Follow-ups`
- **THEN** the items are appended to that document without a question

#### Scenario: Proposal names no document
- **WHEN** the proposal names no document and there are collected items
- **THEN** the archive asks, and a path the user enters receives the items under a new `## Follow-ups` section

#### Scenario: Negative control
- **WHEN** `proposal.md` declares `docs/roadmap/w.md`, and the archive writes the items to `docs/ref.md`, which the proposal also names, or asks the user for a destination
- **THEN** that outcome MUST fail the requirement

### Requirement: A follow-up item names its location and source
Each item SHALL be one bullet (in a register, one entry of its form): the finding and its consequence, its location as `PATH:LINE` (or the area), and `Source:` with the change name, the repository path of the bound artifact, and the finding id: the downgrade's blocker id, else the reviewer's own label, else `note <n>` by order in that artifact. The source is the item's identity: an item whose source text is already in the destination, or anywhere in the register, SHALL not be added again.

#### Scenario: Trailer without a wave
- **WHEN** change `c` binds `.omp/team-config/evidence/gate/c/f2/trailer-implementation-audit.txt`, whose second unlabelled note names `src/a.ts:12`
- **THEN** the bullet names `src/a.ts:12` and ends with `Source: \`c\` .omp/team-config/evidence/gate/c/f2/trailer-implementation-audit.txt, note 2`

#### Scenario: Two findings at one location
- **WHEN** one trailer carries two different notes that both name `src/a.ts:12`
- **THEN** both are recorded, as `note 1` and `note 2`

#### Scenario: Same finding id in two artifacts
- **WHEN** two bound trailers each carry the same unlabelled note at `src/a.ts:12`, so both have the finding id `note 1` and the same change name and location
- **THEN** both are recorded, each with its own artifact path in its source

#### Scenario: Source differs only in the change name
- **WHEN** the destination holds a bullet whose source equals a collected item's except for the change name
- **THEN** the collected item is added

#### Scenario: Same source in another file of the register
- **WHEN** the register is a folder, and an item whose source equals a collected item's stands in another file than the one the collected item belongs in
- **THEN** the collected item is not added

#### Scenario: Negative control
- **WHEN** the destination already holds a bullet whose source text equals a collected item's
- **THEN** adding a second bullet with that source MUST fail the requirement

### Requirement: Skipped follow-ups stay visible and never block the archive
Routing SHALL never block or fail the archive. The summary SHALL list in full, with its source, every finding the archive left out because it names no concrete consequence, and those findings alone SHALL NOT cause a question about the destination. When the user skips, or routing writes nothing, the summary SHALL list every collected item in full; otherwise it SHALL name the destination and the number of items added.

#### Scenario: User skips
- **WHEN** the user chooses skip for three collected items
- **THEN** the archive completes and its summary lists the three items in full

#### Scenario: Every finding left out
- **WHEN** a gate record prints two notes that name no consequence and nothing else, and the proposal names no destination
- **THEN** the archive asks nothing, writes no item, and its summary lists both notes in full as not recorded

#### Scenario: Negative control
- **WHEN** the user chooses skip, or the archive leaves out a finding
- **THEN** a summary that omits the items or the finding, or only counts them, MUST fail the requirement

### Requirement: Propose takes matching follow-ups into the new change
Before drafting, `/opsx-propose` SHALL read the `## Follow-ups` sections of the plans or roadmaps the request or project context names and of the declared destination; in a register, what the policy calls open work in the files for the touched code. Each such item whose location or area the change will touch SHALL be listed under `## Follow-ups taken` as its document's path and the item verbatim, and covered by the change's scope, unless the user declines it; others stay.

#### Scenario: Touched location
- **WHEN** project context names `docs/roadmap/w.md`, which lists an item at `src/a.ts:12`, and the change modifies `src/a.ts`
- **THEN** the proposal's `## Follow-ups taken` holds `docs/roadmap/w.md` with that bullet verbatim, and its What Changes covers it

#### Scenario: Item in the declared destination
- **WHEN** the request names only `docs/roadmap/w/s2.md`, the proposal declares `docs/roadmap/w.md` as the follow-up destination, `w.md` lists an item at `src/a.ts:12`, and the change modifies `src/a.ts`
- **THEN** the proposal's `## Follow-ups taken` holds `docs/roadmap/w.md` with that bullet verbatim

#### Scenario: Item in the register
- **WHEN** the register is a folder whose `widgets.md` takes `src/cache.ts` and holds an item about it, no roadmap the request names holds that item, and the change modifies `src/cache.ts`
- **THEN** the proposal's `## Follow-ups taken` holds the path of `widgets.md` with that item verbatim, and no item about code the change leaves alone

#### Scenario: Closed entries in the register
- **WHEN** the register is a table that holds an open row, a row with status `closed` and a row for an accepted risk, all about `src/cache.ts`, and the change modifies `src/cache.ts`
- **THEN** `## Follow-ups taken` holds the open row's item and neither of the other two

#### Scenario: Negative control
- **WHEN** the change modifies `src/a.ts` and the item at `src/a.ts:12` is neither listed nor declined by the user
- **THEN** the proposal MUST fail the requirement

### Requirement: Archiving a change removes the follow-ups it took
For each entry under the proposal's `## Follow-ups taken`, `/opsx-archive` SHALL delete the bullet from the document the entry names before the move; the entry names that document, so the deletion is within the proposal's named documents. When that document no longer holds the bullet, it SHALL look for the item in the register. In the register it SHALL close the item the way the policy names. It SHALL name in its summary every entry whose item it found in neither place.

#### Scenario: Round trip from a roadmap named only in project context
- **WHEN** a fresh `/opsx-propose` session took an item from `docs/roadmap/w.md`, which neither the request nor the rest of the proposal names, and a later fresh `/opsx-archive` session archives that change
- **THEN** after the archive `docs/roadmap/w.md` no longer holds the bullet

#### Scenario: Item moved into the register
- **WHEN** an entry names a bullet in `docs/roadmap/charts.md`, and a run has since moved that bullet to `docs/follow-ups/charts.md`
- **THEN** after the archive the register no longer holds the item as open work, and the summary does not report it as missing

#### Scenario: Register that keeps closed rows
- **WHEN** the taken item is a row of a register whose policy says that a closed row stays with the status `closed` and its evidence
- **THEN** the row keeps its id and place, and its status and evidence change

#### Scenario: Negative control
- **WHEN** the archive completes and the taken item is still open in its document or in the register
- **THEN** that outcome MUST fail the requirement

### Requirement: The bump procedure names every team addition to the generated commands
The README's OpenSpec bump procedure SHALL name each team addition to the generated `opsx-*.md` commands (command, step, title) and SHALL tell the maintainer to re-apply all of them after regenerating, so a bump cannot silently drop the follow-up steps.

#### Scenario: Bump after this change
- **WHEN** a maintainer follows the procedure for a new OpenSpec version
- **THEN** it names the `opsx-apply.md` worktree step, the `opsx-archive.md` follow-up step, the `opsx-propose.md` follow-up step, the `opsx-propose.md` follow-up destination step and the `opsx-propose.md` goal-mode continuation as the expected diff and the steps to re-apply

#### Scenario: Negative control
- **WHEN** the procedure names the other additions but not the `opsx-propose.md` follow-up destination step
- **THEN** that procedure MUST fail the requirement

### Requirement: Propose declares the follow-up destination
`/opsx-propose` SHALL end `proposal.md` with `## Follow-ups destination`, holding one repository path or `none (<reason>)`. Without a register, a document the user named as destination is the path. Else it SHALL be the one plan or roadmap the change is a slice of that has `## Follow-ups` (named by the request or project context, or linking a document the request names); with no such, the one named document with the section. Two or more at either step, or none, give `none`.

#### Scenario: Roadmap reached through the slice's source document
- **WHEN** the request names only `docs/roadmap/w/s2.md`, which `docs/roadmap/w.md` links as a slice, `w.md` has `## Follow-ups`, and the proposal also names `docs/ref.md`, which has the section too
- **THEN** the proposal's `## Follow-ups destination` holds `docs/roadmap/w.md`

#### Scenario: Two programs
- **WHEN** the request names `docs/roadmap/w.md` and `docs/roadmap/v.md` as the programs the change serves, and both have `## Follow-ups`
- **THEN** the section holds `none` with a reason naming both

#### Scenario: No candidate
- **WHEN** the roadmap the request names has no `## Follow-ups` section and no document the proposal names has one
- **THEN** the section holds `none` with a reason, and no document is edited

#### Scenario: User names a document
- **WHEN** no policy exists, the user says that follow-ups go to `docs/notes.md`, which has no `## Follow-ups` section, and the change is a slice of `docs/roadmap/w.md`, which has one
- **THEN** the section holds `docs/notes.md`

#### Scenario: Negative control
- **WHEN** the request names `docs/ROADMAP.md`, which has no `## Follow-ups` section, and the user named no destination
- **THEN** a proposal that declares `docs/ROADMAP.md` MUST fail the requirement

### Requirement: The maintenance policy names the repository's one register
`/opsx-propose` and `/opsx-archive` SHALL read the one `maintenance-policy.md` that Git tracks in the checkout they work in, and SHALL treat the one file or folder it names as its register as the repository's register. Without a policy they SHALL work as in a repository without a register. With several policies, or one that names several documents, they SHALL do the same and SHALL say so in their output.

#### Scenario: No policy
- **WHEN** a change whose proposal declares `docs/roadmap/w.md` is archived in a repository that tracks no `maintenance-policy.md`
- **THEN** the items are appended to `docs/roadmap/w.md`

#### Scenario: Several policies
- **WHEN** Git tracks two files named `maintenance-policy.md`, and the archived proposal declares `docs/roadmap/w.md`
- **THEN** the items are appended to `docs/roadmap/w.md`, and the summary names both policies

#### Scenario: Policy that names two documents
- **WHEN** the one policy names two documents as its register, and the request makes the change a slice of `docs/roadmap/w.md`, which has `## Follow-ups`
- **THEN** the proposal declares `docs/roadmap/w.md`, and the output says that the policy names no single register

#### Scenario: Negative control
- **WHEN** Git tracks two policies and the archive writes the items to the register that one of them names
- **THEN** that outcome MUST fail the requirement

### Requirement: The archive writes follow-ups to the register
When the repository has a register, `/opsx-archive` SHALL add every collected item to it without a question, whatever destination the proposal declares. In a folder, each item SHALL go to the file that the policy gives the code where the fix would be made. An item SHALL have the form the policy describes and still name its source. The summary SHALL name each file and the number of items added to it.

#### Scenario: Older proposal declares its roadmap
- **WHEN** the policy names the folder `docs/follow-ups/`, and the proposal declares `docs/roadmap/widgets.md`
- **THEN** the items are in the register, and `docs/roadmap/widgets.md` is unchanged

#### Scenario: Items for two parts of the code
- **WHEN** one collected item is fixed in `src/cache.ts` and another in `src/shell/budget.ts`, and the policy gives these to `widgets.md` and `shell.md`
- **THEN** each item is in its own file, and the summary names both files with their counts

#### Scenario: Register that is a table
- **WHEN** the policy describes the register as one table with ids and a status
- **THEN** each item is a new row with the next free id, the status of open work, and its source

#### Scenario: Negative control
- **WHEN** a register exists and the archive appends the items to the roadmap the proposal declares, or asks for a destination
- **THEN** that outcome MUST fail the requirement

### Requirement: Propose declares the register as the destination
When the repository has a register, `/opsx-propose` SHALL declare the register's path, as the policy names it, under `## Follow-ups destination`, whatever roadmap the change belongs to. When the user named another document as the destination, its output SHALL say that the register takes that document's place.

#### Scenario: Slice of a roadmap
- **WHEN** the policy names `docs/follow-ups/` as the register, and the change is a slice of `docs/roadmap/widgets.md`, which has `## Follow-ups`
- **THEN** the section holds `docs/follow-ups/`

#### Scenario: User names another document
- **WHEN** the policy names `docs/follow-ups/` as the register and the user says that follow-ups go to `docs/notes.md`
- **THEN** the section holds `docs/follow-ups/`, and the output says that the register takes the place of `docs/notes.md`

#### Scenario: Negative control
- **WHEN** a register exists, and the proposal declares the roadmap, or declares the register in place of the user's document and says nothing about it
- **THEN** that outcome MUST fail the requirement
