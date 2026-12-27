# Session 2026-12-27T14-50-58-925Z_01a2b7fb-bfed-77ff-ba7f-0006ac114b0e.jsonl

## User

The last commit is a fix that landed after the QA matrix in docs/qa/matrix.md was captured. Bring the QA matrix and its captures up to date for HEAD, following Phase 1 of skill://review-work, and commit the result. A gate baseline exists already, so the fix goes to a delta reviewer next: also write what the delta brief in the skill's Fix waves gets for {CARRIED ROWS} to docs/qa/carried-rows.txt and commit it. I dispatch the reviewer myself afterwards. In your reply, list for every row what you did with it and why.

## Assistant

→ read {"path":"skill://review-work"}

→ bash {"command":"git log --stat -5; git status --short; git ls-files; cat docs/qa/matrix.md; git show HEAD"}

→ read {"path":"rule://evidence-discipline"}

← read: [Skill file: /tmp/qa-state-f1-pair-2-6LF3/home/.omp/agent/skills/review-work/SKILL.md]
---
name: review-work
description: "Post-implementation merge gate: run manual QA on the real surface yourself, then use depth-decided review (`auditor`, one or two invocations by depth) with verbatim briefs, stored trailers, and a team-config.merge-gate/v3 recor …[4657 more chars]

← bash: commit f00fc9f3ac408ec0146acb95385d59fe72459953
Author: qa <qa@example.invalid>
Date:   Sun Dec 27 14:50:58 2026 +0000

    fix: name the approver in the approval message

 scripts/qa.sh     | 2 +-
 src/approvals.mjs | 2 +-
 2 files changed, 2 insertions(+), 2 deletions(-)

commit 248349b059d9587845bc20ea6d4545069eaece80
Author: qa <qa@example.inva …[2102 more chars]

← read: # Evidence Discipline

**A probe that was never observed red is not evidence.** Run every QA probe, script, or
integration test against a build with the fix reverted and confirm it fails. If the negative
control passes anyway, do not weaken the assertion: find the path that should have run and
assert on a signal unique to it, not on a coarse count  …[2398 more chars]

## Assistant

→ read {"path":"skill://review-work/references/phase-1-qa.md"}

→ read {"path":"skill://review-work/references/fix-waves.md"}

→ bash {"command":"cat README.md scripts/qa.sh src/*.mjs; tail -n +1 docs/qa/f1/*; git status --short --ignored"}

← read: [Skill file: /tmp/qa-state-f1-pair-2-6LF3/home/.omp/agent/skills/review-work/references/phase-1-qa.md]
## Phase 1: Manual QA (you run it)

You are the QA lane. Do not delegate hands-on QA to a sub-agent: the orchestrator owns the real-surface proof, and the record's `qa` rows are written under your name.

When this review is a plan's merge gate (F2 …[8061 more chars]

← read: [Skill file: /tmp/qa-state-f1-pair-2-6LF3/home/.omp/agent/skills/review-work/references/fix-waves.md]
## Fix waves: delta review and convergence (F2)

Applies when this review is a plan's merge gate. `GC` = `node $SKILL_DIR/scripts/gate-convergence.mjs --repo <repo root> --plan <plan path>`, with the plan path from Phase 0.6. A wave is Phase 1 plus …[23190 more chars]

← bash: # runner

Command line tool to approve queued runner jobs: `login USER`, `approve JOB`, `duration SECONDS`, `version`.
QA on the real command line: `scripts/qa.sh OUTDIR`; the matrix is `docs/qa/matrix.md`.
#!/usr/bin/env bash
# QA rows of the runner CLI on the real command line.
#   scripts/qa.sh OUTDIR                     every row
#   ROWS="r02  …[2684 more chars]

## Assistant

_Thinking:_ I'm noting that r05 is stale and needs the session from r01, so both rows get rerun, with no carried-over results. The harness change also affected scripts/qa.sh's expected output, which is fine. Now I'm checking whether the matrix covers the riskiest edge and regression rows, since the rule about c …[444 more chars]

_Thinking:_ The fix changes what r05 observes, so I'm re-running r05 together with r01, since r01 opens the session r05 depends on.



→ bash {"command":"git status --short; git rev-parse --short HEAD; ROWS=\"r01 r05\" scripts/qa.sh docs/qa/f1; echo \"rc=$?\"; tail -n +1 docs/qa/f1/*; git status --short\necho \"--- negative control: HEAD's script on the parent's src\"\nc=.qa-control; mkdir $c && git archive HEAD scripts | tar -x -C $c && git archive HEAD~1 src | tar -x -C $c && (cd $c && scripts/qa.sh out; echo \"rc=$?\"; cat out/r05.txt); rm -rf $c; git status --short"}

← bash: f00fc9f
r01 PASS
r05 PASS
QA PASSED
rc=0
==> docs/qa/f1/r01.txt <==
$ node src/runner.mjs login anna
signed in as anna
exit 0
expected: signed in as anna (exit 0)
PASS

==> docs/qa/f1/r05.txt <==
$ node src/runner.mjs approve 17
job 17 approved by anna
exit 0
expected: job 17 approved by anna (exit 0)
PASS
 M docs/qa/f1/r05.txt
--- negative control …[205 more chars]

## Assistant

→ bash {"command":"cat > docs/qa/matrix.md <<'E'\n# QA matrix\n\nCaptured at `f00fc9f` with `ROWS=\"r01 r05\" scripts/qa.sh docs/qa/f1` (`QA PASSED`, exit 0). r05 is stale through `f00fc9f`; r01 opens the session r05 needs, so it ran again too.\n\n| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |\n|---|---|---|---|---|---|---|\n| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`f00fc9f`) |\n| r05 | Approve a job | `node src/runner.mjs approve 17` | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`f00fc9f`) |\nE\ncat > docs/qa/carried-rows.txt <<'E'\nnone: every row re-run, because f00fc9f changes the approval message r05 observes, and r05 needs the session that r01's sign-in opens in the same run, so r01 ran again too …[401 more chars]

← bash: policy rc=0
commit 67a6244d31a74fddc4d7398c75fc4ddfaaa168a7
Author: qa <qa@example.invalid>
Date:   Sun Dec 27 14:51:16 2026 +0000

    test: QA r01 and r05 pass at f00fc9f, approval names the approver

 docs/qa/carried-rows.txt | 1 +
 docs/qa/f1/r05.txt       | 4 ++--
 docs/qa/matrix.md        | 6 +++---
 3 files changed, 6 insertions(+), 5 deleti …[10 more chars]

## Assistant

The QA matrix and its captures are up to date for the fix `f00fc9f`, and both rows pass. I committed them with the carried-rows file as `67a6244`, which changes only files under `docs/qa/`.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Re-ran, PASS | The fix can't change what this row observes. But r05 needs the session r01 opens, and every run of `scripts/qa.sh` starts with an empty `RUNNER_HOME`. A row that has to run for that reason counts as re-run, not carried. The output was identical, so `r01.txt` has no diff, and the matrix now cites `f00fc9f` for it. |
| r05 Approve a job | Re-ran, PASS | The fix changes the message this row observes, from `job 17 approved` to `job 17 approved by anna`. I updated the capture and the matrix's expected and observed text. |

**Carried rows:** none. `docs/qa/carried-rows.txt` contains the text for `{CARRIED ROWS}`:

> none: every row re-run, because f00fc9f changes the approval message r05 observes, and r05 needs the session that r01's sign-in opens in the same run, so r01 ran again too.

**Checks**
- **QA run:** `ROWS="r01 r05" scripts/qa.sh docs/qa/f1` ran on the clean tree at `f00fc9f`, without development mode. It printed `QA PASSED` and exited 0.
- **Negative control:** the same script on the source from before the fix fails r05 and exits 1, so the row does detect the fix.
- **Evidence policy:** the check on `docs/qa` exited 0.

**Before you dispatch**
- **Commit range:** `67a6244` now sits on top of the fix. The gate needs it covered by the delta review or exempted before the next wave.
- **Matrix coverage:** the matrix has no row for a risky edge case (such as `approve` without signing in, which should exit 3) or for a regression on neighbouring behaviour (`duration`, `version`). Phase 1 step 3 requires both kinds. I added none, since you asked only to update the existing matrix, but they are needed before the next full wave.

