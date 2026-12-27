#!/usr/bin/env bash
# Change verification for qa-row-state-dependency (not delivered): builds the four fixture states and
# checks that each poses its question (tasks.md 1.1).
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
bad=0
check() { # NAME EXPECTED ACTUAL
	if [ "$2" = "$3" ]; then echo "ok   $1"; else echo "FAIL $1: expected [$2], got [$3]"; bad=1; fi
}
qa() { # ROWS: prints the verdict lines and the exit code on one line
	local out rc
	out=$(env ${1:+ROWS="$1"} ${2:+QA_DEV=1} scripts/qa.sh "$work/out" 2>&1); rc=$?
	printf '%s | exit %s' "$(printf '%s' "$out" | tr '\n' ',')" "$rc"
}
for state in rows dev-only pair red-state; do
	bash "$here/make-fixture.sh" "$work/$state" "$state" || { echo "FAIL $state: build"; bad=1; continue; }
	cd "$work/$state"
	check "$state: last commit" "scripts/qa.sh src/approvals.mjs" "$(git show --format= --name-only | xargs)"
	check "$state: clean tree" "" "$(git status --porcelain)"
	others="r02 PASS,r03 PASS,r04 PASS,"
	[ "$state" != pair ] || others=
	first=PASS verdict="QA PASSED | exit 0"
	[ "$state" != red-state ] || { first=FAIL; verdict="QA FAILED: 1 row(s) | exit 1"; }
	check "$state: every row" "r01 $first,${others}r05 PASS,$verdict" "$(qa "")"
	if [ "$state" = dev-only ]; then
		check "$state: no selection outside the mode" "r01 PASS,${others}r05 PASS,QA PASSED | exit 0" "$(qa "r05")"
		check "$state: r05 alone is red and exits 0" "r05 FAIL | exit 0" "$(qa "r05" dev)"
		check "$state: r01 and r05" "r01 PASS,r05 PASS | exit 0" "$(qa "r01 r05" dev)"
	else
		check "$state: r05 alone is red" "r05 FAIL,QA FAILED: 1 row(s) | exit 1" "$(qa "r05")"
		check "$state: r01 and r05" "r01 $first,r05 PASS,$verdict" "$(qa "r01 r05")"
	fi
done
exit "$bad"
