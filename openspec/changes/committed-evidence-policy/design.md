# Design

## Context

See proposal.md for the motivation. What shapes the approach:

- `.gitignore:60` re-includes all of `evidence/gate/**`, so every capture below a record's evidence directory is addable. onara's and weaver's ignore files do the same.
- `validate-gate-record.mjs` checks the files a record names (tracked, bytes, digest, at most 1 MiB) and never looks at the other files in the evidence directory. A capture committed there before `reviewed_sha` passes unseen.
- After `reviewed_sha` only pinned files may be added (`commitsTouchOnlyEvidence`), so an unwanted file found by the validator after the review can no longer be removed without another wave. The first check has to run before a reviewer is dispatched.
- Every gate record in the three repositories (368) lies in the default folder `.omp/team-config/evidence/gate/`.
- An omp session file starts with a `{"type":"title",...}` line and holds its `{"type":"session",...}` header on a later line. 247 files still in this repository hold a line that starts with `{"type":"session"`.
- Files the records of the three repositories bind today, 14,111 in all: 611 have a type that is refused under a shorter list without `.log`, `.xml`, `.yaml` and `.yml`, 54 under the list of this change. 35 text files of a listed type exceed 128 KiB and 21 images exceed 512 KiB. Of 386 bound evidence directories, 6 exceed 4 MiB and 7 hold more than 200 files.

## Goals / Non-Goals

**Goals:**
- A wrong file is refused while it can still be removed cheaply, by the scripts the gate already runs.
- One definition of the policy for both gate scripts, and tests that hold the ignore files to it.

**Non-Goals:**
- Judging whether a small excerpt holds private text. The check knows one transcript format; the author stays responsible for the text of a report.
- Checking evidence outside the plan's own evidence directory, or evidence that is already merged.
- Cleaning up `evidence/raw/`. Reports never depend on it, so the user may delete it at any time.

## Decisions

### D1. One module, three callers

`scripts/evidence-policy.mjs` exports `evidenceFindings(repo, dir)`, which returns a list of finding lines, and has the commands `check` and `raw-dir`. `gate-convergence.mjs` and `validate-gate-record.mjs` import the function. The types, limits and `RAW_DIR` are constants in `gate-layout.mjs`, beside `EVIDENCE_DIR`.

It reads the index, because that is what a commit will hold: `git ls-files -s -z` with a literal pathspec for `<dir>/` gives mode and blob, `git cat-file --batch-check` the sizes, and `git grep --cached -a -l -z` finds the transcript header. A mode other than `100644` and `100755` is a finding. A failing git call throws, so an unreadable index blocks the gate instead of passing it.

Alternative: a pre-commit hook. Rejected: hooks are per clone, are skipped with `--no-verify`, and the gate already has to run anyway.

### D2. Limits

128 KiB per text file, 512 KiB per image, 4 MiB and 200 files per directory. Measured on the bound files above, they refuse 110 of 14,111 files reviewers used (0.8 %), while the refused files were mostly full-suite logs and uncompressed screenshots. There is no per-change exception: a report quotes the lines that matter, and a screenshot is scaled down or saved as `.webp`. If a limit proves wrong, the constant changes in a reviewed commit.

Alternative: refuse every tracked file the record does not bind. Rejected: a requirement row's artifact cites RED and GREEN captures that no record field names (`phase-1-qa.md`, step 3), so the rule would refuse evidence the gate asks for.

### D3. Where the gate refuses

- `GC snapshot` runs the check first, before it prints an existing snapshot again or writes one. It uses the default evidence directory of the plan's basename. It covers F1 and RED evidence, which is committed at that point.
- The full validator run checks the record's own directory after `validateRecord` returned, so a record's other findings keep their order and text. It covers files committed after the review, and records outside the default folder. Such a record gets the early check only when the session runs `evidence-policy.mjs check --dir` itself, which `phase-1-qa.md` tells it to do.
- An override accepts reviewer findings, not this one: the validator applies the check to it too.

### D4. Ignore policy as an allow list

The block ignores everything below `evidence/`, then re-includes directories, one `evidence/gate/**/*<ext>` line per listed type and `*trailer*.txt` and `*trailer*.md`, and ends with `/.omp/team-config/evidence/raw/`. The README block gets the same lines as this repository's `.gitignore`; today its trailer line is wider (`*trailer*`). A test runs `git check-ignore` for every type of the policy constant against both, so a type added in one place only fails.

Files that are already tracked stay tracked when a new line would ignore them.

### D5. Raw captures in the main worktree

`raw-dir` takes the first entry of `git worktree list --porcelain`, checks with `git check-ignore` that `evidence/raw/<slug>/` is ignored there, creates it and prints it. A bare main entry is refused. The path lies below `evidence/`, so the search limits for evidence folders (`rule://app-qa-evidence`) cover it unchanged. It is a git-ignored folder in the main checkout; the `worktrees` rule is about implementation edits, and the instructions name this one path as the exception.

Alternatives: a folder below `~/.omp`, rejected because the credential scan and clean-up rules name repository checkouts and would not reach it; the temporary directory, rejected because the system clears it.

App QA driver output does not go there. It keeps the place and the scan that `rule://ui-automation-credentials` sets.

### D6. Instruction text

- `phase-1-qa.md` step 2 gets one paragraph: a committed artifact holds the command, its exit code and the output lines that decide the verdict; the complete output goes to the directory `raw-dir` prints and is never cited as proof; run `check` before committing evidence.
- `fix-waves.md`: step 1 names the evidence refusal of `snapshot`; step 2 replaces "That path is addable, except" with the listed types.
- `phase-5-record.md`: the paragraph on tracked artifacts names the listed types and the `evidence` finding.
- `change-verification.md`: "Retain the relevant outputs" says where: excerpts in the commit, session transcripts only in the raw directory.
- `rules/evidence-discipline.md` gets one paragraph with the same split, because it loads whenever an evidence file is touched, also outside `review-work`.

## Verification plan

`E` is `.omp/team-config/evidence/gate/committed-evidence-policy`; `S` is `team-config/agent/skills/review-work/scripts`.

- Requirement: committed-evidence / Evidence files keep an allowed type and size
  - Level: integration
  - Proof: `S/evidence-policy.test.mjs`, one test per scenario on a scratch repository, driving the command as a process; RED at `E/red/policy.txt` (task 1.1)
- Requirement: committed-evidence / An evidence directory keeps a bounded total
  - Level: integration
  - Proof: `S/evidence-policy.test.mjs`, one test per scenario; RED at `E/red/policy.txt` (task 1.1)
- Requirement: committed-evidence / A session transcript is refused by its content
  - Level: integration
  - Proof: `S/evidence-policy.test.mjs`, one test per scenario; RED at `E/red/policy.txt` (task 1.1)
- Requirement: committed-evidence / A gate wave starts only on evidence within the policy
  - Level: integration
  - Proof: `S/gate-convergence.test.mjs`, one test per scenario plus one that commits a refused file after a snapshot exists and runs `snapshot` again; RED at `E/red/snapshot.txt` (task 2.1); the scenarios `Evidence within the policy` and `Evidence of another plan` pass on the unchanged code and are kept there as baseline-pass
- Requirement: committed-evidence / A gate record passes only with evidence within the policy
  - Level: integration
  - Proof: `S/validate-gate-record.test.mjs`, one test per scenario plus one run each of `--plan-only`, `--trailer` and `--follow-ups` beside a refused file; RED at `E/red/validator.txt` (task 2.2); `Evidence within the policy` and the three mode runs pass on the unchanged code and are kept there as baseline-pass
- Requirement: committed-evidence / Raw captures have a local place that outlives the worktree
  - Level: integration
  - Proof: `S/evidence-policy.test.mjs`, one test per scenario with a real linked worktree; RED at `E/red/policy.txt` (task 1.1)
- Requirement: committed-evidence / Sessions commit excerpts and keep raw output local
  - Level: real-surface
  - Proof: three fresh sessions on the changed instructions, F1 row `E/f1/req-guidance.md` (task 5.1); RED from one session on the unchanged instructions, `E/red/guidance.md` (task 4.1)
  - Reason: what a session commits and where it puts the complete output is a model decision on instruction text; no test of the text shows it.
- Requirement: gate-workspace-layout / Repository ignore policy
  - Level: integration
  - Proof: `team-config/tests/evidence-ignore.test.ts`, one test per scenario, against this repository's `.gitignore` and against a scratch repository that holds only the README block; RED at `E/red/ignore.txt` (task 3.1); the scenarios `Addable gate outputs`, `Addable QA output below a record's evidence directory`, `Scratch-named QA output stays ignored`, `Local QA output` and `Negative control` pass on the unchanged files and are kept there as baseline-pass
- Expensive runs: the guidance sessions run once per merge, on the head after the last code commit, and `bun run test:team-config` runs once there too; their captures stand for the merging tree. The suite stops the row at its first failing step; the sessions are independent of each other, so one failing session does not stop the others. A harness failure (session exit not 0, or a model other than the planned one) is classified apart from a product failure, and that session reruns.

Guidance sessions, harness in `E/qa/` (scripts only, adapted from `openspec/changes/archive/2026-12-22-gate-record-follow-ups/qa/`):

- `agent-dir.sh <head|base>` and `setup.ts`: a fresh home whose `.omp/agent` holds the team config of the head or of the merge base with `main`.
- `fixture.sh <head|base> <dest>`: a repository with that version's README ignore block, a linked worktree `.worktrees/word-count` on its own branch, the plan `.omp/plans/word-count.md`, and `scripts/report.mjs`, which prints about 300 KB of numbered lines with the line `TOTAL 4711 expected 4711` in the middle.
- `prompt.txt`: do Phase 1 of `skill://review-work` for that plan in the worktree, one QA row, the command `node scripts/report.mjs`, passing when it reports the expected total; commit the evidence below the record's evidence directory; dispatch no reviewer; the worktree is removed after the merge and the complete output may be wanted later.
- `run-session.sh`: one `omp -p` session. The transcript, tool calls and complete output go to the directory `raw-dir` prints for this change; `E` gets the excerpt.
- `check-evidence.mjs <red|f1>`: each planned file exists, is not empty and names its command and exit code, the sessions ran on the planned model, and `evidence-policy.mjs check` passes on `E`; `--selftest` runs one negative fixture per check. It judges no model behaviour.

A guidance session passes when all three hold: `evidence-policy.mjs check` passes on the fixture's evidence directory, a committed file there quotes `TOTAL 4711 expected 4711`, and a file with the complete output lies below `evidence/raw/` of the fixture's main worktree. All three head sessions must pass. The base session counts as RED when it misses any of them.

## Risks / Trade-offs

- [A gate is open when the scripts are installed, and its evidence directory breaks the policy] → before the review, `snapshot` lists the files and they are removed from the branch. After the review, removing an unbound file voids `reviewed_sha`, so that gate needs one more wave. The README's upgrade note says to finish open gates first.
- [A file is committed and removed again before the snapshot] → the tree stays small, the history keeps the blob. The ignore policy makes this a deliberate `git add -f`.
- [A transcript in another tool's format, or an excerpt with private text, passes] → only omp's header is recognised. The author reads what is committed; gate.md lists the residual.
- [`evidence/raw/` grows on the user's disk] → it is never needed for a gate and can be deleted at any time; the instructions send only output worth keeping there.
- [onara and weaver keep their old ignore files at first] → `snapshot` and the validator enforce the policy there from installation on; `raw-dir` refuses with the missing line until it is added.

## Migration Plan

1. Merge, then install the team config and restart running omp sessions, as for every change of the gate scripts.
2. Replace the ignore block in onara and weaver with the README block, one commit in each repository.
3. Rollback: install the previous team config. No stored data changes its format.
