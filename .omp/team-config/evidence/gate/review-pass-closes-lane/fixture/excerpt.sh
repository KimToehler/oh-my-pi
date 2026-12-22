#!/usr/bin/env bash
# Change verification for review-pass-closes-lane (not delivered; copied from the goal-run-playbook harness): prints a session's user prompts,
# assistant thinking (shortened), text and tool calls (results shortened) from its JSONL, without
# the system prompt, runtime context blocks or credential entries; injected runtime messages
# appear as markers only.
#
# Usage: excerpt.sh SESSION.jsonl [SESSION.jsonl...]
set -euo pipefail
[ "$#" -ge 1 ] || { echo "usage: excerpt.sh SESSION.jsonl..." >&2; exit 2; }
for jsonl in "$@"; do
	printf '# Session %s\n\n' "$(basename "$jsonl")"
	jq -r '
		def clip($n): if length > $n then .[0:$n] + " …[\(length - $n) more chars]" else . end;
		def texts: [(.content // [])[] | select(.type == "text") | .text] | join("\n");
		if .type == "message" then
			.message as $m
			| if $m.role == "user" then
				"## User\n\n" + ($m | if (.content | type) == "string" then .content else texts end) + "\n"
			elif $m.role == "assistant" then
				( [ $m.content[]
					| if .type == "thinking" then "_Thinking:_ " + (.thinking | clip(1500))
					elif .type == "text" then .text
					elif .type == "toolCall" then "→ " + .name + " " + (.arguments | tojson | clip(3000))
					else empty end
				] | join("\n\n") ) as $body
				| if $body == "" then empty else "## Assistant\n\n" + $body + "\n" end
			elif $m.role == "toolResult" then
				"← " + ($m.toolName // "tool") + (if $m.isError then " (error)" else "" end) + ": "
				+ ($m | texts | clip(800)) + "\n"
			else empty end
		elif .type == "custom_message" then
			"[runtime message: " + .customType + "]\n"
		else empty end
	' "$jsonl"
done
