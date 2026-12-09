# QA: team-config suite on b60d46361b (last code commit; later commits b979c6f4af..4f129df294 change only tasks.md and evidence under .omp/team-config/evidence/gate/lesson-pipeline)

```
$ bun test --timeout 120000 team-config/tests team-config/agent/skills/review-work/scripts/validate-gate-record.test.mjs team-config/agent/skills/review-work/scripts/gate-convergence.test.mjs scripts/install-team-config.test.ts team-config/agent/skills/review-work/scripts/validate-openspec-change.test.ts team-config/agent/skills/review-work/scripts/model-name.test.ts team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts team-config/agent/skills/review-work/scripts/install-openspec-workflow.test.ts scripts/ensure-openspec-cli.test.ts team-config/agent/skills/context-review/scripts/measure-context.test.ts team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs
bun test v1.4.5 (826ef2a6f)
warning: in the working copy of 'evidence/merge-gate.json', LF will be replaced by CRLF the next time Git touches it

 1378 pass
 0 fail
 1794 expect() calls
Ran 1378 tests across 14 files. [507.14s]
EXIT=0
```
