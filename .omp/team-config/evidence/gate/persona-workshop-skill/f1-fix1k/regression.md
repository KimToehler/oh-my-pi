# F2 second merge of main: regression (`bun run test:team-config`)

Head: 545afc08ca2080095e069c5ff75c7bade711303e (the merge of `main` at 91635b9011 into the work branch at 1010533830aca583b92bf472f8a43a40c84351df; `regression/head.txt`, written before the run, holds `HEAD 545afc08ca2080095e069c5ff75c7bade711303e START 2026-12-22T17:15:12Z`)

Row: regression, design.md "Expensive runs": `bun run test:team-config` on the head. The merge brings `main`'s scripts and team-config changes into the tree, so this row is rerun; every other row is carried (`f1-fix1k/carried.md`). `bun install --frozen-lockfile` ran before the run ("no changes"). Two logs, one per bun version, run side by side with cwd the worktree root: `regression/test-team-config-bun-1.4.5.log` (line 1 `bun 1.4.5`, line 3 `bun test v1.4.5 (a7733435c)`) and `regression/test-team-config.log` (line 1 `bun 1.5.0`, line 3 `bun test v1.5.0 (9749a871a)`).

## bun 1.4.5

Tail of `test-team-config-bun-1.4.5.log`:

```
 1313 pass
 0 fail
 1923 expect() calls
Ran 1313 tests across 17 files. [547.52s]
EXIT 0
```

## bun 1.5.0

Tail of `test-team-config.log`:

```
 1313 pass
 0 fail
 1923 expect() calls
Ran 1313 tests across 17 files. [547.45s]
EXIT 0
```

Neither log holds an `Unhandled error` line or a `(fail)` line (grep, 0 each).

Against `f1-fix1j` (1288 tests): 25 more tests, from `main`'s changes to the suite's files (`scripts/install-team-config.test.ts`, `team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts`). [INFERENCE] The added tests come from those two files; the per-file counts were not compared.
