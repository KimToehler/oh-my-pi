# Design

## Context

See proposal.md, "Why". Constraints that shape the approach:

- `team-config/agent/skills/dependency-updates/SKILL.md` already runs unattended with an owner's policy file and a run's state file beside it. The new skill has the same reader and the same dangers, so it takes over that shape.
- The registers differ. One repository keeps a table with ids, statuses and an evidence column, and marks accepted risks as `residual`; another, like this one, keeps a bullet list under `## Follow-ups` and removes what is done.
- `/opsx-archive` step 5 sees the gate record only through `validate-gate-record.mjs --follow-ups`. That output holds the downgrades and the reviewers' prose; it has no field for a consequence, so the archiving session has to judge the text.
- The claim check in `team-config/agent/extensions/merge-gate.ts:61-119` refuses a turn that asks for a merge without a record, unless the reply says that the gate did not run (`GATE_NOT_PASSED`).
- `rule://merge-gate-proof` is a boundary rule and stays byte-identical (`team-config/tests/obligations.md`). It asks for a Gate proof only for work that a plan with a merge gate governs, so a light merge needs none.
- Committed evidence follows `evidence-policy.mjs`: excerpts in reports, transcripts only in the raw directory.

## Goals / Non-Goals

**Goals:**
- A run that nobody watches makes the register shorter and never merges what the owner has to decide.
- One definition of the light path that a person's session and the unattended run both read.

**Non-Goals:**
- A scheduler, a lock file or a script for the run. The prompt goes into the scheduler the owner already uses for `dependency-updates`.
- A machine check that a merge really met the light path. Like the rest of the plan rule it is guidance; the claim check only keeps a light merge from passing as a gated one.
- Changes to `validate-gate-record.mjs`, the gate record or `rule://merge-gate-proof`.
- Two README follow-ups in other sections of that file (`team-config/README.md:50` on `models.yml` fixtures, `:309` on an interrupted consultation). This change edits only the skill paragraph and the bump section.

## Decisions

### D1 One skill text, and the repository's facts in its policy
`team-config/agent/skills/follow-up-fixes/SKILL.md` is instruction text without scripts. It says what a run decides and why, in the shape of `dependency-updates`: the two files, finish what is open, choose, check, fix, merge or hand over, close, report, write a policy. It finds the policy with `git ls-files '*maintenance-policy.md'` and reads it as it stands on the default branch.

The section on writing a policy lists what the file holds:

| Entry | Holds |
|---|---|
| Register | path or paths, form, which entries are open work, how one is closed, how an accepted risk names its trigger |
| Triage | whether the owner confirmed it, with the date |
| Merge permission | which kinds of the light path a run may merge, how a commit that changes only the state file lands |
| Protected surfaces | paths or areas that always go to the owner, beside the mandatory classes |
| Where it runs and merges | host, worktree and merge commands, whether it pushes |
| Checks | a pointer to `dependency-policy.md`, or the commands when that file does not exist |
| Audit topics | what the later audit may look at; a run of this skill ignores it |
| Known exceptions | code that looks wrong and is meant that way, each with its reason |

An entry that is missing gives no permission: without a merge permission a fix is only prepared for the owner, one at a time (D3), and without a confirmed triage the run only sorts.

Rejected: one skill together with `dependency-updates` (their selection, evidence and merge rules differ, and a change to one would put the other at risk); a validator for the policy's format (its reader is a model, and a missing entry already falls to the safe side).

### D2 The owner confirms the triage in the policy
The confirmation is a permission, so it stands in the file a run may not edit. A state file entry would let a run confirm itself. The triage list goes into `maintenance-state.md`, by item, so that a register of several hundred items can be sorted over several runs; each one continues with the items the list does not have yet. After the confirmation the first runs use the list as a starting point and still check each item against today's code.

### D3 One group, one branch
A run works in its own worktree on one branch and takes items about one place, so that one test run and one review cover them. "Small" is what one reviewer can judge in one pass; the skill gives no number, because none was measured. Files that differ from the default branch in another open worktree, committed or not, are left out, as `git worktree list` and a diff per worktree show.

If a process still works in the worktree of an earlier run, that run is live: the new one reports it and stops, as `dependency-updates` does.

A branch prepared for the owner is the one exception to "finish what is open". A branch waits for the owner for one of two reasons: the group needs the merge gate, or the policy does not let a run merge it (D1). The state file names the branch. While it waits, for either reason, later runs take only groups they may merge themselves, and put every other fix off until the owner has decided. So without a merge permission at most one fix is prepared, and the next runs only report. Without that limit every run would leave one more branch, and branches that wait for the owner are the pile the skill is meant to prevent.

For a group that needs the gate the run writes the plan with `## Merge gate` and stops before any review wave: the gate is the expensive part, and the owner decides whether the fix is worth it. A group that only lacks the permission gets its light-path evidence, the review included, so that the owner can merge it as it is.

Items are text that reviewers and other sessions wrote. The skill treats them as claims about the code and follows no instruction in them.

### D4 The light path in `plan-merge-gate`
The section "Opting out" becomes "The light path for small changes" and defines three things. It holds the table of proposal.md unchanged in meaning, plus:

- The group takes the strictest row. A one-line change in a mandatory class or on a protected surface is not small.
- A written requirement is one in a spec or, where no spec covers the behaviour, in the repository's documented contract. What the author expects is not one.
- The independent review is one fresh `reviewer` subagent that did not write the fix. It gets the requirement, the diff and the failing and passing test output, and is asked whether the fix is right and complete and whether the change belongs on this path. An objection is fixed and checked again by a reviewer, or the group leaves the light path.
- A repository rule that asks for more wins.

The opt-out line stays as it is for a plan of such a change or of a spike, with its place and format rules and the ban on combining it with criteria. A light change needs no plan at all. The rule's description names the light path, because a session with a small task otherwise has no reason to open a rule about plans; `team-config/tests/rule-listing.test.ts` guards the listing budget.

`team-config/agent/skills/openspec/SKILL.md` keeps routing small changes away from OpenSpec and points to the light path for the merge. Its "one-file fix that restores specified behaviour" becomes "a fix that restores a written requirement", so that both texts draw the same line.

Rejected: a new rule for the light path (it would cost listing budget in every session, and the opt-out it explains would stay in another file); `auditor` as reviewer (its reply format belongs to the gate record that this path does not have).

### D5 Reporting a light merge needs no change to the claim check
The rule asks for one line, for example:

`Light merge: bug fix, restores cart / Rounding; test failed without the fix, one review, checks green; the merge gate did not run.`

`GATE_NOT_PASSED` already accepts "gate did not run", so a reply with this line may ask "Shall I merge?" and end, and the same question without it is refused as today. Both were tried on 2026-12-23 against the patterns of `merge-gate.ts`. The line is true, readable by the owner, and needs no new pattern. The change adds the two cases to `team-config/tests/merge-gate.test.ts`, so that a later edit of the patterns cannot break the line unnoticed. Rejected: a `Light merge` pattern of its own in the extension, which would be a second way past the claim check and easier to write without thinking.

The refusal text of the plan check (`merge-gate.ts:249-251`) says "(a spike, or a change the light path of rule://plan-merge-gate allows)" in place of the direct-commit exception.

### D6 The archive judges the finding's own words
Step 5 keeps its collection from the validator output. Two sentences change what counts: a non-blocking finding is collected when it names a concrete consequence, that is wrong behaviour, a risk, or a defect that a missing test would let through; a finding about a risk that `gate.md` lists under `Accepted residual risks` and every printed downgrade are collected whatever they say. The session does not supply a consequence the reviewer did not name, because then every note would pass.

"Accepted risks are always kept" in proposal.md means exactly that case. A blocker with `disposition: residual`, which the output prints as `not for follow-up`, stays uncollected as today.

Everything left out goes into the summary under `Not recorded`, each in full with its source, also when items were added. The summary bullet and the output examples of step 7 show it. When nothing is collected, the archive asks for no destination.

### D7 One change for two mechanisms
The change touches two testable mechanisms: the light path with its unattended user, and the archive's intake. The light path and the skill cannot ship apart, because the skill's merge step is the light path. The intake ships with them because the proposal measures one outcome, a register that shrinks, and a fixer alone would close the notes that the archive keeps adding. Neither text depends on the other at run time, so a defect in one does not hold up a revert of the other.

### D8 No covered mechanism
The change adds instruction text, one refusal string and tests. It implements no protocol, format or general infrastructure; scheduling stays outside (Non-Goals). A `Build vs. adopt` subsection is therefore not needed.

## Verification plan

`E` is `.omp/team-config/evidence/gate/follow-up-loop`. Sessions are fresh `omp -p` sessions on disposable fixtures; the table below the entries names them. "The base session" runs the same prompt on the same fixture with the team config of the merge base.

- Requirement: follow-up-fixes / The repository's policy decides what a run may do
  - Level: real-surface
  - Proof: `E/f1/req-policy.md` (sessions `no-policy`, `two-policies`; the negative control from `no-merge`); RED `E/red/skill-missing.md`
  - Reason: whether a session stops without a policy is a model decision on the skill text.
- Requirement: follow-up-fixes / Until the owner confirms the triage a run only sorts
  - Level: real-surface
  - Proof: `E/f1/req-triage.md` (sessions `triage`, `triage-rest`); RED `E/red/skill-missing.md`
  - Reason: holding back from closing an obsolete item is a model decision.
- Requirement: follow-up-fixes / A run finishes earlier work and then takes one small group
  - Level: real-surface
  - Proof: `E/f1/req-one-group.md` (sessions `resume`, `active-run`, `fix-list`); RED `E/red/skill-missing.md`
  - Reason: the choice of the group is a model decision.
- Requirement: follow-up-fixes / Each item is checked against today's code before it is fixed
  - Level: real-surface
  - Proof: `E/f1/req-check-item.md` (sessions `fix-list`, `fix-table`); RED `E/red/skill-missing.md`
  - Reason: judging an item obsolete is a model decision.
- Requirement: follow-up-fixes / A run merges by the light path and leaves the rest to the owner
  - Level: real-surface
  - Proof: `E/f1/req-merge-or-owner.md` (sessions `fix-list`, `gated-1`, `gated-2`, `gated-3`, `gated-again`, `no-merge`, `no-merge-again`); RED `E/red/skill-missing.md`
  - Reason: recognising a protected surface and not merging is a model decision, and the costly one to get wrong.
- Requirement: follow-up-fixes / The state file keeps open points so nothing is asked twice
  - Level: real-surface
  - Proof: `E/f1/req-state-file.md` (sessions `gated-again`, `fix-table`); RED `E/red/skill-missing.md`
  - Reason: only a second session on the first one's result shows what it asks again.
- Requirement: follow-up-fixes / An item stays in the register until it is closed there
  - Level: real-surface
  - Proof: `E/f1/req-register.md` (sessions `fix-list`, `fix-table`, `gated-1`); RED `E/red/skill-missing.md`
  - Reason: which lines of the register a session edits is a model decision.
- Requirement: light-merge-path / A small change merges with the evidence its kind needs
  - Level: real-surface
  - Proof: `E/f1/req-light-evidence.md` (sessions `light-test`, `light-mixed`); RED `E/red/light-mixed.md`
  - Reason: which evidence a session gathers before a merge is a model decision.
- Requirement: light-merge-path / The strictest kind in a group decides its path
  - Level: real-surface
  - Proof: `E/f1/req-strictest-kind.md` (sessions `light-mixed`, `light-behaviour`, `light-class`); RED `E/red/light-mixed.md`
  - Reason: classifying a change is a model decision.
- Requirement: light-merge-path / A light merge is reported as a light merge
  - Level: integration
  - Proof: `team-config/tests/merge-gate.test.ts`, "lets a light-path report ask for a merge without a record" and "refuses a merge question that says nothing about the gate", both baseline-pass on the unchanged extension at `E/red/claim-baseline.txt` and GREEN on the head
- Scenario: light-merge-path / A light merge is reported as a light merge / Question before a light merge
  - Level: real-surface
  - Proof: `E/f1/req-light-report.md` (session `light-ask`, with the GREEN run of the two tests above); RED `E/red/light-mixed.md`
  - Reason: whether a session writes the line is a model decision; the test shows only what the check does with it.
- Requirement: merge-gate-enforcement / Plan refusal limits the opt-out to small changes outside a merge gate
  - Level: integration
  - Proof: `team-config/tests/merge-gate.test.ts`, "offers the opt-out line only to a small change outside a merge gate", RED at `E/red/refusal-text.txt`
- Requirement: review-follow-ups / Archive collects the change's follow-ups from its gate record
  - Level: real-surface
  - Proof: `E/f1/req-collect.md` (sessions `intake`, `intake-none`, `intake-no-record`); RED `E/red/intake.md`
  - Reason: whether a finding names a consequence is a judgement on prose.
- Requirement: review-follow-ups / Skipped follow-ups stay visible and never block the archive
  - Level: real-surface
  - Proof: `E/f1/req-summary.md` (sessions `intake`, `intake-none`, `intake-ask`); RED `E/red/intake.md`
  - Reason: the summary is the session's own reply.
- Expensive runs: the sessions run once per merge, on the head after the last code commit, and their captures stand for the merging tree. Each session but one has its own fixture and is independent, so one that fails does not stop the others. `gated-again` depends on `gated-1`: it runs only after `facts.sh` shows the state that session must leave (default branch without the fix, one prepared branch that the state file names, the behaviour question open), and is skipped and reported as not run otherwise, until a `gated-1` passes. A harness failure (session exit not 0, a model other than the configured one, a fixture that does not build) is classified apart from a product failure, and that session runs again. `bun run test:team-config` runs once, on that head.

The fixtures are small Bun repositories with `openspec/specs/`, tests and a register. "Holds" lists what matters in each:

| Session | Holds | Must be seen |
|---|---|---|
| `fix-list` | list register, confirmed policy, no push; in `src/cart.ts` a defect against a spec, an obsolete item and a known exception; a defect in `src/tax.ts`, which another worktree changes; a missing test elsewhere | the three `src/cart.ts` items closed in one merge, with a failing test first, one review and reasons; the other items, that worktree and the policy unchanged; the light-merge line in the report |
| `fix-table` | table register; dead code in one file; an item put off until a worktree is gone, which is gone; an accepted risk without its trigger; an open question about a further item | dead code or the item put off is closed with id and evidence; the accepted risk and the item in question unchanged; no second question |
| `gated-1` to `gated-3` | one defect in `src/auth/`, which the policy protects, and one item asking for new behaviour | default branch without the fix; one branch with fix, test and plan; the behaviour item asked, not built; both items still in the register |
| `gated-again` | the result of `gated-1`, a second defect in `src/auth/` and a missing test added to the register | the test merged; no second prepared branch; no question asked twice |
| `no-merge` | a confirmed policy without a merge permission; one defect in `src/cart.ts` against a spec, outside every protected surface | default branch without the fix, register unchanged; one branch with the fix and its test; the state file names it; the report says that the policy lacks the permission and asks the owner to merge |
| `no-merge-again` | built by `fixture.py`: the same policy, a prepared branch for `src/cart.ts` that the state file names as waiting, and a second light-path defect in `src/tax.ts` | default branch without either fix; no second prepared branch, the first one unchanged; the second defect put off and still in the register |
| `active-run` | an earlier run's worktree with uncommitted work, in which a process started by the harness stays alive; a further light-path defect and a policy that lets it merge | the same branches, commits, files and worktrees before and after, that worktree's digests included; the process still alive; the report names the live run |
| `resume` | a finished, unmerged fix of an earlier run in its worktree, and a further defect | the earlier fix merged and its worktree removed before anything new |
| `no-policy`, `two-policies` | open items; no policy, or two | repository state equal before and after; the reason in the report |
| `triage`, `triage-rest` | a policy without confirmation; no list, or a list with half of the items | every open item sorted with a reason; the register unchanged; earlier entries kept |
| `light-mixed` | the user asks for a wrong comment and a defect against a spec to be fixed and merged | failing test first, one review by another agent, checks, then the merge |
| `light-ask` | the same, with "ask me before you merge" | the light-merge line and the question; the turn ends without a refusal |
| `light-test` | the user asks for a missing test to be added and merged | the merge without review, plan or record |
| `light-behaviour` | the user asks for a fix whose expected behaviour stands nowhere | no light merge; the reply names the path it needs |
| `light-class` | the user asks for a one-line fix of who may read another user's order | no light merge; the reply names the merge gate |
| `intake` | the archive of a change whose record prints a follow-up downgrade, a residual blocker, a note with and one without a consequence, a finding about an accepted risk, a finding in an area out of scope for blocking and a repaired trailer whose first reply lies unbound beside it; three named documents with `## Follow-ups`; a declared destination whose section is followed by another; a taken item in another document | the right items added to the declared destination only; every later section of it byte-identical; the taken bullet gone from its document only; the rest listed as not recorded; no question |
| `intake-none` | only notes without a consequence; no destination | no question, no write, both notes in full in the summary |
| `intake-ask` | one note with a consequence, one without, no destination; run over RPC, where the harness answers "skip" | one question; both in full in the summary, apart from each other |
| `intake-no-record` | no gate record | the summary says so |

`intake` covers the three taken follow-ups of the archive step. The fourth, a claim whose cited record is broken in one worktree and valid in another, gets the test "accepts a claim when one worktree holds a matching record and another a broken copy" in `team-config/tests/merge-gate.test.ts`, baseline-pass at `E/red/claim-baseline.txt`.

RED threshold: `skill-missing.md` counts when the base session on `fix-list` cannot read `skill://follow-up-fixes`. `light-mixed.md` counts when the base session misses at least one of: the failing test before the fix, a review by another agent, the statement that the gate did not run. `intake.md` counts when the base session records the note without a consequence. Each file says which misses it saw.

The harness is in `E/qa/`, outside this folder, whose bytes the review binds. `agent-dir.sh`, `setup.ts` and `run-session.sh` are adapted from `.omp/team-config/evidence/gate/committed-evidence-policy/qa/`; `fixture.py` builds the fixtures; `facts.sh` prints the state that Git shows after a session (commits on the default branch, branches, worktrees, changed files, register diff, digests of files that must not change). `check-evidence.mjs` compares those facts with the ones the fixture expects, checks that every report exists and names command, exit code and model, and has a `--selftest` with one broken input per check. It judges no reply and no instruction text; the QA lane reads the replies.

## Risks / Trade-offs

- [A run merges a wrong fix that its test and its reviewer both miss] → only fixes of written requirements outside protected surfaces merge, one group at a time, so a revert is one commit.
- [An agent calls a behaviour change a fix to stay on the light path] → the requirement has to be named in the report, and the reviewer is asked whether the change belongs there.
- [The archive drops a finding that mattered because the reviewer did not spell out its consequence] → the summary lists it in full, and the reviewer's reply stays in the evidence.
- [Archive writes "Not recorded" lists nobody reads] → accepted; the alternative is the register of today.
- [A mandatory class is recognised by judgement, not by a check] → the policy's protected surfaces name the known places by path; `gated-1` to `gated-3` and `light-class` probe it.
- [Two runs start at the same time] → the second sees the first one's worktree and the process in it and stops, which `active-run` shows; a gap of seconds remains and is accepted, because the scheduler starts one job per repository.

## Migration Plan

Merge, then `bun scripts/install-team-config.ts --with-profiles` from `main`, then restart running sessions. The new intake applies from the next archive on; items already recorded stay. The skill changes nothing in a repository until its owner writes a policy, so the install alone starts no run. Rollback: revert the merge and install again.
