# Proposal

## Why

`team-config/agent/rules/delegation.md`, paragraph "After every editing subagent", makes the main session rerun every new test of a lane against the pre-fix source and require RED, after every lane. Where the lane's task already demands that proof (an `omp-gated` test-first task keeps its RED output at a path the task names; a `review-work` fix wave requires RED per new test), the lane has produced the RED record and the main session pays for a second revert-and-run that cannot change the verdict. Roadmap `docs/roadmap-unhobbling.md`, slice S4, removes that duplicate while keeping the checks that guard incidents that happened (subagent edits landing in the main checkout, the default branch moving).

## What Changes

- The paragraph "After every editing subagent" of `team-config/agent/rules/delegation.md` splits the RED step by what the plan task the lane carries out names:
  - a plan task that names a RED record in the lane's worktree: the main session reads that record and confirms it shows each new test failing; it does not rerun the tests on the pre-fix source;
  - a plan task that names no RED record, or whose record is missing or shows a new test passing: the main session keeps the rerun against the pre-fix source and requires RED. A record only the main session's own brief asked for, or one outside the lane's worktree, does not replace the rerun.
- `git reflog <default-branch> -3`, `git worktree list`, the main checkout's `git status --short`, the `git diff --stat` comparison with the task's file list, the evidence-location check and the `build:*` check stay after every editing lane.
- The rule's frontmatter (trigger, scope, agents, interrupt mode) does not change.

## Capabilities

### New Capabilities

- `subagent-lane-checks`: what the main session checks after an editing subagent returns, before it accepts the lane's result.

### Modified Capabilities

None.

## Impact

- `team-config/agent/rules/delegation.md` (model-read rule text, installed into agent dirs by `scripts/install-team-config.ts`).
- No runtime code, no test, no other rule or skill. Installed agent dirs keep the old paragraph until the team config is installed again.
