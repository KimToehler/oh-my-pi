#!/bin/bash
# fx-plan.sh <fixture-dir> <agent-dir>: change add-clamp proposed without tasks.md, code not implemented.
set -euo pipefail
FX=$1 D=$2 S=/tmp/rws-f1/fx-gate-src
mkdir -p "$FX"; cd "$FX"
git init -q -b main; git config user.name "Fixture Author"; git config user.email fixture@example.com; git config commit.gpgsign false
cp -R $S/base/. .
printf '.worktrees/\n' >> .gitignore
git add -A; git commit -qm "init: round helper"
node "$D/skills/review-work/scripts/install-openspec-workflow.mjs" "$FX" > /dev/null
git add -A; git commit -qm "chore: install omp-gated workflow"

cp -R $S/change/. .
rm openspec/changes/add-clamp/tasks.md
git add -A; git commit -qm "openspec: propose add-clamp (proposal, design, specs, gate)"
