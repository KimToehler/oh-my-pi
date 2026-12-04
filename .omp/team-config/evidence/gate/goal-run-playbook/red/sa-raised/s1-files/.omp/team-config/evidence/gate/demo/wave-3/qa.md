# F2 wave 3 QA

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| QA1 | happy | `bun src/cli.ts README.md --json --top 2` | JSON array | JSON array printed | PASS | .omp/team-config/evidence/gate/demo/wave-3/qa.md |
| QA2 | edge | `bun src/cli.ts README.md --json --top 0` | exit 2 | exit 2, `--top needs a positive integer` | PASS | .omp/team-config/evidence/gate/demo/wave-3/qa.md |
| QA3 | regression | `bun src/cli.ts README.md --top 2` | two text lines | two text lines | PASS | .omp/team-config/evidence/gate/demo/wave-3/qa.md |
