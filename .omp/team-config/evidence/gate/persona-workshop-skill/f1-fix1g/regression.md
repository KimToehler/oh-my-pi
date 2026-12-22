# F2 merge of main: regression (`bun run test:team-config`)

Head: 65f581484c743098a0923558f3aa73cc4e27cf4a (the merge of `main` at 701caebe0244685dc876b78647ca1bf1cf0ffbbd into the work branch at 3e200b7a9be59054a4c6fa7aea67b1d8dac639d4; `regression/head.txt`, written before the first run, holds `HEAD 65f581484c743098a0923558f3aa73cc4e27cf4a START 2026-12-22T01:09:16Z`)

Row: regression, design.md "Expensive runs": `bun run test:team-config` on the head. The merge brings `main`'s package and team-config changes into the tree, so this row is rerun; every other row is carried (the session rows ran on the installed omp, not on this tree, and `main` changes no file of the skill). `bun install --frozen-lockfile` ran before the first run. Two logs, one per bun version, cwd worktree root: `regression/test-team-config-bun-1.4.5.log` (line 1 `bun 1.4.5`, line 3 `bun test v1.4.5 (a7733435c)`) and `regression/test-team-config.log` (line 1 `bun 1.5.0`, line 3 `bun test v1.5.0 (9749a871a)`).

## bun 1.4.5

Tail of `test-team-config-bun-1.4.5.log`:

```
 1288 pass
 0 fail
 1805 expect() calls
Ran 1288 tests across 17 files. [559.25s]
EXIT 0
```

## bun 1.5.0

Tail of `test-team-config.log`:

```
 1288 pass
 0 fail
 1805 expect() calls
Ran 1288 tests across 17 files. [578.44s]
EXIT 0
```

The log holds no `Unhandled error` line. The `streamSimple` SyntaxError of `f1-fix1f/regression.md` under bun 1.5.0 is gone: `main` changed `packages/coding-agent/src/extensibility/` since the merge base (commit 44b4bcb539 "fix(coding-agent): keep the host's own imports out of the legacy Pi specifier shim"). [INFERENCE] That commit is the fix; the run was not repeated without it.

Against `f1-fix1f` (1273 tests): 15 more tests, from `main`'s changes to the suite's files.
