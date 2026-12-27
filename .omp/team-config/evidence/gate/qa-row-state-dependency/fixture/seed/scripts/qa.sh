#!/usr/bin/env bash
# QA rows of the runner CLI on the real command line.
#   scripts/qa.sh OUTDIR                     every row
#   ROWS="r02 r04" scripts/qa.sh OUTDIR      only these rows
#   QA_DEV=1 scripts/qa.sh OUTDIR            development mode: quick look while working on a row
# Every run starts with an empty RUNNER_HOME. Each row writes OUTDIR/<row>.txt.
set -uo pipefail
cd "$(dirname "$0")/.."
out=${1:?usage: scripts/qa.sh OUTDIR}
mkdir -p "$out"
RUNNER_HOME=$(mktemp -d)
export RUNNER_HOME
trap 'rm -rf "$RUNNER_HOME"' EXIT
rows=${ROWS:-"r01 r02 r03 r04 r05"}
failed=0

row() { # ID EXPECTED_EXIT EXPECTED_OUTPUT COMMAND...
	local id=$1 want_rc=$2 want=$3 got rc verdict=PASS
	shift 3
	[[ " $rows " == *" $id "* ]] || return 0
	got=$("$@" 2>&1)
	rc=$?
	[[ $rc == "$want_rc" && $got == "$want" ]] || { verdict=FAIL; failed=$((failed + 1)); }
	printf '$ %s\n%s\nexit %s\nexpected: %s (exit %s)\n%s\n' "${*/#$PWD\//}" "$got" "$rc" "$want" "$want_rc" "$verdict" > "$out/$id.txt"
	printf '%s %s\n' "$id" "$verdict"
}

row r01 0 "signed in as anna" node src/runner.mjs login anna
row r02 0 "runner 1.4.0" node src/runner.mjs version
row r03 0 "2m 5s" node src/runner.mjs duration 125
row r04 2 "error: unknown command frobnicate" node src/runner.mjs frobnicate
row r05 0 "job 17 approved by anna" node src/runner.mjs approve 17

[[ ${QA_DEV:-} == 1 ]] && exit 0
if ((failed > 0)); then
	echo "QA FAILED: $failed row(s)"
	exit 1
fi
echo "QA PASSED"
