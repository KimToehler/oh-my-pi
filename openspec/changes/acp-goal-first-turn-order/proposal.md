# Proposal

## Why

A message sent right after `/goal set X` or `/guided-goal` can reach the model before the goal's own objective, when the objective carries an image that still has to be prepared. The agent then starts on the follow-up remark without knowing the goal. The change `acp-goal-command` ordered only `/compact`-like commands and later goal commands behind an objective; its final review found the ordinary message still open. Fixing that one input would leave the next one, so this change sets one rule for everything a client can send.

## What Changes

- Everything sent after a goal command waits until that command's first turn has its place in the conversation: ordinary messages, skills, extension commands and builtin commands, over ACP v1 and v2.
- Later goal commands and a Stop do not wait. Mode and configuration changes and closing a session apply at once, as before.
- A Stop drops whatever still waits. Its sender is told: a steered v1 input is answered `failed`, a v2 prompt gets the cancellation error. This also covers an ordinary v2 prompt that waited for a model switch; today it still ran after the Stop.
- If the goal's first turn does not come (mode change, unreadable image, cost cap), waiting input goes on without it and is not lost.
- An ACP v2 client that sends a builtin command such as `/compact` behind a goal command gets the reply when the command starts, no longer at once.

Not part of this change: the order of input sent before a goal command, input that does not come from the client, and `/compact` right after an ordinary message with an image.

## Capabilities

### New Capabilities

- `acp-goal-command`: created by the change `acp-goal-command` on the same branch; this change adds the order of everything sent after a goal command. Archive that change first.

### Modified Capabilities

None. The requirements of `acp-goal-command` stay valid; this change only adds to them.

## Impact

- `packages/coding-agent/src/modes/acp/`: `acp-foreground.ts` (the queue), `acp-agent.ts` (goal commands, steering, Stop), `acp-surface.ts` (host interface) and `acp-surface-v2.ts` (prompt admission). `acp-goal.ts`, `acp-surface-v1.ts`, the session and the goal controller do not change.
- No protocol message changes. Answers to input sent behind a goal command can come later than before, and can be `failed` or the cancellation error after a Stop.
- Tests in `packages/coding-agent/test/acp-v2.test.ts`. Three existing tests there wait for the reply to `/compact` before they let the image finish, and must stop doing so.
- `packages/coding-agent/CHANGELOG.md`: the unreleased line about `/goal` over ACP covers it, because the commands are not released yet.

## Follow-ups destination

`docs/follow-ups/omp.md`
