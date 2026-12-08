#!/usr/bin/env bash
# For a reviewer row: extract-reviewer.sh ROW
# Takes the one subagent session file under captures/ROW/subagents/ as transcript.jsonl, its last `yield`
# call's `data` as reviewer.json, and the provider/model of its assistant turns as models.txt.
set -euo pipefail
F1="$(cd "$(dirname "$0")" && pwd)"
C="$F1/captures/$1"
n=$(find "$C/subagents" -maxdepth 1 -name '*.jsonl' ! -name changes.jsonl | wc -l | tr -d ' ')
[ "$n" = 1 ] || { echo "expected one subagent session file, found $n"; exit 1; }
sub="$(find "$C/subagents" -maxdepth 1 -name '*.jsonl' ! -name changes.jsonl)"
mv "$sub" "$C/transcript.jsonl"
jq -c 'select(.type=="message" and .message.role=="assistant") | .message.content[]? | select(.type=="toolCall" and .name=="yield") | .arguments.data' "$C/transcript.jsonl" | tail -1 | jq . > "$C/reviewer.json"
jq -r 'select(.type=="message" and .message.role=="assistant") | .message.provider + "/" + .message.model' "$C/transcript.jsonl" | sort -u > "$C/models.txt"
echo "subagent: $(basename "$sub")"; cat "$C/models.txt"; jq -r '.verdict' "$C/reviewer.json"
