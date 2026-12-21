# F2 fix round 4: regression (`bun run test:team-config`)

Head: 3deb6440e0eb60f7b81889b019811b85740d4877 (last commit that changes anything the suite loads; the one later commit, 11bf2ee90a, changes only `check/r5.ts`, which the suite does not run)

Row: regression, design.md "Expensive runs": the regression row is `bun run test:team-config` on the head after the last code commit of the round. Rerun under tasks.md 4.15.

Three runs at this head, cwd worktree root, each log ending with `EXIT` and the exit code:

| Log | Bun | Result |
|---|---|---|
| `f1-fix1e/regression/test-team-config.log` (rerun orchestrator `/tmp/f1-fix1g.sh`, `REGDONE 18:23:55` UTC) | `bun test v1.5.0 (9749a871a)`, the Homebrew Bun the machine was upgraded to at 18:10 UTC, after round 3 | 1083 pass, 3 fail, 3 errors, 1086 tests in 17 files, `EXIT 1` |
| `f1-fix1e/regression/test-team-config-rerun.log` (same command, run again by hand) | `bun test v1.5.0 (9749a871a)` | same: 1083 pass, 3 fail, `EXIT 1` |
| `f1-fix1e/regression/test-team-config-bun-1.4.5.log` (same command with `PATH=/tmp/bun145/bin:$PATH`, Bun from `npm pack @oven/bun-darwin-aarch64@1.4.5`) | `bun test v1.4.5 (a7733435c)`, the version of every earlier round (`f1-fix1d/regression/test-team-config.log` line 2: `bun test v1.4.5 (826ef2a6f)`, the Homebrew build) | 1273 pass, 0 fail, 1790 expect() calls, 17 files, `EXIT 0` |

The three failures under Bun 1.5.0 are "Unhandled error between tests" in `team-config/tests/qa-rule-triggers.test.ts`, `instruction-guidance.test.ts` and `merge-gate.test.ts`, each `SyntaxError: Export named 'streamSimple' not found in module '…/packages/coding-agent/src/extensibility/legacy-pi-ai-shim.ts'` (log lines 4-25); 1086 tests ran instead of 1273 [INFERENCE: the tests of the three files that failed to load]. `bun test team-config/tests/qa-rule-triggers.test.ts` alone under Bun 1.5.0 passes (88 pass, 0 fail). The branch changes none of the loaded code: `git diff --stat 925f70614d3d..3deb6440e0eb -- team-config/tests scripts package.json packages bun.lock` is empty, and between round 3's head 30fd08b03f (1273 pass under Bun 1.4.5) and this head nothing the suite loads changed.

Observation: under Bun 1.4.5 all 1273 tests pass, the same count as rounds 2 and 3. The Bun 1.5.0 failure is a module-loading difference of the new Bun on code this branch does not touch [INFERENCE: the same suite on main under Bun 1.5.0 would fail the same way; not run]. The suite does not run the gate checkers under `evidence/gate/persona-workshop-skill/check/` or the fixture scripts; the 4.15 checker changes are covered by `bun fixture/od-stub.ts --selftest`, `bun check/happy.ts --selftest` and `bun check/r5.ts --selftest` (tasks.md 4.15 Verify).
