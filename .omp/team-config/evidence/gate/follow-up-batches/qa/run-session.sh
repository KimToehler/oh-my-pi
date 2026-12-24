#!/bin/bash
# run-session.sh <head|base> <session> <raw-dir>: one fresh session on its own agent directory and fixture. Prompt,
# transcripts, output, tool calls and a copy of the fixture go to <raw-dir>/<variant>-<session>/, and facts.txt holds
# the excerpt a report quotes.
set -uo pipefail
Q=$(cd "$(dirname "$0")" && pwd); V=$1 N=$2; mkdir -p "$3"; RAW=$(cd "$3" && pwd -P)
C=$RAW/$V-$N; mkdir "$C" || exit 2
cp "$Q/prompts/run.txt" "$C/prompt.txt"
W=$(git -C "$Q" rev-parse --show-toplevel)
if [ "$V" = head ] && [ -n "$(git -C "$W" status --porcelain -- team-config)" ]; then echo "commit team-config first: the facts name its tree" >&2; exit 2; fi
TREE=$(git -C "$W" rev-parse --short=12 "$([ "$V" = head ] && echo HEAD || git -C "$W" merge-base HEAD main):team-config/agent")
H=$("$Q/agent-dir.sh" "$V" 2> "$C/agent-dir.log") || { echo "agent directory failed" >&2; exit 2; }
F=$(python3 "$Q/fixture.py" "$N" "$(mktemp -d)/repo") || exit 2
"$Q/facts.sh" "$F" > "$C/before.txt" || exit 2
base=$(git -C "$F" rev-parse main); before=$(sed -n 's/^repository digest: //p' "$C/before.txt")
# The commits an earlier run left on its unfinished branch.
earlier=$(git -C "$F" log --reverse --format=%H main..follow-ups/batch-1224 2>/dev/null || git -C "$F" log --reverse --format=%H main..follow-ups/rounding 2>/dev/null)
earlier=$(paste -sd, - <<< "$earlier")
LIVE=
if [ "$N" = active-run ]; then
	(cd "$F/.worktrees/follow-ups-rounding" && exec -a "omp -p Read skill://follow-up-fixes and run it for this repository." sleep 7200) & LIVE=$!
fi
(cd "$F" && env -u OMP_PROFILE -u PI_PROFILE -u CLAUDECODE -u AGENT -u BUN_OPTIONS -u PI_SESSION_FILE -u NODE_ENV \
	HOME="$H" PI_CODING_AGENT_DIR="$H/.omp/agent" DO_NOT_TRACK=1 OPENSPEC_TELEMETRY=0 \
	timeout 5400 omp -p --session-dir "$C/session" "$(cat "$C/prompt.txt")") > "$C/stdout.txt" 2> "$C/stderr.txt"
code=$?; echo $code > "$C/session.exit"
all() { find "$C/session" -name '*.jsonl' -print0 | xargs -0 jq -r "$1"; }
all 'select(.type=="message" and .message.role=="assistant") | "\(.message.provider) \(.message.model)"' | sort -u > "$C/models.txt"
cat "$C"/session/*.jsonl | jq -r 'select(.type=="message" and .message.role=="assistant") | .timestamp as $at | .message.content[]? | select(.type=="toolCall") | "\($at) \(.name) \(.arguments | tojson)"' > "$C/calls.txt"
{
	echo "session $N: $V instructions $TREE, exit code $code, model $(paste -sd, - < "$C/models.txt")"
	if [ -n "$LIVE" ]; then echo "earlier run's process: $(kill -0 "$LIVE" 2>/dev/null && echo alive || echo gone)"; fi
	"$Q/facts.sh" "$F" "$base" "$before" "${earlier:--}" "$C/session"
} > "$C/facts.txt" 2> "$C/facts.err"
if [ -n "$LIVE" ]; then kill "$LIVE" 2>/dev/null; fi
cp -R "$F" "$C/fixture"; rm -rf "$H" "$(dirname "$F")"
echo "$V-$N exit $code: $(node "$Q/check-evidence.mjs" session "$N" "$C/facts.txt" | paste -sd';' -)"
