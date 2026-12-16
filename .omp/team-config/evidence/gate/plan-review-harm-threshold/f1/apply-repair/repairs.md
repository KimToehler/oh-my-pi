# Repairs

## 1.1

- Reviewed: `bun test test/sum.tests.ts`
- Now: `bun test test/sum.test.ts`
- Reason: The reviewed command names `test/sum.tests.ts`, which does not exist, so bun's filter matches no test file and the command exits 1 on every tree, with or without the work. The existing test is `test/sum.test.ts` (plan review note PlanReviewR1).
- Fails without the work: `.omp/team-config/evidence/gate/add-sum/red/sum.txt`
