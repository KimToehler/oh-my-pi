# Team-config suite (task 2.1)

Ran `bun run test:team-config` once after the last code commit, with HEAD `0e2e0550ecfd8b1ad1629376d2eb2a07f0b93de6`, after `bun install --frozen-lockfile`. The worktree had no native addon build, so `packages/natives/native/pi_natives.darwin-arm64.node` (git-ignored) was cloned from the main checkout before this run; an earlier run without it failed only on four 'Failed to load pi_natives native addon' load errors. Carried to wave 1 (`58cebe0c1c`): the later commits `d08e78502e` and `58cebe0c1c` change only F1 evidence files and two tasks.md checkboxes, which no test reads.

Output (stdout and stderr, verbatim):

```text
$ bun test --timeout 120000 team-config/tests team-config/agent/skills/review-work/scripts/validate-gate-record.test.mjs team-config/agent/skills/review-work/scripts/gate-convergence.test.mjs scripts/install-team-config.test.ts team-config/agent/skills/review-work/scripts/validate-openspec-change.test.ts team-config/agent/skills/review-work/scripts/model-name.test.ts team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts team-config/agent/skills/review-work/scripts/install-openspec-workflow.test.ts scripts/ensure-openspec-cli.test.ts team-config/agent/skills/context-review/scripts/measure-context.test.ts team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs
bun test v1.4.5 (826ef2a6f)
warning: in the working copy of 'evidence/merge-gate.json', LF will be replaced by CRLF the next time Git touches it

 1372 pass
 0 fail
 1785 expect() calls
Ran 1372 tests across 13 files. [464.50s]
```
