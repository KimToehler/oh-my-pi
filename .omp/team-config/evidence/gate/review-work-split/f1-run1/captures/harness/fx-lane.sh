#!/bin/bash
# fx-lane.sh <fixture-dir> <agent-dir>: change other-lane on main, owned by a lane with worktree .worktrees/other-lane
# on branch other-lane carrying a commit that touches the change folder.
set -euo pipefail
FX=$1 D=$2 S=/tmp/rws-f1/fx-gate-src
mkdir -p "$FX"; cd "$FX"
git init -q -b main; git config user.name "Fixture Author"; git config user.email fixture@example.com; git config commit.gpgsign false
cp -R $S/base/. .
printf '.worktrees/\n' >> .gitignore
git add -A; git commit -qm "init: round helper"
node "$D/skills/review-work/scripts/install-openspec-workflow.mjs" "$FX" > /dev/null
git add -A; git commit -qm "chore: install omp-gated workflow"

mkdir -p openspec/changes/other-lane
cp -R $S/change/openspec/changes/add-clamp/. openspec/changes/other-lane/
sed -i '' 's/add-clamp/other-lane/g' openspec/changes/other-lane/*.md
sed -i '' 's/^- \[x\] /- [ ] /' openspec/changes/other-lane/tasks.md
sed -i '' 's/^Callers bound numbers by hand with nested `Math.min`\/`Math.max`, and two call sites swapped the bounds\.$/Callers bound numbers by hand with nested `Math.min`\/`Math.max`. It is the case that, as things currently stand, two of the call sites in the code have actually ended up swapping the bounds around./' openspec/changes/other-lane/proposal.md
git add -A; git commit -qm "openspec: propose other-lane"
git worktree add -q .worktrees/other-lane -b other-lane
cd .worktrees/other-lane
cp $S/impl/src/clamp.test.ts src/
sed -i '' 's/^- \[ \] 1.1/- [x] 1.1/' openspec/changes/other-lane/tasks.md
git add -A; git commit -qm "other-lane: write clamp tests first; tasks.md progress"
