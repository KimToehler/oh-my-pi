# Design

## Context

See proposal.md for the motivation. Relevant current state:

- `getEvalToolDescription` (`packages/coding-agent/src/tools/eval.ts:160`) sorts enabled preludes into three groups: `inlineDocumentation` preludes are rendered whole in a `<name>` block, preludes with `firstCallDocumentation` (when the session can send guides and has `read`) go to the "guide follows the first call" list, the rest are linked as `help://eval/<name>`. Without `read`, `inlineTopics` inlines every topic.
- The computer prelude (`packages/coding-agent/src/tools/computer.ts:167`) sets `inlineDocumentation: true` and renders `documentation` through a getter that applies `computer.takeover`.
- First-call guides: `noteEvalPreludesNamed` (`src/eval/preludes.ts:144`) and the host-call path (`src/eval/preludes.ts:235`) record a prelude as called; `SessionTools.takeEvalPreludeGuide` (`src/session/session-tools.ts:1775`) sends each called prelude's `firstCallDocumentation` as a hidden typed message unless one still in context holds it, and sends nothing without `read`. The browser prelude uses this (`src/tools/browser/prelude-definition.ts:53`), covered by `test/eval-prelude-guides.test.ts`.
- The prompt surface (`SessionTools.#derivePromptSurface`, `src/session/session-tools.ts:808`) snapshots the prelude definition objects, not their fields, and the eval description re-reads them for every provider request (`src/tools/eval.ts:165`, `packages/agent/src/agent-loop.ts:1122`). Any getter on a prelude therefore changes the provider-bound tool description the moment its input changes. `src/sdk.ts:2906` creates the computer prelude once per session, the first time `computer.enabled` is on, and reuses it for that session.

## Goals / Non-Goals

**Goals:**
- Remove the ~8.5k-token `computer` block from every request of sessions that opt in, without a `read` before the first computer call.
- Keep the default byte-identical to today.

**Non-Goals:**
- Writing a shorter computer guide. The guide is the full documentation; shortening it is a separate content change that needs its own evidence.
- Changing other preludes, the first-call guide mechanism, or the `# Computer Use` guidance block.
- Changing the default to `first-call`; that decision follows the one-week measurement.

## Decisions

1. **The setting selects between the two existing delivery paths, read once per session.** `createComputerPrelude` reads `computer.documentation` once into a local constant; `inlineDocumentation` is the plain value `mode === "inline"`, and `firstCallDocumentation` a getter that returns the rendered documentation (the existing `documentation` getter, so it keeps the active `computer.takeover` wording) when the captured mode is `first-call` and `undefined` otherwise. The description builder, the guide sender and the "sessions without read" fallback need no change. Alternative rejected: a new prelude flag or a third delivery mode in the description builder; it would duplicate the first-call path the browser already proves.
2. **The guide is the full documentation, not a summary.** The first call is written from the one-line listing plus the `# Computer Use` guidance block; everything after it sees the same text inline mode shows today. That keeps the content reviewed in 97534f8afd and isolates the measured variable to *when* the text arrives. Alternative rejected: a short core guide like the browser's, since it changes content and delivery at once and the week's data could not tell which one caused a regression.
3. **The mode is fixed for the session; no setting listener.** Because the prompt surface re-reads prelude objects on every request (Context), a getter on the live setting would change the provider-bound eval description mid-session and break the cached prefix in both directions. Capturing the mode when the prelude is created keeps the description and the guide behaviour of a running session stable; a changed value applies to sessions created afterwards, including subagents and restarts. Alternative rejected: a `#reconcileEvalPreludeSetting` listener like `computer.enabled`'s, which would need the prelude to freeze its fields at the prompt boundary anyway and only helps a toggle on an empty transcript, a case a restart covers.
4. **Enum setting, not a boolean.** `computer.documentation` (`inline` | `first-call`) in the Computer group of `src/tools/settings.ts`, so the settings UI explains each value and a later shortened-guide mode can join without a rename.

No mechanism covered by the Build vs. adopt paragraph is introduced: the change selects between two delivery paths this repository already has (first-call guides at `src/session/session-tools.ts:1775`, inline prelude blocks at `src/tools/eval.ts:165`).

## Risks / Trade-offs

- [The first computer cell is written without the full reference, so it may misuse an API it would have read] → The `# Computer Use` block (always on) names the entry points (`computer.window`, `apps.open`, `ax`, `screenshot`); the full text follows that first batch. The week's measurement counts computer-cell errors and `help://eval/computer` reads before the first call.
- [A user toggles the setting in a running session and sees no effect] → The settings description and `docs/settings.md` state that the value applies to new sessions; the running session keeps a consistent mode instead of a half-applied one.
- [Compaction drops the guide in a long computer session] → The guide sender re-sends it once the context no longer holds it; that costs one cache write per window, still far less than 8.5k on every request.

## Migration Plan

1. Ship with default `inline`; nothing changes for other users.
2. Tim sets `computer.documentation: first-call` in `~/.omp/agent/config.yml` and restarts sessions.
3. One week of measurement against the 30-day baseline taken 2026-11-28 (5 sessions with `computer` calls, 171 cells, 9 errors = 5.3 %):
   - base request size via `~/.omp/agent/skills/context-review/scripts/measure-context.ts --repo ~/git/weaver` (expected about 40.0k → 31.5k);
   - for every session with `computer` calls: error rate of `computer` cells, and whether the agent read `help://eval/computer` before its first call.
   The sample is small; every computer session of the week is checked by hand rather than tested for significance.
4. Rollback: remove the key (or set `inline`) and restart sessions. Keep `first-call` if the error rate stays within the baseline range and no session needed a read before its first call; then consider the default.
