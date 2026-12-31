---
name: goal-roadmap
description: "Use when asked to write a roadmap that a goal session works through on its own, and the goal prompt to start that session; also to finish or check such a roadmap or prompt."
---

# Goal roadmap

A goal session works through a roadmap without the owner. It can only do what the roadmap and the goal prompt let it decide on its own, so the run design goes into the roadmap and the goal prompt stays short and points to it. This skill writes both, or finishes drafts the owner hands over.

## When to use

- The owner asks for a roadmap "with clear tasks and goals" that a goal session works through, and for the prompt to start that session; or asks to finish or check such a roadmap or prompt.
- One change planned on its own is not a roadmap: route it through the `openspec` skill as usual.
- Each slice of the roadmap is planned later through the `openspec` skill: an OpenSpec change where the repository has an OpenSpec root and the slice changes behaviour, otherwise a plan. The roadmap names the path per slice; it writes no change folder and no plan itself.

Write the roadmap as a file in the repository (for example `docs/roadmap-<feature>.md`), then present the roadmap and the goal prompt together. Start from the skeletons in [references/template.md](references/template.md).

## Slicing

Cut the work into slices before writing the goal-mode section:

- **Mergeable on its own**: each slice merges to the default branch alone and leaves it passing its own checks. A slice that only works once a later slice lands is cut wrong: merge the two, or move the shared part into the earlier one.
- **Vertical**: a slice delivers one behaviour an acceptance command can observe end to end, not one layer (schema, then service, then UI) whose acceptance is only "compiles".
- **One planning unit**: one OpenSpec change or one plan, gated once. A slice whose acceptance needs several unrelated checks is two slices.
- **Order**: first the slices others wait on, then the one with the most open risk (an unknown API, a migration, a performance bound), so a stop happens early; polish and docs last.
- **Open questions**: a slice whose acceptance cannot be written yet is no slice. Ask the owner before presenting, or make it a spike slice whose acceptance is a committed decision record the later slice reads.

## Roadmap goal-mode section

The roadmap has one section the goal prompt names, `## Goal mode`, with:

- **Done when**: every item names the command and its expected output, or the file state, that shows it. "Works well", "is robust" or "users are happy" is no item: replace it with a checkable one, or ask the owner for the acceptance.
- **Slices**, in order. Each slice names:
  - what it waits for (earlier slices, or nothing);
  - its planning path (OpenSpec change `<name>` or plan);
  - its acceptance, and a negative control: an input or state that MUST fail, so a check that passes everything is caught.
- **Out of scope**: what the run does not touch.
- **Progress record**: the path of a file next to the roadmap (for example `docs/roadmap-<feature>-progress.md`) that the run appends one line to at every slice state change: `<UTC time> <slice> <state> <commit or path>`, with state `planned`, `applied`, `merged`, `paused` or `stopped`. It lives on the default branch, and each line is committed there when written; a slice branch never edits it, so slice merges cannot conflict on it. The run never rewrites or deletes a line; a correction is a new line.

## Execution policy

The roadmap states these as the run's policy:

- **Resume check**: at start and after every compaction, read the progress record, `git status` and the open slice's artifacts before acting. The last line of each slice is its state; a slice whose last line is not `merged` is still open.
- **One slice at a time**: each slice goes through plan, apply, gate, merge and its progress record before the run counts it done.
- **Work ahead**: most of a run's time is waiting, on reviewers, devices, long builds and proof queues, so planning or applying the next slice while one sits in its gate is tempting. It pays when that slice touches other files and other resources than the slice in the gate. When open slices change the same files, each merge reopens the other's verification, and one slice at a time is often faster. When they need the same device, backend or queue, the second slice only waits in line for it, and a plan that waits long goes stale as earlier slices land. Reviewer and model budgets are shared with other runs, so going faster spends them sooner. Planning every slice up front stays wrong, because an earlier slice changes what a later one needs. Write down how far this run works ahead and why, in terms of its own slices: the files they share, the resources their runs hold, the queue their proofs pass through.
- **While waiting**: a wait on a gate or a long run leaves time for work that needs neither the pending result nor the resource the waiting step holds: discovery or a proposal draft for the next slice, or a run whose input already exists, such as a baseline on the unchanged code started when the worktree is created rather than when its task comes up. Name that work in the policy.
- **Branches**: every slice branches from the default branch, because the default branch is what each slice has to stay mergeable against: a slice built on an unmerged one inherits every change that slice's review will still make. Never merge another unmerged slice into a slice branch; a slice that needs one waits until that slice is merged.
- **Going in circles**: a run can stay busy with rejections and fixes for hours without any slice getting nearer to its merge, and from inside that looks like progress. Give the run the goal to notice it: when rejections keep returning to the same part, or long work moves no slice, it steps back, looks for what the rejections share, and hears a model of another vendor, where one can be reached, while its view can still change the approach.

  Write it in the terms of this roadmap's slices, naming the parts where circling is likely and what "nearer to the merge" means for them, with the reason, and point to `skill://review-work/references/standing-answers.md` for the rest of it. Simplifying inside the change, going on or asking is then the run's choice; another cut, approach or requirement goes to the owner. Set no number of rounds or hours: a count is either reached too late or cuts off work that was converging, and the run stops judging once it has one. "Keep fixing until every review passes" gives a run no reason ever to look up, so replace it.
- **Harness fixes first**: a fix to a test harness or proof script goes to the default branch, committed, before the next final verification.
- **Fix rounds** (only when slices go through `review-work` gates): a gate's fix round re-runs only the QA rows whose observed behaviour the fix can change and carries the others under review-work's carry rule (`skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 1).
- **Race findings**: a race finding names its hazard class, and its fix lists every read and write of that state before the next review.
- **Doc drift**: before the whole-diff review, sweep the docs for names the run changed.

## Expensive verification

A verification run gets this operation when losing it or waiting on it costs the run time: a restart or compaction would lose it, a run killed midway leaves a device or a lock behind, or the session would sit blocked on it while other work waits. A long full-stack regression is the usual case, and a short device suite that holds the only device is one too. The roadmap says which of these costs applies. A run that finishes quickly, holds nothing shared and loses nothing when killed stays inline in the slices, and the roadmap then has no queue or runner section.

- **Cadence**: the run follows the design's `Verification plan` and its `Expensive runs` bullet (the omp-gated schema's design instruction). The roadmap points to that rule and adds no cadence of its own: never a full run per slice branch plus a rerun on the default branch.
- **Runner**: the project's own runner, or a platform service manager (launchd, systemd, a detached `nohup` process with a pid file), that survives the agent session and resumes its job list after a restart. Never a job of the agent session itself.
- **Fail fast**: the run stops at its first failing step.
- **Failure line**: the runner prints one line on failure, and the session's watch pattern matches it as well as start and end, so a failure wakes the session instead of the next end.
- **Pre-flight**: a check for the environment hazards the project documents (free disk, a running device, a port in use) before the run starts.

## Decisions without the owner

- **Budget asks**: the goal prompt's standing answers answer two asks of the workflow. By default each does so once per review or gate:
  - an exhausted plan-review budget: `Standing answer: plan-review budget: Fix`
  - an exhausted F2 fix-round budget: `Standing answer: F2 budget: one more fix round`

  When the owner wants the run to keep fixing instead of asking each time, the repeating line replaces the once-only one for that ask. Never choose it yourself: some projects want the owner after two rounds.
  - `Standing answer: plan-review budget: Fix every round` answers every exhausted plan-review budget until the third check beyond it has run
  - `Standing answer: F2 budget: every fix round` answers every spent F2 budget, and an ordinary `gate-convergence` STOP with `continue`, until a STOP is marked as the owner's

  The roadmap says which lines the prompt carries and how far they reach. The rule, including when a line counts and when it does not, is `skill://review-work/references/standing-answers.md`, section `Standing answers in a goal run`; the roadmap points to it for everything beyond that. No other answer can be given in advance: never write Override, freeze, keep or accept as a standing answer.
- **Second REJECT on an F2 fix delta** (only when slices go through `review-work` gates): the run decides this itself, with either kind of line. It looks for a view from a model of another vendor first, without depending on getting one, then amends or simplifies when that can close the blocker inside the change, and asks otherwise. An owner who wants to be asked sooner says so in the roadmap, and that goes first; write it as they put it. The rule is in `standing-answers.md` too. In lane F3 the second REJECT stays an ask.
- **Every other ask**: with once-only lines, a second exhaustion and every `gate-convergence` STOP; with repeating lines, a plan review that has run three checks beyond its budget and a STOP marked as the owner's (one part of the design blocked F2 on three commits, an inconclusive reviewer, the internal-tooling cap); with either, a fix that changes the change's scope, requirements or approach, an exception, scope or consultation ask, an Override, freeze or accept decision. The run appends a `paused` line to the progress record, pauses the goal with the `goal` tool and asks the owner. After an answer other than Stop it resumes the goal before acting; on Stop the goal stays paused. An answer the owner sends as a message to a plan-review ask is a new request under `opsx-propose`'s goal-continuation conditions, so the owner says in it whether the run applies the change.
- **Stop rules**: each names a concrete condition, for example: a credential or a paid service is needed; the default branch fails its own checks; a slice needs a design decision its artifacts leave open; the owner's working tree has changes the run did not make. "Ask the user when unsure" is no stop rule. On a stop rule the run appends a `stopped` line naming the rule, pauses the goal and reports.
- **Shared resources**: name what the run competes for (devices or simulators, hosts, ports, the model account and other goal sessions on it) and how the run waits: take the project's device lock before a device suite and wait for it; on a rate-limit error, wait and retry the same step instead of skipping it.

## Goal prompt

The goal prompt is the objective the owner starts the run with. It is repeated in every continuation turn, so keep it short and refer to the roadmap instead of copying it. Headings, in this order:

1. `## Objective`: the roadmap path and its `## Goal mode` section.
2. `## Success criteria`: the roadmap's Done-when list, by reference.
3. `## Verification`: the gates the workflow runs per slice, by reference.
4. `## Boundaries`: what the run may touch. When the slices are OpenSpec changes the run applies, the apply authorization `opsx-propose` requires for goal continuations, e.g. "Each goal continuation is the owner's request to apply the change the previous turn proposed.", and one standing-answer line per ask exactly as above, each on its own line: the once-only ones, or the repeating one where the owner asked for a run that keeps fixing.
5. `## Stop conditions`: the roadmap's stop rules, by reference.

When presenting, name the standing-answer lines the prompt carries and what they accept:

- with either kind: after a second REJECT on an F2 fix delta the run goes on by itself when a fix inside the change can close the blocker, however often that happens, so a gate can spend more fix and review rounds than the lines suggest. It accepts no defect that way;
- once-only: one more plan-review fix and delta check, and one more F2 fix round, each once per review or gate;
- repeating: fixes without a question until the limits above, so one review or gate can run many rounds and spend their time and model budget. Name what still comes to the owner: a plan review after its third further check, a STOP marked as the owner's, a fix that changes scope, requirements or approach, and every accept, freeze, Override, exception, scope or consultation decision.

Tell the owner to start the prompt in a new session (`/goal` or the guided-goal interview), never with `--resume` or `--continue`, and to start a new session after every team-config deploy or omp update. A session takes its instructions when it starts: it discovers the skills and rules in the agent dir then, and its built-in agent prompts come with the omp binary that runs it. A process that keeps running keeps those built-in prompts; in onara, a goal session that started before `plan-review-harm-threshold` went in kept reviewing plans with the plan-reviewer prompt that change had replaced. A resumed transcript keeps the earlier instructions in its history, where they compete with the new ones. Install a workflow update (`install-openspec-workflow.mjs`) only at a slice boundary, after an archive commit.

Without OpenSpec changes to apply (plain plans, or no OpenSpec root), the prompt carries no apply authorization and no plan-review standing answer. Without `review-work` gates it carries no F2 standing answer either.

**Token budget**: the budget is set when the goal is created (`token_budget`), not in the prompt. When it runs out, the runtime makes the run wrap up the turn and start no new work. It does not pause, and nothing resumes it. When presenting, ask the owner for a budget or none. Say that a budget below the cost of the remaining slices ends the run mid-slice, and that the progress record is what a new session resumes from.

## Checklist

Run it over every draft before presenting, your own and the owner's. Fix each failing item, or ask the owner for what only they know; never present a draft that fails one.

1. Slicing: every slice merges on its own and leaves the default branch passing, is vertical, is one planning unit; slices others wait on and risky slices come first; no slice has an acceptance still open.
2. Goal record: every Done-when item names a command or file state; every slice names what it waits for, its planning path, its acceptance and a negative control; an out-of-scope list exists; the progress record names its path, line format and states, and lives on the default branch.
3. Execution policy: resume check from the progress record, one-slice loop, how far work runs ahead with the reason drawn from what this run's slices share, the work for waiting time, branches from the default branch only with their reason, the goal to notice when the run goes in circles, in the slices' own terms, with its reason and without a number, harness fixes on the default branch first, fix rounds under the carry rule when slices are gated by `review-work`, race findings with hazard class and every read and write, doc-drift sweep.
4. Expensive verification: a run whose loss or wait costs the run time follows the `Verification plan` cadence from a detached runner with fail-fast, a failure line in the watch pattern and a pre-flight, and the roadmap says what losing or waiting on it costs; a quick run that holds nothing shared means no queue or runner section.
5. Decisions without the owner: only the four standing-answer lines, one per ask, the repeating one only when the owner asked for a run that keeps fixing, with how far they reach, pointing to `skill://review-work/references/standing-answers.md`, section `Standing answers in a goal run`; the second REJECT on an F2 fix delta decided by the run, with outside advice as an aim, when slices are gated by `review-work`; every other ask records `paused`, pauses the goal and asks; resume after an answer other than Stop; concrete stop rules that record `stopped`; shared resources and how the run waits for them.
6. Goal prompt: the five headings in order, the roadmap path and section, the apply authorization and the standing-answer lines that apply (plan-review only with OpenSpec changes applied, F2 only with `review-work` gates), short, started in a new session; the token budget asked of the owner.
