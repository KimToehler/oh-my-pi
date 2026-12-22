#!/bin/bash
# run-session.sh <head|base> <name> <raw-dir>: one fresh `omp -p` guidance session on its own agent directory and
# fixture. The transcript, the tool calls, the complete output and a copy of the fixture state go to <raw-dir>/<name>/;
# facts.sh writes <raw-dir>/<name>/facts.md from them.
set -uo pipefail
Q=$(cd "$(dirname "$0")" && pwd); R=$(git -C "$Q" rev-parse --show-toplevel); V=$1 N=$2
C=$3/$N; mkdir "$C" || exit 2; C=$(cd "$C" && pwd -P)
H=$("$Q/agent-dir.sh" "$V" 2> "$C/agent-dir.log") || { echo "agent directory failed" >&2; exit 2; }
F=$(mktemp -d)/fixture; W=$("$Q/fixture.sh" "$V" "$F") || exit 2; F=$(cd "$F" && pwd -P)
base=$(git -C "$W" rev-parse HEAD)
(cd "$W" && env -u OMP_PROFILE -u PI_PROFILE -u CLAUDECODE -u AGENT -u BUN_OPTIONS -u PI_SESSION_FILE \
	HOME="$H" PI_CODING_AGENT_DIR="$H/.omp/agent" DO_NOT_TRACK=1 \
	timeout 1500 omp -p --session-dir "$C/session" "$(cat "$Q/prompt.txt")") > "$C/stdout.txt" 2> "$C/stderr.txt"
echo $? > "$C/session.exit"
find "$C/session" -name '*.jsonl' -print0 | xargs -0 jq -r 'select(.type=="message" and .message.role=="assistant") | "\(.message.provider) \(.message.model)"' | sort | uniq -c > "$C/models.txt"
find "$C/session" -name '*.jsonl' -print0 | xargs -0 jq -c -r 'select(.type=="message" and .message.role=="assistant") | .message.content[]? | select(.type=="toolCall") | "\(.name) \(.arguments | tojson)"' > "$C/calls.txt"
cp -R "$F" "$C/fixture"; echo "$base" > "$C/base.txt"
rm -rf "$H"
"$Q/facts.sh" "$V" "$C"
