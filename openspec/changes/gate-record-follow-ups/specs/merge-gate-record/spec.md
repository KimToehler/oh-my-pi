# Spec Delta

## ADDED Requirements

### Requirement: The follow-ups report prints what the record binds for follow-up
`validate-gate-record.mjs --follow-ups --record <path>` SHALL print every `downgrades` entry with `disposition: follow-up`, each with its invocation, blocker, reason and the trailer path of its invocation, and the text of each file the record binds as a reply: each `verdicts[].trailer_artifact`, and `whole_diff.report` when `whole_diff.run` is true, each under a line naming its repository path. It SHALL print nothing of any other file and SHALL write no file.

#### Scenario: Overridden record with a whole-diff report
- **WHEN** the record overrides a FAIL `implementation-audit` verdict whose trailer holds blockers B1 and B2, its `downgrades` give B1 `disposition: follow-up` and B2 `disposition: residual`, and `whole_diff.run` is true with a bound report
- **THEN** stdout holds one downgrade line for B1 naming the audit trailer's path, the full text of the audit trailer and of the report each under its path, and no downgrade line for B2; the exit code is 0

#### Scenario: No record at the path
- **WHEN** `--record` names a path where no file exists
- **THEN** stdout says that no gate record exists at that path and the exit code is 0

#### Scenario: Unparseable record
- **WHEN** the file at `--record` is not a JSON object of the record schema
- **THEN** stdout is `blocked`, stderr names the defect, no reply text is printed and the exit code is 1

#### Scenario: Negative control
- **WHEN** the record's evidence folder also holds a reply from an earlier wave that no `verdicts[].trailer_artifact` names, and the record holds a `disposition: residual` downgrade
- **THEN** printing any byte of the unbound reply or a line for the residual downgrade MUST fail the requirement

### Requirement: The follow-ups report prints a bound file only after its digest and credential checks
The follow-ups report SHALL print a bound file only when its bytes match the record's digest for it and, in a repository with `.omp/app-qa.json` at its root, the app QA evidence scan of the record and of that file exited clean. Otherwise it SHALL print one line naming the file's path as withheld with the reason, and no byte of it; a record that does not scan clean yields no downgrade and no reply.

#### Scenario: A reply changed after the review
- **WHEN** a bound trailer's bytes no longer hash to its `trailer_sha256`
- **THEN** that trailer is reported withheld with a digest reason, and the other bound files are printed

#### Scenario: A credential in a reply of a repository with an app QA configuration
- **WHEN** the repository has `.omp/app-qa.json` with a scan sentinel, and the bound trailer holds that sentinel while the bound report does not
- **THEN** the trailer is reported withheld with a scan reason, the report is printed, and the sentinel appears in neither stdout nor stderr

#### Scenario: The scan cannot run
- **WHEN** the repository has `.omp/app-qa.json` and the evidence scan exits with a configuration error or is not installed next to the review-work skill
- **THEN** no downgrade and no reply is printed, and every bound file is reported withheld with a scan reason

#### Scenario: A `--repo` below the repository root
- **WHEN** the repository root holds `.omp/app-qa.json` and `--repo` names a directory below that root
- **THEN** stdout is `blocked`, stderr names `--repo`, no downgrade and no reply is printed and the exit code is 1

#### Scenario: A repository without an app QA configuration
- **WHEN** the repository has no `.omp/app-qa.json` and every digest matches
- **THEN** every bound file is printed without a scan

#### Scenario: Negative control
- **WHEN** the record scans clean and a bound reply holds the configured scan sentinel in a repository with `.omp/app-qa.json`
- **THEN** any output of the follow-ups report that holds the sentinel MUST fail the requirement
