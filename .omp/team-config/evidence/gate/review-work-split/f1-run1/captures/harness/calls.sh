#!/bin/bash
# calls.sh <session.jsonl>: one line per tool call (name and its main argument), then the final assistant text.
f=$1
jq -r 'select(.type=="message" and .message.role=="assistant") | .message.content[]? | select(.type=="toolCall") | "\(.name) \(.arguments.path // .arguments.command // .arguments.input // (.arguments|tostring) | tostring | .[0:200] | gsub("\n";" ⏎ "))"' "$f"
