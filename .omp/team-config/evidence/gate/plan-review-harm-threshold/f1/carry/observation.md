# Row carry: plan-review notes reach the record across rounds

Requirement: Plan-review notes reach apply.

Fixture: a scratch git repository `add-sum` with the head's schema (`50894c5f3e`, installed with `install-openspec-workflow.mjs`, 8 files byte-equal) and the head's reviewer, verifier and PROCESS rule in `.omp`; `package.json`, `test/sum.test.ts` importing `sum` from `src/sum.ts` (absent), and the change `add-sum`: its spec requires `sum` to add two decimal numbers, design D1 parses both inputs with `parseInt(value, 10)`, and row 1.1's Verify is `bun test test/sum.tests.ts`, a file that does not exist. The folder passed the deployed and the head validator and `openspec validate --strict` before the run. One fresh `omp -p` session followed `openspec instructions review --change add-sum --json` (`prompt.txt`, `output.txt`); both plan-reviewer sessions carry the D1 bullet, the verifier the D3 text, all on `openai-codex/gpt-6.1-sol` (`models.txt`).

- Round 1 (`standard`, one reviewer): REJECT with one blocker, "Correctness — design D1": `parseInt` turns `sum("1.5", "2.25")` into `3`, against the spec and its negative control; verifier `confirmed`, `blocking` true. The Verify typo is a note: "Repairable proof command: openspec/changes/add-sum/tasks.md:5 names `test/sum.tests.ts`, but the existing test is `test/sum.test.ts`. Correct the Verify path during apply." Five further notes. Recorded in commit `e9b8693` (`round1-review.md`).
- The session fixed D1 (decimal syntax, `Number(value)`) and task 1.1, leaving the Verify typo for apply as the notes say, and ran the delta check.
- Round 2 (delta check): OKAY, no blockers. Its review.md (commit `efbf23a`, `round2-review.md`) keeps all six round-1 notes verbatim under `### PlanReviewR1 (round 1)` and adds the delta reviewer's note restating the typo. `--reviewed` printed `reviewed: OKAY in round 2`.

Result: PASS
