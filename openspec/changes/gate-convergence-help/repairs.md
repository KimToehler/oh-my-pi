# Repairs

## 2.1

- Reviewed: `for f in min-happy min-edge min-regression requirement-no-change requirement-coverage; do test -s .omp/team-config/evidence/gate/gate-convergence-help/f1/$f.txt || exit 1; done`
- Now: `node .omp/team-config/evidence/gate/gate-convergence-help/f1.mjs check`
- Reason: The reviewed command accepts any non-empty capture, so a failed row passes (review.md, Notes). The repair requires in each capture its own row name, the result PASS, which the runner writes only when every assertion of the row held, and the digests of the script and the runner in the tree.
- Fails without the work: `.omp/team-config/evidence/gate/gate-convergence-help/red/repair-2.1-without-work.txt`
