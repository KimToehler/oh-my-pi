# F2 fix round 4: regression (`bun run test:team-config`)

Head: 0375c4d05c8abca523145a829ab47576664f841d (the head of the round-4 reruns of row 4.20; the logs below were written by the rerun orchestrator and are read here, not re-run)

Row: regression, design.md "Expensive runs": `bun run test:team-config` on the head after the last code commit of the round. Two logs, one per bun version, cwd worktree root: `f1-fix1e/regression/test-team-config-bun-1.4.5.log` (line 1 `bun 1.4.5`, line 3 `bun test v1.4.5 (a7733435c)`) and `f1-fix1e/regression/test-team-config.log` (line 1 `bun 1.5.0`, line 3 `bun test v1.5.0 (9749a871a)`). Both run the same `bun test --timeout 120000 ...` command over the same ten test paths (line 2 of each log).

## bun 1.4.5

Tail of `test-team-config-bun-1.4.5.log`:

```

 1273 pass
 0 fail
 1790 expect() calls
Ran 1273 tests across 17 files. [466.64s]
EXIT 0
```

All 1273 tests in 17 files pass, exit 0 (`EXIT 0`). Same count as the previous round (`f1-fix1d/regression.md`: 1273 pass, 0 fail).

## bun 1.5.0

Tail of `test-team-config.log`:

```

 1083 pass
 3 fail
 3 errors
 1449 expect() calls
Ran 1086 tests across 17 files. [442.40s]
error: script "test:team-config" exited with code 1
EXIT 1
```

The suite exits 1 (`EXIT 1`): 1083 pass, 3 fail, 3 errors, 1086 tests across 17 files. The first error line of the log (line 9):

```
SyntaxError: Export named 'streamSimple' not found in module '/Users/tim/git/oh-my-pi/.worktrees/persona-workshop-skill/packages/coding-agent/src/extensibility/legacy-pi-ai-shim.ts'.
```

It appears three times (lines 9, 17 and 25), once for each of the test files `team-config/tests/qa-rule-triggers.test.ts`, `team-config/tests/instruction-guidance.test.ts` and `team-config/tests/merge-gate.test.ts`, each under "Unhandled error between tests" (1273 - 1086 = 187 fewer tests than under 1.4.5 [INFERENCE: the files fail to load, so their tests do not run]).

## Not caused by this change

The failing import is in `packages/coding-agent/src/extensibility/legacy-pi-ai-shim.ts`, a package file. From the worktree root, run by me:

```
$ git diff --stat 925f70614d3d..HEAD -- packages; echo rc=$?
rc=0
```

The diff of the branch against 925f70614d3d prints no `packages` file (empty output, rc=0): the branch changes none. The failure with bun 1.5.0 is therefore not from this change; it is pre-existing in the base and unrelated to the persona-workshop skill. [INFERENCE] The cause is bun 1.5.0 resolving the export differently for that shim; I did not investigate it.

## Observation
The suite passes under bun 1.4.5 and fails under bun 1.5.0 on a module-load error in a package this branch does not touch. The suite does not run the gate checkers under `evidence/gate/persona-workshop-skill/check/` or the fixture scripts.
