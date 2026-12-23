# Repairs

## 3.1

- Reviewed: `bash -c 'for f in min-happy min-edge min-regression limit req-config req-start req-build-orphan req-build-end; do grep -qx "Verdict: PASS" .omp/team-config/evidence/gate/vm-up-guards/f1/$f.md || exit 1; done'`
- Now: `node .omp/team-config/evidence/gate/vm-up-guards/f1/check-f1.mjs --self-test`
- Reason: plan-review notes. The reviewed command looks for one line per report, so it passes on eight reports that hold a verdict and no observation, and nothing checked the two sentences of `SKILL.md`. The command now requires each row's observations, taken with the `qa.mjs` of the tree it runs in, and those sentences, and shows that every expected observation is refused when it is missing.
- Fails without the work: `.omp/team-config/evidence/gate/vm-up-guards/red/f1-verify.txt`
