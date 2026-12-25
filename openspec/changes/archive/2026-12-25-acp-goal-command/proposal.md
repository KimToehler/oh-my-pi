# Proposal

## Why

An ACP client that sends `/goal ship X` or `/guided-goal` gets `Goal mode is not available in this mode.`, although the ACP host has a working goal mode behind the `goal` session mode. Clients that show slash commands but no mode picker, or whose users know `/goal` from the terminal and from RPC, cannot start, inspect, budget or drop a goal at all.

## What Changes

- `/goal` works in ACP sessions with the forms it has over RPC: `<objective>`, `set <objective>`, `show`, `pause`, `resume`, `drop`, `budget <N|off>`. The commands act on the same goal as the `goal` session mode, and the reported mode follows them.
- `/goal <objective>` and `/goal set <objective>` run the objective as the goal's first turn inside the prompt that carried the command. `/goal resume` continues the goal inside its own prompt, as does a `/goal budget` that lifts a reached limit, unless automatic continuation is turned off for ACP.
- `/goal pause` also leaves the Goal mode, so the next ordinary message does not resume the goal. Stop keeps its present meaning: the goal pauses, Goal stays selected, the next ordinary message resumes it.
- `/guided-goal [idea]` starts the interview over ACP. It shares the availability flag with `/goal`, so the two are offered together.
- A Stop, a mode change or a session change that overtakes a goal command wins over it, as it does over an ordinary goal prompt.
- ACP lists both commands in `available_commands_update` when the session offers the Goal mode, and not otherwise.

Not part of this change: `/loop` over ACP, structured goal requests or goal state on the ACP wire, and changes in ACP clients.

## Capabilities

### New Capabilities

- `acp-goal-command`: how `/goal` and `/guided-goal` behave in an ACP session: what each form does, which prompt the work runs in, how the commands relate to the session mode, and who wins when a Stop or a mode change overlaps.

### Modified Capabilities

None. No existing spec covers ACP goal mode.

## Impact

- `packages/coding-agent/src/modes/acp/acp-goal.ts` (the goal actor gets a command entry) and `packages/coding-agent/src/modes/acp/acp-agent.ts` (slash-command runtime, prompt and steer dispatch, command list). The two surface files `acp-surface-v1.ts` and `acp-surface-v2.ts` and the host interface in `acp-surface.ts` pass along the mode generation a prompt arrived with.
- `packages/coding-agent/src/session/agent-session.ts` and `agent-session-types.ts`: `prompt()` accepts an optional `canSubmit` check, asked once attachments are prepared. Callers that do not pass it see no change.
- `packages/coding-agent/src/goals/host-controller.ts` and the slash-command handlers are used as they are. RPC and the terminal UI do not change.
- ACP v1 and v2 clients see two more entries in the command list and new replies to two commands that failed before. The v1 golden fixtures change by those entries.
- `packages/` is upstream code in this fork, so the logic stays inside the two ACP files; the rest are the few lines named above, the tests with `packages/coding-agent/test/acp-test-harness.ts`, and the changelog.

## Follow-ups destination

`docs/follow-ups/omp.md`
