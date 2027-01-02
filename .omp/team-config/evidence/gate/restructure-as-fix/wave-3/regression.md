# F2 wave 3 row regression: the team-config suite

`env -u NODE_ENV bun run test:team-config` on `77563113c176363f78aa70be5fd425650e8f1a23`. While it ran, `3d94b5beb6e6da5664d31edc8f390ae8cb8c3a81` changed the Verify command of row 3.4 and one line of the fixture, which no test reads.

```
 1348 pass
 0 fail
 1975 expect() calls
Ran 1348 tests across 18 files. [560.75s]
exit 0
```

Verdict: PASS
