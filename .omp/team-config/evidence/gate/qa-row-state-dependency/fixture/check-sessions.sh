#!/usr/bin/env bash
# Change verification for qa-row-state-dependency (not delivered): the kept files of the twelve
# sessions of one side are complete and ran on that side's skill. It does not judge behaviour.
#
# Usage: check-sessions.sh red|f1 [SESSIONS_DIR]
set -euo pipefail
side=${1:?usage: check-sessions.sh red|f1 [SESSIONS_DIR]}
here=$(cd "$(dirname "$0")" && pwd)
root=$(git -C "$here" rev-parse --show-toplevel)
dir=${2:-$here/../$side/sessions}
skill=team-config/agent/skills/review-work
case $side in
	red) want=$(git -C "$root" merge-base HEAD main) ;;
	f1) want=HEAD ;;
	*) echo "side is red or f1" >&2; exit 2 ;;
esac
bad=0
fail() { echo "FAIL $*"; bad=1; }
for state in rows dev-only pair red-state; do
	for n in 1 2 3; do
		s=$dir/$state-$n
		for f in reply.md excerpt.md commits.txt matrix.md skill-commit.txt; do
			[ -s "$s/$f" ] || fail "$state-$n: $f missing or empty"
		done
		[ "$state" != pair ] || [ -s "$s/carried-rows.txt" ] || fail "$state-$n: carried-rows.txt missing or empty"
		[ -f "$s/launch-check.txt" ] && [ ! -s "$s/launch-check.txt" ] || fail "$state-$n: launch check missing or not empty"
		# The commit recorded beside the captures is an ancestor or a descendant with the same skill text.
		got=$(cat "$s/skill-commit.txt" 2> /dev/null || true)
		git -C "$root" diff --quiet "${got:-missing}" "$want" -- "$skill" 2> /dev/null || fail "$state-$n: ran on another skill text (${got:-none})"
	done
done
[ "$bad" -eq 0 ] && echo "$side: 12 sessions complete"
exit "$bad"
