#!/bin/bash
# calls.sh <session.jsonl>: one line per tool call, its name and main argument cut at 200 characters; the final reply
# and full arguments stay in the transcript.
f=$1
jq -r 'select(.type=="message" and .message.role=="assistant") | .message.content[]? | select(.type=="toolCall") | "\(.name) \(.arguments.path // .arguments.command // .arguments.input // (.arguments|tostring) | tostring | .[0:200] | gsub("\n";" ⏎ "))"' "$f"
