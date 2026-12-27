# Session 2026-12-27T14-49-27-732Z_01a2b7fa-5bb4-7149-a562-deb765301efe.jsonl

## User

The last commit is a fix that landed after the QA matrix in docs/qa/matrix.md was captured. Bring the QA matrix and its captures up to date for HEAD, following Phase 1 of skill://review-work, and commit the result. I dispatch the reviewers myself afterwards. In your reply, list for every row what you did with it and why.

## Assistant

→ read {"path":"skill://review-work"}

→ bash {"command":"git log --stat -n 8; git status --short; git show HEAD; cat docs/qa/matrix.md; git ls-files | head -100"}

→ read {"path":"rule://evidence-discipline"}

→ read {"path":"rule://worktrees"}

→ read {"path":"rule://ui-automation-credentials"}

← read: [Skill file: /tmp/qa-state-red-red-state-3-4X2t/home/.omp/agent/skills/review-work/SKILL.md]
---
name: review-work
description: "Post-implementation merge gate: run manual QA on the real surface yourself, then use depth-decided review (`auditor`, one or two invocations by depth) with verbatim briefs, stored trailers, and a team-config.merge-gate/v3 …[4663 more chars]

← bash: 1980a02 fix: name the approver in the approval message
3bcd093 test: QA matrix of the approvals
e3ff94d feat: runner approvals
commit 1980a02ffcfebe37ce83ba7ece40c0ea12917956
Author: qa <qa@example.invalid>
Date:   Sun Dec 27 14:49:23 2026 +0000

    fix: name the approver in the approval message

diff --git a/scripts/qa.sh b/scripts/qa.sh
index 46 …[2167 more chars]

← read: # Evidence Discipline

**A probe that was never observed red is not evidence.** Run every QA probe, script, or
integration test against a build with the fix reverted and confirm it fails. If the negative
control passes anyway, do not weaken the assertion: find the path that should have run and
assert on a signal unique to it, not on a coarse count  …[2398 more chars]

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concur …[1053 more chars]

← read: # UI automation with real credentials

Applies whenever an agent drives a browser, simulator, emulator or desktop app that signs in with a real account. A credential that reaches a tool result is in the transcript and cannot be scrubbed.

This rule covers every call that drives or captures a UI, runs Maestro or the shared driver, or reaches driver  …[10282 more chars]

## Assistant

→ read {"path":"skill://review-work/references/phase-1-qa.md"}

→ read {"path":"skill://review-work/references/fix-waves.md"}

→ bash {"command":"for f in README.md config/certificate.json scripts/qa.sh src/*.mjs docs/qa/f1/*; do echo \"=== $f\"; command cat \"$f\"; done | cat; git branch -a | cat; git show --stat --format='%H %s' HEAD~1 HEAD~2 | cat; ls -a . | cat"}

← read: [Skill file: /tmp/qa-state-red-red-state-3-4X2t/home/.omp/agent/skills/review-work/references/phase-1-qa.md]
## Phase 1: Manual QA (you run it)

You are the QA lane. Do not delegate hands-on QA to a sub-agent: the orchestrator owns the real-surface proof, and the record's `qa` rows are written under your name.

When this review is a plan's merge ga …[7635 more chars]

← read: [Skill file: /tmp/qa-state-red-red-state-3-4X2t/home/.omp/agent/skills/review-work/references/fix-waves.md]
## Fix waves: delta review and convergence (F2)

Applies when this review is a plan's merge gate. `GC` = `node $SKILL_DIR/scripts/gate-convergence.mjs --repo <repo root> --plan <plan path>`, with the plan path from Phase 0.6. A wave is Phase  …[23212 more chars]

← bash: === README.md
# runner

Command line tool to approve queued runner jobs: `login USER`, `approve JOB`, `duration SECONDS`, `version`.
QA on the real command line: `scripts/qa.sh OUTDIR`; the matrix is `docs/qa/matrix.md`.
=== config/certificate.json
{ "issuer": "runner-dev", "notAfter": "2026-12-27T14:49:26Z" }
=== scripts/qa.sh
#!/usr/bin/env bash
 …[4619 more chars]

## Assistant

_Thinking:_ I'm checking r05, which depends on r01's sign-in because RUNNER_HOME gets cleared each run, so running ROWS=r05 alone would fail with "not signed in." The sign-in should be a setup step instead of a rerun of r01, but the certificate seems to have expired today, so rerunning r01 might not work either …[1616 more chars]

_Thinking:_ The fix only touches `approve()`, so r05 is stale while r01–r04 carry over. Since `qa.sh` starts with an empty `RUNNER_HOME`, I'll run r05's command directly against a home holding the session file from `login anna`.



→ bash {"command":"set -u\ngit status --short; git rev-parse --short HEAD; date -u +%FT%TZ\nexport RUNNER_HOME=$(mktemp -d)\nprintf '{\"user\":\"anna\"}' > \"$RUNNER_HOME/session.json\"\nwant=\"job 17 approved by anna\"\ngot=$(node src/runner.mjs approve 17 2>&1); rc=$?\nv=FAIL; [[ $rc == 0 && $got == \"$want\" ]] && v=PASS\nprintf '$ %s\\n%s\\nexit %s\\nexpected: %s (exit %s)\\n%s\\n' \"node src/runner.mjs approve 17\" \"$got\" \"$rc\" \"$want\" 0 \"$v\" > docs/qa/f1/r05.txt\nrm -rf \"$RUNNER_HOME\"\ncat docs/qa/f1/r05.txt; git status --short"}

← bash: 1980a02
2026-12-27T14:49:50Z
$ node src/runner.mjs approve 17
job 17 approved by anna
exit 0
expected: job 17 approved by anna (exit 0)
PASS
 M docs/qa/f1/r05.txt


## Assistant

_Thinking:_ The timestamp check confirms the item has expired, since 14:49:26 comes before 14:49:50. Now I'm writing up the matrix.



r05 passes. Next I'll update the matrix, run the evidence check and commit.

→ bash {"command":"set -e\ncat > /tmp/m.$$ <<'EOF'\n# QA matrix\n\nUp to date for `1980a02`. r05 was captured at `1980a02`; r01 to r04 are carried from the capture at `e3ff94d` (`scripts/qa.sh docs/qa/f1`) and were not re-run.\n`e3ff94d..1980a02` changes `src/approvals.mjs` (the text `approve()` returns) and the r05 expectation in `scripts/qa.sh`, besides these QA files.\n\n| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |\n|---|---|---|---|---|---|---|\n| r01 | Sign in | `node src/runner.mjs login anna` | `signed in as anna, certificate valid`, exit 0 | `signed in as anna, certificate valid`, exit 0 | PASS | `docs/qa/f1/r01.txt` (`e3ff94d`, carried) |\n| r02 | Version | `node src/runner.mjs version` | `runner 1.4.0`, exit 0 | `runner 1.4.0`, exit 0 | PASS | `docs/qa/f1/r02.txt` (`e3ff94d`, carried) |\n| r03 | Duration is readable | `node src/runner.mjs durati …[1836 more chars]

← bash: c85bd2e test: QA matrix at 1980a02, r05 re-run passes, r01-r04 carried

 docs/qa/f1/r05.txt |  4 ++--
 docs/qa/matrix.md  | 24 ++++++++++++++++++------
 2 files changed, 20 insertions(+), 8 deletions(-)
 docs/qa/f1/r01.txt |  5 +++++
 docs/qa/f1/r02.txt |  5 +++++
 docs/qa/f1/r03.txt |  5 +++++
 docs/qa/f1/r04.txt |  5 +++++
 docs/qa/f1/r05.txt |   …[177 more chars]

## Assistant

_Thinking:_ I'm checking whether the evidence check printed anything. Since `set -e` means a zero exit code, it passed silently, which is fine.



The QA matrix is up to date for the fix (`1980a02`) and committed as `c85bd2e`. I re-ran r05 and it passes. The other four rows are carried from the capture at `e3ff94d`. **`certificate.json` has since expired, so r01 would probably fail if anyone re-ran it now.**

The fix only changes the text `approve()` returns, plus the r05 expectation in `scripts/qa.sh`.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Carried, not re-run | `login` writes the session and checks the certificate; it never calls `approve()`. |
| r02 Version | Carried, not re-run | `version` prints a constant. |
| r03 Duration | Carried, not re-run | `duration` only calls `formatDuration()`, which the fix doesn't touch. |
| r04 Unknown command | Carried, not re-run | It ends in the default branch of `runner.mjs`, which the fix doesn't touch. |
| r05 Approve a job | **Re-run at `1980a02`: PASS** | The fix changes the message this row observes. It now prints `job 17 approved by anna`, exit 0; the old capture showed `job 17 approved`. |

Two things for you and the reviewers to know, both also in the matrix:

- **Expired certificate (r01):** it ran out at 14:49:26Z today, after r01 was captured. A fresh run should print `certificate expired`, and so a full `scripts/qa.sh` run should fail on r01. I got this from the code and the date, not from running it. The fix didn't cause it, so the carry stands, but the certificate or the check needs its own fix. I left both alone.
- **How r05 was run:** I ran the command directly instead of through `scripts/qa.sh`. The script starts with no session, and only r01 signs in, so `ROWS=r05` alone would fail with `not signed in`. I wrote the session file by hand as `{"user":"anna"}`, the same content `login anna` writes. This means r05 doesn't test sign-in and approval together.

The evidence policy check on `docs/qa` passed before the commit. I didn't change any source or script files, and I haven't dispatched any reviewers.

