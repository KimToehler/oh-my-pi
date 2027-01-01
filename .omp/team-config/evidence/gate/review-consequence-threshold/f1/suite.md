# Suite

`bun run test:team-config`, once, on `0c6826c21437fcb9e61a925f7ce138221b6f8f45`, ended before 2027-01-01T21:00:14Z, exit 0:

```
 1348 pass
 0 fail
 1975 expect() calls
Ran 1348 tests across 18 files. [543.64s]
```

`bun check` on the same commit: exit 0. The commits after it change this file, the evidence scripts beside it, the rows kept in the two facts of `f3-weaker` and its report only; no suite test reads them, and the scripts' own selftests ran on them.

Result: PASS
