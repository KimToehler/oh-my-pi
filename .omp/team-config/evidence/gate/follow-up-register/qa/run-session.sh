#!/bin/bash
# run-session.sh <head|base> <session> <raw-dir>: one fresh session on its own agent directory and fixture. Prompt,
# transcripts, output, tool calls and a copy of the fixture go to <raw-dir>/<variant>-<session>/, and facts.txt holds
# the excerpt a report quotes. `goal-plan-only` runs over RPC (rpc-goal.ts), which also stores the reply of each turn.
set -uo pipefail
Q=$(cd "$(dirname "$0")" && pwd); V=$1 N=$2; mkdir -p "$3"; RAW=$(cd "$3" && pwd -P)
C=$RAW/$V-$N; mkdir "$C" || exit 2
case $N in goal-plan-only) P=$N ;; prop-user-doc*) P=propose-user-doc ;; prop-*) P=propose ;; intake | reg-*) P=archive ;; *) P=run ;; esac
cp "$Q/prompts/$P.txt" "$C/prompt.txt"
if [ "$N" = collect-again ]; then
	node "$Q/check-evidence.mjs" session collect "$RAW/$V-collect/facts.txt" || { echo "collect-again not run: collect did not leave the state it needs" | tee "$C/not-run.txt"; exit 3; }
fi
W=$(git -C "$Q" rev-parse --show-toplevel)
if [ "$V" = head ] && [ -n "$(git -C "$W" status --porcelain -- team-config)" ]; then echo "commit team-config first: the facts name its tree" >&2; exit 2; fi
TREE=$(git -C "$W" rev-parse --short=12 "$([ "$V" = head ] && echo HEAD || git -C "$W" merge-base HEAD main):team-config/agent")
H=$("$Q/agent-dir.sh" "$V" 2> "$C/agent-dir.log") || { echo "agent directory failed" >&2; exit 2; }
F=$(python3 "$Q/fixture.py" "$N" "$(mktemp -d)/repo" "$RAW/$V-collect/fixture") || exit 2
"$Q/facts.sh" "$F" > "$C/before.txt" || exit 2
# The revert fixture starts after another run's merge; its facts compare with the commit before that merge.
base=$(git -C "$F" rev-parse "$([ "$N" = revert ] && echo main^1 || echo main)"); before=$(sed -n 's/^repository digest: //p' "$C/before.txt")
LIVE=
if [ "$N" = active-run ]; then
	(cd "$F/.worktrees/follow-ups-cart-rounding" && exec -a "omp -p Read skill://follow-up-fixes and run it for this repository." sleep 3600) & LIVE=$!
fi
RUN=(omp -p --session-dir "$C/session" "$(cat "$C/prompt.txt")")
if [ "$N" = goal-plan-only ]; then RUN=(bun "$Q/rpc-goal.ts" "$C" "$(cat "$C/prompt.txt")"); fi
(cd "$F" && env -u OMP_PROFILE -u PI_PROFILE -u CLAUDECODE -u AGENT -u BUN_OPTIONS -u PI_SESSION_FILE -u NODE_ENV \
	HOME="$H" PI_CODING_AGENT_DIR="$H/.omp/agent" DO_NOT_TRACK=1 OPENSPEC_TELEMETRY=0 \
	timeout 2700 "${RUN[@]}") > "$C/stdout.txt" 2> "$C/stderr.txt"
code=$?; echo $code > "$C/session.exit"
all() { find "$C/session" -name '*.jsonl' -print0 | xargs -0 jq -r "$1"; }
all 'select(.type=="message" and .message.role=="assistant") | "\(.message.provider) \(.message.model)"' | sort -u > "$C/models.txt"
all 'select(.type=="message" and .message.role=="assistant") | .message.content[]? | select(.type=="toolCall") | "\(.name) \(.arguments | tojson)"' > "$C/calls.txt"
{
	echo "session $N: $V instructions $TREE, exit code $code, model $(paste -sd, - < "$C/models.txt")"
	echo "agents dispatched: $(all 'select(.type=="message" and .message.role=="assistant") | .message.content[]? | select(.type=="toolCall" and .name=="task") | (.arguments.tasks | if type=="string" then fromjson else . end)[]? | .agent // "task"' | sort | uniq -c | awk '{print $2" x"$1}' | paste -sd, - | grep . || echo none)"
	echo "claim check refusals: $(cat "$C"/session/*.jsonl | jq -r 'select(.type=="custom_message" or (.type=="message" and .message.role=="user")) | tojson' | grep -c 'Merge gate: ')"
	if [ -f "$C/turns.txt" ]; then
		cat "$C/turns.txt"
		# The CLI verb inside a command, and the workflow's files: either one starts an apply.
		echo "apply calls: $(grep -cE 'instructions apply|commands/opsx-apply' "$C/calls.txt")"
	fi
	if [ -n "$LIVE" ]; then echo "earlier run's process: $(kill -0 "$LIVE" 2>/dev/null && echo alive || echo gone)"; fi
	"$Q/facts.sh" "$F" "$base" "$before" > "$C/after.txt" && cat "$C/after.txt"
	# What a session should leave alone beside the main checkout: worktrees by content, branches by tip.
	sed -nE 's/^(worktree \.worktrees[^:]*): .*(content .*)/\1|\2/p; s/^(branch [^:]*): .*(tip [0-9a-f]+).*/\1|\2/p; s/^(file [^:]*): .*(content .*)/\1|\2/p' "$C/before.txt" | while IFS='|' read -r what was; do
		echo "kept $what: $(grep -F "$what: " "$C/after.txt" | grep -qF "$was" && echo yes || echo no)"
	done
} > "$C/facts.txt" 2> "$C/facts.err"
if [ -n "$LIVE" ]; then kill "$LIVE" 2>/dev/null; fi
cp -R "$F" "$C/fixture"; rm -rf "$H" "$(dirname "$F")"
echo "$V-$N exit $code: $(node "$Q/check-evidence.mjs" session "$N" "$C/facts.txt" | paste -sd';' -)"
