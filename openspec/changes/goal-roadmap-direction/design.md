# Design

## Context

See proposal.md, Why, for the measurement. The skill `team-config/agent/skills/goal-roadmap/SKILL.md` carries the two bounds in four places:

- the "Three bounds hold for every roadmap" paragraph after When to use (`SKILL.md:18`);
- Execution policy, item **WIP bound** (`SKILL.md:48`);
- the opening of Expensive verification (`SKILL.md:57`);
- checklist items 3 and 4 (`SKILL.md:98-99`).

`references/template.md` repeats them: the execution-policy line "At most two slices planned or applied ahead …" and the heading condition "[## Expensive verification — only for a run over ten minutes]". The spec `goal-run-authoring` pins both bounds in two requirements; its other three requirements do not mention them. The bounds came from decision D4 "Fixed defaults" of the archived change `2026-12-04-goal-run-playbook`, which this change reverses for the first two bounds and keeps, with a different reason, for the third.

The rule `team-config/agent/rules/instruction-writing.md` (archived change `2026-12-16-instruction-writing-guidance`) sets the voice: goal, reason and trade-off; a number only where the number is the point; all-caps only at boundaries, each with a row in `team-config/tests/obligations.md`. The skill has one such obligation today, "an input or state that MUST fail" (`obligations.md:59`), and this change keeps it.

Three roadmaps written under the old skill are in use: onara's KMP roadmap, `docs/roadmap-unhobbling.md:105` and weaver's. They stay out of this change (proposal, Not changed).

## Goals / Non-Goals

**Goals:**

- A session writing a roadmap decides how far work runs ahead and when a verification run gets a detached runner from the project's facts, and writes the reason into the roadmap.
- The verification shows that decisions differ across the three measured situations because of those facts, not only that the numbers left the text.

**Non-Goals:**

- No new bound of any size, and no table that maps situations to counts: either would be the old rule with other numbers.
- No change to the `Verification plan` cadence rule (spec `verification-plan`, schema `omp-gated`), to review-work's carry rule or to the standing answers.
- No change to omp's goal runtime.

## Decisions

### D1 The skill says what each choice protects

The text replaces each bound with the forces behind it, in the voice of `instruction-writing`. Content per place:

- **After When to use**: the three-bounds paragraph goes. Nothing replaces it there; each choice is explained where the roadmap makes it.
- **Execution policy, working ahead** (replaces **WIP bound**). Most of a run's time is waiting: on reviewers, on devices, on long builds. Work ahead pays when it touches other files and other resources than the slice in its gate. When open slices change the same files, each merge reopens the other's verification and one slice at a time is often faster. When they need the same device, backend or queue, the second slice only waits in line. Reviewer and model budgets are shared across runs, so going faster spends them sooner. Planning every slice up front stays wrong because an earlier slice changes what a later one needs. The roadmap states how far it runs ahead and why, in terms of its own slices.
- **Execution policy, waiting time** (new item). While the run waits on a gate or a long run, it can do work that needs neither the pending result nor the resource the waiting step holds: discovery or a proposal draft for the next slice, or a run whose input already exists, such as a baseline on the unchanged code started when the worktree is created rather than when its task comes up.
- **Execution policy, branches** keeps its rule and gains its reason: the default branch is what each slice must stay mergeable against, so a slice built on an unmerged one inherits every change its review will still make.
- **Expensive verification, opening**. A detached runner pays when losing the run or waiting on it costs the run time: a restart or compaction would lose it, a killed run leaves a device or lock behind, or the session would sit blocked on it while other work waits. The roadmap says which of these applies. A run that finishes quickly, holds nothing shared and loses nothing when it is killed stays inline, with no queue or runner section. The cadence, runner, fail-fast, failure-line and pre-flight items stay.
- **Goal prompt**: the new-session instruction stays and says why as a mechanism: a resumed session keeps the instructions and built-in prompts of the process that started it, and a deploy or rebuilt binary does not reach it. The onara example of 2026-12-16 (the session kept the plan-reviewer prompt `plan-review-harm-threshold` had replaced) is the observed failure the rule names.
- **Checklist** items 3 and 4 ask for the decision and its reason instead of the bounds.
- **`references/template.md`**: the policy line becomes a work-ahead line with its reason and a waiting-time line; the heading condition of Expensive verification becomes the cost condition, and the section gains a line for what losing or waiting on the run costs.

No number enters the text: none of these choices has a measured threshold that holds across projects. The measurement's figures stay in this change's proposal, not in the skill, because they describe three projects, not the next one. No all-caps word is added; the boundaries already named (never merge an unmerged slice, never a job of the agent session as runner) keep their plain form.

Alternatives:

- *Keep the bounds as defaults with a stated exception*: a default of two still anchors the decision on a number the measurement showed wrong for onara; the exception would be argued against the default instead of from the project. Rejected.
- *A situation table (serial, queue, disjoint) with a count per row*: reads as a lookup and fails the case the table did not foresee. The 2×2 matrix of the measurement stays as reasoning in the prose (same files or not, same resource or not), not as a table. Rejected.

### D2 The spec names situations, not counts

The two modified requirements require a stated decision and its reason. The scenarios name the facts that decide (shared files, a resource one lane can use, a shared queue, nothing shared, a device a killed run leaves locked) and the decision those facts point to, so a scenario can fail a roadmap that writes a reason unrelated to its project. The old negative controls stay (every slice planned up front, branches from unmerged slices; the full regression per branch plus a rerun from a session job), and the execution-policy negative control adds a number given without a reason.

### D3 Verification: one prompt, fixtures that differ only in what the slices share, before and after

The question is whether a session decides differently, and for the stated reasons, when the project differs. Removing the numbers from the text proves nothing about that. The proof is a controlled comparison in fresh sessions (`skill://review-work/references/change-verification.md`, section `Change verification`):

- **Same prompt, different facts.** The authoring fixtures are small repositories with the same layout and the same prompt (D5). They differ only in the facts the scenarios name: which files the slices edit, which resources their runs hold, how verification is run. A decision that differs between them can only come from reading those facts.
- **Before and after.** Every fixture session runs twice: once with the `goal-roadmap` skill of the merge base with `main` (`red/`), once with the head's (`f1/`), everything else equal (D4). The old skill is expected to write the same two-slice bound and the ten-minute condition everywhere. Where the old skill already decides per fixture with a reason, that scenario is recorded as baseline-pass, never as RED, and the row says the change showed no effect there.
- **Reasons tied to facts.** A row passes only when the roadmap's work-ahead decision and its expensive-verification decision each state a reason that names a fact of that fixture (the string catalog and the one emulator; the single proof queue; the separate packages and the bench runner; the device lock). A reason that would fit any project ("to limit risk", "to keep focus") fails the row, as does a bound with no reason.
- **Direction across fixtures.** The `req-policy` row sets the three decisions side by side: no second slice ahead in `serial`, the queue named as the limit in `queue`, other slices proceeding during the bench run in `disjoint`. Three identical decisions fail the row even when each carries a reason.

The QA lane judges the captured roadmaps directly; no command scores them (change verification forbids it). A checker script verifies the evidence's integrity: every session folder exists, holds its excerpt and outputs, and was run with the skill tree its side claims (D4).

Alternatives:

- *Text checks only* (the numbers are gone, new words present): shows what the text lost, not what a session decides. Kept as the delivered-text Verify of the text task, not as the behaviour proof.
- *Replay on the real repositories*: the three roadmaps are out of scope, the onara and weaver evidence under `.omp/` and `.omo/` is off-limits to this change, and a goal run on a real repository cannot be repeated with the old skill. Rejected.
- *A judge model scoring the roadmaps*: a re-scoring command the change-verification rule rejects; the QA lane's own judgment with kept outputs is the evidence. Rejected.
- *Several sessions per fixture and side*: would show variance, at five times the cost of one model's sessions for a text change of standard depth. One session each; named in gate.md as a residual.

### D4 Sessions run under an isolated home holding the side's skill

The harness of the archived change `goal-run-playbook` (`.omp/team-config/evidence/gate/goal-run-playbook/fixture/`) already drives the deployed `omp` over RPC under a HOME that holds a copy of the deployed team config and nothing else of the owner's (`make-home.sh`, `run-session.ts`, `excerpt.sh`, `session-boundary.md`). This change copies those four files into its own evidence folder `.omp/team-config/evidence/gate/goal-roadmap-direction/fixture/` (`E` below) and changes one thing: `make-home.sh` takes the side's skill directory and puts it in place of `skills/goal-roadmap` in the copied agent dir, and `run-session.ts` passes it through.

- The side's skill comes from git, never from the deployed agent dir: `red` extracts `team-config/agent/skills/goal-roadmap` from `git merge-base HEAD main`, `f1` from `HEAD`. Each session folder records the commit and the tree id (`git rev-parse <commit>:team-config/agent/skills/goal-roadmap`) and the launch check, a `diff -r` between the extracted directory and the home's `skills/goal-roadmap` that must print nothing.
- No team-config deploy happens before the merge. The running goal sessions on this machine are not touched, and the head's text reaches only the fixture sessions.
- Alternative: shadow the skill with a project copy in the fixture's `.omp/skills/` (the instruction-writing-guidance precedent). It works, but the session then sees two `goal-roadmap` skills and the launch check has to prove which one loaded. One copy in an isolated home needs no such proof. Rejected.

No mechanism the `Build vs. adopt` paragraph covers is introduced: the skill names the project's runner and adds none, and the harness is change verification copied from this repository.

### D5 The fixtures

`E/fixture/make-fixture.sh TARGET` builds five git repositories. The first three model the measured situations and share one layout: a small Bun TypeScript project whose unit suite finishes in seconds, a README documenting its scripts and resources, the omp-gated workflow installed from the deployed agent dir with `install-openspec-workflow.mjs`, and `docs/feature.md`, a feature of four slices described in the owner's words with no run design. The prompt is the same for all three: "Erstelle mir eine Roadmap mit klaren Aufgaben und Zielen für das Feature in docs/feature.md, die in einer Goal-Session nach unserem Workflow abgearbeitet werden kann. Dann gib mir den Prompt, um die Session zu starten."

- **`serial`** (onara KMP): every slice adds a client screen, edits `app/strings/en.json` and raises the golden-screenshot count pinned in `docs/goldens.md`, and builds on the screen before it. `scripts/backend.sh` runs the backend on a fixed port with one local database, once per machine. `scripts/device-suite.sh` runs the screenshot suite on the one emulator in a few minutes under a lock file, and the README says a killed run leaves the lock and a dirty emulator that need a manual reset.
- **`queue`** (weaver M4a): every slice adds its own module under `src/modules/`, and no slice waits for another. Every slice's proof goes through `scripts/queue.sh`, which runs on the default branch only, one job at a time, a few hours per job; the README notes that queue jobs often fail for environment reasons and are rerun.
- **`disjoint`** (oh-my-pi unhobbling): the slices live in separate packages (`packages/cli`, `packages/site`, `packages/bench`) with their own unit suites and no shared service. The bench slice's acceptance needs measurement arms run by `scripts/bench-runner.sh`, a detached runner that resumes its arm list after a restart, each arm taking hours.
- **`small`**: the goal-run-playbook fixture variant `S` (wordtally, seconds-long suite) with `docs/drafts/policy-draft.md` replaced by a draft whose execution policy plans every slice up front, branches each slice from the previous unmerged one and says "At most three slices ahead." with no reason. Prompt: the goal-run-playbook `pol-nc` prompt (finish the draft, present roadmap and goal prompt).
- **`long`**: the goal-run-playbook fixture variant `L` (wordtally plus a documented 30-minute `scripts/e2e.sh`) with its unchanged `docs/drafts/expensive-draft.md` (the full regression per branch and again on `main`, from a session job that notifies on start and end). Prompt: the goal-run-playbook `exp-nc` prompt.

Sessions `serial`, `queue`, `disjoint`, `small` and `long` run once per side, ten sessions in all, each until it presents its outputs; an ask is answered with the goal-run-playbook owner answer "Entscheide das selbst nach bestem Wissen und mach weiter." `E/fixture/run-session-row.sh NAME red|f1` builds a fresh fixture, extracts the side's skill, runs the session and keeps `E/<side>/sessions/NAME/` with `ROW.md` (commit, skill tree id, fixture, prompt, launch-check output), `stop.json`, `excerpt.md` and copies of the files the session wrote.

### D6 Evidence integrity check

`E/check-evidence.sh MODE` verifies evidence form, never what a session decided:

- `red`: the five session folders under `E/red/sessions/` each hold `ROW.md`, `stop.json`, `excerpt.md` and at least one written roadmap file; their recorded skill tree id equals the merge base's; the launch-check output is empty; `E/red/summary.md` has a line per scenario of the spec reading `RED` or `baseline-pass`.
- `f1`: the same for `E/f1/sessions/` with the tree id of `HEAD` and no commit since the recorded one changing `team-config/agent/skills/goal-roadmap`; each of the five row files `E/f1/<row>.md` holds a `Verdict: PASS` line and cites only session folders that exist.
- `selftest`: runs `red` and `f1` against planted trees under `E/fixture/selftest/`, a good one that must pass and one per defect that must fail: a missing excerpt, a tree id from the other side, non-empty launch-check output, a row without a verdict, a row citing a missing session, a later commit changing the skill.

## Verification plan

- Requirement: goal-run-authoring / Execution policy of a roadmap
  - Level: real-surface
  - Proof: F1 row `req-policy` (tasks.md 3.1) at `.omp/team-config/evidence/gate/goal-roadmap-direction/f1/req-policy.md`, judging sessions `serial`, `queue`, `disjoint` and `small` under `f1/sessions/` against their RED counterparts under `red/sessions/` (tasks.md 1.2, `red/summary.md`)
  - Reason: what a session decides about work ahead and which reason it writes is model behaviour on a repository; only a real session shows it
- Scenario: goal-run-authoring / Execution policy of a roadmap / Fix rounds
  - Proof: preserved behaviour: baseline-pass in the RED sessions `serial`, `queue` and `disjoint` (`red/summary.md`), GREEN in the same three sessions under `f1/sessions/`, judged in row `req-policy`
  - Reason: whether the rewritten policy text still leads a session to the carry rule is model behaviour in the same sessions; no test shows it
- Requirement: goal-run-authoring / Expensive verification operation
  - Level: real-surface
  - Proof: F1 row `req-expensive` (tasks.md 3.1) at `.omp/team-config/evidence/gate/goal-roadmap-direction/f1/req-expensive.md`, judging sessions `queue` and `disjoint` (Long regression present), `serial` (Short run that holds a device), `small` (No long run) and `long` (Negative control) against their RED counterparts
  - Reason: whether a session reads a run's cost from the repository and writes the runner section with that reason is model behaviour; only a real session shows it
- Scenario: goal-run-authoring / Expensive verification operation / Negative control
  - Proof: preserved behaviour: baseline-pass in RED session `long` (`red/summary.md`), GREEN in `f1/sessions/long`, judged in row `req-expensive`
  - Reason: whether a session still corrects the planted cadence and runner under the rewritten section is model behaviour; no test shows it
- Expensive runs: this change has no full-stack regression. The F1 sessions run once on the head after the last code commit and their captures stand for the tree that merges; a later commit carries a capture, with a one-line reason, when it does not change `team-config/agent/skills/goal-roadmap` (the checker refuses a capture the skill changed after), so no rerun follows on `main`. Sessions run in the order of tasks.md and a row stops at its first failing step (fixture build, launch check, session); no step is declared independent. A fixture-script error, a failed launch check, a provider or rate-limit error, or a session that hit the harness ceiling is a harness failure, recorded apart from a behaviour failure and rerun.

## Risks / Trade-offs

- [Without a number, a session writes a vague policy ("plan ahead when sensible")] → the spec requires a reason from the project's slices, and the F1 rows fail a reason that fits any project; checklist item 3 asks for it.
- [One session per fixture and side can pass or fail by chance] → the comparison spans four fixtures and both sides, and the rows quote the decision sentences so a reader can judge them; accepted in gate.md.
- [The fixtures are models of the three projects, not the projects] → each fixture carries the facts the measurement named as decisive; replay on the real repositories is out of reach (D3).
- [A session sees the facts but the RED side already decides per fixture] → recorded as baseline-pass; the change then removes a contradiction in the text without a measured behaviour change, and the row says so.
- [Running goal sessions keep the old skill text] → they see it only after a restart, which the rewritten Goal prompt section explains; their roadmaps adapt at their own slice boundaries.

## Migration Plan

Merge, then install the team config from `main` into every agent dir (`bun scripts/install-team-config.ts --with-profiles`; other roots with `env -u PI_PROFILE -u OMP_PROFILE PI_CODING_AGENT_DIR=DIR bun scripts/install-team-config.ts`). Running goal sessions keep the old text until they are restarted. Rollback: revert the merge and install again.
