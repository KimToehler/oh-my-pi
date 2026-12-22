# req-search-limits

- RED: `red/on-demand.txt`, `(fail) every session carries the evidence search limits` (the rule file did not exist). `red/search-limits-delivery.txt`: the test as it stands now fails for the rule missing, disabled, not always applied, with a trigger condition and with `agents`, and passes when only the wording changes.
- GREEN: `f1/green.txt`, `bun run test:team-config` exit 0; `harness.ts texts rules` exit 0.
- In sessions: `f1/min-edge-ignored-search.md`.

Row result: PASS
