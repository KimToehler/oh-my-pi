# F1 row min-regression: the rest of the team configuration still holds

- Suite, on Linux with Node 24 as `team-config/maintenance-policy.md` says: `test-team-config.txt`, head `179b8f4e6e79965e61be7c2d8e9d9d37ca2a63b6`, 1084 pass, 1 fail, exit 1.
- The one failure is "no openspec on PATH stops with the install command". The policy names it as no finding while `/usr/bin/openspec` exists, and it exists here: `/usr/bin/openspec -> ../lib/node_modules/@fission-ai/openspec/bin/openspec.js`. This change touches neither that test nor `scripts/ensure-openspec-cli.ts`.
- Not run: the app QA driver's tests, whose VM lane exists only on macOS. This change touches no file of that driver.
- `openspec validate --specs`: exit 0, `Totals: 42 passed, 0 failed (42 items)`.
- `openspec validate qa-row-state-dependency --strict`: `Change 'qa-row-state-dependency' is valid`.

Verdict: PASS
