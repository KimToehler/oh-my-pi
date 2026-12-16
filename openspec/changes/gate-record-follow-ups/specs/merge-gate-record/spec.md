# Spec Delta

## ADDED Requirements

### Requirement: The follow-ups report prints what the record binds for follow-up
`validate-gate-record.mjs --follow-ups --record <path>` SHALL print each follow-up downgrade (invocation, blocker, reason, trailer path), each residual downgrade only as a not-for-follow-up line with its invocation and blocker, and the text of each reply the record binds (each verdict's trailer, and the whole-diff report when one ran) under a line naming its path. It SHALL print no other file, write no file, and not depend on HEAD or `reviewed_sha`.

#### Scenario: Overridden record with a whole-diff report
- **WHEN** the record overrides a FAIL `implementation-audit` verdict whose trailer holds blockers B1 and B2, its `downgrades` give B1 `disposition: follow-up` and B2 `disposition: residual`, and `whole_diff.run` is true with a bound report
- **THEN** stdout holds one downgrade line for B1 naming the audit trailer's path, one not-for-follow-up line for B2 without its reason, the full text of the audit trailer and of the report each under its path, and no downgrade line for B2; the exit code is 0

#### Scenario: Record read after the merge
- **WHEN** a commit after the record's `reviewed_sha` changed source files outside the evidence folder, and every bound digest still matches
- **THEN** the report is printed as for an unchanged HEAD and the exit code is 0

#### Scenario: No record at the path
- **WHEN** `--record` names a path where no file exists
- **THEN** stdout says that no gate record exists at that path and the exit code is 0

#### Scenario: Unparseable record
- **WHEN** the file at `--record` is not a JSON object of the record schema
- **THEN** stdout is `blocked`, stderr names the defect, no reply text is printed and the exit code is 1

#### Scenario: Negative control
- **WHEN** the record's evidence folder also holds a reply from an earlier wave that no `verdicts[].trailer_artifact` names, and the record holds a `disposition: residual` downgrade
- **THEN** printing any byte of the unbound reply, or the residual downgrade's reason or a downgrade line for it, MUST fail the requirement

### Requirement: The follow-ups report prints a bound file only after its digest and credential checks
The report SHALL print a bound file only when its bytes match the record's digest and, in a repository with `.omp/app-qa.json`, the app QA scan of the record and that file was clean; otherwise it SHALL name the file withheld with the reason, and each follow-up downgrade of a withheld trailer withheld without its reason. In such a repository, a record that fails its scan or holds a backslash SHALL yield only a withheld line for the `--record` path and no record value on either stream.

#### Scenario: A reply changed after the review
- **WHEN** a bound trailer's bytes no longer hash to its `trailer_sha256`
- **THEN** that trailer is reported withheld with a digest reason, and the other bound files are printed

#### Scenario: A credential in a reply of a repository with an app QA configuration
- **WHEN** the repository has `.omp/app-qa.json` with a scan sentinel, and the bound trailer holds that sentinel while the bound report does not
- **THEN** the trailer is reported withheld with a scan reason, the report is printed, and the sentinel appears in neither stdout nor stderr

#### Scenario: A credential in the record
- **WHEN** the repository has `.omp/app-qa.json` with a scan sentinel, every bound reply is clean, and the record holds the sentinel, literally or written with JSON `\u` escapes, in a downgrade reason or in a bound trailer's path
- **THEN** stdout names only the record path as withheld with a scan reason, no downgrade, bound path or reply is printed, and the sentinel appears in neither stdout nor stderr

#### Scenario: An escaped record string
- **WHEN** the repository has `.omp/app-qa.json` and the record is clean except that a downgrade reason is written with a JSON `\u` escape
- **THEN** stdout names only the record path as withheld with the reason `record string escaped`, and no downgrade, bound path or reply is printed

#### Scenario: The whole-diff report fails a check
- **WHEN** the record and the trailers are clean, and the bound whole-diff report no longer matches its digest or holds the scan sentinel
- **THEN** the report is reported withheld with the reason, the trailers are printed, and the sentinel appears in neither stdout nor stderr

#### Scenario: A downgrade whose trailer is withheld
- **WHEN** the record scans clean and overrides a FAIL verdict with a `disposition: follow-up` downgrade, and that verdict's trailer holds the scan sentinel
- **THEN** the trailer is reported withheld, the downgrade is named withheld by its invocation and blocker with no reason and no downgrade line, and the sentinel appears in neither stdout nor stderr

#### Scenario: The scan cannot run
- **WHEN** the repository has `.omp/app-qa.json` and the evidence scan exits with a configuration error or is not installed next to the review-work skill
- **THEN** stdout names only the record path as withheld with a scan reason, and no downgrade, bound path or reply is printed

#### Scenario: A `--repo` below the repository root
- **WHEN** the repository root holds `.omp/app-qa.json` and `--repo` names a directory below that root
- **THEN** stdout is `blocked`, stderr names `--repo`, no downgrade and no reply is printed and the exit code is 1

#### Scenario: A repository without an app QA configuration
- **WHEN** the repository has no `.omp/app-qa.json`, every digest matches, and the record holds a JSON escape (`\"` in a reason)
- **THEN** every bound file is printed without a scan

#### Scenario: Negative control
- **WHEN** the record scans clean and a bound reply holds the configured scan sentinel in a repository with `.omp/app-qa.json`
- **THEN** any output of the follow-ups report that holds the sentinel MUST fail the requirement
