# F2 fix round 4.30: regression (`bun run test:team-config`)

Head: fc995df6ae207bcd4a624a0d6bb03d8b611ced3b (the commit of tasks.md 4.30; `/tmp/f1-fix1p.sh` printed `HEAD fc995df6ae207bcd4a624a0d6bb03d8b611ced3b START 2026-12-22T17:46:09Z` before the run)

Row: regression, design.md "Expensive runs": `bun run test:team-config` on the head, as the fix round's full suite. Every row other than the new `r4` run `alongside` is carried (`f1-fix1l/carried.md`).

## bun 1.4.5

Tail of `test-team-config-bun-1.4.5.log`:

```
 1313 pass
 0 fail
 1923 expect() calls
Ran 1313 tests across 17 files. [933.10s]
EXIT 0
```

## bun 1.5.0

Tail of `test-team-config.log`:

```
 1313 pass
 0 fail
 1923 expect() calls
Ran 1313 tests across 17 files. [1011.46s]
EXIT 0
```

Neither log holds an `Unhandled error` line or a `(fail)` line (grep, 0 each). The count equals `f1-fix1k` (1313). The runs took longer than `f1-fix1k`'s (547 s each); another agent's VM ran on the machine at the same time.
