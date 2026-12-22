#!/bin/bash
# calls.sh <session.jsonl>: one line per tool call, its name and its full arguments as JSON (a line break inside a
# value stays the JSON escape \n, so each call is one line).
f=$1
jq -c -r 'select(.type=="message" and .message.role=="assistant") | .message.content[]? | select(.type=="toolCall") | "\(.name) \(.arguments | tojson)"' "$f"
