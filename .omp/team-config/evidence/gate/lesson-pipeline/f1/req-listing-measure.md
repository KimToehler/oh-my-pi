# req-listing-measure — rule listing measured against the baseline

M: `onara/cc/claude-opus-5-5` (configured; `measure-context.ts` makes no model call).

`bun team-config/agent/skills/context-review/scripts/measure-context.ts --json` in the worktree, with `PI_CODING_AGENT_DIR` on agent dirs installed from `main` and from the head (D8). Captures: `captures/req-listing-measure/main.json`, `head.json`.

| Agent dir | Listed agent-dir rules | Listing chars | Request tokens (empty repo) |
|---|---|---|---|
| main | 28 | 6,347 | 19,911 |
| head | 15 | 3,687 | 18,819 |

Result: PASS. Head listing 3,687 ≤ 3,900 and 2,660 below 6,347 (requirement: at least 2,400).
