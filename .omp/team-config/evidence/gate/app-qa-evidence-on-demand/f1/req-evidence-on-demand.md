# req-evidence-on-demand

- RED: `red/on-demand.txt`, `(fail) app-qa-evidence is listed and has no trigger` on the unchanged rule (it still had conditions).
- GREEN: `f1/green.txt`, `bun run test:team-config` exit 0 (1227 pass, 0 fail) with the listing-budget test; `harness.ts texts rules` exit 0.
- In sessions: no rule load in any of the seven F1 captures.

Row result: PASS
