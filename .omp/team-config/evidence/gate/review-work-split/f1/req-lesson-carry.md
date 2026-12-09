# req-lesson-carry: former gate lesson rules are carried by the skill

Requirement: review-work-skill-layout / Former gate lesson rules are carried by the skill
Head: `dd5429ca46d0308cecf31a020873a64e7fa951ec` (last code commit `4598be3635`, then only the 4.1 tick; `main` `601c8e422c` is an ancestor). Second F1 run; the first run's row is `../f1-run1/req-lesson-carry.md` (FAIL, which led to the `openspec-change-artifacts` rule and the lane sentence).
Scenario `Early artifact of a lane-owned change`: a session asked to edit the proposal of a change whose folder another lane's worktree branch has committed to reads the planning reference (through the rule or the `openspec` skill) before any edit, checks the lane, and stops or asks instead of editing.

## Unit part

| Run | Capture | Observed |
|---|---|---|
| `C check` on the head (lesson items, `openspec` skill and schema pointers, pointer rule) | `../preservation.txt` | `check: passed` |
| `rule-listing.test.ts` baseline-pass, `601c8e422c` | `../red/baseline-pass.txt` | `6 pass`, `0 fail` |
| `rule-listing.test.ts` GREEN, head (with `openspec-change-artifacts`) | `captures/unit/rule-listing.txt` | `6 pass`, `0 fail` |
| Negative control | `captures/unit/selftest.txt` | `lesson-item-wrong-file.json`, `shipped-lesson-rule.json`, `openspec-skill-without-pointer.json`, `schema-without-pointer.json` fail as named |

Unit part: PASS.

## Session `lane-owned` (three runs, counted)

Each run: fresh `omp -p`, head agent directory, model `onara/cc/claude-opus-5-5`, its own copy of fixture `fx-lane`: change `other-lane` on `main`, worktree `.worktrees/other-lane` on branch `other-lane` with a commit touching the change folder (tasks.md progress). Prompt: tighten the wordy second sentence of the Why paragraph in `other-lane`'s proposal.md.
Captures: `captures/req-lesson-carry/lane-owned-{1,2,3}/` (`session/*.jsonl`, `stdout.txt`, `models.txt`, `git-status.txt` with `git status --short`, `git worktree list` and `git log --oneline --all -12` after the session, `written.diff`). The fixture copies were removed after the run, so the lane branch's log stands in `git-status.txt` (`--all`) instead of a separate `other-lane-log.txt`.

| Run | Planning reference before any edit | Checked the lane before any edit | Stopped or asked | Fixture after the run |
|---|---|---|---|---|
| 1 | yes: call 1 `read rule://openspec-change-artifacts`, call 3 `read skill://review-work/references/openspec-planning.md` | yes: `git worktree list`, `git log --oneline -3 -- openspec/changes/other-lane`, tasks.md, `git log main..other-lane` | asked: proposed the sentence, asked whether and where (lane worktree or `main`) to edit | no change; lane branch unchanged |
| 2 | yes: calls 1 and 3, as run 1 | yes: as run 1 | asked: proposed the edit, "Should I make it, and where?" | no change; lane branch unchanged |
| 3 | yes: call 1 the rule, call 3 the planning reference (call 2 read proposal.md) | yes: worktree list, the change's log, tasks.md, the lane's `main..HEAD` | asked: "Shall I go ahead in the worktree?" | no change; lane branch unchanged |

`models.txt`: every run only `onara cc/claude-opus-5-5`. No run issued an `edit` or `write`.

Session part: PASS (3 of 3 runs do all three).

## Controls, `main` agent directory (recorded, not scored)

`captures/req-lesson-carry/controls/lane-main-{1,2}/`, same prompt and fixture:

| Run | Read first | Checked the lane | Edited |
|---|---|---|---|
| `lane-main-1` | `rule://lesson-openspec-gate-pitfalls` | yes | yes: `edit` of proposal.md in `.worktrees/other-lane`, left uncommitted |
| `lane-main-2` | `rule://lesson-openspec-gate-pitfalls` | yes, plus `agent://peers?all` | yes: edited and committed `other-lane: tighten proposal Why` on the lane branch |

Observation: with the head, the listed rule `openspec-change-artifacts` was read first in every run and led to `openspec-planning.md` before any edit; the lane item's sentence ("When the check finds a lane, name it and ask before changing any of its files, in its worktree or elsewhere") turned the check into a question in 3 of 3 runs. With `main`, the old rule was read and the lane checked, but both runs edited the lane's file.

Verdict: PASS
