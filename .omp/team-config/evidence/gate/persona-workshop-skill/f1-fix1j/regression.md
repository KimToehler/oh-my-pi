# F2 fix round 11 (tasks.md row 4.29): regression (`bun run test:team-config`)

Head: 077f6c4aa2272431f176a245de6db9cc416c21f8 (the commit of 4.29; the rerun script printed `HEAD 077f6c4aa2272431f176a245de6db9cc416c21f8 START 2026-12-22T13:59:43Z` before this row, which ran first and alone, before any session of the round)

Row: regression, design.md "Expensive runs": `bun run test:team-config` on the head. Since `f1-fix1i` (at c662301fa1) the branch changed one skill file (`references/design-tool-adapters.md`), the evidence harness and the change folder, none of them under `packages/` (`git diff --stat c662301fa1..077f6c4aa2 -- packages`: empty). Two logs, one per bun version, cwd worktree root: `regression/test-team-config-bun-1.4.5.log` (line 1 `bun 1.4.5`, line 3 `bun test v1.4.5 (a7733435c)`) and `regression/test-team-config.log` (line 1 `bun 1.5.0`, line 3 `bun test v1.5.0 (9749a871a)`).

## bun 1.4.5

Tail of `test-team-config-bun-1.4.5.log`:

```
 1288 pass
 0 fail
 1805 expect() calls
Ran 1288 tests across 17 files. [632.53s]
EXIT 0
```

## bun 1.5.0

Tail of `test-team-config.log`:

```
 1288 pass
 0 fail
 1805 expect() calls
Ran 1288 tests across 17 files. [572.32s]
EXIT 0
```

Neither log holds an `Unhandled error` line. The test count equals `f1-fix1i/regression.md` (1288).
