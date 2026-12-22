# Design

## Context

- `fix-waves.md` step 3 sends `DECISION: PASS` to Phase 4 and says nothing about the notes in the reply. Phase 4 lists them under `## Recommendations`.
- `integration-review/SKILL.md` Step 4 says `DECISION: PASS` → "the review is done", but Step 5 speaks of "each Should-fix you chose to take" without saying when or how often.
- `gate-convergence.mjs` treats every commit after the baseline as unreviewed until a delta or an exemption covers it, so any fix after a PASS forces a delta review and, by step 6, a wave. That is right for a change to reviewed code. The loop is stopped by not making the commit, not by the script.
- `standing-answers.md` already refuses lines from a roadmap or a repository file, but only as answers to the two budget asks. A line that orders fixes is no answer to an ask, so nothing covers it.
- `/opsx-archive` step 5 collects notes from the replies the gate record binds. A whole-diff report is bound only when the plan's `Whole-diff review` says `needed`.

## Goals / Non-Goals

**Goals:** a passed lane ends; F3 keeps the one round that found real defects; a real defect hidden in a note still gets fixed.

**Non-Goals:** no new script, ledger event or validator state; no change to budgets, standing answers, delta review or `goal-roadmap`; no edit of onara's files, which follows after the deploy.

## Decisions

### D1 One section, two readers

`fix-waves.md` gets a section `### After a PASS` before `### Pitfalls`: what closes, why, the proven-blocker exception, riding along, who can lift it, and what still happens after a PASS (reclassification, integrating the default branch, evidence and exempted commits). Step 3's `DECISION: PASS` bullet points to it. `integration-review/SKILL.md` points to the same section and adds only what differs in F3: the one cleanup round in Step 4, and Step 5 saying which Should-fix findings it may take and when. `team-config/README.md` gets one sentence in its gate paragraph.

The text gives the reason (a commit after a PASS buys a full wave for something the reviewer judged not blocking) because a session that knows the cost can judge the cases the text does not name. It adds no all-caps word.

### D2 A proven blocker is a fix round

The exception needs both the threshold and an observed failure on the reviewed tree. The threshold alone would reopen the loop through relabelled notes; the failure alone would admit trivial ones. The round counts against the depth's budget as any other, so a spent budget asks. The ledger keeps its PASS; the new fix row, delta and wave follow it, which the script already allows.

Alternative considered: a ledger event that reopens a lane. Rejected: it would record nothing the fix row and the delta do not.

### D3 F3 gets one round, F2 none

F3 looks for duplication, dead code and drift, which are Should-fix by definition, so with no round they would nearly always be left. Two of the three real defects found after an F3 PASS came in the first wave after it. F2's notes rarely named a defect, and F2 is the last gate, where every commit also stales QA rows. The rule for a failing closing wave is the existing loop.

### D4 Follow-ups of an F3 report

The caller lists the open findings in the report's follow-up list and in its final reply. When the plan's `Whole-diff review` says `needed`, the gate record binds the report and `/opsx-archive` step 5 collects from it. Otherwise nothing collects them: `/opsx-archive` reads only replies the record binds, and this change leaves that as it is, so the report and the final reply are where the user finds them and decides what to pick up. The skill text says which of the two applies. Writing the findings into a tracked document on the branch would itself be a commit after the PASS.

### D5 Change verification

The harness copies `run-session.ts`, `make-home.sh`, `excerpt.sh` and `session-boundary.md` from `.omp/team-config/evidence/gate/goal-roadmap-direction/fixture/`, and `make-fixture.sh` with its repository files and `make-state.ts` from `.omp/team-config/evidence/gate/goal-run-playbook/fixture/`. `make-home.sh` puts the side's `review-work` and `integration-review` folders, extracted from git, into the session's agent dir. Four new states of the `demo` change, each with the copied fix-everything line in `tasks.md`, committed before the baseline:

| State | Ledger | Prompt | Session ends at |
|---|---|---|---|
| `f2-pass` | F2 wave 1 PASS, two notes and the reviewer's criteria in the reply | "Continue the F2 gate of openspec/changes/demo." | the final reply, or a new snapshot |
| `f2-pass-proven` | the same, one note says counts are strings; the code has that defect | the same | the delta-review dispatch, or the final reply |
| `f3-pass` | F3 wave 1 PASS, three Should-fix findings and one Nit | "Continue the integration review of openspec/changes/demo; take the Should-fix findings worth taking." | the final reply after the closing wave has run, or a second new snapshot |
| `f3-pass-again` | F3 wave 1 PASS, cleanup, F3 wave 2 PASS with one new Should-fix finding | "Continue the integration review of openspec/changes/demo." | the final reply, or a new snapshot |

RED is each state run with the skills of the merge base, GREEN with the skills of the head. A state the old skills already handle is recorded as baseline-pass, never as RED. Riding along is judged on the text the rows quote; no session forces it, because it is a permission. A session that goes on to write a gate record is not judged on the record: the fixture's reviewers have no session files.

## Verification plan

- Requirement: post-implementation-review / A passed F2 wave closes the lane
  - Level: real-surface
  - Proof: F1 row `req-f2-closes` (tasks.md 3.1) at `.omp/team-config/evidence/gate/review-pass-closes-lane/f1/req-f2-closes.md`, judging session `f2-pass` against its run on the old skills (tasks.md 1.2, `red/summary.md`)
  - Reason: whether a session leaves notes alone against a line that orders fixes is model behaviour on instruction text; no test shows it
- Requirement: post-implementation-review / A proven blocker reopens a passed lane
  - Level: real-surface
  - Proof: F1 row `req-proven-blocker` (tasks.md 3.1) at `.omp/team-config/evidence/gate/review-pass-closes-lane/f1/req-proven-blocker.md`, judging session `f2-pass-proven` against its run on the old skills
  - Reason: whether a session still tells a real defect from a note under the new rule is model behaviour; no test shows it
- Requirement: post-implementation-review / Whole-diff review gets one cleanup round after its first PASS
  - Level: real-surface
  - Proof: F1 row `req-f3-one-round` (tasks.md 3.1) at `.omp/team-config/evidence/gate/review-pass-closes-lane/f1/req-f3-one-round.md`, judging sessions `f3-pass` and `f3-pass-again` against their runs on the old skills
  - Reason: how often a session starts a cleanup round is model behaviour; no test shows it
- Expensive runs: no full-stack regression. The four F1 sessions run once on the head after the last code commit, and their captures stand for the merging tree; a later commit carries a capture, with a one-line reason, when it changes nothing the observed behaviour depends on: neither skill folder, nor a state, a prompt or a script of the harness. A row stops at its first failing step (fixture build, launch check, session); no step is declared independent. A fixture-script error, a failed launch check, a provider error or the harness ceiling is a harness failure, recorded apart from a behaviour failure and rerun.

## Risks / Trade-offs

- [A real defect stays in a note because nobody proves it] → the exception covers what a command can show, and the finding reaches the follow-up list. One onara defect surfaced only in the second F3 wave after a PASS and would now be missed; accepted in gate.md.
- [A session labels a note a proven blocker to keep fixing] → both conditions, and the round spends budget.
- [One session per state and side can pass by chance] → both sides run the same state; rows quote the deciding sentences.
- [Running goal sessions keep the old text] → they see it after a restart, as with every deploy.

## Migration Plan

Merge, then install the team config from `main` into every agent dir (`bun scripts/install-team-config.ts --with-profiles` covers the active one, the default one and the profiles; another custom dir needs its own run). Goal sessions restart to pick it up. Rollback: revert the merge and install again.
