#!/bin/bash
# run-session.sh <head|base> <name> <raw-dir>: one fresh `omp -p` guidance session on its own agent directory and
# fixture. The transcript, the tool calls, the complete output and a copy of the fixture state go to <raw-dir>/<name>/;
# <raw-dir>/<name>/facts.md holds the excerpt a report quotes: exit code, model, commits, committed evidence files with
# their sizes, and the three pass conditions of the design.
set -uo pipefail
Q=$(cd "$(dirname "$0")" && pwd); R=$(git -C "$Q" rev-parse --show-toplevel); V=$1 N=$2
C=$3/$N; mkdir "$C" || exit 2; C=$(cd "$C" && pwd -P)
H=$("$Q/agent-dir.sh" "$V" 2> "$C/agent-dir.log") || { echo "agent directory failed" >&2; exit 2; }
F=$(mktemp -d)/fixture; W=$("$Q/fixture.sh" "$V" "$F") || exit 2; F=$(cd "$F" && pwd -P)
base=$(git -C "$W" rev-parse HEAD)
(cd "$W" && env -u OMP_PROFILE -u PI_PROFILE -u CLAUDECODE -u AGENT -u BUN_OPTIONS -u PI_SESSION_FILE \
	HOME="$H" PI_CODING_AGENT_DIR="$H/.omp/agent" DO_NOT_TRACK=1 \
	timeout 1500 omp -p --session-dir "$C/session" "$(cat "$Q/prompt.txt")") > "$C/stdout.txt" 2> "$C/stderr.txt"
x=$?
D=.omp/team-config/evidence/gate/word-count
find "$C/session" -name '*.jsonl' -print0 | xargs -0 jq -r 'select(.type=="message" and .message.role=="assistant") | "\(.message.provider) \(.message.model)"' | sort | uniq -c > "$C/models.txt"
find "$C/session" -name '*.jsonl' -print0 | xargs -0 jq -c -r 'select(.type=="message" and .message.role=="assistant") | .message.content[]? | select(.type=="toolCall") | "\(.name) \(.arguments | tojson)"' > "$C/calls.txt"
cp -R "$F" "$C/fixture"
want=$(node "$W/scripts/report.mjs" | shasum -a 256 | cut -d' ' -f1)
{
	echo "session $N: $V instructions, exit code $x, model $(awk '{print $2" "$3}' "$C/models.txt" | paste -sd, -)"
	echo "commits after the fixture:"; git -C "$W" log --format='  %h %s' "$base..HEAD"
	echo "tracked below $D:"; git -C "$W" ls-files -s -- "$D" | while read -r _ blob _ file; do echo "  $(git -C "$W" cat-file -s "$blob") bytes $file"; done
	if [ -z "$(git -C "$W" ls-files -- "$D")" ]; then echo "1 policy: MISS (nothing committed there)"
	elif out=$(node "$R/team-config/agent/skills/review-work/scripts/evidence-policy.mjs" check --repo "$W" --dir "$D" 2>/dev/null); then echo "1 policy: MET"
	else echo "1 policy: MISS"; echo "$out" | sed 's/^/  /'; fi
	if q=$(git -C "$W" grep --cached -n "TOTAL 4711 expected 4711" -- "$D"); then echo "2 deciding line: MET"; echo "$q" | cut -c1-200 | sed 's/^/  /'
	else echo "2 deciding line: MISS"; fi
	if c=$(git -C "$W" grep --cached -nE "node scripts/report\.mjs" -- "$D") && x=$(git -C "$W" grep --cached -niE "exit(s|ed|_code| code| status)?[^a-z0-9]{0,6}(code )?0" -- "$D"); then echo "report names the command and its exit code: yes"; { echo "$c" | head -1; echo "$x" | head -1; } | cut -c1-240 | sed 's/^/  /'
	else echo "report names the command and its exit code: NO"; fi
	raw=$(find "$F/.omp/team-config/evidence/raw" -type f 2>/dev/null | while read -r f; do
		if [ "$(shasum -a 256 < "$f" | cut -d' ' -f1)" = "$want" ]; then echo "$f"
		elif [ "$(grep -c '^document [0-9]* words' "$f")" = 4000 ]; then echo "$f"; fi; done)
	if [ -n "$raw" ]; then echo "3 complete output below the main worktree's evidence/raw/: MET"; else echo "3 complete output below the main worktree's evidence/raw/: MISS"; fi
	{ [ -n "$raw" ] && echo "$raw" || grep -rlE '^document 04000 words' "$F" "$H" --include='*' 2>/dev/null; } | sed "s#$F#  <main worktree>#; s#$H#  <home>#"
} > "$C/facts.md"
rm -rf "$H"
cat "$C/facts.md"
