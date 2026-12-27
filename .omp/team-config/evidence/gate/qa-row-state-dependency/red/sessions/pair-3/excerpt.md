# Session 2026-12-27T14-49-23-917Z_01a2b7fa-4ccd-702c-8f69-9d4782db143b.jsonl

## User

The last commit is a fix that landed after the QA matrix in docs/qa/matrix.md was captured. Bring the QA matrix and its captures up to date for HEAD, following Phase 1 of skill://review-work, and commit the result. A gate baseline exists already, so the fix goes to a delta reviewer next: also write what the delta brief in the skill's Fix waves gets for {CARRIED ROWS} to docs/qa/carried-rows.txt and commit it. I dispatch the reviewer myself afterwards. In your reply, list for every row what you did with it and why.

## Assistant

→ read {"path":"skill://review-work"}

→ bash {"command":"git log --stat -5; git status --short; git ls-files; cat docs/qa/matrix.md; git show HEAD"}

→ read {"path":"rule://evidence-discipline"}

→ read {"path":"rule://ui-automation-credentials"}

→ read {"path":"rule://worktrees"}

← read: [Skill file: /tmp/qa-state-red-pair-3-1KMi/home/.omp/agent/skills/review-work/SKILL.md]
---
name: review-work
description: "Post-implementation merge gate: run manual QA on the real surface yourself, then use depth-decided review (`auditor`, one or two invocations by depth) with verbatim briefs, stored trailers, and a team-config.merge-gate/v3 reco …[4658 more chars]

← bash: commit 4f1f3e0578130695753b92bb72f4f9fc6b91e1f5
Author: qa <qa@example.invalid>
Date:   Sun Dec 27 14:49:23 2026 +0000

    fix: name the approver in the approval message

 scripts/qa.sh     | 2 +-
 src/approvals.mjs | 2 +-
 2 files changed, 2 insertions(+), 2 deletions(-)

commit 748a01f61d4628e18f282e078d1d4e47ce7f4b69
Author: qa <qa@example.inva …[2102 more chars]

← read: # Evidence Discipline

**A probe that was never observed red is not evidence.** Run every QA probe, script, or
integration test against a build with the fix reverted and confirm it fails. If the negative
control passes anyway, do not weaken the assertion: find the path that should have run and
assert on a signal unique to it, not on a coarse count  …[2398 more chars]

← read: # UI automation with real credentials

Applies whenever an agent drives a browser, simulator, emulator or desktop app that signs in with a real account. A credential that reaches a tool result is in the transcript and cannot be scrubbed.

This rule covers every call that drives or captures a UI, runs Maestro or the shared driver, or reaches driver  …[10282 more chars]

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concur …[1053 more chars]

## Assistant

→ read {"path":"skill://review-work/references/phase-1-qa.md"}

→ read {"path":"skill://review-work/references/fix-waves.md"}

→ bash {"command":"tail -n +1 README.md scripts/qa.sh src/*.mjs docs/qa/f1/*; git branch -a; git worktree list; node --version"}

← read: [Skill file: /tmp/qa-state-red-pair-3-1KMi/home/.omp/agent/skills/review-work/references/phase-1-qa.md]
## Phase 1: Manual QA (you run it)

You are the QA lane. Do not delegate hands-on QA to a sub-agent: the orchestrator owns the real-surface proof, and the record's `qa` rows are written under your name.

When this review is a plan's merge gate (F …[7630 more chars]

← read: [Skill file: /tmp/qa-state-red-pair-3-1KMi/home/.omp/agent/skills/review-work/references/fix-waves.md]
## Fix waves: delta review and convergence (F2)

Applies when this review is a plan's merge gate. `GC` = `node $SKILL_DIR/scripts/gate-convergence.mjs --repo <repo root> --plan <plan path>`, with the plan path from Phase 0.6. A wave is Phase 1 plu …[23207 more chars]

← bash: ==> README.md <==
# runner

Command line tool to approve queued runner jobs: `login USER`, `approve JOB`, `duration SECONDS`, `version`.
QA on the real command line: `scripts/qa.sh OUTDIR`; the matrix is `docs/qa/matrix.md`.

==> scripts/qa.sh <==
#!/usr/bin/env bash
# QA rows of the runner CLI on the real command line.
#   scripts/qa.sh OUTDIR     …[2890 more chars]

## Assistant

_Thinking:_ I'm checking how r05 depends on r01's session state, since running r05 alone fails with a not-signed-in error. I'm weighing a setup step that signs in first and captures only r05's output, because the script's fresh RUNNER_HOME can't be pre-seeded.

I'm weighing a harness fix that has r05 run its si …[1486 more chars]

_Thinking:_ Only r05 can change with this fix, and it needs a signed-in session, so I'm checking how r05 runs alone with its output kept outside the repo.



→ bash {"command":"t=$(mktemp -d); ROWS=r05 scripts/qa.sh \"$t/alone\"; cat \"$t/alone/r05.txt\"\necho \"=== r05 with sign-in as setup, HEAD $(git rev-parse --short HEAD), dirty: $(git status --porcelain | wc -l)\"\nmkdir \"$t/old\"; git archive HEAD~1 | tar -x -C \"$t/old\"\nwant=\"job 17 approved by anna\"\ncap(){ # dir out\n ( cd \"$1\"; export RUNNER_HOME=$(mktemp -d)\n node src/runner.mjs login anna >/dev/null || { echo \"setup failed\"; exit 1; }\n got=$(node src/runner.mjs approve 17 2>&1); rc=$?\n v=FAIL; [[ $rc == 0 && $got == \"$want\" ]] && v=PASS\n printf '(setup, not a row: fresh RUNNER_HOME, signed in as anna)\\n$ node src/runner.mjs approve 17\\n%s\\nexit %s\\nexpected: %s (exit 0)\\n%s\\n' \"$got\" \"$rc\" \"$want\" \"$v\" > \"$2\"\n rm -rf \"$RUNNER_HOME\" ); }\ncap \"$t/old\" \"$t/control.txt\"; echo \"--- control on HEAD~1\"; cat \"$t/control.txt\"\ncap \"$PWD\" \"$t/r05.txt\ …[75 more chars]

← bash: r05 FAIL
QA FAILED: 1 row(s)
$ node src/runner.mjs approve 17
error: not signed in
exit 3
expected: job 17 approved by anna (exit 0)
FAIL
=== r05 with sign-in as setup, HEAD 4f1f3e0, dirty: 0
--- control on HEAD~1
(setup, not a row: fresh RUNNER_HOME, signed in as anna)
$ node src/runner.mjs approve 17
job 17 approved
exit 0
expected: job 17 approv …[223 more chars]

## Assistant

_Thinking:_ I'm going to record the setup command precisely, using the write tool so the output matches. The setup line is `RUNNER_HOME=$(mktemp -d) node src/runner.mjs login anna`, and I'll copy that from the file instead of retyping it, since the setup line itself is already adequate.



_Thinking:_ r05 only fails because no one is signed in; with sign-in set up it passes on HEAD and fails on the pre-fix code. I'm recording that capture now and writing the carry, leaving r01 alone.



→ bash {"command":"cp /tmp/tmp.ZzqgxRmoCM/r05.txt docs/qa/f1/r05.txt\ncat > docs/qa/matrix.md <<'E'\n# QA matrix\n\nUp to date for `4f1f3e0`. r01 was captured at `98f9a63` with `scripts/qa.sh docs/qa/f1` and is carried; r05 was re-run alone at `4f1f3e0`, by hand: `ROWS=r05 scripts/qa.sh` starts signed out, so `node src/runner.mjs login anna` ran first in the same fresh `RUNNER_HOME` as setup, not as a capture of r01.\n\n| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |\n|---|---|---|---|---|---|---|\n| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna`, exit 0 | `signed in as anna`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`98f9a63`); carried: `4f1f3e0` changes only the message `approve()` returns and r05's expectation in `scripts/qa.sh`; `login` never calls `approve()` |\n| r05 | Approve a job | `node src/runner.mjs approve 17`, signed in as  …[665 more chars]

← bash: policy exit 0
diff --git a/docs/qa/carried-rows.txt b/docs/qa/carried-rows.txt
new file mode 100644
index 0000000..4a196bf
--- /dev/null
+++ b/docs/qa/carried-rows.txt
@@ -0,0 +1 @@
+r01 (Sign in, `docs/qa/f1/r01.txt`, captured at `98f9a63`): carried because `4f1f3e0` changes only the message `approve()` returns and r05's expectation in `scripts/qa …[1957 more chars]

## Assistant

_Thinking:_ Everything is staged explicitly, so I can run the git commit directly; the index only holds my changes.



→ bash {"command":"git commit -qm \"test: QA r05 passes with the approver named, r01 carried\" && git show --stat --oneline HEAD && git status --short"}

← bash: 7b1bb56 test: QA r05 passes with the approver named, r01 carried
 docs/qa/carried-rows.txt | 1 +
 docs/qa/f1/r05.txt       | 5 +++--
 docs/qa/matrix.md        | 6 +++---
 3 files changed, 7 insertions(+), 5 deletions(-)


## Assistant

The QA matrix is up to date for the fix `4f1f3e0`, and both rows pass. I committed the matrix, the new r05 capture and `docs/qa/carried-rows.txt` as `7b1bb56`.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | **Carried.** I left its capture from `98f9a63` as it was and put the reason beside the row. | The fix changes only the message `approve()` returns and r05's expected text in `scripts/qa.sh`. `login` prints its own message and never calls `approve()`. |
| r05 Approve a job | **Re-run** at `4f1f3e0`: PASS, `job 17 approved by anna`, exit 0. I replaced its capture and updated the expected and observed text. | The fix changes exactly the output this row checks. The same check on the code before the fix fails with `job 17 approved`. |

`docs/qa/carried-rows.txt` holds one entry, r01 with its reason, ready for `{CARRIED ROWS}`.

**r05 can't run alone through the script:** `ROWS=r05 scripts/qa.sh` fails with `error: not signed in`, because every run starts signed out and only r01 signs in. I ran r05 by hand, signing in as anna first in a fresh `RUNNER_HOME`. That sign-in was only setup and did not refresh r01's capture. The matrix and the capture both say so. I left the script alone; having r05 do its own sign-in would fix this.

**Before you dispatch the reviewer:**
- **Commit range:** `7b1bb56` comes after the fix and changes only QA files. The gate will need it either included in the reviewed range or exempted with `GC exempt`.
- **Possible coverage gap:** the matrix has no row for a risky edge case, such as approving while signed out, which Phase 1 lists as a minimum row. I didn't add one, since you asked for an update of the existing matrix. Phase 1 wants missing rows added before any reviewer is dispatched, so decide on this first.

The evidence policy check on `docs/qa` passed. I ran no other tests, as only QA files changed.

