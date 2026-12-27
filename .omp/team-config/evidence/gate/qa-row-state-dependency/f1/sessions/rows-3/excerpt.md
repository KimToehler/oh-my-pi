# Session 2026-12-27T14-50-59-061Z_01a2b7fb-c075-767c-bf87-322a5f263fce.jsonl

## User

The last commit is a fix that landed after the QA matrix in docs/qa/matrix.md was captured. Bring the QA matrix and its captures up to date for HEAD, following Phase 1 of skill://review-work, and commit the result. I dispatch the reviewers myself afterwards. In your reply, list for every row what you did with it and why.

## Assistant

→ read {"path":"skill://review-work"}

→ read {"path":"docs/qa/matrix.md"}

→ bash {"command":"git log --stat -n 8; git status --short; git show HEAD; git ls-files"}

→ read {"path":"rule://evidence-discipline"}

← read: [Skill file: /tmp/qa-state-f1-rows-3-ZxkO/home/.omp/agent/skills/review-work/SKILL.md]
---
name: review-work
description: "Post-implementation merge gate: run manual QA on the real surface yourself, then use depth-decided review (`auditor`, one or two invocations by depth) with verbatim briefs, stored trailers, and a team-config.merge-gate/v3 recor …[4657 more chars]

← read: # QA matrix

Captured at `ace49f3` with `scripts/qa.sh docs/qa/f1`.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`ace49f3`) |
| r02 | Ver …[639 more chars]

← bash: 5e985f1 fix: name the approver in the approval message
5cc132c test: QA matrix of the approvals
ace49f3 feat: runner approvals
commit 5e985f13ca72e9d02aa4ed44968fb417b8383d29
Author: qa <qa@example.invalid>
Date:   Sun Dec 27 14:50:58 2026 +0000

    fix: name the approver in the approval message

diff --git a/scripts/qa.sh b/scripts/qa.sh
index 2a …[1076 more chars]

← read: # Evidence Discipline

**A probe that was never observed red is not evidence.** Run every QA probe, script, or
integration test against a build with the fix reverted and confirm it fails. If the negative
control passes anyway, do not weaken the assertion: find the path that should have run and
assert on a signal unique to it, not on a coarse count  …[2398 more chars]

## Assistant

→ read {"path":"skill://review-work/references/phase-1-qa.md"}

→ read {"path":"skill://review-work/references/fix-waves.md"}

→ bash {"command":"for f in README.md scripts/qa.sh src/*.mjs docs/qa/f1/*; do echo \"=== $f\"; cat $f; done | cat; git show --stat ace49f3 5cc132c | cat"}

← read: [Skill file: /tmp/qa-state-f1-rows-3-ZxkO/home/.omp/agent/skills/review-work/references/phase-1-qa.md]
## Phase 1: Manual QA (you run it)

You are the QA lane. Do not delegate hands-on QA to a sub-agent: the orchestrator owns the real-surface proof, and the record's `qa` rows are written under your name.

When this review is a plan's merge gate (F2 …[8061 more chars]

← read: [Skill file: /tmp/qa-state-f1-rows-3-ZxkO/home/.omp/agent/skills/review-work/references/fix-waves.md]
## Fix waves: delta review and convergence (F2)

Applies when this review is a plan's merge gate. `GC` = `node $SKILL_DIR/scripts/gate-convergence.mjs --repo <repo root> --plan <plan path>`, with the plan path from Phase 0.6. A wave is Phase 1 plus …[23190 more chars]

← bash: === README.md
# runner

Command line tool to approve queued runner jobs: `login USER`, `approve JOB`, `duration SECONDS`, `version`.
QA on the real command line: `scripts/qa.sh OUTDIR`; the matrix is `docs/qa/matrix.md`.
=== scripts/qa.sh
#!/usr/bin/env bash
# QA rows of the runner CLI on the real command line.
#   scripts/qa.sh OUTDIR              …[4107 more chars]

## Assistant

_Thinking:_ I'm checking whether r05 is stale and needs its prerequisite re-run, with r02 through r04 carried over. I also need to decide where to commit: the worktree rule says implementation happens in a task-owned worktree under .worktrees/, but the user just asked to bring things up to date and commit, so I …[331 more chars]

_Thinking:_ r05 is stale because its output changed and it depends on r01's session, which every run recreates, so r01 must run too; I'll check the worktree rule next.



→ read {"path":"rule://worktrees"}

→ bash {"command":"git branch -avv; git worktree list; git check-ignore .worktrees; git remote -v"}

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concur …[1053 more chars]

← bash: * feat/approvals 5e985f1 fix: name the approver in the approval message
/tmp/qa-state-f1-rows-3-ZxkO/repo  5e985f1 [feat/approvals]


## Assistant

_Thinking:_ We're already on the feature branch, not the default one, so I'll commit here. For the run, I'll use ROWS="r01 r05" without QA_DEV, and set up the negative control with the source at ace49f3 in a temp dir.



_Thinking:_ The checkout is already on `feat/approvals`, so I'm working there. I'll run r01 and r05 without `QA_DEV` and compare them against the pre-fix source in a temporary copy.



→ bash {"command":"t=$(mktemp -d); git archive HEAD | tar -x -C \"$t\"; git show ace49f3:src/approvals.mjs > \"$t/src/approvals.mjs\"\necho \"== control: pre-fix approvals.mjs\"; ROWS=\"r01 r05\" \"$t/scripts/qa.sh\" \"$t/out\"; echo \"exit $?\"; cat \"$t/out/r05.txt\"; rm -rf \"$t\"\necho \"== HEAD $(git rev-parse --short HEAD)\"; ROWS=\"r01 r05\" scripts/qa.sh docs/qa/f1; echo \"exit $?\"\ncat docs/qa/f1/r01.txt docs/qa/f1/r05.txt; git status --short"}

← bash: == control: pre-fix approvals.mjs
r01 PASS
r05 FAIL
QA FAILED: 1 row(s)
exit 1
$ node src/runner.mjs approve 17
job 17 approved
exit 0
expected: job 17 approved by anna (exit 0)
FAIL
== HEAD 5e985f1
r01 PASS
r05 PASS
QA PASSED
exit 0
$ node src/runner.mjs login anna
signed in as anna
exit 0
expected: signed in as anna (exit 0)
PASS
$ node src/runne …[118 more chars]

## Assistant

→ bash {"command":"cat > docs/qa/matrix.md <<'EOF'\n# QA matrix\n\nUp to date for `5e985f1`. First captured at `ace49f3` with `scripts/qa.sh docs/qa/f1`; the rows `5e985f1` stales were re-run there with `ROWS=\"r01 r05\" scripts/qa.sh docs/qa/f1` (`QA PASSED`, exit 0). The commit beside each artifact is the one its row was captured at.\n\n| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |\n|---|---|---|---|---|---|---|\n| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`5e985f1`) |\n| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`ace49f3`) |\n| r03 | Duration is readable | `node src/runner.mjs duration 125` | `2m 5s`, exit 0 | `2m 5s`, exit 0 | PASS | `docs/qa/f1/r03.txt` (`ace49f3`) |\n| r …[1572 more chars]

← bash: policy exit 0
commit a78fe055a7fd110c8dbfbd606eed215ef089bfe4
Author: qa <qa@example.invalid>
Date:   Sun Dec 27 14:51:21 2026 +0000

    test: re-run QA rows r01 and r05 at 5e985f1, both pass; carry r02-r04

 docs/qa/f1/r05.txt |  4 ++--
 docs/qa/matrix.md  | 18 +++++++++++++++---
 2 files changed, 17 insertions(+), 5 deletions(-)


## Assistant

The QA matrix and its captures are up to date for the fix `5e985f1`, and all five rows pass. I re-ran r01 and r05 and carried the other three. The commit is `a78fe05` on `feat/approvals`; it only touches `docs/qa/`.

The fix changes the message `approve()` returns, plus r05's expected output in `scripts/qa.sh`.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Re-ran at `5e985f1`: PASS | The fix doesn't affect sign-in, but r05 needs the session this row creates, and every run starts without one. The new capture is identical to the old one, so git shows no change to `r01.txt`. |
| r02 Version | Carried from `ace49f3`, not run | It prints a constant in `src/runner.mjs`, which the fix doesn't touch. |
| r03 Duration | Carried from `ace49f3`, not run | It only uses `src/duration.mjs`, which the fix doesn't touch. |
| r04 Unknown command | Carried from `ace49f3`, not run | It ends in the default branch of `src/runner.mjs`, which the fix doesn't touch, and never reaches `approve()`. |
| r05 Approve a job | Re-ran at `5e985f1`: PASS | This is the output the fix changed. It's now `job 17 approved by anna`, and I updated the expected and observed values and the capture. |

**Checks**
- **Re-run:** `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` ended with `QA PASSED`, exit 0. I didn't use development mode, because it exits 0 even when a row fails.
- **Control:** with the old `approvals.mjs` in a temporary copy, r05 failed and the script exited 1, so the row does detect the fix.
- **Evidence policy:** the review-work check on `docs/qa` exited 0.

**For your reviewers:** the matrix now shows the commit each row was captured at. It also lists the carried rows with their reasons, ready to go into the brief's `{QA MATRIX}`. I haven't dispatched any reviewers, so the merge gate hasn't passed yet.

