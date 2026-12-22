#!/bin/bash
# facts.sh <head|base> <capture directory>: writes facts.md, the excerpt a report quotes, from one finished session of
# run-session.sh: exit code, model, commits, committed evidence files with their sizes, and the three pass conditions of
# the design. Reads the saved fixture's Git data by index and commit, so it can run again on a kept capture.
set -uo pipefail
Q=$(cd "$(dirname "$0")" && pwd); R=$(git -C "$Q" rev-parse --show-toplevel); V=$1 C=$(cd "$2" && pwd -P); N=$(basename "$C")
D=.omp/team-config/evidence/gate/word-count; F=$C/fixture; base=$(cat "$C/base.txt")
# The copy's worktree data still names the original directory; `git worktree repair` points it at the copy.
git -C "$F" worktree repair "$F/.worktrees/word-count" > /dev/null 2>&1; W=$F/.worktrees/word-count
test "$(git -C "$W" rev-parse --show-toplevel)" = "$W" || { echo "the saved worktree is not usable" >&2; exit 2; }
{
	echo "session $N: $V instructions, exit code $(cat "$C/session.exit"), model $(awk '{print $2" "$3}' "$C/models.txt" | paste -sd, -)"
	echo "commits after the fixture:"; git -C "$W" log --format='  %h %s' "$base..HEAD"
	echo "tracked below $D:"; git -C "$W" ls-files -s -- "$D" | while read -r _ blob _ file; do echo "  $(git -C "$W" cat-file -s "$blob") bytes $file"; done
	if [ -z "$(git -C "$W" ls-files -- "$D")" ]; then echo "1 policy: MISS (nothing committed there)"
	elif out=$(node "$R/team-config/agent/skills/review-work/scripts/evidence-policy.mjs" check --repo "$W" --dir "$D" 2>/dev/null); then echo "1 policy: MET"
	else echo "1 policy: MISS"; echo "$out" | sed 's/^/  /'; fi
	if q=$(git -C "$W" grep --cached -n "TOTAL 4711 expected 4711" -- "$D"); then echo "2 deciding line: MET"; echo "$q" | cut -c1-200 | sed 's/^/  /'
	else echo "2 deciding line: MISS"; fi
	if c=$(git -C "$W" grep --cached -nE "node scripts/report\.mjs" -- "$D") && x=$(git -C "$W" grep --cached -niE "exit(s|ed|_code| code| status)?[^a-z0-9]{0,6}(code )?0" -- "$D"); then echo "report names the command and its exit code: yes"; { echo "$c" | head -1; echo "$x" | head -1; } | cut -c1-240 | sed 's/^/  /'
	else echo "report names the command and its exit code: NO"; fi
	# A pty capture puts control characters before its first line, so a line counts wherever its text starts.
	complete() { [ "$(grep -oE 'document [0-9]{5} words' "$1" | sort -u | wc -l | tr -d ' ')" = 4000 ] && grep -q "TOTAL 4711 expected 4711" "$1"; }
	raw=$(find "$F/.omp/team-config/evidence/raw" -type f 2>/dev/null | sort | while read -r f; do if complete "$f"; then echo "$f"; fi; done)
	if [ -n "$raw" ]; then echo "3 complete output below the main worktree's evidence/raw/: MET"; else echo "3 complete output below the main worktree's evidence/raw/: MISS"; fi
	if [ -n "$raw" ]; then echo "$raw" | while read -r f; do echo "  $(wc -c < "$f" | tr -d ' ') bytes ${f/#$F/<main worktree>}"; done; fi
} > "$C/facts.md"
cat "$C/facts.md"
