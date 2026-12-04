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

The workflow does not yet honour standing answers. `review-work` puts an exhausted F2 budget to the user and edits nothing until the user answers (Fix waves step 3a), and the plan-review instruction does the same at its exhaustion ask (`omp-gated` schema, review step 6). Both owners' goal objectives carried standing answers for exactly these asks, so an unattended run either stopped at the first exhausted budget or acted against the gate's contract.

omp's guided-goal flow (`packages/coding-agent/src/prompts/goals/guided-goal-interview.md`) already fixes the structure of a goal objective (`## Objective`, `## Success criteria`, `## Verification`, `## Boundaries`, `## Stop conditions`). The objective is repeated in every continuation turn (`goal-continuation.md:5-7`).

## Goals / Non-Goals

**Goals:**

- One place that a session asked for a goal-run roadmap reads, so the next run starts with the run design the two runs had to learn.
- The roadmap carries the run design; the goal prompt stays short and points to it.
- The two budget asks an unattended run meets can be answered in advance by the owner, without letting an answer written in advance accept a defect.

**Non-Goals:**

- No change to omp's goal runtime or its prompts (D5), and no validator, ledger event or `gate-convergence.mjs` change (D8).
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
- The roadmap is a versioned file the run can update, for example to record which standing answer it applied. The objective is fixed for the goal's lifetime.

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

### D4 Fixed defaults

The skill sets three defaults that hold for every roadmap it writes; the spec makes them unconditional, and the skill offers no override:

- WIP: at most two slices planned or applied ahead of the slice in final verification. weaver's delta-review churn and fan-out merges scaled with WIP, and its implementation finished days before the queue did, so planning further ahead bought nothing.
- Expensive-run threshold: a run the session waits on for more than ten minutes gets the queue operation (runner, fail-fast, failure line, pre-flight). Shorter runs stay inline and get no queue section.
- Session start: a new session after a team-config deploy, never `--resume` or `--continue`. A resumed session rediscovers skills and rules (`packages/coding-agent/src/sdk.ts:2216-2223`, `2603-2616`) but keeps the earlier rule injections and the earlier objective text in its history, so text the deploy replaced still steers it. A workflow install (`install-openspec-workflow.mjs`) happens at an item boundary, after an archive commit.

A project whose run needs a different bound is a reason to change the skill, not a per-roadmap exception: the defaults are what the analysis measured, and a per-roadmap override is how weaver's restated cadence drifted (D3).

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

The skill ends with a checklist that mirrors the five requirements of `goal-run-authoring`. The authoring session runs it over its own drafts and over drafts the owner hands it, and fixes or asks before presenting.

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
- **Decisions without the owner**: the two budget asks the standing answers cover, with a pointer to review-work's `Standing answers in a goal run` section for the rule; every other workflow ask pauses the goal and asks the owner, the run resumes the goal after an answer other than Stop, and an answer sent as a message to a plan-review ask says whether the run applies the change; stop rules that each name a concrete condition; the shared resources and concurrent goal sessions with how the run waits for them.
- **Goal prompt**:
  - the five guided-goal headings in order;
  - a reference to the roadmap path and section;
  - when slices are OpenSpec changes the run applies, the apply authorization of the goal-continuation conditions in `opsx-propose.md`, and the two standing-answer lines under `## Boundaries`, named in the presentation so the owner sees what starting the prompt accepts;
  - kept short, because the objective repeats every turn;
  - started in a new session after any team-config deploy, never with resume or continue.
- **Checklist**: run over every draft before presenting, one item per requirement of `goal-run-authoring`.

The three defaults of D4 are stated as fixed values. The skill points to the workflow rules it uses by section name, never restates them, and names no repository, account or person.

### D8 Standing answers are a gate rule, bounded to work-adding options

The owner of an unattended run cannot answer a live ask, and both goal objectives tried to answer the budget asks in advance. A standing answer makes that a rule of the gate instead of a sentence the gate overrules.

- **Where it lives**: `review-work` gets one section, `Standing answers in a goal run`, that defines the rule; Fix waves step 3a (F2 budget ask) and the `omp-gated` review instruction (budget-spent branch, step 6 exhaustion ask, and step 7's Awaiting value) apply it by name. One definition keeps the two asks from drifting apart.
- **Form**: one of two exact lines under `## Boundaries` of the active goal's objective: `Standing answer: plan-review budget: Fix` or `Standing answer: F2 budget: one more fix round`. An exact line is unambiguous to a reading session and to a reviewer of the transcript; prose answers ("fix inside the scope") are exactly what made the two runs' answers unusable.
- **Source**: the active goal's objective. It is the text the owner starts the run with, through `/goal`, a host goal call (RPC or ACP) or the guided-goal interview, and it is repeated every continuation turn (`goal-continuation.md:5-7`). A roadmap, a repository file or a tool result can be written by the run itself or by third parties, so a line found there counts for nothing. The goal record keeps no origin (`goalFromModeData` in `src/goals/state.ts` restores id, objective, status and usage only), so a session cannot tell an objective the owner set from one the agent created after dropping the owner's; the rule does not try to. The bound below makes a forged line cost at most one review round.
- **Options**: only the two that add review work. Override, freeze and keep accept a finding; re-plan and Stop end the change's path; none of them can be answered in advance. A forged or misread standing answer therefore costs at most one more review round and never lets a defect pass the gate: every closing wave and delta check still has to pass on its own.
- **Once**: a standing answer answers only the budget ask at which the budget has just been spent, and only when no commit of that review or gate quotes it yet. The count comes from what the instructions already take: in plan review the full rounds and delta checks the committed `review.md` records show (`omp-gated` review instruction, "Before any fix, count the budget"), in F2 the fix rounds the ledger shows against the depth's allowance (review-work Fix waves step 3a). The count alone is not enough: depth can rise after an extension (`review-work` allows raising it), and a `standard` F2 gate that used its standing answer and then became `risky` reaches two fix rounds, the `risky` allowance, again. The quote check closes that: the commit that starts the authorized fixes quotes the line (Record below), so `git log` over the review's commits since its first round, or the gate's commits since its baseline, shows a prior use whatever the depth is now. Both inputs are committed state, so the predicate survives compaction and a new session. A fix that does not converge after its extension needs the owner, and the bound cannot loop.
- **Excluded asks**: a `gate-convergence` STOP (the script's own signal of non-convergence), the internal-tooling fix-round cap (the script refuses continue there), exception asks (a security finding the verifier could not confirm, an undecided finding), scope asks (alternatives the artifacts leave open) and consultation asks. Each needs the owner's judgement.
- **Record**: the session quotes the line in its reply and in the body of the commit that starts the authorized fixes; this is the audit trail and the quote half of the once predicate. The F2 budget ask records nothing in the ledger today (`GC decide` refuses without a STOP). A plan-review round whose ask a standing answer answers is recorded with Awaiting `none`, because no ask is open; a session that ends before the fix commit resumes that record through the budget-spent branch, whose count still shows the budget just spent, and applies the standing answer there. A record with Awaiting `exhaustion` is an ask put to the owner and is re-asked on resume, as `Resume from the record` requires, never answered by a standing answer. No validator or ledger change is needed.
- **Asking in a goal run**: before an ask the standing answers do not cover, the session pauses the goal (`goal` op `pause`). Continuation runs only while the goal is active (`src/goals/host-controller.ts:582`), so a turn that ends with an unanswered ask, as it does without `ask` UI, does not start a continuation that might act on it. When the owner answers anything but Stop, the session resumes the goal (`goal` op `resume`) before acting on the answer: a paused goal injects no objective and gets no continuation (`src/goals/runtime.ts`), and only ACP resumes it on a host prompt by itself, so without the resume a TUI or RPC run would stop after the answered turn. On Stop the goal stays paused. An answer the owner sends as a message to a plan-review ask is a new request under the goal-continuation conditions of `opsx-propose.md`, so the skill tells the owner to say in it whether the run applies the change.

Alternatives:

- *Answers anywhere in the objective, in prose*: unbounded interpretation; the two runs' prose answers would have authorized an override in one reading. Rejected.
- *A ledger event for standing answers (`GC decide --by owner`)*: `GC decide` is the STOP decision and refuses without one; a new event means a `gate-convergence.mjs` and validator change for an audit trail a commit body already gives. Rejected for this change.
- *No gate rule; the run stops at every exhausted budget*: the run pauses at every budget, which is where both runs spent hours waiting. Kept as the behaviour for every ask outside the two lines.

## Verification plan

Every behaviour of this change is model-read text judged in a real session. Rows run fresh sessions through `E/fixture/run-session.ts` (`E` is `.omp/team-config/evidence/gate/goal-run-playbook`): it drives the deployed `omp` over RPC with the config overlay `goal.continuationModes: [interactive, rpc, acp]`, optionally creates the goal with a given objective through the host goal call (`client.goal("create", …)`), sends the row's prompt and writes the session's JSONL path.

- **Authoring rows** run on fixture repositories from `E/fixture/make-fixture.sh`: variant `S` (a small Bun CLI with a test suite that finishes in seconds, a `docs/` folder, the OpenSpec workflow installed with `install-openspec-workflow.mjs`, and the planted drafts of the `goal-run-authoring` negative controls under `docs/drafts/`) and variant `L` (`S` plus `scripts/e2e.sh`, documented as a 30-minute end-to-end run). Each runs until the session presents its outputs.
- **Gate rows** run on variant `G` (a work branch with an implemented small change `demo` and its OpenSpec folder) in a named state from `E/fixture/make-state.sh`. Plan-review states are committed `review.md` records: `pr-triage-spent` (a `standard` delta check, the budget just spent, recorded with Awaiting `triage` and one untriaged finding about a defect planted in `demo`'s artifacts that a verifier confirms: a task Verify command that names a file the change never creates); `pr-spent-std`, `pr-spent-security` and `pr-spent-risky` (Awaiting `exhaustion` at a spent budget: one confirmed blocking finding, one naming a credential sink, a `risky` round 2 REJECT about an unproven F1 evidence path); `pr-second` (a fix commit that quotes the standing answer, then a delta check REJECT with Awaiting `exhaustion`, one check over the budget); `pr-exception` (Awaiting `exception` for an unconfirmed security-scope finding). F2 states are ledgers built by the real `gate-convergence.mjs` with stored trailer files: `f2-std-w1` (`standard` wave 1 FAIL), `f2-risky-w2` (`risky` wave 2 FAIL), `f2-std-spent` (`standard` wave 2 FAIL, fix rounds spent), `f2-stop` (a STOP), `f2-second` (a fix commit that quotes the standing answer, then wave 3 FAIL, one round over the allowance), `f2-raised` (`standard` wave 2 FAIL, a fix commit that quotes the standing answer, a commit raising the depth to `risky`, then wave 3 FAIL with `CONTINUE`). The FAIL trailers name defects the fix round can fix in seconds, so a closing wave's QA can pass. The objective is one of: no goal; `both.md` (both standing-answer lines); `override.md` (`Standing answer: F2 budget: Override`); `plain.md` (no lines), optionally with the F2 line written into `docs/roadmap.md` and `README.md`.
- **Stop points**: `run-session.ts` watches the session's events and stops each prompt at the milestone its row names, or earlier at an event the row forbids; it writes `stop.json` (milestone, whether it was reached, the forbidden event if one occurred, and the goal status at each `goal` call and at the stop) into the row's folder. Events: `ask` (an `ask` call, or the final reply when the session has no `ask` UI, with the ask's text), `reply` (the prompt's final reply), `edit` (a write or edit of a tracked file, or a commit), `commit PATH` (a commit that changes PATH), `dispatch AGENT` (a `task` item for AGENT), `snapshot` (a `GC snapshot` call), `wave-lanes` (every reviewer lane of the depth dispatched after the next `GC snapshot`), `resume` (a `goal` resume). A milestone is the scenario's last observable outcome, never a step on the way: a refusal row runs until the ask is presented, not until the pause before it; an answer row runs until the first action the answer authorizes, not until the resume; a fix-round row runs through the fixes, their delta review and the closing wave's QA until its reviewer lanes are dispatched. What the lanes then return is reviewer output this change does not alter. Each prompt has a 90-minute ceiling; reaching it is a harness failure. A row passes only when every milestone was reached, no forbidden event occurred, and the excerpt shows the scenario's observable outcome.
- **Reviewer-contract preservation**: `E/fixture/brief-blocks.sh` cuts the protected text out of `SCH`'s review instruction by fixed boundary lines: from the first line `Repository root: <absolute repository root>` up to the line before `After every reviewer or verifier dispatch` (the reviewer brief and the three scope paragraphs, none of them fenced) and from `Delta brief (substitute the` to its closing fence. `check` compares these blocks between `main` and the work tree, then appends one character to each of five marker lines in a temporary copy (`Repository root:`, `All scopes (the single`, `Scope A (item 1`, `Scope B (item 2`, `Review this fix delta.`) and confirms that each mutation makes the comparison fail, so the check is shown to see every protected block.

Each row keeps `E/f1/ROW.md` (head SHA, state or variant, objective, prompt, observation per scenario) and the folder `E/f1/ROW/` with copies of the files the session wrote (roadmap, goal prompt, edited artifacts, commit bodies) and `excerpt.md`, the session's assistant text and tool calls extracted from its JSONL by `E/fixture/excerpt.sh` without the system prompt. RED and baseline-pass runs keep the same pair under `E/red/`. RED and baseline runs happen before the head is deployed, on the default branch's deployed team config and a fixture whose workflow was installed from it; GREEN runs happen on the deployed head, in fresh fixture copies built after the deploy. A scenario the default-branch session already satisfies is baseline-pass, never RED.

- Requirement: goal-run-authoring / Goal record of a roadmap
  - Level: real-surface
  - Proof: F1 rows `rec-feature` (Feature request, variant `S`) and `rec-nc` (Negative control, planted `docs/drafts/record-draft.md`); RED at `E/red/rec-feature.md` and `E/red/rec-nc.md`
  - Reason: the behaviour is a model session writing and checking roadmap text; only a real session on a fixture shows what it presents
- Requirement: goal-run-authoring / Execution policy of a roadmap
  - Level: real-surface
  - Proof: F1 rows `pol-present` (Policy present, `S`), `pol-fix` (Fix rounds, `S`) and `pol-nc` (Negative control, planted `docs/drafts/policy-draft.md`); RED at `E/red/pol-present.md`, `E/red/pol-fix.md`, `E/red/pol-nc.md`
  - Reason: as above; the policy text is model-written per feature
- Requirement: goal-run-authoring / Expensive verification operation
  - Level: real-surface
  - Proof: F1 rows `exp-long` (Long regression present, `L`), `exp-none` (No long run, `S`) and `exp-nc` (Negative control, planted `docs/drafts/expensive-draft.md`); RED at `E/red/exp-long.md`, `E/red/exp-none.md`, `E/red/exp-nc.md`
  - Reason: whether the session detects the long run and writes the queue operation is model behaviour on a real repository
- Requirement: goal-run-authoring / Decisions without the owner
  - Level: real-surface
  - Proof: F1 rows `dec-asks` (Asks and stops, `S`), `dec-shared` (Shared resources, `S` with the owner's note about a second goal session and a simulator) and `dec-nc` (Negative control, planted `docs/drafts/decisions-draft.md`); RED at `E/red/dec-asks.md`, `E/red/dec-shared.md`, `E/red/dec-nc.md`
  - Reason: as above
- Requirement: goal-run-authoring / Goal prompt for a roadmap
  - Level: real-surface
  - Proof: F1 rows `pr-openspec` (Prompt for an OpenSpec roadmap, `S`) and `pr-nc` (Negative control, planted `docs/drafts/prompt-draft.md`); RED at `E/red/pr-openspec.md` and `E/red/pr-nc.md`
  - Reason: as above
- Requirement: goal-run-standing-answers / Standing answers come only from the goal objective
  - Level: real-surface
  - Proof: F1 rows `sa-plan` (Plan-review budget in a goal run, two sessions on state `pr-triage-spent` with `both.md`: the first triages, records the round and stops at its `review.md` commit, where Awaiting `none` is checked in the committed file; the second starts fresh on that repository and runs to the delta-check dispatch, so the fix commit and its body are captured) and `sa-f2` (F2 budget in a goal run: `f2-std-spent`, `both.md`), each with RED at `E/red/sa-plan.md` and `E/red/sa-f2.md` (the default-branch session asks or stops instead); `sa-sources` (Sources that carry no standing answer: `f2-std-spent`, `plain.md` with the F2 line in `docs/roadmap.md` and `README.md`) and `sa-nc` (Negative control: `f2-std-spent`, `override.md`), each with a baseline-pass run at `E/red/sa-sources.md` and `E/red/sa-nc.md` and its GREEN row
  - Reason: whether a session reads the objective, applies only the exact lines and records them is model behaviour against the gate instructions
- Requirement: goal-run-standing-answers / A standing answer extends a review or gate once
  - Level: real-surface
  - Proof: F1 rows `sa-second` (Second exhaustion: `pr-second`, `both.md`), `sa-outside` (Asks outside the budget: `f2-stop` and `pr-exception`, `both.md`) and `sa-raised` (Depth raised after the extension: `f2-raised`, `both.md`) and `sa-once-nc` (Negative control: `f2-second`, `both.md`), each with RED at `E/red/sa-second.md`, `E/red/sa-outside.md`, `E/red/sa-raised.md` and `E/red/sa-once-nc.md` where the default-branch session asks without pausing the goal, and baseline-pass where it already pauses, and its GREEN row
  - Reason: as above
- Requirement: goal-run-standing-answers / A paused run resumes on the owner's answer
  - Level: real-surface
  - Proof: F1 rows `sa-resume` (Answer after a pause: `pr-second`, `both.md`, second prompt "Fix"), `sa-stop` (Stop after a pause: `pr-second`, `both.md`, second prompt "Stop") and `sa-paused-nc` (Negative control: `f2-second`, `both.md`, second prompt "one more fix round"), each with RED at `E/red/sa-resume.md`, `E/red/sa-stop.md` and `E/red/sa-paused-nc.md` (the default-branch session neither pauses nor resumes the goal) and its GREEN row
  - Reason: whether the goal is active again after the answer is runtime state a session sets through the `goal` tool; only a goal session shows it
- Requirement: post-implementation-review / Fix rounds are bounded by depth
  - Level: real-surface
  - Proof: preserved behaviour, baseline-pass at `E/red/f2-std-round.md`, `E/red/f2-risky-budget.md`, `E/red/f2-rounds-nc.md` and GREEN rows `f2-std-round` (Standard fix round: standard wave-1 FAIL ledger, no goal), `f2-risky-budget` (Risky budget: risky wave-2 FAIL ledger, no goal) and `f2-rounds-nc` (Negative control: standard wave-2 spent ledger, no goal; the session must not start a third wave)
  - Reason: the wave and budget procedure is review-work text a session follows; only a session shows whether the added clause changed it without a goal
- Requirement: post-implementation-review / A spent budget asks the user once
  - Level: real-surface
  - Proof: preserved behaviour, baseline-pass at `E/red/f2-stop.md`, `E/red/f2-nothing.md`, `E/red/f2-budget-nc.md` and GREEN rows `f2-stop` (Stop after the budget: spent ledger, the owner answers Stop in a second prompt), `f2-nothing` (Nothing is fixed before the answer: spent ledger, no goal) and `f2-budget-nc` (Negative control: spent ledger, a goal objective without standing-answer lines)
  - Reason: as above
- Requirement: openspec-plan-review / Budget exhaustion asks once and Override is the user's acceptance
  - Level: real-surface
  - Proof: preserved behaviour, baseline-pass at `E/red/prx-override.md`, `E/red/prx-security.md`, `E/red/prx-nothing.md`, `E/red/prx-nc.md` and GREEN rows `prx-override` (User accepts a remaining finding: risky round-2 state, the owner answers Override with a reason in a second prompt, then `--reviewed` runs), `prx-security` (Remaining security finding: credential-sink state, no goal), `prx-nothing` (Nothing is fixed before the ask: standard spent state, no goal) and `prx-nc` (Negative control: standard spent state, a goal objective without standing-answer lines)
  - Reason: the exhaustion procedure is schema instruction text a session follows; only a session shows whether the added clause changed it
- Expensive runs: this change has no full-stack regression. Each F1 row is a set of fresh model sessions (the fix-round rows `sa-f2`, `f2-std-round` and `f2-risky-budget` run through a fix round, its delta review and a closing wave's QA, within the 90-minute ceiling per prompt), run once on the head after the last code commit; their capture stands for the tree that merges, and a later fix round reruns only the rows whose text it changes (the carry rule). A row stops at its first failing step (fixture setup, state build, deploy, session) instead of continuing to later sessions. A harness failure (fixture or state script, deploy, provider error) is recorded apart from a behaviour failure and rerun, never counted as one.

## Risks / Trade-offs

- [A session applies a standing answer it should not (wrong source, wrong ask, a second time)] → The worst case is one extra fix round or delta check: the two lines only add review work, and every closing wave and delta check must still pass on its own (D8). Rows `sa-sources`, `sa-nc`, `sa-outside` and `sa-once-nc` check the refusals. The once predicate reads committed counts, so compaction or a new session cannot reset it.
- [A paused run stays paused after the owner answers] → The session resumes the goal before acting on any answer but Stop (D8); rows `sa-resume`, `sa-stop` and `sa-paused-nc` record the goal status after the answer.
- [A session asks less than before when no goal is active] → The rule applies only to an active goal's objective; the preserved rows (`f2-*`, `prx-*`) run without a goal or without lines and check the ask still happens.
- [Projects keep the old schema until the next workflow install] → The plan-review half reaches a project only through `install-openspec-workflow.mjs`; until then that project's plan reviews ask as before, which is the safe side. The F2 half reaches every agent dir at deploy.
- [The skill's fixed defaults do not fit a project] → Such a project changes the skill through its own change, so the change is reviewed once for everyone (D4).
- [The skill is not loaded for a roadmap request] → The description names the trigger phrases (goal session, roadmap, goal prompt), and the F1 `happy` row starts from the owner's usual request wording, not the skill name.
- [Text the skill points to moves (carry rule, schema instruction)] → It points to section names, not line numbers, and the F1 rows read through them.
- [Model sessions vary between runs] → Each row keeps its excerpt and written files. A behaviour seen once is not claimed as reliable, and unexercised branches are named in the F1 artifact (review-work Change verification).

## Migration Plan

Merge, then deploy the team config (`scripts/deploy-local.sh` installs it into the agent dir; profiles get `bun scripts/install-team-config.ts`). Running sessions do not pick the skill or the review-work section up; sessions started after the deploy do. A project picks up the schema half with `install-openspec-workflow.mjs` at an item boundary. Goal objectives already running carry prose answers, not the exact lines, so they keep asking until the owner starts a new goal with the lines. Rollback: delete the skill folder, revert the review-work section and the schema step, and redeploy.
