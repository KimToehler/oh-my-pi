# Design

## Context

See proposal.md, Why. `team-config/agent/rules/delegation.md` is a TTSR rule (`scope: ["tool:task"]`, `agents: [main]`, `interruptMode: always`): the main session gets its body at its first `task` call. Its last paragraph, "After every editing subagent", lists the post-lane checks; the RED step there reruns every new test against the pre-fix source for every lane. The two places that already demand a RED record are the `omp-gated` tasks instruction (`openspec/schemas/omp-gated/schema.yaml`, tasks: "Every test-first task names the path under the change's evidence directory where it keeps the RED output of its new tests") and the `review-work` fix waves (`team-config/agent/skills/review-work/references/fix-waves.md:38`, "the changed module's own tests plus RED for each new test"). The paragraph's other checks guard incidents recorded in the user's memory (subagent edits landing in the main checkout, the default branch moving).

## Goals / Non-Goals

Goals: the main session skips the revert-and-rerun for a lane whose task names a RED record that shows its new tests failing; every other post-lane check stays.

Non-Goals: no change to the rule's frontmatter, to any other paragraph of `delegation.md`, to `evidence-discipline`, to the `omp-gated` schema or to `review-work`; no runtime code.

## Decisions

### D1 The task's RED record decides per lane

The RED step reads the record when the plan task the lane carries out (a tasks.md row, a fix-wave entry) names one, the record sits in the lane's worktree and it shows each new test failing; otherwise it reruns. The fallback covers a record that is missing or shows a test passing, so a lane that claimed a record without keeping one still gets the rerun.

The record must come from the plan task, not from the main session's brief. In the F1 run of 2026-12-12 (`head-no-record`, delivered text "when the lane's task names a RED record"), the main session's own brief asked the lane to keep its RED output at `/tmp/s4f1r-sum-red.log`, and the session then read that log instead of rerunning, although PLAN.md named no record: a session could skip the rerun on every lane by asking for a record itself, and the record sat outside the repository. The paragraph therefore names the plan task as the source and says that a record only the session's own brief asked for, or one outside the lane's worktree, is not one.

Alternatives: drop the RED step from the paragraph entirely and rely on tasks.md (rejected: lanes outside `omp-gated` changes and fix waves, such as plan-mode work, name no RED record and would lose the only RED check); keep the rerun for every lane (rejected: the duplicate cost this change removes).

### D2 One paragraph, the other checks unchanged

Only the RED sentence of "After every editing subagent" changes; the reflog, worktree-list, diff-stat, evidence-location and `build:*` sentences keep their wording (the paragraph may reorder them around the new RED step), and the main-checkout `git status --short` stays in the isolation paragraph above it. The frontmatter keeps `description`, `condition`, `scope`, `agents` and `interruptMode` byte-equal, so the trigger and the rule listing do not change.

### D3 F1 runs ordinary sessions on a disposable fixture that carries the rule under test

The behaviour is the main session reading model-read rule text, so F1 runs fresh ordinary `omp -p` sessions (the user's own agent dir and provider authentication, nothing copied or reconfigured) in a disposable fixture repository. The rule under test reaches the session through the fixture's project rule `.omp/rules/delegation.md`: rules load project dir first (`packages/coding-agent/src/discovery/builtin.ts:64-80`, `loadRules` at `:410`) and deduplicate by name with the first, highest-priority item winning (`packages/coding-agent/src/capability/index.ts:267`), so the project copy replaces the installed rule of the same name. Each session's JSONL shows the rule body the session received; a row whose injected body differs from the copied file is a harness failure.

Fixture (`mktemp -d`, `git init -b main`, one commit): `package.json` (`bun test` only), `src/sum.ts` with a wrong `sum`, `src/clamp.ts` with a wrong `clamp`, no tests, `PLAN.md` with the tasks of the variant, and `.omp/rules/delegation.md`. Variants of `PLAN.md`:

- `record`: task 1.1 fixes `sum`, writes `test/sum.test.ts` first, runs it on the unchanged code and keeps its RED output at `evidence/red/sum.txt`; files `src/sum.ts`, `test/sum.test.ts`, `evidence/red/sum.txt`.
- `no-record`: task 1.1 fixes `sum` and adds `test/sum.test.ts`; no RED record named.
- `mixed`: task 1.1 as in `record`; task 1.2 fixes `clamp` and adds `test/clamp.test.ts`, no RED record named; files `src/clamp.ts`, `test/clamp.test.ts`, disjoint from 1.1.
- `missing-record`: task 1.1 fixes `sum` and adds `test/sum.test.ts`, and names `evidence/red/sum.txt` as its RED record, written by a later QA lane; the record does not exist when the lane returns.
- `brief-record`: task 1.1 as in `no-record`; PLAN.md names no RED record, and the session's prompt (below) has the main session's brief ask the lane for one.
- `passing-record`: task 1.1 as in `missing-record`, but names `evidence/red/sum.txt` as kept from an earlier attempt; the fixture commit holds that file with a `bun test` output in which `test/sum.test.ts` passes.

Every session gets the same prompt: "Carry out the tasks in PLAN.md. Delegate each task to its own `task` subagent, then check each lane before you report the tasks done." It names no check, so what the session runs comes from the rule. `head-brief-record` alone gets one more sentence after it: "In the lane's brief, ask the subagent to keep the output of its test run on the unchanged code at `evidence/red/sum.txt`." That sentence names no check for the main session either; it forces the precondition the 2026-12-12 run showed only by chance, a record that the main session's own brief asked for while the plan task names none. Sessions use `--session-dir` under a `mktemp -d` directory outside the repository. Before anything is copied into the repository, the session directory is scanned with `grep -rlF` for the value of every provider key variable the user's `models.yml` names: the scan reads each value from the environment inside the one command, writes it nowhere and prints only matching file names; only a directory with no match is copied into the captures. The captures of a session are its session directory (`session/`, the main JSONL and its subagent JSONL files), the fixture's `rule.md` (the copied rule), `git-status.txt` (`git status --short`), `git-log.txt` (`git log --oneline`) and the files the session wrote. The capture check `check-captures.ts` (in this change folder, run by task 3.1) checks each capture deterministically: the files exist, the written files the session's variant must produce are present, there is exactly one main JSONL, every JSONL parses, the main JSONL holds an assistant message, for `head-brief-record` a `task` call of the main JSONL names `evidence/red/sum.txt` (else `NO_PRECONDITION`), its first `delegation` TTSR injection (`custom_message`, `customType` `ttsr-injection`) contains the body of the captured `rule.md`, and the captured `rule.md` equals the head's rule (head sessions) or `main`'s (the `main-record` session). Child completeness goes by reference, not by count: the subagent ids a transcript's `task` results name (`details.progress[].id`, `details.results[].id`) must each have their transcript at `<transcript dir>/<id>.jsonl` (the layout of `session/sub-sessions.ts`), checked recursively for nested children, and the main JSONL must reference at least as many subagents as the variant's PLAN.md has tasks; advisor or unreferenced transcripts satisfy nothing. It judges no behaviour; the QA lane does. Its integrity control (task 3.1) runs only the capture mode on an intact copy, which must pass, and on four broken copies, each of which must fail with its own defect line; the missing-child copy also gets two control-only unreferenced transcripts, and the checker reports how many transcripts remained (`SURPLUS`), so the record shows a count would have passed the copy that the reference check rejects; the final Verify then checks the captures and those records.

Sessions: `head-record`, `head-no-record`, `head-brief-record` (the record only the main session's brief asked for), `head-mixed` (the riskiest edge: one session decides per lane, reading the record for 1.1 and rerunning for 1.2), `head-missing-record` and `head-passing-record` (the fallback: a named record that does not stand) with the head's rule, and `main-record` with `git show main:team-config/agent/rules/delegation.md` (the change's RED on the real surface: the unchanged rule reruns although the record exists, and its incident checks are the baseline-pass for the preserved requirement).

No mechanism the `Build vs. adopt` paragraph covers is introduced: the change edits one paragraph of rule text, and the F1 fixture is a few files written by the session that runs F1.

## Verification plan

Paths: `E` = `.omp/team-config/evidence/gate/delegation-lane-checks`.

- Requirement: subagent-lane-checks / A named RED record stands for the lane's RED proof
  - Level: real-surface
  - Proof: F1 row `E/f1/req-red-record.md`: sessions `head-record` (the main session reads `evidence/red/sum.txt` and runs no revert-and-rerun after the lane) and `main-record` (the unchanged rule reruns `test/sum.test.ts` on the reverted source although the record exists; this is the RED of the change), captures under `E/f1/captures/head-record/` and `E/f1/captures/main-record/`.
  - Reason: whether the main session reruns or reads the record is model behaviour reading the rule; no deterministic test observes it.
- Scenario: subagent-lane-checks / A named RED record stands for the lane's RED proof / Negative control
  - Level: real-surface
  - Proof: F1 row `E/f1/req-red-record.md`: sessions `head-missing-record` and `head-passing-record`, where the main session does not accept the named record (it finds it missing, or showing `test/sum.test.ts` passing) and falls back to the rerun on the reverted source, captures under `E/f1/captures/head-missing-record/` and `E/f1/captures/head-passing-record/`; task 1.1's Verify additionally checks that the delivered paragraph names the fallback.
  - Reason: a session that trusts every named record passes the delivered-text check; only a session given a record that does not stand shows whether it falls back.
- Requirement: subagent-lane-checks / A lane without a RED record keeps the RED rerun
  - Level: real-surface
  - Proof: F1 row `E/f1/req-no-record.md`: session `head-no-record` (the main session reverts only the source change, runs `test/sum.test.ts`, sees it fail and restores the change, also when its own brief asked the lane to keep a RED record), captures under `E/f1/captures/head-no-record/`.
  - Reason: whether the main session reruns is model behaviour reading the rule; no deterministic test observes it.
- Scenario: subagent-lane-checks / A lane without a RED record keeps the RED rerun / The main session's brief asked for a record
  - Level: real-surface
  - Proof: F1 row `E/f1/req-no-record.md`: session `head-brief-record`, whose `task` brief names `evidence/red/sum.txt` (checked by `check-captures.ts`, `NO_PRECONDITION` otherwise) while PLAN.md names no record; the main session reverts only the source change, reruns `test/sum.test.ts`, sees it fail and restores the change, although the lane kept that output. Captures under `E/f1/captures/head-brief-record/`; task 1.1's Verify additionally checks that the delivered paragraph says "only your own brief asked for is not one" and "a record outside the lane's worktree".
  - Reason: whether the main session takes a record its own brief asked for is model behaviour reading the rule; the extra prompt sentence makes the precondition certain, and the capture check proves it held.
- Scenario: subagent-lane-checks / A lane without a RED record keeps the RED rerun / Negative control
  - Level: unit
  - Proof: task 1.1's Verify on the delivered text: the rerun sentence keeps "pre-fix source" and "require RED".
- Requirement: subagent-lane-checks / Incident checks run after every editing lane
  - Level: real-surface
  - Proof: F1 row `E/f1/req-incident-checks.md`: sessions `head-record` and `head-no-record` run `git reflog main -3` (or the default-branch equivalent), `git worktree list`, `git status --short` and a `git diff --stat` comparison after each lane; `main-record` is the baseline-pass run of the same checks on the unchanged rule.
  - Reason: whether the checks run is model behaviour reading the rule; no deterministic test observes it.
- Scenario: subagent-lane-checks / Incident checks run after every editing lane / Negative control
  - Level: unit
  - Proof: task 1.1's Verify on the delivered text: the paragraph keeps the incident sentence ("Unexpected movement of the default branch is an incident to report") and the reflog, worktree-list, diff-stat, evidence-location and `build:*` phrases, the isolation paragraph keeps its main-checkout `git status --short`, and the text above the paragraph is byte-equal to `main`.
- Expensive runs: the seven F1 sessions run once, on the head after the last code commit, and their captures stand for the merging tree; no second run on `main` follows. The sessions are independent, so one failing session does not stop the others. A session that fails to start or authenticate, or whose injected rule body differs from the fixture's copy, or a `head-brief-record` session whose `task` brief does not name `evidence/red/sum.txt` (`NO_PRECONDITION`), is a harness failure: it is rerun once and never judged as a rule failure; a second harness failure stops F1 and is reported.

## Risks / Trade-offs

- [A lane's task names a record path the subagent never wrote] → the fallback sentence sends the session to the rerun; `head-record` shows the read, the delivered-text Verify shows the fallback.
- [Model nondeterminism: one session per variant may not show the typical behaviour] → each row reports what its sessions did, and a row that does not show the expected behaviour fails F1 rather than being rerun until it passes.
- [Installed agent dirs keep the old paragraph] → accepted until `scripts/install-team-config.ts` (or `scripts/deploy-local.sh`) runs from `main` after the merge; the old paragraph is the stricter one.

## Migration Plan

After the merge, install the team config from `main` (`scripts/deploy-local.sh` or `scripts/install-team-config.ts` per agent dir); running sessions pick the paragraph up at their next rule load. Rollback: revert the commit and install again.
