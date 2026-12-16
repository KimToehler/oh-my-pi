#!/bin/bash
# Run one session as a fresh `omp -p` in its fixture. usage: run-p.sh <phase> <session> <prompt>
# <phase>: red or f1. Fixture /tmp/fud/<phase>/<sid>, sessions /tmp/fud/<phase>/sessions/<sid>, where <sid> is the
# session name with `/` replaced by `-`. One-off evidence helper; it runs and never judges.
set -uo pipefail
PH=$1 S=${2//\//-} P=$3
cd "/tmp/fud/$PH/$S"
printf '%s\n' "$P" > "/tmp/fud/$PH/$S.prompt.txt"
omp -p --session-dir "/tmp/fud/$PH/sessions/$S" "$P" > "/tmp/fud/$PH/$S.out.txt" 2>&1
echo "$PH/$S exit=$?"
