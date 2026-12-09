#!/bin/bash
# run-variant.sh <agent-dir-file> <fixture-kind> <prompt-name> <capture-dir> <timeout>
set -uo pipefail
H=/tmp/rws-f1; D=$(cat $1); K=$2; N=$3; C=$4; T=$5
FX=$(mktemp -d)/fx-$K; bash $H/fx-$K.sh "$FX" "$D" > /dev/null 2>&1 || { echo "fixture $K failed"; exit 1; }
bash $H/run-session.sh "$D" "$C" "$H/prompts/$N.txt" "$FX" "$T"
echo "$C exit $(cat $C/session.exit)"; rm -rf "$(dirname "$FX")"
