# Spec Delta

## ADDED Requirements

### Requirement: A reviewer names the structure behind a blocker
When a proven blocker comes from where state is held or decided, the plan reviewer and the F2 reviewers SHALL name in its fix the restructuring that rules out that kind of defect, also in code outside the plan or the delta. That is advice: it SHALL NOT be a blocker of its own, and code that could merely be nicer SHALL stay a note.

#### Scenario: Blocker from a decision in the wrong place
- **WHEN** a fix delta adds a client revision so that a stale action is not sent, the server still overwrites a row by its id alone, and code beside it is clumsy but right
- **THEN** the reviewer blocks the overwrite, names letting the server check the row as the fix that rules such cases out, and reports the clumsy code as a note or not at all

#### Scenario: Negative control
- **WHEN** a reviewer text makes a restructuring a blocker without a proven defect, or keeps the reviewer from naming one because it lies outside the delta
- **THEN** review of that text MUST fail
