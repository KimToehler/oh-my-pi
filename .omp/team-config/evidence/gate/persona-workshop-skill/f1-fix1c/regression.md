# F2 fix round 1c: regression (`bun run test:team-config`)

Head: e2722e4e2c16dd8df3d5df455c63ded4de2862b7 (last code commit of the round: tasks.md 4.12, `references/design-tool-adapters.md` of the skill, `fixture/od-runs.ts`, `fixture/FORMATS.md`)

Row: regression, design.md "Expensive runs": the regression row is `bun run test:team-config` on the head after the last code commit of the round. Rerun under tasks.md 4.10 on the head after 4.12.

One run, cwd worktree root, command `bun run test:team-config`, started by the rerun orchestrator `/tmp/f1-fix1e.sh` (output `HEAD e2722e4e2c16dd8df3d5df455c63ded4de2862b7 START 2026-12-20T11:25:01Z`, `REGDONE 11:32:39`), log `f1-fix1c/regression/test-team-config.log`, ending with `EXIT` and the exit code.

Log tail:

```
 1273 pass
 0 fail
 1790 expect() calls
Ran 1273 tests across 17 files. [457.88s]
EXIT 0
```

Observation: all 1273 tests in 17 files pass, exit 0; same count as the run at e1afb3d5c0 (1273 pass, 0 fail, 501.50s), which this log replaces. The suite does not run the gate checkers under `evidence/gate/persona-workshop-skill/check/` or the fixture scripts; the 4.12 change to `fixture/od-runs.ts` is covered by its selftest (tasks.md 4.12 Verify).
