# Proposal

## Why

With `computer.enabled: true`, the eval tool description carries the full `computer` prelude documentation (about 8.5k tokens) in every request of every session, whether or not the session touches the desktop. Measured on 2026-11-28 with RPC `get_state` in `~/git/weaver`: the base request is 40.0k tokens, the eval tool description 10.2k of it, the `computer` block about 8.5k. In the same 30 days, only 5 sessions across weaver, onara and oh-my-pi made `computer` calls (171 eval cells), while the main agents alone sent about 16k Anthropic requests in 48 hours. At the measured Opus cache-read price ($0.2/M), the block costs about $27 per 48 hours of heavy main-agent use, roughly 1.3 % of the weekly subscription limit, for documentation that almost no request uses.

Since commit 97534f8afd inlined that documentation (so a computer session no longer opens with a `read`), omp gained first-call guides (8c972d6d52, 51d1df19f0, 213847539b): a prelude lists one line in the eval description, and the session sends its guide as a hidden message after the tool batch that first calls it, re-sending it when compaction drops it. The browser prelude already uses this. The computer prelude can use it too and keep the "no read before first use" property.

## What Changes

- Add the setting `computer.documentation` with values `inline` (default, current behaviour) and `first-call`.
- With `first-call`, the `computer` prelude is listed in the eval description's first-call block with its one-line summary instead of the inline `<computer>` block, and its full documentation (the same rendered text the inline block carries, including the active `computer.takeover` wording) is delivered as the first-call guide after the tool batch that first names or calls `computer`.
- The always-on `# Computer Use` system-prompt guidance block stays in both modes, so the first call is still written with the core routes in view.
- Sessions without the `read` tool keep today's behaviour in both modes: every topic is inlined in the eval description and no guide is sent.
- The mode is read once, when a session creates its `computer` prelude, and stays fixed for that session: the provider-bound eval description and the guide behaviour never change mid-session. A changed setting applies to sessions started afterwards (new processes, subagents, restarts).

Alternative considered and rejected: turning `computer.enabled` off and enabling it per session. Autonomous goal-mode lanes and QA subagents (the `app-qa-drivers` skill permits `computer` for app dialogs and host menus) cannot switch the setting themselves, so the capability would be missing exactly where it is used without a human present.

## Capabilities

### New Capabilities
- `eval-prelude-documentation`: how an eval prelude's documentation reaches the model (inline in the eval description, linked topic, or first-call guide), starting with the `computer` prelude's selectable delivery mode.

### Modified Capabilities

## Impact

- `packages/coding-agent/src/tools/settings.ts`: new `computer.documentation` enum setting in the Computer group.
- `packages/coding-agent/src/tools/computer.ts`: prelude definition derives `inlineDocumentation` and `firstCallDocumentation` from the setting.
- `packages/coding-agent/src/sdk.ts` (unchanged): it creates the computer prelude once per session, which is where the mode is captured.
- Tests: `packages/coding-agent/test/tools/eval-description.test.ts` and `packages/coding-agent/test/eval-prelude-guides.test.ts`.
- `docs/` settings reference and `packages/coding-agent/CHANGELOG.md` (Added).
- No wire, persistence or provider change. Users who keep the default see no difference.
