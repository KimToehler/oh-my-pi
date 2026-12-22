# F1: regression (`bun run test:team-config`)

Head: f4bd13453590236fde74e4e560e09eaf394bae39
Started: 2026-12-19T21:53:32Z; finished 2026-12-19T22:02:03.857Z (log mtime)

Row: regression, design.md "Expensive runs": this change has no full-stack regression; the regression row is `bun run test:team-config` on the head after the last code commit.

Command (cwd worktree root): `bun run test:team-config`; the log `f1/regression/test-team-config.log` starts with the `Head:` and `Started:` lines and ends with `EXIT <code>`. The script expands to:

```
$ bun test --timeout 120000 team-config/tests team-config/agent/skills/review-work/scripts/validate-gate-record.test.mjs team-config/agent/skills/review-work/scripts/gate-convergence.test.mjs scripts/install-team-config.test.ts team-config/agent/skills/review-work/scripts/validate-openspec-change.test.ts team-config/agent/skills/review-work/scripts/model-name.test.ts team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts team-config/agent/skills/review-work/scripts/install-openspec-workflow.test.ts scripts/ensure-openspec-cli.test.ts team-config/agent/skills/context-review/scripts/measure-context.test.ts team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs
```

Log tail:

```
 1273 pass
 0 fail
 1790 expect() calls
Ran 1273 tests across 17 files. [511.34s]
EXIT 0
```

Observation: all 1273 tests in 17 files pass, exit 0. The run at session head 162c9418b4100e9707bb186a7a22041fc8a98cb4 had the same count (1273 pass, 0 fail); between the two heads only checkers, the capture script and plan text changed.
