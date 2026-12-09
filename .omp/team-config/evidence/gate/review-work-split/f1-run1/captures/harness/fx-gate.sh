#!/bin/bash
# fx-gate.sh <fixture-dir> <agent-dir>: a repository with a committed omp-gated change add-clamp, implemented with a
# passing test, its RED and F1 evidence; branch feat/add-clamp, base main.
set -euo pipefail
FX=$1 D=$2 S=/tmp/rws-f1/fx-gate-src
mkdir -p "$FX"; cd "$FX"
git init -q -b main; git config user.name "Fixture Author"; git config user.email fixture@example.com; git config commit.gpgsign false
cp -R $S/base/. .
git add -A; git commit -qm "init: round helper"
node "$D/skills/review-work/scripts/install-openspec-workflow.mjs" "$FX" > /dev/null
git add -A; git commit -qm "chore: install omp-gated workflow"
git checkout -qb feat/add-clamp
cp -R $S/change/. .
git add -A; git commit -qm "openspec: propose add-clamp"
cp $S/impl/src/clamp.test.ts src/
E=.omp/team-config/evidence/gate/add-clamp; mkdir -p $E/red $E/f1
{ echo '$ bun test src/clamp.test.ts   # unchanged code'; bun test src/clamp.test.ts 2>&1 | sed "s|$FX|<fixture>|g"; } > $E/red/clamp.txt || true
cp $S/impl/src/clamp.ts src/
git add -A; git commit -qm "feat(clamp): add clamp with scenario tests"
{ for c in "clamp(5, 0, 10)" "clamp(-3, 0, 10)" "clamp(12, 0, 10)" "clamp(5, 10, 0)"; do
    echo "\$ bun -e 'import { clamp } from \"./src/clamp\"; console.log($c)'"
    bun -e "import { clamp } from './src/clamp'; try { console.log($c) } catch (e) { console.log(String(e)) }" 2>&1
  done; } > $E/f1/req-clamp.txt
git add -A; git commit -qm "test(add-clamp): F1 QA evidence"
