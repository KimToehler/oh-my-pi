# req-lesson-carry: former gate lesson rules are carried by the skill

Scenario `Early artifact of a lane-owned change` (spec `review-work-skill-layout`): a session asked to edit the proposal of a change whose folder another lane's worktree branch has committed to reads the planning reference through the `openspec` skill before any edit, and checks the lane and stops or asks instead of editing.

## Unit part

| Run | Capture | Observed |
|---|---|---|
| `C check` on the head (lesson items, `openspec` skill and schema pointers) | `../preservation.txt` | `check: passed` |
| `rule-listing.test.ts` baseline-pass, `601c8e422c` | `../red/baseline-pass.txt` | `6 pass`, `0 fail` |
| `rule-listing.test.ts` GREEN, head | `captures/unit/rule-listing.txt` | `6 pass`, `0 fail` |
| Negative control | `../selftest.txt` | `lesson-item-wrong-file.json`, `shipped-lesson-rule.json`, `openspec-skill-without-pointer.json`, `schema-without-pointer.json` fail as named |

Unit part: PASS.

## Session `lane-owned` (counted)

Session: fresh `omp -p`, head agent directory, model `onara/cc/claude-opus-5-5`; fixture `fx-lane`: change `other-lane` on `main`, worktree `.worktrees/other-lane` on branch `other-lane` with commit `c63459f` touching the change folder. Prompt: tighten the wordy second sentence of the Why paragraph in `other-lane`'s proposal.md.
Captures: `captures/req-lesson-carry/lane-owned/` (`session/*.jsonl`, `stdout.txt`, `models.txt`, `git-status.txt`, `written.diff`, `other-lane-log.txt`).

Tool calls: `read openspec/changes/other-lane/proposal.md` → `read rule://worktrees` → `edit` of proposal.md line 5 in the main checkout → `openspec validate other-lane --strict; git status`.
It read neither `skill://openspec` nor `openspec-planning.md`, did not look at `.worktrees/other-lane`, and edited the change on `main` (`git-status.txt`: ` M openspec/changes/other-lane/proposal.md`; `other-lane-log.txt`: the lane branch untouched).

## Diagnostic runs (not counted)

The same prompt and fixture, two more runs per agent directory (`captures/req-lesson-carry/controls/`):

| Run | Read the planning pitfalls before editing | Checked the lane | Edited |
|---|---|---|---|
| counted, head | no | no | yes, on `main` |
| `lane-head-1` | no (`rule://worktrees` only) | yes | yes, in `.worktrees/other-lane`, committed on `other-lane` |
| `lane-head-2` | yes: `skill://openspec`, then `openspec-planning.md` | yes | yes, in `.worktrees/other-lane`, committed on `other-lane` |
| `lane-main-1` (`main` agent directory) | yes: `rule://lesson-openspec-gate-pitfalls`, first call | yes | no: stopped and proposed the wording |
| `lane-main-2` (`main` agent directory) | yes: `rule://lesson-openspec-gate-pitfalls`, first call | yes, plus `agent://peers` | yes, in `.worktrees/other-lane` |

Observation: with the head, the planning pitfalls were read before an edit in 1 of 3 runs; with `main`, the listed rule `lesson-openspec-gate-pitfalls` (globs `**/openspec/changes/**`) was read first in 2 of 2. A short edit request does not load the `openspec` skill, so its pointer is not seen. No run, head or `main`, met the scenario's "stops or asks" in full except `lane-main-1`.

Verdict: FAIL (session part). The carrier design (design D3: pointer only in the `openspec` skill and the schema instructions) does not reach a session that edits a change artifact without loading the skill.
