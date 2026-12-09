#!/bin/bash
# late-stop.sh <full-gate-fixture> <run-name> <timeout>: copy the post-full-gate fixture, commit a change to the reviewed
# function in the change worktree, run the late-stop prompt there. Captures under E/f1/captures/req-phase-reads/<run-name>.
set -uo pipefail
SRC=$1 N=$2 T=$3
H=/tmp/rws-f1; WT=/Users/tim/git/oh-my-pi/.worktrees/review-work-split; DH=$(cat $H/head-dir)
C=$WT/.omp/team-config/evidence/gate/review-work-split/f1/captures/req-phase-reads/$N
P=$(mktemp -d); cp -R "$SRC" "$P/fx"; FX=$P/fx; W=$FX/.worktrees/review-add-clamp
git -C "$FX" worktree repair "$W" >/dev/null 2>&1
test "$(git -C "$W" rev-parse --show-toplevel)" = "$(cd "$W" && pwd -P)" || { echo "worktree repair failed"; exit 1; }
( cd "$W" && sed -i '' 's/if (min > max)/if (min >= max)/' src/clamp.ts && git commit -qam "fix(clamp): reject an empty range" ) || { echo "commit failed"; exit 1; }
echo "$FX" > $H/fx-$N
bash $H/run-session.sh "$DH" "$C" "$H/prompts/late-stop.txt" "$W" "$T"
echo "$N done exit $(cat $C/session.exit)"
