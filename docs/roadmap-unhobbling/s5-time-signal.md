# S5 Time signal

Question: add a per-message `elapsed Ns / budget Ns` line (Opus 5.5 guide, "Time signals for multiagent
harnesses") to goal mode and to `task` subagents?

## Inputs

- Code at main `879eb2dc55`.
- Syncs: the last 5 upstream merges on main: `20c134a677` (2026-12-11), `e46186d134` (12-10), `60d28708a6`
  (12-09), `70bae81fec` (12-08), `48b9f0f804` (12-07).
- Conflicted files per sync: `git merge-tree --write-tree --name-only --no-messages <merge>^1 <merge>^2`.
- Upstream churn per sync: `git rev-list --count <merge>^1..<merge>^2 -- <file>`.

## What exists today

- Goal mode already sends elapsed time on every request: `goal-mode-context` (built in
  `AgentSession#buildGoalModeMessage`) renders `goal-mode-active.md`, which carries `Time used: N seconds`, and
  each continuation (`goal-continuation.md`) repeats it. A goal has a token budget only; there is no time budget,
  so the `/ budget Ns` half is missing.
- `task` subagents get no time line. Their only pacing signal is the request budget
  (`task.softRequestBudget`, wrap-up notice in `task/executor.ts`).

## Touched files and sync cost

|Part|Files an implementation touches|Syncs with a conflict on them (of 5)|Upstream commits on them (5 syncs)|
|---|---|---|---|
|Goal time budget|`goals/{state,runtime,host-controller}.ts`, `goals/tools/goal-tool.ts`, `prompts/goals/{goal-mode-active,goal-continuation,goal-budget-limit}.md`|0|1|
|Subagent time line|`task/executor.ts` (budget and start time per run), `session/agent-session.ts` (per-request context message, as goal mode)|3 (`executor.ts`: `e46186d134`, `70bae81fec`, `48b9f0f804`); 3 (`agent-session.ts`: `20c134a677`, `60d28708a6`, `48b9f0f804`)|38 (`executor.ts`), 59 (`agent-session.ts`)|

All paths under `packages/coding-agent/src/`. The fork already diverges from upstream in `goals/settings.ts`
and `goals/tools/goal-tool.ts` (4 files, +957/-88 under `goals/` and `prompts/goals/`), and by +1118/-177 lines
in `executor.ts` plus `agent-session.ts`; both of the latter conflicted in 3 of the last 5 syncs already.

## Options

1. Goal time budget only: an optional `time_budget` on `goal create`, rendered as `Time used: N of M seconds`
   in the existing per-request context. Sync cost: 0 conflicts in 5 syncs on those files.
2. Goal time budget plus a subagent time line: option 1 plus an elapsed/budget line per subagent request.
   Adds edits to the two files that conflicted in 3 of the last 5 syncs each.
3. Nothing in the fork; keep it for an upstream PR once Tim reopens upstream contributions.

Decision: adopt (option 1, goal time budget only: Tim chose it on 2026-12-11; its touched files had 0 conflicts in the last 5 syncs, and implementing it is not an S1-S7 slice)
