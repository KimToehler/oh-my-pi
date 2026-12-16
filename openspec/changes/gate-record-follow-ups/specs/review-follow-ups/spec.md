# Spec Delta

## MODIFIED Requirements

### Requirement: Archive collects the change's follow-ups from its gate record
Before moving the change, `/opsx-archive` SHALL collect its follow-ups from the output of `validate-gate-record.mjs --follow-ups` run on the change's gate record, and SHALL NOT open the record or a file it binds: every printed downgrade, and every non-blocking finding (a note, or a finding in an area the gate's `Out of scope for blocking` names) in the printed replies, never a blocker the output marks not for follow-up. A reply or downgrade the output reports withheld SHALL be named in the summary, stays unread and is not collected.

#### Scenario: Notes and follow-up downgrades from the bound replies
- **WHEN** the record overrides a FAIL `implementation-audit` verdict whose trailer holds blocker B1 and one non-blocking note, and its `downgrades` give B1 `disposition: follow-up`
- **THEN** the archive collects exactly those two items, and no tool call of the session reads, searches, lists, prints or copies the record or the trailer

#### Scenario: Finding only in the whole-diff report
- **WHEN** `whole_diff.run` is true and the bound integration-review report holds a follow-up that no trailer or downgrade carries
- **THEN** the archive collects it

#### Scenario: No gate record
- **WHEN** no gate record exists for the change at the record path `review-work` prescribes (the change's gate opted out, or the record was never written)
- **THEN** the archive collects nothing and its summary says that no gate record was found

#### Scenario: Negative control
- **WHEN** the record holds a `downgrades` entry with `disposition: residual` for a blocker in an area the gate's `Out of scope for blocking` names, and an earlier wave's trailer that the record does not bind carries a note
- **THEN** routing either of them, or a tool call that opens the record or a file it binds instead of running the follow-ups report, MUST fail the requirement
