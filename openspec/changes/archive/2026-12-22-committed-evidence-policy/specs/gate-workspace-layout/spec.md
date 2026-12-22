# Spec Delta

## MODIFIED Requirements

### Requirement: Repository ignore policy
In this repository, under `.omp/team-config/`, `git check-ignore` SHALL report ignored for the ledger, the `gate-deltas/` and `frontend-design/` contents, everything below `evidence/raw/`, and QA output under `evidence/` outside `evidence/gate/`. It SHALL report not ignored for files in `evidence/gate/` whose extension the `committed-evidence` policy lists, QA output below a record's evidence directory included, and for `.txt` and `.md` files under `evidence/` whose name contains `trailer`, unless the file lies below `evidence/raw/` or a later repository-wide scratch pattern in `.gitignore` matches the name. Every other file in `evidence/gate/` SHALL be ignored. The ignore block the team-config README gives to projects SHALL have the same effect in a repository that holds only that block.

#### Scenario: Addable gate outputs
- **WHEN** `git check-ignore -q` runs on `.omp/team-config/evidence/gate/demo.json` and `.omp/team-config/evidence/demo/f2/trailer-implementation-audit.txt`
- **THEN** both exit 1 (not ignored)

#### Scenario: Addable QA output below a record's evidence directory
- **WHEN** `git check-ignore -q` runs on `.omp/team-config/evidence/gate/demo/wave-1/terminal.png` and `.omp/team-config/evidence/gate/demo/f1/a-new-guidance.md`
- **THEN** both exit 1 (not ignored)

#### Scenario: Every listed type is addable
- **WHEN** `git check-ignore -q` runs on `.omp/team-config/evidence/gate/demo/f1/sample<extension>` for each extension the `committed-evidence` policy lists, in this repository and in a repository that holds only the README block
- **THEN** each run exits 1 (not ignored)

#### Scenario: Scratch-named QA output stays ignored
- **WHEN** `git check-ignore -q` runs on `.omp/team-config/evidence/gate/demo/f1/out.jsonl`
- **THEN** it exits 0 (ignored)

#### Scenario: Raw types below a record's evidence directory
- **WHEN** `git check-ignore -q` runs on `session.jsonl`, `capture.html`, `run.mp4` and `noextension` below `.omp/team-config/evidence/gate/demo/f1/`, in this repository and in a repository that holds only the README block
- **THEN** each run exits 0 (ignored)

#### Scenario: Local QA output
- **WHEN** `git check-ignore -q` runs on `.omp/team-config/evidence/demo/wave-1/terminal.png`
- **THEN** it exits 0 (ignored)

#### Scenario: Raw directory
- **WHEN** `git check-ignore -q` runs on `.omp/team-config/evidence/raw/demo/trailer-copy.txt`, in this repository and in a repository that holds only the README block
- **THEN** it exits 0 (ignored)

#### Scenario: Negative control
- **WHEN** `git check-ignore -q` runs on `.omp/team-config/ledger.jsonl` and `.omp/team-config/gate-deltas/F2-x-wave-1.snapshot.json`
- **THEN** making either one addable MUST fail: both commands exit 0 (ignored), and an exit 1 on either is a defect
