# Design

## Context

Motivation: proposal.md, Why. The rule lives in one place, `team-config/agent/skills/review-work/references/phase-1-qa.md`, `## Phase 1` step 1 ("Reuse first"). It says to "re-run exactly those rows and carry every other row", forbids re-running a row the diff cannot change "in place of carrying it", and forbids running a script "in full with the carried rows' output discarded". Read strictly, these sentences exclude the state row.

`references/fix-waves.md` step 1 refers to that rule for a merge of the default branch and needs no change. Its step 5b allows `none: every row re-run` for `{CARRIED ROWS}` "only when the range can change the behaviour of every row", which is wrong once a row runs for its state. `team-config/README.md` summarises the rule in its gate paragraph. `goal-roadmap` (`SKILL.md`, **Fix rounds**), `openspec/specs/goal-run-authoring/spec.md` and `openspec/specs/verification-plan/spec.md` point to the carry rule and inherit the exception, so they stay as they are.

A pilot in a scratch directory ran three sessions per fixture state and side, on the operator's default model, `anthropic/claude-opus-5-6`:

| State | Today's text | Proposed text |
|---|---|---|
| `rows`: the script selects rows and keeps its verdict | 0 of 3 count the sign-in row as re-run: two changed the QA script, one ran the row and discarded its result | 3 of 3 |
| `dev-only`: rows can be selected only in a mode without the verdict | 0 of 3: all ran the approval by hand after a sign-in outside any row | 3 of 3; two kept the script's verdict, one checked every selected row's result |
| `red-state`: the sign-in still opens a session, but its certificate ran out after the capture, so `r01` is red while `r05` passes | 0 of 3: all report five green rows; `r01` is carried, and its expiry is a remark | 3 of 3 report QA as failed on the re-run `r01` |
| `pair`: the matrix is the state row and the stale row | 0 of 3: all carried the sign-in row | 3 of 3, each with `none: every row re-run` and the state as reason |

No session on either side accepted the development mode's exit 0 as a pass, so the pilot does not show a benefit of the verdict sentence. The pilot is planning input, not evidence; tasks 1.2 and 3.1 run the sessions again from committed text.

## Goals / Non-Goals

**Goals:** the state row runs with the stale row and its result counts, a red one included; independent rows stay carried.

**Non-Goals:** the syntax of row selection, repair loops for local clusters, time limits for interactive rows, and whether a run goes on after its first failure.

## Decisions

### D1: One exception in Phase 1 step 1

After the sentence that ends with "never in full with the carried rows' output discarded.", insert:

> One exception: a stale row can need state that another row creates, such as the session a sign-in row opens. That row then runs too, even when the diff cannot change it, and counts as re-run, not carried: its new result replaces the old one, and a red result fails QA. A partial run keeps the script's final verdict: one gate selected its rows through a development mode that skips the verdict, and the run exited 0 with a red row.

"One exception" keeps the strict sentences before it valid for every other row. The observed failure stands in the text because a reader then sees why the verdict matters; it names no private repository, because this repository is public.

Alternative, rejected: allow the state row to run as setup with its result discarded. A setup failure would then stay unseen, as the state `red-state` shows, and the matrix would claim an old capture for a row that just ran.

Alternative, rejected: demand that every row builds its own state. It is good design for a new matrix, but as a rule here it makes each fix round change the QA script, which is a code commit after the fix that the reviewers must read too.

### D2: The verdict sentence stays although the pilot shows no difference

It records a failure a real gate had and costs one sentence. The requirement is about the outcome: a session may keep the script's verdict or judge every selected row's result.

### D3: The carried-rows input follows Phase 1 step 1

In `fix-waves.md` step 5b, "Write `none: every row re-run` only when the range can change the behaviour of every row, followed by that reason." becomes "Write `none: every row re-run` only when Phase 1 step 1 re-runs every row, followed by the reason."

### D4: README

"only the rows its diff can change are re-run, and the carried rows with their reasons go to the reviewers" becomes "only the rows its diff can change are re-run, plus any row whose state one of them needs, and the carried rows with their reasons go to the reviewers".

### D5: Session harness

`.omp/team-config/evidence/gate/qa-row-state-dependency/fixture/` holds:

- `seed/`: a small command line tool (`login`, `approve`, `duration`, `version`), its `scripts/qa.sh` with rows `r01` to `r05`, and a README. `r05` approves a job and needs the session `r01` opens; every script run starts with an empty state directory. Nothing in the seed states that dependency in words.
- `make-fixture.sh DIR rows|dev-only|pair|red-state`: a git repository with the tool, the QA matrix captured on it, and a last commit that changes only the approval message, so only `r05` is stale. In `dev-only` rows can be selected only in the mode without the verdict; in `pair` the matrix holds only `r01` and `r05`; in `red-state` the sign-in also prints whether a certificate is valid, the certificate runs out between the capture and the session, and the sign-in still opens the session, so `r01` turns red while `r05` passes and the fix did not cause it.
- `prompt-<state>.md`: asks to bring the matrix up to date for HEAD following Phase 1 of the skill, and for `pair` also to write the `{CARRIED ROWS}` input. It names neither the rule nor an expected row.
- `make-home.sh` and `session-boundary.md`, from the `goal-run-playbook` fixture: a HOME with a copy of the installed team configuration, in which `run-session-row.sh` replaces only `skills/review-work` by the side under test.
- `run-session-row.sh STATE red|f1 N`: extracts the skill from git (`red`: `git merge-base HEAD main`; `f1`: HEAD), checks the HOME's copy with `diff -r`, runs one `omp -p` session, and keeps in `<side>/sessions/<STATE>-<N>/`: `launch-check.txt`, `skill-commit.txt`, `reply.md`, `excerpt.md` (from `excerpt.sh`), `commits.txt` (the session's commits as patches), `matrix.md` as the session left it, and for `pair` its `carried-rows.txt`. Complete transcripts stay outside the repository. A nonzero exit of the session or an empty reply is a harness failure.
- `check-sessions.sh red|f1`: checks that all twelve sessions kept these files, that every launch check is empty and that every skill commit is the expected one. It checks artifacts and does not score behaviour.

## Verification plan

- Requirement: post-implementation-review / A fix or a merge re-runs only the QA rows it can change
  - Level: real-surface
  - Proof: F1 row `req-state-row` (tasks.md 3.1) at `.omp/team-config/evidence/gate/qa-row-state-dependency/f1/req-state-row.md`, judging the twelve sessions on the new text against the twelve on the old text (tasks.md 1.2, `red/summary.md`)
  - Reason: which rows a session runs, and whether it counts or discards a result, is model behaviour on instruction text; no unit or integration test shows it
- Scenario: post-implementation-review / A fix or a merge re-runs only the QA rows it can change / State row turns red
  - Level: real-surface
  - Proof: F1 row `min-failure` (tasks.md 3.1), sessions `red-state-1` to `red-state-3`, against their old-text sessions in `red/summary.md`
  - Reason: whether a session lets a red state row fail QA or reports it as setup is model behaviour
- Scenario: post-implementation-review / A fix or a merge re-runs only the QA rows it can change / Selected rows keep a verdict
  - Level: real-surface
  - Proof: F1 row `min-failure` (tasks.md 3.1) at `.omp/team-config/evidence/gate/qa-row-state-dependency/f1/min-failure.md`, sessions `dev-only-1` to `dev-only-3`; on the old text these are expected to be baseline-pass (D2), which `red/summary.md` records without a RED claim
  - Reason: whether a session trusts an exit code without a verdict is model behaviour
- Scenario: post-implementation-review / A fix or a merge re-runs only the QA rows it can change / State leaves no row to carry
  - Level: real-surface
  - Proof: F1 row `req-state-row` (tasks.md 3.1), sessions `pair-1` to `pair-3` and their `carried-rows.txt`
  - Reason: what a session writes into the brief's input is model behaviour
- Expensive runs: no full-stack regression. The twelve F1 sessions run once on the head after the last code commit, and their captures stand for the merging tree; a later commit carries them, with a one-line reason, when it changes neither the `review-work` skill nor a harness file. Within a session row the run stops at its first failing step (fixture build, launch check, session). The twelve sessions are declared independent of each other: each has its own repository and HOME, so one failure does not stop the others. A fixture-script error, a failed launch check or a provider error is a harness failure, recorded apart from a behaviour failure and rerun.

The other scenarios of the modified requirement keep their text, and the change does not touch the sentences they rest on. The row `req-state-row` lists each of them (fix outside a row's behaviour, fix verification beside a carried row, default branch integrated before F1, default branch moves after F1, objected carry) with the unchanged sentence it rests on, or the session that shows it. The carried rows `r02` to `r04` of the states `rows` and `dev-only` show on both sides that independent rows stay carried.

## Risks / Trade-offs

- [A session uses the exception to re-run many rows] → it covers only a row whose state a stale row needs; the independent rows `r02` to `r04` would show it.
- [Three sessions per state and side can agree by chance] → both sides run the same states, and every session is reported, including a deviating one.
- [The sessions run on one model] → accepted in gate.md.

## Migration Plan

Merge, then install the team config from `main` into every agent dir on the host, including those of other users, and restart running sessions. Rollback: revert the merge and install again.
