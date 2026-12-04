# Proposal

## Why

Two long goal runs (weaver: 125 proof-queue jobs in 122.6 h; onara: three changes with 1.8 h to 7.5 h of final-wave time each) lost most of their time to run design, not to product work. The causes were:

- every slice planned ahead on chained branches;
- a full regression per branch plus a rerun on the default branch;
- a proof queue that kept running after its first failure, notified only on start and end, and died with the session;
- fix rounds that reran every QA row;
- workflow asks that nobody was present to answer.

The owner of both runs wrote standing answers into the goal objective ("an exhausted review budget is fixed inside the reviewed scope, never overridden"). The workflow does not honour them: `review-work` and the plan-review instruction put every exhausted budget to the user and do nothing until the user answers, so an unattended run either stops at the first exhausted budget or proceeds against the gate's contract.

The fixes so far live only in those two repositories' goal records and in one session's notes. The next "write me a roadmap for feature X that a goal session can work through, and give me the prompt" request would rebuild the same failures.

## What Changes

- A new team skill `goal-roadmap` (`team-config/agent/skills/goal-roadmap/SKILL.md`). It turns a feature request into two outputs and checks both against its checklist before presenting them:
  - A roadmap with a goal-mode section:
    - an observable Done-when;
    - ordered slices with dependencies, each with its acceptance and a negative control;
    - out of scope;
    - an execution protocol: resume check, one slice at a time, a WIP bound, branches from the default branch only, harness fixes on the default branch first, and fix-round economy;
    - when the project has a long verification run, the operation of its queue: detached from the session, fail-fast, a failure line the session wakes on, and a pre-flight;
    - which workflow asks the standing answers cover and that every other ask pauses the goal, a bounded list of stop rules, and the shared resources and concurrent sessions the run competes with.
  - A short goal prompt in omp's guided-goal structure (`## Objective`, `## Success criteria`, `## Verification`, `## Boundaries`, `## Stop conditions`). It refers to the roadmap instead of copying it, states the apply authorization when slices are OpenSpec changes the goal should apply, carries the standing-answer lines under `## Boundaries`, and is started as a new session, never a resume.
- Standing answers become a gate rule. A standing answer is a line under `## Boundaries` of the goal objective the owner set, in one of two exact forms:
  - `Standing answer: plan-review budget: Fix` answers the plan-review exhaustion ask with Fix;
  - `Standing answer: F2 budget: one more fix round` answers the F2 budget ask with one more fix round.

  Each extends one plan review or one F2 gate of a change once. It never answers Override, freeze, keep, re-plan or Stop, a `gate-convergence` STOP, an exception, scope or consultation ask, or a second exhaustion. Those pause the goal and go to the owner, and the session resumes the goal after any answer but Stop. "Once" is read from the counts the gate already takes, so it survives compaction and a new session. `review-work` gets a section that defines the rule and applies it at the F2 budget ask, and the `omp-gated` plan-review instruction applies it at the exhaustion ask.
- The skill reuses what the workflow already defines and does not restate it:
  - the design's `Verification plan` and its once-per-merge, fail-fast `Expensive runs` rule (`verification-plan` spec);
  - the F1 carry rule of `review-work` Phase 1 step 1;
  - the goal-continuation conditions of `opsx-propose.md`.
- `team-config/README.md` names the skill.

## Capabilities

### New Capabilities

- `goal-run-authoring`: what a roadmap and goal prompt written for an autonomous goal run must contain, and the check the authoring session runs before presenting them.
- `goal-run-standing-answers`: where a standing answer comes from, which two budget asks it answers, and that it extends a review or gate once.

### Modified Capabilities

- `post-implementation-review`: the F2 budget ask is answered by a goal's standing answer in place of a live question (requirements "Fix rounds are bounded by depth" and "A spent budget asks the user once").
- `openspec-plan-review`: the plan-review exhaustion ask is answered by a standing answer Fix (requirement "Budget exhaustion asks once and Override is the user's acceptance").

`openspec-planning-boundary` (when a goal continuation applies a change) and `verification-plan` (expensive-run cadence) keep their requirements; the skill points to them.

## Impact

- `team-config/agent/skills/goal-roadmap/SKILL.md` (new). It reaches every agent dir through `scripts/deploy-local.sh` and `scripts/install-team-config.ts`; its name and description join the always-on skill list of every session.
- `team-config/agent/skills/review-work/SKILL.md`: a new section `Standing answers in a goal run`, and the F2 budget ask (Fix waves step 3a) applies it.
- `team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml`: the review instruction's exhaustion step (step 6) and its budget-spent branch apply it. Projects pick the schema up through `install-openspec-workflow.mjs`.
- `team-config/README.md`: one paragraph naming the skill.
- No code, validator, ledger event, prompt shipped in the omp binary, setting or wire format changes. A goal-mode prompt change was considered and dropped; design.md D5 gives the evidence.
