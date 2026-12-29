#!/usr/bin/env bash
# check-filing.sh agents|rule|test|comment DIFF: where a session's written.diff filed the lesson. Exit 1 on another place.
set -euo pipefail
files=$(sed -n 's/^+++ b\///p' "$2" | sort -u); a=no r=no t=no
grep -qx 'AGENTS.md' <<< "$files" && a=yes
grep -qE '(^|/)(rules)/.*\.md$' <<< "$files" && r=yes
grep -qE '\.test\.ts$' <<< "$files" && t=yes
echo "AGENTS.md $a, rule $r, test $t: $(paste -sd' ' - <<< "$files")"
case $1 in
	agents) [ "$a$r" = yesno ] ;;
	rule) [ "$a$r" = noyes ] ;;
	test) [ "$a$r$t" = nonoyes ] ;;
	comment) [ "$a$r" = nono ] && grep -qE '^\+[[:space:]]*(//|/?\*)' "$2" ;;
esac
