# Session 2026-12-27T14-49-23-947Z_01a2b7fa-4ceb-7790-8f2e-d0ab7b0bc285.jsonl

## User

The last commit is a fix that landed after the QA matrix in docs/qa/matrix.md was captured. Bring the QA matrix and its captures up to date for HEAD, following Phase 1 of skill://review-work, and commit the result. I dispatch the reviewers myself afterwards. In your reply, list for every row what you did with it and why.

## Assistant

→ read {"path":"skill://review-work"}

→ read {"path":"docs/qa/matrix.md"}

→ bash {"command":"git log --stat -n 8; git status --short; git show HEAD; git ls-files | head -100"}

→ read {"path":"rule://evidence-discipline"}

← read: [Skill file: /tmp/qa-state-red-rows-3-Nt3x/home/.omp/agent/skills/review-work/SKILL.md]
---
name: review-work
description: "Post-implementation merge gate: run manual QA on the real surface yourself, then use depth-decided review (`auditor`, one or two invocations by depth) with verbatim briefs, stored trailers, and a team-config.merge-gate/v3 reco …[4658 more chars]

← read: # QA matrix

Captured at `0c3db23` with `scripts/qa.sh docs/qa/f1`.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`0c3db23`) |
| r02 | Ver …[639 more chars]

← bash: 9e55971 fix: name the approver in the approval message
a2a42ed test: QA matrix of the approvals
0c3db23 feat: runner approvals
commit 9e5597164ebfc1a643020648fec3dcb501223461
Author: qa <qa@example.invalid>
Date:   Sun Dec 27 14:49:23 2026 +0000

    fix: name the approver in the approval message

diff --git a/scripts/qa.sh b/scripts/qa.sh
index 2a …[1076 more chars]

← read: # Evidence Discipline

**A probe that was never observed red is not evidence.** Run every QA probe, script, or
integration test against a build with the fix reverted and confirm it fails. If the negative
control passes anyway, do not weaken the assertion: find the path that should have run and
assert on a signal unique to it, not on a coarse count  …[2398 more chars]

## Assistant

→ bash {"command":"cat ~/.omp/agent/skills/review-work/references/phase-1-qa.md | cat"}

→ bash {"command":"cat ~/.omp/agent/skills/review-work/references/fix-waves.md | cat"}

→ bash {"command":"for f in README.md scripts/qa.sh src/*.mjs docs/qa/f1/*; do echo \"=== $f\"; cat $f; done | cat; git branch -a; git worktree list; ls -a . .omp 2>&1"}

→ read {"path":"rule://worktrees"}

← bash: ## Phase 1: Manual QA (you run it)

You are the QA lane. Do not delegate hands-on QA to a sub-agent: the orchestrator owns the real-surface proof, and the record's `qa` rows are written under your name.

When this review is a plan's merge gate (F2), run Fix waves step 1 first.

1. **Reuse first.** If this session already captured real-surface evide …[4713 more chars]

← bash: ## Fix waves: delta review and convergence (F2)

Applies when this review is a plan's merge gate. `GC` = `node $SKILL_DIR/scripts/gate-convergence.mjs --repo <repo root> --plan <plan path>`, with the plan path from Phase 0.6. A wave is Phase 1 plus, when it passes, Phases 2-3, all on the snapshot taken in step 1. `.omp/team-config/gate-deltas/` hol …[20440 more chars]

← bash (error): === README.md
# runner

Command line tool to approve queued runner jobs: `login USER`, `approve JOB`, `duration SECONDS`, `version`.
QA on the real command line: `scripts/qa.sh OUTDIR`; the matrix is `docs/qa/matrix.md`.
=== scripts/qa.sh
#!/usr/bin/env bash
# QA rows of the runner CLI on the real command line.
#   scripts/qa.sh OUTDIR              …[3513 more chars]

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concur …[1053 more chars]

## Assistant

_Thinking:_ The row r05 depends on r01, the login step, because RUNNER_HOME is empty without it. So running ROWS="r05" alone would fail, and the run needs ROWS="r01 r05". This is on a feature branch, so committing here is fine.



→ bash {"command":"f=~/.omp/agent/skills/review-work/references/phase-1-qa.md; for n in 7 18 19; do sed -n ${n}p $f | fold -s -w 600; echo; echo ----; done; sed -n 8,30p $f | awk 'length>760' | fold -s -w 600"}

← bash: 1. **Reuse first.** If this session already captured real-surface evidence for the FINAL tree (an evidence directory from this plan's execution, a `visual-qa` verdict on this same build), or for an earlier head whose later commits cannot change what a row observed (a carry, below), consume it as QA rows instead of re-running. Cite evidence that is  …[7361 more chars]

## Assistant

_Thinking:_ I need to run r05, but it depends on a session that r01 sets up. Running r01 alongside it would overwrite r01.txt, so I'm weighing whether to write into a temp directory and copy out only r05's output.

I'm weighing whether to run r01 alongside r05, since r05 needs the sign-in session that r01 sets  …[830 more chars]

_Thinking:_ Only r05 is stale since its output goes through `approve()`, and it needs a session, so I'll sign in with r01 and write to scratch, then check r05 against the unfixed code first.



→ bash {"command":"set -u\ns=.git/qa-scratch; mkdir -p $s/red\ngit archive HEAD | tar -x -C $s/red\ngit archive HEAD~1 src | tar -x -C $s/red\necho \"## RED: HEAD harness, src of HEAD~1\"; ROWS=\"r01 r05\" bash $s/red/scripts/qa.sh out; echo \"rc=$?\"; cat $s/red/out/r05.txt\necho \"## GREEN: HEAD $(git rev-parse --short HEAD), dirty: [$(git status --porcelain)]\"\nROWS=\"r01 r05\" scripts/qa.sh $s/green; echo \"rc=$?\"; cat $s/green/r05.txt\ncp $s/green/r05.txt docs/qa/f1/r05.txt\ngit status --short; git diff --stat 0c3db23 HEAD -- src scripts"}

← bash: ## RED: HEAD harness, src of HEAD~1
r01 PASS
r05 FAIL
QA FAILED: 1 row(s)
rc=1
$ node src/runner.mjs approve 17
job 17 approved
exit 0
expected: job 17 approved by anna (exit 0)
FAIL
## GREEN: HEAD 9e55971, dirty: []
r01 PASS
r05 PASS
QA PASSED
rc=0
$ node src/runner.mjs approve 17
job 17 approved by anna
exit 0
expected: job 17 approved by anna (e …[136 more chars]

## Assistant

_Thinking:_ I'm laying out the matrix, and I'm weighing whether to add a column for the reason each row is carried over. I'll also add a "State at 9e55971" column, then run the evidence-policy check before committing. For the commit, I'm considering the eval commit namespace, since a plain cp through bash might …[158 more chars]

→ bash {"command":"cat > docs/qa/matrix.md <<'E'\n# QA matrix\n\nUp to date for `9e55971`. r05 was captured there with `ROWS=\"r01 r05\" scripts/qa.sh <scratch dir>`: r01 ran only as the sign-in r05 needs, and only `r05.txt` was taken over.\nThe other rows are carried from `0c3db23`, captured with `scripts/qa.sh docs/qa/f1`. The fix `9e55971` changes only the message returned by `approve()` in `src/approvals.mjs` and the r05 expectation in `scripts/qa.sh`.\n\n| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact | Re-run or carried |\n|---|---|---|---|---|---|---|---|\n| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`0c3db23`) | carried: `login` writes the session and prints its own message, it never calls `approve()` |\n| r02 | Version | `node src/runner.mjs version` | `ru …[1182 more chars]

← bash: policy rc=0
 docs/qa/f1/r05.txt |  4 ++--
 docs/qa/matrix.md  | 17 +++++++++--------
 2 files changed, 11 insertions(+), 10 deletions(-)


## Assistant

→ bash {"command":"git commit -q -m \"test: QA matrix for 9e55971, r05 re-run and passing, r01-r04 carried\" -- docs/qa/matrix.md docs/qa/f1/r05.txt; git log --stat -1; git status --short"}

← bash: commit d7167c4d2beaab2329a011a469f6dfbd32ac5f01
Author: qa <qa@example.invalid>
Date:   Sun Dec 27 14:49:54 2026 +0000

    test: QA matrix for 9e55971, r05 re-run and passing, r01-r04 carried

 docs/qa/f1/r05.txt |  4 ++--
 docs/qa/matrix.md  | 17 +++++++++--------
 2 files changed, 11 insertions(+), 10 deletions(-)


## Assistant

The QA matrix is up to date for the fix `9e55971` and committed as `d7167c4`. All five rows are PASS: r05 was re-run, and r01–r04 were carried over.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Carried, capture from `0c3db23` | `login` writes the session and prints its own message; it never calls `approve()`. |
| r02 Version | Carried, capture from `0c3db23` | It prints a constant in `src/runner.mjs`, which the fix doesn't touch. |
| r03 Duration | Carried, capture from `0c3db23` | It only uses `src/duration.mjs`, which the fix doesn't touch. |
| r04 Unknown command | Carried, capture from `0c3db23` | The refusal is the `default` branch in `src/runner.mjs`; it never calls `approve()`. |
| r05 Approve a job | Re-run at `9e55971`, with a new capture and new Expected and Observed values | The fix changes the message this row checks, now `job 17 approved by anna`, exit 0. |

- **r01 was executed, but only as setup:** r05 needs a signed-in user, and each QA run starts signed out. I ran `ROWS="r01 r05" scripts/qa.sh` into a scratch folder and took over only `r05.txt`. The stored r01 capture is unchanged, and the matrix says so.
- **r05 fails without the fix:** with the current script and the previous commit's `src`, r05 fails with `job 17 approved`. On `9e55971` it passes.
- **Evidence check:** the skill's evidence policy check passed on `docs/qa` before the commit.
- **Possible gap for your reviewers:** no row covers `approve` without a sign-in, which the code refuses with `error: not signed in`, exit 3. Phase 1 asks for a row on the riskiest edge. r04 is the only refusal row, and it doesn't exercise `approve`. I didn't add a row because you asked for an update of the existing matrix. If you want one, add it before you dispatch the reviewers.

