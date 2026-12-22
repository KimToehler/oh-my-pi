# F2 fix round 3: regression (`bun run test:team-config`)

Head: 30fd08b03f8eda32d7a1f9a2bddcdd7a26431148 (last code commit of the round: tasks.md 4.14, `references/design-tool-adapters.md` of the skill, `check/lib.ts`, `check/happy.ts`, `check/r5.ts`, fixtures)

Row: regression, design.md "Expensive runs": the regression row is `bun run test:team-config` on the head after the last code commit of the round. Rerun under tasks.md 4.14 on the head after 4.14.

One run, cwd worktree root, command `bun run test:team-config`, started by the rerun orchestrator `/tmp/f1-fix1f.sh` (driver log `HEAD 30fd08b03f8eda32d7a1f9a2bddcdd7a26431148 START 2026-12-20T15:01:03Z`, `REGDONE 15:09:03`), log `f1-fix1d/regression/test-team-config.log`, ending with `EXIT` and the exit code.

Log tail:

```
 1273 pass
 0 fail
 1790 expect() calls
Ran 1273 tests across 17 files. [479.59s]
EXIT 0
```

Observation: all 1273 tests in 17 files pass, exit 0; same count as the run at e2722e4e2c (`f1-fix1c/regression.md`: 1273 pass, 0 fail, 457.88s). The suite does not run the gate checkers under `evidence/gate/persona-workshop-skill/check/` or the fixture scripts; the 4.14 checker changes are covered by `bun check/happy.ts --selftest` and `bun check/r5.ts --selftest` (tasks.md 4.14 Verify).
