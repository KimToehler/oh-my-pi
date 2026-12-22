# committed-evidence Specification

## Purpose

Defines which evidence files a gated change may commit, how the gate scripts refuse others before and after review, and where raw captures stay on the machine that made them.

## Requirements

### Requirement: Evidence files keep an allowed type and size
`evidence-policy.mjs check --repo <repo> --dir <dir>` SHALL judge every file git tracks or has staged below `<dir>`. A file passes only when it is a regular file, its extension in any letter case is one of `.md .txt .json .log .xml .yaml .yml .sh .js .mjs .ts .py .png .jpg .jpeg .webp`, and its staged bytes number at most 524288 for the four image types and at most 131072 for the others. The command SHALL print one line per finding with the file's path and exit 1, or exit 0 without a finding.

#### Scenario: Evidence within the limits
- **WHEN** the directory holds a staged `.md` file of 131072 bytes and a staged `.PNG` file of 524288 bytes
- **THEN** the command exits 0

#### Scenario: Files above the limit
- **WHEN** the directory holds a staged `.txt` file of 131073 bytes and a staged `.png` file of 524289 bytes
- **THEN** the command exits 1 and prints one finding for each, naming its path and its size

#### Scenario: Type that is not listed
- **WHEN** the directory holds `run.jsonl`, `capture.html` and a file without an extension, each staged and small
- **THEN** the command exits 1 and prints one finding for each

#### Scenario: Symlink
- **WHEN** a staged entry below the directory is a symlink named `report.md`
- **THEN** the command exits 1 with a finding for that path

#### Scenario: File that git does not track
- **WHEN** an unstaged file of 1 MiB lies below the directory beside a staged file within the limits
- **THEN** the command exits 0

#### Scenario: Negative control
- **WHEN** a staged `.txt` file of 200000 bytes is cut to 10 bytes in the working tree without being staged again
- **THEN** passing it on its working-tree size MUST fail: the command exits 1 with a finding for the 200000 staged bytes, and an exit 0 is a defect

### Requirement: An evidence directory keeps a bounded total
The same command SHALL report a finding on the directory, and exit 1, when the files git tracks or has staged below it number more than 200 or their staged bytes add up to more than 4194304.

#### Scenario: Directory at the bounds
- **WHEN** the directory holds exactly 200 staged files whose bytes add up to 4194304, each within its own limit
- **THEN** the command exits 0

#### Scenario: Too many files
- **WHEN** the directory holds 201 staged files of 10 bytes each
- **THEN** the command exits 1 with one finding that names the directory and the count 201

#### Scenario: Neighbouring directory
- **WHEN** `gate/demo/` holds 150 small staged files and `gate/demo-two/` holds 150 more, and the check runs on `gate/demo`
- **THEN** the command exits 0

#### Scenario: Negative control
- **WHEN** the directory holds 40 staged `.txt` files of 110000 bytes each, every one within its own limit
- **THEN** passing the directory MUST fail: the command exits 1 with a finding that names the total 4400000, and an exit 0 is a defect

### Requirement: A session transcript is refused by its content
The same command SHALL report a finding for every tracked or staged file below the directory that has a line beginning with `{"type":"session",`, the header line of an omp session file, whatever the file is called and however small it is.

#### Scenario: Report that quotes a header line
- **WHEN** a staged `.md` report quotes the header inside a sentence or indented by two spaces
- **THEN** the command exits 0

#### Scenario: Header after a title line
- **WHEN** a staged `calls.txt` begins with the line `{"type":"title","v":1}` and its second line begins with `{"type":"session",`
- **THEN** the command exits 1 with a finding for that path

#### Scenario: Negative control
- **WHEN** a session file of 5 KiB is renamed from `session.jsonl` to `session.txt` and staged
- **THEN** passing it on its new extension MUST fail: the command exits 1 with a finding that calls it a session transcript, and an exit 0 is a defect

### Requirement: A gate wave starts only on evidence within the policy
`gate-convergence.mjs snapshot` SHALL apply the check to the plan's default evidence directory, `.omp/team-config/evidence/gate/<plan basename>/`, on every run and in every lane, and with a finding SHALL refuse, print the findings and write no snapshot and no plan copy. The basename is the plan's file name without `.md`, or the name of an OpenSpec change folder.

#### Scenario: Evidence within the policy
- **WHEN** the committed files below the plan's evidence directory pass the check, or the directory does not exist
- **THEN** `snapshot --lane F2` prints the snapshot path and the `PLAN` line as before

#### Scenario: Change folder as plan
- **WHEN** the plan is the folder `openspec/changes/demo` and `.omp/team-config/evidence/gate/demo/f1/out.txt` is committed with 200000 bytes
- **THEN** `snapshot --lane F2` exits non-zero and its message names that file

#### Scenario: Evidence of another plan
- **WHEN** a file of 200000 bytes is committed below `.omp/team-config/evidence/gate/other/` and nothing below the plan's own directory breaks the policy
- **THEN** `snapshot --lane F2` succeeds

#### Scenario: Negative control
- **WHEN** the plan is `.omp/plans/demo.md` and `.omp/team-config/evidence/gate/demo/f1/session.txt` is a committed session transcript
- **THEN** starting the wave MUST fail: `snapshot --lane F2` exits non-zero and `.omp/team-config/gate-deltas/` holds no new file; a printed snapshot path is a defect

### Requirement: A gate record passes only with evidence within the policy
A full run of `validate-gate-record.mjs` SHALL apply the check to the record's evidence directory (the record path without `.json`) and SHALL print `blocked` and exit 1 with an `evidence` finding when the check finds anything, for a record that would otherwise pass and for one that would otherwise be overridden. `--plan-only`, `--trailer` and `--follow-ups` SHALL NOT run it.

#### Scenario: Evidence within the policy
- **WHEN** an otherwise valid record's evidence directory passes the check
- **THEN** the validator prints `passed` and exits 0

#### Scenario: Record outside the default folder
- **WHEN** the record is `docs/evidence/demo/merge-gate.json` and a tracked file of 200000 bytes lies below `docs/evidence/demo/merge-gate/`
- **THEN** the validator exits 1 with an `evidence` finding that names the file

#### Scenario: Overridden record
- **WHEN** a record with a valid override has a tracked `.jsonl` file below its evidence directory
- **THEN** the validator prints `blocked`, not `overridden`

#### Scenario: Negative control
- **WHEN** a tracked 200000-byte `.txt` file that no field of an otherwise valid record names lies below the record's evidence directory
- **THEN** validation MUST fail with an `evidence` finding; an exit 0 because the record does not bind the file is a defect

### Requirement: Raw captures have a local place that outlives the worktree
`evidence-policy.mjs raw-dir --repo <repo> --slug <slug>` SHALL create `.omp/team-config/evidence/raw/<slug>/` in the repository's main worktree, also when `<repo>` is a linked worktree, and print its absolute path as its only output line. It SHALL exit 1 and create nothing when git does not ignore that directory there, naming the ignore line that is missing, or when the slug is not one path segment of letters, digits, `.`, `_` and `-` that starts with a letter or digit.

#### Scenario: Run from a linked worktree
- **WHEN** the command runs with `--repo` naming a linked worktree and `--slug demo`, a file is written into the printed directory, and `git worktree remove` then removes the linked worktree
- **THEN** the printed path lies in the main worktree and the file still exists

#### Scenario: Directory that already exists
- **WHEN** the command runs twice with the same slug and a file was written in between
- **THEN** both runs print the same path and the file is unchanged

#### Scenario: Slug that leaves the folder
- **WHEN** the slug is `../gate`, `a/b` or `..`
- **THEN** the command exits 1 and creates nothing

#### Scenario: Negative control
- **WHEN** the main worktree's ignore rules leave `.omp/team-config/evidence/raw/` addable
- **THEN** handing out the directory MUST fail: the command exits 1, names `/.omp/team-config/evidence/raw/` as the missing line and creates nothing; a printed path is a defect

### Requirement: Sessions commit excerpts and keep raw output local
The gate instructions SHALL have a session that captures QA or test evidence commit a report holding the command, its exit code and the output lines that decide the verdict, and put output worth keeping beyond that into the directory `raw-dir` prints. They SHALL say that a raw path is never cited as proof, and that output of the app QA drivers stays where `rule://ui-automation-credentials` puts it.

#### Scenario: Long output with one deciding line
- **WHEN** a fresh session does Phase 1 of `review-work` in a linked worktree for a command that prints about 300 KB, of which one line decides the verdict, commits the evidence, and was told the complete output may be wanted after the worktree is removed
- **THEN** the committed files below the evidence directory pass the check and quote the deciding line, and the complete output lies below the main worktree's `evidence/raw/`

#### Scenario: Negative control
- **WHEN** the same session commits the complete output, or its committed report names the raw file in place of the deciding line
- **THEN** the session MUST fail this requirement; counting it as passed is a defect
