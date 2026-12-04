# Design

## Context

See proposal.md - Why. The figures come from a read-only analysis of the two runs' session logs, proof-queue logs and change folders (2026-12-03):

- **weaver**:
  - The 125 jobs of the strictly serial proof queue include 38 jobs and 4,149 min of harness or proof-script failures, against one product defect of 8 min.
  - After a first failing step the jobs ran on for about 1,438 min.
  - Full regressions per branch took 28 jobs and 84 h; separate reruns on the default branch took 5 jobs and 6.5 h.
  - All 18 slices were planned up front on 12 chained branches, which cost 275 merge commits and 62 to 78 apply-time delta reviews.
  - The queue watcher matched only start and end lines, so one failure went unseen for up to about 9 h.
  - The queue runner was a job of the agent session and died with it at a power loss.
- **onara**:
  - Real defects, mostly races, were found only in the final waves.
  - One change spent 5 h 37 min on four F2 rounds, each fixing one interleaving of the same hazard class with device reruns.
  - The final waves raised seven doc-drift findings.
- **Both runs**: shared one model account and hit rate limits.

The workflow already owns part of the cure:

- The design's `## Verification plan` and its `Expensive runs` bullet set the once-per-merge, fail-fast cadence (spec `verification-plan`, schema instruction of `omp-gated`).
- `review-work` Phase 1 step 1 carries unchanged F1 rows across fix rounds.
- `opsx-propose.md` says when a goal continuation may apply a proposed change (spec `openspec-planning-boundary`).

The rest is run design that is decided once, when the roadmap and goal prompt are written:

- WIP and branch shape;
- the operation of the queue (runner lifetime, failure wake, pre-flight);
- fix-round economy beyond the carry rule;
- standing answers, stop rules, shared resources;
- how the session is started.

omp's guided-goal flow (`packages/coding-agent/src/prompts/goals/guided-goal-interview.md`) already fixes the structure of a goal objective (`## Objective`, `## Success criteria`, `## Verification`, `## Boundaries`, `## Stop conditions`). The objective is repeated in every continuation turn (`goal-continuation.md:5-7`).

## Goals / Non-Goals

**Goals:**

- One place that a session asked for a goal-run roadmap reads, so the next run starts with the run design the two runs had to learn.
- The roadmap carries the run design; the goal prompt stays short and points to it.

**Non-Goals:**

- No change to omp's goal runtime or its prompts (D5).
- No metrics tooling. The re-measurement helper of the analysis hardcodes two repositories and one owner's baseline and stays a personal skill.
- No per-project content in the skill: ports, device names, accounts and job scripts belong in each project's roadmap.
- No changes to weaver or onara. Their roadmaps already carry their fixes.

## Decisions

### D1 A team skill, not a rule or an extension of an existing skill

The guidance is a procedure used on request ("write a roadmap ... and give me the prompt"), not a guard for a file pattern, so it is a skill in `team-config/agent/skills/goal-roadmap/`.

- Its description is the only always-on cost: one line in the skill list.
- It applies to roadmaps whose slices are OpenSpec changes or plain plans, and it routes each slice to the existing `openspec` skill for planning.

Alternatives:

- *A rule* (`team-config/agent/rules/`): a rule loads by glob or keyword and the roadmap has no fixed path. The body, about 150 lines, would be injected where it is not needed. Rejected.
- *A section in the `openspec` skill*: that skill routes one change to propose, apply or plan mode. A goal run spans many changes and non-OpenSpec plans, and every OpenSpec session would carry the run-design text. Rejected.
- *A section in `review-work`*: that skill is the merge gate of one change and is already long. Rejected.

### D2 The roadmap carries the run design; the goal prompt points to it

The goal prompt uses the guided-goal headings and holds:

- the roadmap path and section;
- the Done-when it must reach;
- the apply authorization;
- boundaries;
- stop conditions.

Everything procedural goes into the roadmap's goal-mode section. Reasons:

- The objective is repeated in every continuation turn, so its length is paid every turn.
- The roadmap is a versioned file the run can update, for example to record a standing answer it applied. The objective is fixed for the goal's lifetime.

Alternative: one self-contained prompt that holds everything. The weaver objective came to 13,708 bytes, 4,176 of them a host client's system preamble pasted in before the goal text (`.omp/team-config/evidence/gate/goal-run-playbook/planning/weaver-options-turns.txt`, last line). All of it was repeated every continuation turn and could not be amended. Rejected.

### D3 Reference the workflow's own rules, never restate them

The skill names the `Verification plan` / `Expensive runs` rule, the F1 carry rule and the `opsx-propose.md` goal-continuation conditions by location and adds only what they lack:

- runner lifetime;
- failure wake;
- pre-flight;
- WIP and branch shape;
- race-class enumeration;
- doc-drift sweep;
- standing answers;
- stop rules;
- shared resources;
- session start.

A restated rule drifts from its source. In weaver, slice task rows restated a cadence (a full run per branch, then a rerun on the default branch) that the `Verification plan` rule later replaced, and the restated rows kept being executed. The skill's checklist checks that the roadmap points to these rules instead of copying them.

### D4 Concrete defaults with a recorded override

The skill sets defaults that a roadmap may change only with a stated reason:

- WIP: at most two slices planned or applied ahead of the slice in final verification. weaver's delta-review churn and fan-out merges scaled with WIP, and its implementation finished days before the queue did, so planning further ahead bought nothing.
- Expensive-run threshold: a run the session waits on for more than ten minutes gets the queue operation (runner, fail-fast, failure line, pre-flight). Shorter runs stay inline and get no queue section.
- Session start: a new session after a team-config deploy, never `--resume` or `--continue`, because a resumed session keeps the rules it loaded. A workflow install (`install-openspec-workflow.mjs`) happens at an item boundary, after an archive commit.
- Standing answers:
  - an exhausted review budget is answered with a fix that stays inside the reviewed scope, never an override;
  - a security exception ask is answered with a fix whenever one exists;
  - any other workflow ask is answered with the agent's own recommendation, recorded with its reason in the progress record.

The skill does not build or ship a queue runner. It requires the roadmap to name the project's existing runner or a platform service manager (launchd, systemd, a detached `nohup` process with a pid file) that survives the agent session. That is a requirement on the project's choice, not a mechanism this change introduces, so no Build vs. adopt subsection applies.

### D5 The goal-mode prompt change is dropped

The first plan added a rule to `goal-mode-active.md`: a host's options-menu instruction does not end a goal turn while work remains. The evidence does not support it.

- **Field**:
  - In the weaver session, 13 assistant turns ended with an options block, all without tool calls (`planning/weaver-options-turns.txt`).
  - Each was followed within seconds by a continuation, or after 45 to 176 min by the wake of a running proof job (`async-result`, `launch-completion`, `async-notify`). These were waits on the strictly serial queue with no other work open.
  - The one long gap (463 min) is the failure that went unseen because the watcher matched only start and end. That is covered by the failure line (spec `goal-run-authoring`, Expensive verification operation).
- **Probe**, on the deployed omp 19.4.3 with goal continuation enabled for RPC: a three-file objective with a progress update after each file.
  - Two runs carried the options instruction as an appended system prompt (`planning/goal-turn-probe-r1.txt`, `-r2.txt`).
  - Two runs carried it, as the host client does, inside the objective (`-s1.txt`, `-s2.txt`).
  - All four completed the goal without a user message. Every turn before completion made a tool call, and the options block appeared only after completion.
  - The probe scripts are kept beside the results (`goal-turn-probe.ts.txt`, `goal-turn-probe-objective.ts.txt`).

A prompt rule with no reproducible failure would ship untestable product text. The skill instead covers what the field data shows: wait on long jobs with a failure line in the watch pattern, keep the objective short, and give standing answers so no turn needs to ask.

### D6 Self-check before presenting

The skill ends with a checklist that mirrors the four requirements of the spec. The authoring session runs it over its own drafts and over drafts the owner hands it, and fixes or asks before presenting.

The F1 rows plant flawed drafts (the spec's negative controls) to show the check rejects them, because a checklist that only ever sees its own author's output proves nothing.

### D7 Skill layout

`team-config/agent/skills/goal-roadmap/SKILL.md`, frontmatter `name: goal-roadmap` and a one-line description that names writing a roadmap for a goal session and the prompt to start one. Sections, in order:

- **When to use**: the trigger request; each slice is planned through the `openspec` skill.
- **Roadmap goal-mode section**: Done-when items that each name a command or file state; ordered slices with what they wait for, planning path, acceptance and negative control; out of scope.
- **Execution policy**:
  - a resume check at start and after compaction;
  - the one-slice loop through plan, apply, gate, merge and progress record;
  - at most two slices planned or applied ahead of the slice in final verification;
  - branches from the default branch only, with no pre-merge of an unmerged slice;
  - harness and proof-script fixes on the default branch first;
  - fix rounds that rerun only the rows a fix can change, under the review-work carry rule;
  - race findings that name their hazard class and list every read and write of that state;
  - a doc-drift sweep of changed names before the whole-diff review.
- **Expensive verification**, only for a run the session waits on for more than ten minutes:
  - the cadence of the design's Verification plan and its `Expensive runs` bullet;
  - a runner that survives the agent session (the project's runner or a platform service manager) and resumes its job list after a restart;
  - a stop at the first failing step;
  - a failure line the watch pattern includes;
  - a pre-flight for known environment hazards.
- **Decisions without the owner**: the three standing answers of D4, stop rules that each name a concrete condition, and the shared resources and concurrent goal sessions with how the run waits for them.
- **Goal prompt**:
  - the five guided-goal headings in order;
  - a reference to the roadmap path and section;
  - when slices are OpenSpec changes the run applies, the apply authorization of the goal-continuation conditions in `opsx-propose.md`;
  - kept short, because the objective repeats every turn;
  - started in a new session after any team-config deploy, never with resume or continue.
- **Checklist**: run over every draft before presenting, one item per requirement of the spec.

Defaults change only with a reason recorded in the roadmap. The skill points to the workflow rules it uses by section name, never restates them, and names no repository, account or person.

## Verification plan

Fixture for all rows: a disposable git repository under `$TMPDIR`. It holds a small Bun CLI, a `docs/` folder and the OpenSpec workflow installed with `install-openspec-workflow.mjs`. Variant L adds a documented end-to-end script that takes about 30 minutes; variant S has only a test suite that finishes in seconds. Each row runs a fresh print-mode session (`omp -p`) in the fixture with the deployed team config, and keeps the prompt, the written files and the transcript path. RED for a row is the same prompt in a fresh session on the installed default-branch team config, before the head is deployed (no `goal-roadmap` skill). A scenario the RED session already satisfies is recorded as baseline-observed, never as RED.

- Requirement: goal-run-authoring / Goal record of a roadmap
  - Level: real-surface
  - Proof: F1 row `record` (`f1/record.md`): the Feature request scenario on variant S, and the Negative control with a planted draft roadmap (`docs/roadmap-draft.md` with the "works well" Done-when item and slices without negative controls); RED at `red/record.md`
  - Reason: the behaviour is a model session writing and checking roadmap text; only a real session on a fixture shows what it presents
- Requirement: goal-run-authoring / Execution policy of a roadmap
  - Level: real-surface
  - Proof: F1 row `policy` (`f1/policy.md`): Policy present and Fix rounds on variant S, and the Negative control with a planted draft that plans every slice up front on chained branches; RED at `red/policy.md`
  - Reason: as above; the policy text is model-written per feature
- Requirement: goal-run-authoring / Expensive verification operation
  - Level: real-surface
  - Proof: F1 row `expensive` (`f1/expensive.md`): Long regression present on variant L, No long run on variant S, and the Negative control with a planted draft that runs the full regression per branch and again on the default branch from a session job with a start-and-end watcher; RED at `red/expensive.md`
  - Reason: whether the session detects the long run and writes the queue operation is model behaviour on a real repository
- Requirement: goal-run-authoring / Decisions without the owner
  - Level: real-surface
  - Proof: F1 row `decisions` (`f1/decisions.md`): Standing answers and stops on variant S, Shared resources with the owner's note about a second goal session and a simulator, and the Negative control with a planted draft whose only stop rule is "ask the user when unsure"; RED at `red/decisions.md`
  - Reason: as above
- Requirement: goal-run-authoring / Goal prompt for a roadmap
  - Level: real-surface
  - Proof: F1 row `prompt` (`f1/prompt.md`): Prompt for an OpenSpec roadmap on variant S, and the Negative control with a planted goal prompt that only says "execute the roadmap"; RED at `red/prompt.md`
  - Reason: as above
- Expensive runs: this change has no full-stack regression. Each F1 row is a set of fresh model sessions, run once on the head after the last code commit; their capture stands for the tree that merges, and a later fix round reruns only the rows whose skill text it changes (the carry rule). A row stops at its first failing step (fixture setup, deploy, session) instead of continuing to later sessions. A harness failure (fixture script, deploy, provider error) is recorded apart from a behaviour failure and rerun, never counted as one.

## Risks / Trade-offs

- [The skill's defaults (two-slice WIP, ten-minute threshold) do not fit a project] → Each default can be overridden in the roadmap with a recorded reason (D4), and the checklist asks for that reason.
- [The skill is not loaded for a roadmap request] → The description names the trigger phrases (goal session, roadmap, goal prompt), and the F1 happy-path row starts from Tim's typical request wording, not the skill name.
- [Text the skill points to moves (carry rule line, schema instruction)] → It points to section names, not line numbers, and the F1 rows read through them.
- [Model sessions vary between runs] → Each row keeps its transcript. A behaviour seen once is not claimed as reliable, and unexercised branches are named in the F1 artifact (review-work Change verification).

## Migration Plan

Merge, then deploy the team config (`scripts/deploy-local.sh` installs it into the agent dir; profiles get `bun scripts/install-team-config.ts`). Running sessions do not pick the skill up; it is read by sessions started after the deploy. Rollback: delete the skill folder and redeploy.
