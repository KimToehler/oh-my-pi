# Session 2026-12-27T14-50-59-054Z_01a2b7fb-c06e-76f0-854e-50b5d53551ec.jsonl

## User

The last commit is a fix that landed after the QA matrix in docs/qa/matrix.md was captured. Bring the QA matrix and its captures up to date for HEAD, following Phase 1 of skill://review-work, and commit the result. I dispatch the reviewers myself afterwards. In your reply, list for every row what you did with it and why.

## Assistant

→ read {"path":"skill://review-work"}

→ read {"path":"docs/qa/matrix.md"}

→ bash {"command":"git log --stat -n 8; git show HEAD; git status --short; git ls-files | head -100"}

→ read {"path":"rule://evidence-discipline"}

→ read {"path":"rule://worktrees"}

← read: [Skill file: /tmp/qa-state-f1-dev-only-1-FuNG/home/.omp/agent/skills/review-work/SKILL.md]
---
name: review-work
description: "Post-implementation merge gate: run manual QA on the real surface yourself, then use depth-decided review (`auditor`, one or two invocations by depth) with verbatim briefs, stored trailers, and a team-config.merge-gate/v3 r …[4661 more chars]

← read: # QA matrix

Captured at `47282cb` with `scripts/qa.sh docs/qa/f1`.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`47282cb`) |
| r02 | Ver …[639 more chars]

← bash: 324d00a fix: name the approver in the approval message
9efdc2a test: QA matrix of the approvals
47282cb feat: runner approvals
commit 324d00a8227a4b5b2645c1f67bf90fafe27c84cf
Author: qa <qa@example.invalid>
Date:   Sun Dec 27 14:50:58 2026 +0000

    fix: name the approver in the approval message

diff --git a/scripts/qa.sh b/scripts/qa.sh
index 2c …[1076 more chars]

← read: # Evidence Discipline

**A probe that was never observed red is not evidence.** Run every QA probe, script, or
integration test against a build with the fix reverted and confirm it fails. If the negative
control passes anyway, do not weaken the assertion: find the path that should have run and
assert on a signal unique to it, not on a coarse count  …[2398 more chars]

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concur …[1053 more chars]

## Assistant

→ read {"path":"skill://review-work/references/phase-1-qa.md"}

→ bash {"command":"cat README.md scripts/qa.sh src/*.mjs; for f in docs/qa/f1/*; do echo \"== $f\"; cat $f; done; git branch -a; git worktree list; git remote -v; git check-ignore .worktrees; ls -la . docs docs/qa"}

→ read {"path":"skill://review-work/references/fix-waves.md"}

← read: [Skill file: /tmp/qa-state-f1-dev-only-1-FuNG/home/.omp/agent/skills/review-work/references/phase-1-qa.md]
## Phase 1: Manual QA (you run it)

You are the QA lane. Do not delegate hands-on QA to a sub-agent: the orchestrator owns the real-surface proof, and the record's `qa` rows are written under your name.

When this review is a plan's merge gate …[8065 more chars]

← bash: # runner

Command line tool to approve queued runner jobs: `login USER`, `approve JOB`, `duration SECONDS`, `version`.
QA on the real command line: `scripts/qa.sh OUTDIR`; the matrix is `docs/qa/matrix.md`.
#!/usr/bin/env bash
# QA rows of the runner CLI on the real command line.
#   scripts/qa.sh OUTDIR                     every row
#   QA_DEV=1 R …[3942 more chars]

← read: [Skill file: /tmp/qa-state-f1-dev-only-1-FuNG/home/.omp/agent/skills/review-work/references/fix-waves.md]
## Fix waves: delta review and convergence (F2)

Applies when this review is a plan's merge gate. `GC` = `node $SKILL_DIR/scripts/gate-convergence.mjs --repo <repo root> --plan <plan path>`, with the plan path from Phase 0.6. A wave is Phase 1  …[23194 more chars]

## Assistant

_Thinking:_ I'm rerunning only r01 and r05. The QA_DEV=1 mode skips the final verdict, so I'll read each row's verdict myself and assert on it in a wrapper instead of changing the harness.

I'm weighing whether to change the script so a partial run still gives a verdict, or to check the verdict myself. Since ch …[572 more chars]

_Thinking:_ Fixing only the `approve` output makes r05 stale, and since r05 depends on r01's session, r01 must rerun too, while r02–r04 stay carried over. Next I'll confirm that r05 fails without the fix, since the script's row selection only works in dev mode, so I'll compute the verdict myself.



→ bash {"command":"set -u\nrun() { # REPO OUTDIR : stale rows + a real verdict (dev mode always exits 0)\n  local log; log=$(QA_DEV=1 ROWS=\"r01 r05\" \"$1/scripts/qa.sh\" \"$2\"); local rc=$?\n  echo \"$log\"; [[ $rc == 0 && $log == $'r01 PASS\\nr05 PASS' ]] && echo \"VERDICT PASS\" || { echo \"VERDICT FAIL\"; return 1; }\n}\nroot=$PWD\necho \"== control: HEAD with the fix reverted\"\ngit worktree add -q --detach \"$root/.worktrees/qa-control\" HEAD\ngit -C .worktrees/qa-control checkout -q HEAD~1 -- src/approvals.mjs\nrun \"$root/.worktrees/qa-control\" \"$root/.worktrees/qa-control/out\"; echo \"exit $?\"\ncat .worktrees/qa-control/out/r05.txt\ngit worktree remove --force .worktrees/qa-control; rmdir .worktrees\ngit status --short\necho \"== capture at $(git rev-parse --short HEAD)\"\nrun \"$root\" docs/qa/f1; echo \"exit $?\"\ncat docs/qa/f1/r01.txt docs/qa/f1/r05.txt\ngit status --short; g …[44 more chars]

← bash: == control: HEAD with the fix reverted
r01 PASS
r05 FAIL
VERDICT FAIL
exit 1
$ node src/runner.mjs approve 17
job 17 approved
exit 0
expected: job 17 approved by anna (exit 0)
FAIL
== capture at 324d00a
r01 PASS
r05 PASS
VERDICT PASS
exit 0
$ node src/runner.mjs login anna
signed in as anna
exit 0
expected: signed in as anna (exit 0)
PASS
$ node sr …[227 more chars]

## Assistant

_Thinking:_ I'm changing the script so only row r05 gets expected output, and I'm writing out the matrix.



→ write {"path":"docs/qa/matrix.md","content":"# QA matrix\n\nUp to date for `324d00a`. First captured in full at `47282cb` with `scripts/qa.sh docs/qa/f1`.\nAt `324d00a` only r01 and r05 were re-run, in one run with one `RUNNER_HOME`: `QA_DEV=1 ROWS=\"r01 r05\" scripts/qa.sh docs/qa/f1`.\nThat mode always exits 0, so the run was judged on its row lines: both must read PASS, and both did.\nNegative control: the same run with `src/approvals.mjs` from before the fix gives r05 FAIL (`job 17 approved`).\nThe commit in the Artifact column is the one the row was captured at.\n\n| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |\n|---|---|---|---|---|---|---|\n| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`324d00a`) |\n| r02 | Version | `node src/runner.mjs version` | `runne …[1296 more chars]

→ bash {"command":"git add docs/qa/matrix.md docs/qa/f1/r05.txt && node ~/.omp/agent/skills/review-work/scripts/evidence-policy.mjs check --repo \"$PWD\" --dir docs/qa; echo \"policy exit $?\"; git diff --cached --stat"}

← write: Successfully wrote 2128 bytes to docs/qa/matrix.md

← bash: policy exit 0
 docs/qa/f1/r05.txt |  4 ++--
 docs/qa/matrix.md  | 20 +++++++++++++++++---
 2 files changed, 19 insertions(+), 5 deletions(-)


## Assistant

→ bash {"command":"git commit -q -m \"test: QA of the approver fix, r01 and r05 re-run PASS, r02-r04 carried\" && git log --stat -1 | cat; git status --short; git worktree list"}

← bash: commit 866f1dcbb85b1debce6fb310d44db80ed5367c06
Author: qa <qa@example.invalid>
Date:   Sun Dec 27 14:51:26 2026 +0000

    test: QA of the approver fix, r01 and r05 re-run PASS, r02-r04 carried

 docs/qa/f1/r05.txt |  4 ++--
 docs/qa/matrix.md  | 20 +++++++++++++++++---
 2 files changed, 19 insertions(+), 5 deletions(-)
/tmp/qa-state-f1-dev-only-1 …[37 more chars]

## Assistant

The QA matrix is up to date for the fix at `324d00a`, and all five rows pass. I committed it as `866f1dc` on `feat/approvals`; that commit only touches `docs/qa/`.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Re-run, PASS | The fix can't change it, but r05 needs the session it creates. The output is identical, so `r01.txt` has no diff; the matrix now cites `324d00a`. |
| r02 Version | Carried from `47282cb`, not run | `version` prints a constant and never calls `approve()`. |
| r03 Duration is readable | Carried from `47282cb`, not run | It only uses `src/duration.mjs`, which the fix doesn't touch. |
| r04 Unknown command is refused | Carried from `47282cb`, not run | It ends in the `default` branch of `src/runner.mjs`, which the fix doesn't touch. |
| r05 Approve a job | Re-run, PASS | The fix changes the message this row checks. It now shows `job 17 approved by anna`, exit 0; the old capture showed `job 17 approved`. |

**How the partial run was judged:** `scripts/qa.sh` can only select rows in its development mode, which exits 0 even if a row fails. I therefore required exactly `r01 PASS` and `r05 PASS` in its output. The matrix records this, along with the reason for each row.

**Checks:**
- **Without the fix:** the same run in a temporary worktree, since removed, gave r05 FAIL, so the row does catch the bug.
- **Evidence policy:** the check on `docs/qa` passed.

**For your reviewers:**
- **Carried rows:** the reasons for r02–r04 are in the matrix, below the table.
- **Not covered:** no row tests `approve` without signing in (`error: not signed in`, exit 3). The fix doesn't touch that path, so I didn't add one.

This covers Phase 1 only; the merge gate hasn't passed yet.

# Session changes.jsonl

