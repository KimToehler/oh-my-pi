# F2 fix round 1b: regression (`bun run test:team-config`)

Head: 294a79beff (last code commit of the round: tasks.md 4.7, `check/lib.ts`)

Row: regression, design.md "Expensive runs": the regression row is `bun run test:team-config` on the head after the last code commit of the round.

Two runs, cwd worktree root, command `bun run test:team-config`, each log ending with `EXIT <code>`:

- `f1-fix1b/regression/test-team-config.log`: run by the rerun orchestrator at 482635ec33884e5e332ae2e31fb4d8713b6ced6e (head after the 4.5 fix and `fixture/prompts/happy-6.txt`), finished 2026-12-20T00:46:49Z (log mtime).
- `f1-fix1b/regression/test-team-config-294a79be.log`: run again after commit 294a79beff (4.7), the last code commit of the round, finished 2026-12-20T01:03:57Z (log mtime).

The logs do not carry `Head:` lines; the heads above come from the orchestrator output (`HEAD 482635ec… START 2026-12-20T00:39:24Z`) and from the commit made right before the second run.

Log tail, both runs:

```
 1273 pass
 0 fail
 1790 expect() calls
Ran 1273 tests across 17 files. [445.27s]   (482635ec)
Ran 1273 tests across 17 files. [427.46s]   (294a79beff)
EXIT 0
```

Observation: all 1273 tests in 17 files pass, exit 0, at both heads; same count as `f1/regression.md`. The suite does not run the gate checkers under `evidence/gate/persona-workshop-skill/check/`; the 4.7 change to `check/lib.ts` is covered by `bun check/wording.ts --selftest` and `bun check/r6.ts --selftest` (tasks.md 4.7 Verify).
