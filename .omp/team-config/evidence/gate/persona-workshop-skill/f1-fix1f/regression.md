# F2 fix round 5: regression (`bun run test:team-config`)

Head: c6292ddc1c7c492a69004c8041387b9adba3d247 (the head of the round-5 reruns of row 4.21; the logs below were written by the rerun orchestrator `/tmp/f1-fix1l-a.sh`, whose output starts `HEAD c6292ddc1c7c492a69004c8041387b9adba3d247 START 2026-12-21T21:56:42Z`, and are read here, not re-run)

Row: regression, design.md "Expensive runs": `bun run test:team-config` on the head after the last code commit of the round. Two logs, one per bun version, cwd worktree root: `f1-fix1f/regression/test-team-config-bun-1.4.5.log` (line 1 `bun 1.4.5`, line 3 `bun test v1.4.5 (a7733435c)`) and `f1-fix1f/regression/test-team-config.log` (line 1 `bun 1.5.0`, line 3 `bun test v1.5.0 (9749a871a)`). Both run the same `bun test --timeout 120000 ...` command (line 2 of each log).

## bun 1.4.5

Tail of `test-team-config-bun-1.4.5.log`:

```
 1273 pass
 0 fail
 1790 expect() calls
Ran 1273 tests across 17 files. [474.02s]
EXIT 0
```

All 1273 tests in 17 files pass, exit 0. Same count as the previous round (`f1-fix1e/regression.md`: 1273 pass, 0 fail).

## bun 1.5.0

Tail of `test-team-config.log`:

```
 1083 pass
 3 fail
 3 errors
 1449 expect() calls
Ran 1086 tests across 17 files. [446.23s]
error: script "test:team-config" exited with code 1
EXIT 1
```

The suite exits 1: 1083 pass, 3 fail, 3 errors. The log holds `Unhandled error between tests` three times, each with (lines 9, 17 and 25):

```
SyntaxError: Export named 'streamSimple' not found in module '/Users/tim/git/oh-my-pi/.worktrees/persona-workshop-skill/packages/coding-agent/src/extensibility/legacy-pi-ai-shim.ts'.
```

The same counts and the same error as in `f1-fix1e/regression.md`.

## Not caused by this change

The failing import is in a package file. From the worktree root:

```
$ git diff --stat 925f70614d3d..HEAD -- packages; echo rc=$?
rc=0
```

The branch changes no `packages` file, so the failure under bun 1.5.0 is pre-existing in the base. The suite does not run the gate checkers under `evidence/gate/persona-workshop-skill/check/` or the fixture scripts; their selftests are in the Verify of tasks.md 4.21.
