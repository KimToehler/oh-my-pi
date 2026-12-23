## MODIFIED Requirements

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
