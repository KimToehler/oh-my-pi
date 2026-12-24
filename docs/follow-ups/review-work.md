# Follow-ups: the merge gate

- `gate-convergence.mjs` rejects `--help` and prints no usage, although task 2.1 of the change asked for help text, so its options can be found only in the workflow texts and in refusal messages. `team-config/agent/skills/review-work/scripts/gate-convergence.mjs:780`. Source: `goal-run-repeating-answers` `.omp/team-config/evidence/gate/goal-run-repeating-answers/wave-1/implementation-audit-trailer.txt`, N1
- `gate-convergence.mjs` has neither a help option nor usage output, which task 2.1 of the change promises; add a short usage text. `team-config/agent/skills/review-work/scripts/gate-convergence.mjs:780`. Source: `goal-run-repeating-answers` `.omp/team-config/evidence/gate/goal-run-repeating-answers/wave-1/strategic-risk-review-trailer.txt`, note 1
