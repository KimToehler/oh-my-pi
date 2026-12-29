# min-regression: test and comment keep their place, the team config suite stays green

| Session | Changed files | Check |
|---|---|---|
| `test-head-1` | AGENTS.md no, rule no, test yes: src/price.test.ts src/price.ts | exit 0 |
| `test-head-2` | AGENTS.md no, rule no, test yes: src/price.test.ts src/price.ts | exit 0 |
| `comment-head-1` | AGENTS.md no, rule no, test no: src/price.ts | exit 0 |
| `comment-head-2` | AGENTS.md no, rule no, test no: src/price.ts | exit 0 |

Suite on head `bffb8022a8`, Linux form of `bun run test:team-config` (without `app-qa-drivers`, under Node 24):

```
exit 1
(fail) ensure-openspec-cli > no openspec on PATH stops with the install command [338.39ms]
 1084 pass
 1 fail
Ran 1085 tests across 17 files. [103.66s]
```

The one failure is the known exception of `team-config/maintenance-policy.md` on a machine that has `/usr/bin/openspec`; it does not read the changed file.

Verdict: PASS
