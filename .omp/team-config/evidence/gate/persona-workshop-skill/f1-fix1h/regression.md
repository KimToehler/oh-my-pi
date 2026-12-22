# F2 fix round 9 (tasks.md row 4.27): regression (`bun run test:team-config`)

Head: 3732a1b1b1d7258126e7dfc7bb53a15825c89b24 (the commit of 4.26; the rerun script printed `HEAD 3732a1b1b1d7258126e7dfc7bb53a15825c89b24 START 2026-12-22T08:18:14Z` before this row, which ran first and alone, before any session of the round)

Row: regression, design.md "Expensive runs": `bun run test:team-config` on the head. Since `f1-fix1g` (at 65f581484c) the branch changed only the skill, the evidence harness and the change folder, none of them under `packages/`. Two logs, one per bun version, cwd worktree root: `regression/test-team-config-bun-1.4.5.log` (line 1 `bun 1.4.5`, line 3 `bun test v1.4.5 (a7733435c)`) and `regression/test-team-config.log` (line 1 `bun 1.5.0`, line 3 `bun test v1.5.0 (9749a871a)`).

## bun 1.4.5

Tail of `test-team-config-bun-1.4.5.log`:

```
 1288 pass
 0 fail
 1805 expect() calls
Ran 1288 tests across 17 files. [470.00s]
EXIT 0
```

## bun 1.5.0

Tail of `test-team-config.log`:

```
 1288 pass
 0 fail
 1805 expect() calls
Ran 1288 tests across 17 files. [476.98s]
EXIT 0
```

Neither log holds an `Unhandled error` line. The test count equals `f1-fix1g/regression.md` (1288).
