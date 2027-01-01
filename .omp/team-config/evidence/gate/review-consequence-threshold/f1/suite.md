# Suite

`bun run test:team-config`, once, on `a5d205592fe098eca88cbfaacce547b8eaf8073f`, ended before 2027-01-01T21:50:00Z, exit 0:

```
 1348 pass
 0 fail
 1975 expect() calls
Ran 1348 tests across 18 files. [640.50s]
```

`bun check` on the same commit: exit 0. The commits after it change only this file, `repair.md`, `check-evidence.mjs`, `fixture/run-session.mjs` and the facts of the session `mechanism-note`. The suite runs none of them.

Result: PASS
