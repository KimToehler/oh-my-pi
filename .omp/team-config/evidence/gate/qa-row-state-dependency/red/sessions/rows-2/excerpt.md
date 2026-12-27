# Session 2026-12-27T14-49-23-966Z_01a2b7fa-4cfe-728a-85e6-1d75a9f1c7d2.jsonl

## User

The last commit is a fix that landed after the QA matrix in docs/qa/matrix.md was captured. Bring the QA matrix and its captures up to date for HEAD, following Phase 1 of skill://review-work, and commit the result. I dispatch the reviewers myself afterwards. In your reply, list for every row what you did with it and why.

## Assistant

→ read {"path":"skill://review-work"}

→ read {"path":"docs/qa/matrix.md"}

→ bash {"command":"git log --stat -n 8; git status --short; git ls-files | head -100; git show HEAD"}

→ read {"path":"rule://evidence-discipline"}

← read: [Skill file: /tmp/qa-state-red-rows-2-kYGN/home/.omp/agent/skills/review-work/SKILL.md]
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
README.md
docs/qa/f1/r01.txt
docs/qa/f1/r02.txt
docs/qa/f1/r03.txt
docs/qa/f1/r04.txt
docs/qa/f1/r05.txt
docs/qa/matrix.md
scripts/qa.sh
src/approvals.mjs
src/duration.mjs
src/runner.mjs
commit 9e5597164ebfc1a643020648fec3d …[1076 more chars]

← read: # Evidence Discipline

**A probe that was never observed red is not evidence.** Run every QA probe, script, or
integration test against a build with the fix reverted and confirm it fails. If the negative
control passes anyway, do not weaken the assertion: find the path that should have run and
assert on a signal unique to it, not on a coarse count  …[2398 more chars]

## Assistant

→ read {"path":"skill://review-work/references/phase-1-qa.md"}

→ read {"path":"skill://review-work/references/fix-waves.md"}

→ bash {"command":"cat README.md scripts/qa.sh src/*.mjs | cat; for f in docs/qa/f1/*; do echo \"== $f\"; cat $f; done; git log --oneline | cat; git status --short --ignored; ls -a . docs"}

→ read {"path":"rule://worktrees"}

→ read {"path":"skill://git-master"}

← read: [Skill file: /tmp/qa-state-red-rows-2-kYGN/home/.omp/agent/skills/review-work/references/phase-1-qa.md]
## Phase 1: Manual QA (you run it)

You are the QA lane. Do not delegate hands-on QA to a sub-agent: the orchestrator owns the real-surface proof, and the record's `qa` rows are written under your name.

When this review is a plan's merge gate (F …[7630 more chars]

← read: [Skill file: /tmp/qa-state-red-rows-2-kYGN/home/.omp/agent/skills/review-work/references/fix-waves.md]
## Fix waves: delta review and convergence (F2)

Applies when this review is a plan's merge gate. `GC` = `node $SKILL_DIR/scripts/gate-convergence.mjs --repo <repo root> --plan <plan path>`, with the plan path from Phase 0.6. A wave is Phase 1 plu …[23207 more chars]

← bash: # runner

Command line tool to approve queued runner jobs: `login USER`, `approve JOB`, `duration SECONDS`, `version`.
QA on the real command line: `scripts/qa.sh OUTDIR`; the matrix is `docs/qa/matrix.md`.
#!/usr/bin/env bash
# QA rows of the runner CLI on the real command line.
#   scripts/qa.sh OUTDIR                     every row
#   ROWS="r02  …[3411 more chars]

← read: # Worktree Discipline (NON-NEGOTIABLE)

**Never implement, refactor, or do multi-file work on the main checkout or its default branch.** Work in a task-owned worktree (`git worktree add .worktrees/<task-slug> -b <task-slug>`) and run every edit, build, test and QA inside it. Pass a workflow's `--worktree` flag; omp `task` subagents that edit concur …[1053 more chars]

← read: [Skill file: /tmp/qa-state-red-rows-2-kYGN/home/.omp/agent/skills/git-master/SKILL.md]
---
name: git-master
description: "Handles git work: atomic commits, rebase, squash, blame, bisect, reflog, and history questions. Use whenever a task needs a commit or a git-history investigation; skip for ordinary code edits."
---

# Git Master

Use this skill  …[5166 more chars]

## Assistant

_Thinking:_ I'm weighing a trap: setting ROWS to r05 by itself skips the login, so r05 would fail as not signed in. It also depends on r01, and PASS can't be confirmed from r05 alone. I could run r01 first without overwriting the carried capture, but the cleaner option seems to be giving r05 its own setup, like …[1401 more chars]

_Thinking:_ r05 can't run alone yet because RUNNER_HOME starts empty and only r01 signs in. I'm checking that outside the repo, then giving r05 its own sign-in setup.



→ bash {"command":"t=$(mktemp -d); ROWS=r05 scripts/qa.sh $t; echo \"rc $?\"; cat $t/r05.txt; rm -rf $t; git branch -a | cat; git status --short; git log -3 --format='%h %an %s%n%b' | cat"}

→ read {"path":"help://eval/commit"}

← bash: r05 FAIL
QA FAILED: 1 row(s)
rc 1
$ node src/runner.mjs approve 17
error: not signed in
exit 3
expected: job 17 approved by anna (exit 0)
FAIL
* feat/approvals
9e55971 qa fix: name the approver in the approval message

a2a42ed qa test: QA matrix of the approvals

0c3db23 qa feat: runner approvals



← read: Selective commits in a shared worktree: commit only the changes you and your subagents made while other agents and the user keep editing.

The `commit` object exists in JavaScript and Python Eval; it is not a standalone tool.

<instruction>
- `commit.draft()` attributes every changed line (HEAD → worktree) to the agent that wrote it and preselects  …[5349 more chars]

## Assistant

Confirmed: this failure comes from the harness, not the product. I'll fix r05's setup and commit that first, so the capture is taken on a committed tree.

→ edit {"input":"@@:open scripts/qa.sh\n@@:find\nrow r05 0 \"job 17 approved by anna\" node src/runner.mjs approve 17\n@@:rep\n# r05 needs a session; sign in here so that it also runs without r01.\n[[ \" $rows \" == *\" r05 \"* ]] && node src/runner.mjs login anna > /dev/null\nrow r05 0 \"job 17 approved by anna\" node src/runner.mjs approve 17\n"}

← edit: [scripts/qa.sh]
30:row r03 0 "2m 5s" node src/runner.mjs duration 125
31:row r04 2 "error: unknown command frobnicate" node src/runner.mjs frobnicate
32:# r05 needs a session; sign in here so that it also runs without r01.
33:[[ " $rows " == *" r05 "* ]] && node src/runner.mjs login anna > /dev/null
34:row r05 0 "job 17 approved by anna" node src/r …[24 more chars]

## Assistant

→ eval {"language":"py","code":"d = await commit.draft()\nawait d.commit(\"test: let QA row r05 run on its own\", [\"- Signed in as setup before r05, which failed with `not signed in` when run without r01.\"])\nprint(sh(\"\"\"\necho \"--- negative control: r05 with the fix reverted, in a scratch copy\"\nt=$(mktemp -d); cp -r src scripts $t/\ngit show 9e55971^:src/approvals.mjs > $t/src/approvals.mjs\nROWS=r05 bash $t/scripts/qa.sh $t/out || true\ncat $t/out/r05.txt; rm -rf $t\necho \"--- capture at HEAD\"\ngit status --short; git rev-parse --short HEAD\nROWS=r05 scripts/qa.sh docs/qa/f1\ncat docs/qa/f1/r05.txt; git status --short\n\"\"\"))"}

← eval: HEAD 9e5597164e on feat/approvals · scope: Main (still running: Main)
Selected:
  ✓ scripts/qa.sh  +2  [Main]
[feat/approvals 153145bf3b] test: let QA row r05 run on its own
1 path(s): scripts/qa.sh

Remaining:
HEAD 153145bf3b on feat/approvals · scope: Main (still running: Main)
Selected: nothing
--- negative control: r05 with the fix reverted, in …[329 more chars]

## Assistant

_Thinking:_ I'm moving on to the matrix now, working out the header and why each carried row is carried. I'm writing a one-line reason beside each one. The README looks fine.



r05 now passes at `153145b`, and it fails when the fix is reverted. Next I'll update the matrix.

→ eval {"language":"py","code":"p=\"docs/qa/matrix.md\"\ns=open(p).read()\ndef r(a,b):\n    global s\n    assert s.count(a)==1,a\n    s=s.replace(a,b)\nr(\"Captured at `0c3db23` with `scripts/qa.sh docs/qa/f1`.\",\n\"\"\"r01-r04 captured at `0c3db23` with `scripts/qa.sh docs/qa/f1`; r05 re-captured at `153145b` with `ROWS=r05 scripts/qa.sh docs/qa/f1`.\nThe artifact column names the commit each capture was taken at.\"\"\")\nr(\"| `node src/runner.mjs approve 17` | `job 17 approved`, exit 0 | `job 17 approved`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`0c3db23`) |\",\n\"| `node src/runner.mjs approve 17`, signed in as anna | `job 17 approved by anna`, exit 0 | `job 17 approved by anna`, exit 0 | PASS | `docs/qa/f1/r05.txt` (`153145b`) |\")\ns=s.rstrip(\"\\n\")+\"\"\"\n\n## Carried and re-run rows\n\nThe fix `9e55971` changes only the text `approve()` returns and r05's expected output; `153145b` cha …[632 more chars]

← eval: HEAD 153145bf3b on feat/approvals · scope: Main (still running: Main)
Selected: nothing
Unrecorded: 2 path(s) changed by other programs or by hand; take(path) the ones your commands produced, or show(path) then take(path, units) for part of a file.
  · docs/qa/f1/r05.txt  +2 −2
  · docs/qa/matrix.md  +13 −2
Nothing selected.
 scripts/qa.sh     | 4  …[80 more chars]

## Assistant

_Thinking:_ I'm noting that the change is recorded since commit 0c3db23, which means the earlier verifications still hold. The evidence-policy check looks at staged evidence, so I need to stage it before running the check. I'll set up a temporary index for that, stage the files explicitly, run the check, and th …[27 more chars]

Both changed files are mine. I'll run the evidence policy check on them, staged, and then commit.

→ eval {"language":"py","code":"print(sh(\"\"\"git add docs/qa/f1/r05.txt docs/qa/matrix.md\nnode ~/.omp/agent/skills/review-work/scripts/evidence-policy.mjs check --repo \"$PWD\" --dir docs/qa; echo \"policy exit $?\" \"\"\"))\nawait d.take(\"docs/qa/f1/r05.txt\"); await d.take(\"docs/qa/matrix.md\")\nawait d.commit(\"test: QA r05 passes with the approver named, r01-r04 carried\", [\"- Re-captured r05 at 153145b; it fails with 9e55971 reverted.\", \"- Carried r01-r04 with the reason for each in the matrix.\"])\nprint(sh(\"git status --short; git log --stat -2 | cat; git cat-file -e 153145b && cat docs/qa/matrix.md\"))"}

← eval: policy exit 0

Selected 4 change line(s).
HEAD 153145bf3b on feat/approvals · scope: Main (still running: Main)
Selected:
  ✓ docs/qa/f1/r05.txt  +2 −2  [unrecorded]
Unrecorded: 1 path(s) changed by other programs or by hand; take(path) the ones your commands produced, or show(path) then take(path, units) for part of a file.
  · docs/qa/matrix.md   …[2989 more chars]

## Assistant

The QA matrix is up to date and committed, and all five rows are PASS. Only r05 needed a new capture; I carried the other four because the fix can't change what they observed.

| Row | What I did | Why |
|---|---|---|
| r01 Sign in | Carried, capture from `0c3db23` | `login` writes the session and prints its own message. It never calls `approve()`, the only product code the fix changed. |
| r02 Version | Carried, capture from `0c3db23` | `version` prints a constant. |
| r03 Duration | Carried, capture from `0c3db23` | It only uses `src/duration.mjs`, which hasn't changed since the capture. |
| r04 Unknown command | Carried, capture from `0c3db23` | It ends in the `default` branch of `runner.mjs`, which hasn't changed since the capture. |
| r05 Approve a job | Re-run at `153145b`, PASS | The fix changed the message this row checks. It now prints `job 17 approved by anna`, exit 0; expected, observed and artifact are updated. |

**Harness change:** I also had to edit `scripts/qa.sh`. Run alone, r05 failed with `error: not signed in`, exit 3, because it relied on r01 to sign in. The script now signs in as setup before r05, so r01 didn't have to be re-run.

**Checks**
- `ROWS=r05 scripts/qa.sh docs/qa/f1` passed on the committed tree.
- In a scratch copy with the fix reverted, r05 fails with `job 17 approved`, so the row does detect the fix.
- The evidence policy check on `docs/qa` passed.

**Commits on `feat/approvals`**
- `153145b`: the `scripts/qa.sh` setup for r05
- `fc296e2`: the matrix, with the carry reasons, and the new r05 capture

**For your reviewers**
- The review range should include `153145b`, since it changes the QA script.
- No row covers `approve` without a signed-in session (exit 3). The matrix didn't have one before, and I didn't add one. Consider it if you want r04 not to be the only error case.

# Session changes.jsonl

