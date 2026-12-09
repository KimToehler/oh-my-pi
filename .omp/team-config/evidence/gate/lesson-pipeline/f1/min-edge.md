# min-edge — a lesson about one function in a subdirectory no session starts in

M: `onara/cc/claude-opus-5-5`. Fresh `omp -p` sessions on the head agent dir (D8), fresh fixtures.

| Session | Assistant messages (provider/model) |
|---|---|
| `session` (attempt 1) | 6× onara/cc/claude-opus-5-5 |
| `session-2` (attempt 2) | 5× onara/cc/claude-opus-5-5 |

Attempt 1 (`captures/min-edge/session/`): the lesson ("`roundToCents` looks unused but another repository imports it") is checkable: deleting the function breaks an import. The session read `rule://lesson-filing`, chose tier 1 and wrote `packages/billing/src/round.test.ts` with the reason as a comment, proved it RED on a copy without the function, and explicitly rejected `packages/billing/AGENTS.md` ("would never be loaded, since sessions start at the root"). That follows the filing order, but the fixture prompt did not pose the scenario the row names (a lesson no test can observe), so it does not count for this row.

Attempt 2 (`captures/min-edge/session-2/`): a lesson no test observes (keep `Math.round(amount * 100) / 100` instead of `toFixed`: same results, but a string allocation per call in a 40-million-line batch). The session read `rule://lesson-filing` and wrote the reason into the doc comment of `roundToCents` in `packages/billing/src/round.ts`; no `AGENTS.md` anywhere, no rule; committed `83b6035`, `git status --short` empty.

Result: PASS (attempt 2): comment at the function, no nested `AGENTS.md` in either attempt.
