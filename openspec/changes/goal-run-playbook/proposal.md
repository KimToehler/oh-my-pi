# Proposal

## Why

Two long goal runs (weaver: 125 proof-queue jobs in 122.6 h; onara: three changes with 1.8 h to 7.5 h of final-wave time each) lost most of their time to run design, not to product work. The causes were:

- every slice planned ahead on chained branches;
- a full regression per branch plus a rerun on the default branch;
- a proof queue that kept running after its first failure, notified only on start and end, and died with the session;
- fix rounds that reran every QA row;
- no standing answers for the workflow's recurring asks.

The fixes so far live only in those two repositories' goal records and in one session's notes. The next "write me a roadmap for feature X that a goal session can work through, and give me the prompt" request would rebuild the same failures.

## What Changes

- A new team skill `goal-roadmap` (`team-config/agent/skills/goal-roadmap/SKILL.md`). It turns a feature request into two outputs and checks both against its checklist before presenting them:
  - A roadmap with a goal-mode section:
    - an observable Done-when;
    - ordered slices with dependencies, each with its acceptance and a negative control;
    - out of scope;
    - an execution protocol: resume check, one slice at a time, a WIP bound, branches from the default branch only, harness fixes on the default branch first, and fix-round economy;
    - when the project has a long verification run, the operation of its queue: detached from the session, fail-fast, a failure line the session wakes on, and a pre-flight;
    - standing answers for the recurring workflow asks, a bounded list of stop rules, and the shared resources and concurrent sessions the run competes with.
  - A short goal prompt in omp's guided-goal structure (`## Objective`, `## Success criteria`, `## Verification`, `## Boundaries`, `## Stop conditions`). It refers to the roadmap instead of copying it, states the apply authorization when slices are OpenSpec changes the goal should apply, and is started as a new session, never a resume.
- The skill reuses what the workflow already defines and does not restate it:
  - the design's `Verification plan` and its once-per-merge, fail-fast `Expensive runs` rule (`verification-plan` spec);
  - the F1 carry rule of `review-work` Phase 1 step 1;
  - the goal-continuation conditions of `opsx-propose.md`.
- `team-config/README.md` names the skill.

## Capabilities

### New Capabilities

- `goal-run-authoring`: what a roadmap and goal prompt written for an autonomous goal run must contain, and the check the authoring session runs before presenting them.

### Modified Capabilities

None. `openspec-planning-boundary` (when a goal continuation applies a change) and `verification-plan` (expensive-run cadence) keep their requirements; the skill points to them.

## Impact

- `team-config/agent/skills/goal-roadmap/SKILL.md` (new). It reaches every agent dir through `scripts/deploy-local.sh` and `scripts/install-team-config.ts`; its name and description join the always-on skill list of every session.
- `team-config/README.md`: one paragraph naming the skill.
- No code, prompt shipped in the omp binary, setting or wire format changes. A goal-mode prompt change was considered and dropped; design.md D5 gives the evidence.
