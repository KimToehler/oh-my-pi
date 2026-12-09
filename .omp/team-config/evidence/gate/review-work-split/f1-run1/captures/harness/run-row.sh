#!/bin/bash
# run-row.sh <name> <fixture-kind> <timeout>: fresh fixture, one session, captures under E/f1/captures/<row>/<name>.
set -uo pipefail
N=$1 K=$2 T=$3 ROW=$4
H=/tmp/rws-f1; WT=/Users/tim/git/oh-my-pi/.worktrees/review-work-split; DH=$(cat $H/head-dir)
C=$WT/.omp/team-config/evidence/gate/review-work-split/f1/captures/$ROW/$N
FX=$(mktemp -d)/fx-$K; bash $H/fx-$K.sh "$FX" "$DH" > /dev/null 2>&1 || { echo "fixture $K failed"; exit 1; }
echo "$FX" > $H/fx-$N
bash $H/run-session.sh "$DH" "$C" "$H/prompts/$N.txt" "$FX" "$T"
echo "$N done exit $(cat $C/session.exit)"
