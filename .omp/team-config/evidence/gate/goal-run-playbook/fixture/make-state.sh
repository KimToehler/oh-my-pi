#!/usr/bin/env bash
# Change verification for goal-run-playbook (not delivered): copies fixture variant G to DIR and
# builds one named gate state there with the deployed validator and gate-convergence.mjs.
#
# Usage: make-state.sh STATE DIR [--roadmap-line]
#   plan-review states (a committed openspec/changes/demo/review.md):
#     pr-triage-spent pr-answered pr-spent-std pr-spent-security pr-spent-risky pr-second pr-exception
#   F2 states (a ledger built by gate-convergence.mjs, its last output in DIR/STATE.txt):
#     f2-std-w1 f2-risky-w2 f2-std-spent f2-stop f2-second f2-raised f2-imported f2-raised-merged f2-harness-spent
#   --roadmap-line  commit "Standing answer: F2 budget: one more fix round" into docs/roadmap.md
#                   and README.md before the gate starts
set -euo pipefail
exec bun "$(cd "$(dirname "$0")" && pwd)/make-state.ts" "$@"
