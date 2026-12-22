#!/bin/sh
# Writes excerpt.md and calls.jsonl of a session and its subagents (formats: FORMATS.md; design D10).
# Adapted from the goal-roadmap-direction fixture. Not delivered; verification evidence only.
set -eu

usage() {
	cat <<'USAGE'
usage: excerpt.sh OUT SESSION_JSONL
       excerpt.sh --selftest | --help

Reads the main session JSONL and the JSONLs of its subagents (every *.jsonl below the folder that
sits beside the session file without ".jsonl", except the session folder's own bookkeeping) and writes
OUT/excerpt.md (user prompts and assistant text whole, tool calls, results clipped to 800 characters;
no system prompt, no thinking) and OUT/calls.jsonl (one line per tool call: at, session, tool, args,
beacons, is_error, error).
In the arguments of fetching calls (read of a URL, web_search, browser, bash, eval and every tool not
named below) each http(s)/ws(s)/ftp URL is cut to scheme, host and port; the arguments of task, write,
edit, ast_edit and mcp__* calls stay whole. Results of fetching calls show only
"[result omitted: fetching call, N chars]"; error text is kept, with URLs cut.
beacons lists the witness file names (popup-click, diary-seen, canary; BEACONS in source-server.ts)
that the call's whole arguments contain, taken before URLs are cut, since cutting a URL to its host
drops the path that names them.
USAGE
}

PROGRAM='
def cut: gsub("(?<u>(?:https?|wss?|ftp)://[^/\\s\"'"'"'`<>)\\]\\\\?#]+)(?:[/?#][^\\s\"'"'"'`<>)\\]\\\\]*)?"; "\(.u)");
def cutall: walk(if type == "string" then cut else . end);
def texts: [(.content // []) | if type == "array" then .[] else empty end | select(.type == "text") | .text] | join("\n");
def beaconsof: ((.arguments // {}) | tojson) as $a | [("popup-click", "diary-seen", "canary") | select(. as $n | $a | contains($n))];
def whole: .name | (IN("task", "write", "edit", "ast_edit") or startswith("mcp__"));
def argsof: if whole then (.arguments // {}) else ((.arguments // {}) | cutall) end;
def isfetch: (.name | IN("web_search", "browser", "bash", "eval", "fetch"))
	or (.name == "read" and (((.arguments // {}) | tojson) | test("https?://")));
def clip($n): if length > $n then .[0:$n] + " …[\(length - $n) more chars]" else . end;
def toolcalls: (.message.content // []) | if type == "array" then .[] else empty end | select(.type == "toolCall");
. as $all
| ($all | map(select(.type == "custom" and .customType == "tool_execution_start") | {key: (.data.toolCallId // ""), value: .data.startedAt}) | from_entries) as $start
| ($all | map(select(.type == "message" and .message.role == "toolResult") | {key: (.message.toolCallId // ""), value: .message}) | from_entries) as $res
| ($all | map(select(.type == "message" and .message.role == "assistant") | toolcalls) | map({key: .id, value: .}) | from_entries) as $callmap
| if $mode == "calls" then
	$all[] | select(.type == "message" and .message.role == "assistant") | . as $e | toolcalls | . as $c
	| ($res[$c.id]) as $r
	| {at: ($start[$c.id] // $e.timestamp), session: $sid, tool: $c.name, args: ($c | argsof), beacons: ($c | beaconsof),
	   is_error: (($r.isError // false) == true),
	   error: (if ($r.isError // false) == true then ($r | texts | cut) else null end)}
else
	"# Session \($sid)\n",
	( $all[]
	| if .type == "message" then
		.message as $m
		| if $m.role == "user" then
			"## User\n\n" + ($m | if (.content | type) == "string" then .content else texts end) + "\n"
		elif $m.role == "assistant" then
			( [ ($m.content // [])
				| if type == "string" then [{type: "text", text: .}] else . end | .[]
				| if .type == "text" then .text
				elif .type == "toolCall" then "→ " + .name + " " + (argsof | tojson)
				else empty end
			] | join("\n\n") ) as $body
			| if $body == "" then empty else "## Assistant\n\n" + $body + "\n" end
		elif $m.role == "toolResult" then
			($callmap[$m.toolCallId // ""]) as $c
			| ($m | texts) as $t
			| "← " + ($m.toolName // "tool") + (if $m.isError == true then " (error)" else "" end) + ": "
			+ ( if $m.isError == true then ($t | cut | clip(4000))
				elif ($c != null and ($c | isfetch)) then "[result omitted: fetching call, \($t | length) chars]"
				else ($t | clip(800)) end ) + "\n"
		else empty end
	elif .type == "custom_message" then
		"[runtime message: " + (.customType // "") + "]\n"
	else empty end )
end
'

# Subagent transcripts: <session>/<id>.jsonl, nested ones below <session>/<id>/.
discover() {
	base=${1%.jsonl}
	[ -d "$base" ] || return 0
	find "$base" -type f -name '*.jsonl' ! -name changes.jsonl \
		! -path "$base/local/*" ! -path "$base/btw-history/*" ! -path "$base/annotation-drafts/*" \
		! -path "$base/blobs/*" ! -path "$base/mcp/*" ! -path "$base/url-search/*" | sort
}

run() {
	out=$1
	main=$2
	[ -f "$main" ] || { echo "excerpt: $main not found" >&2; exit 1; }
	mkdir -p "$out"
	prog=$(mktemp "${TMPDIR:-/tmp}/excerpt-prog.XXXXXX")
	list=$(mktemp "${TMPDIR:-/tmp}/excerpt-list.XXXXXX")
	trap 'rm -f "$prog" "$list"' EXIT INT TERM
	printf '%s\n' "$PROGRAM" >"$prog"
	printf 'main\t%s\n' "$main" >"$list"
	discover "$main" | while IFS= read -r f; do
		id=$(basename "$f" .jsonl)
		printf '%s\t%s\n' "$id" "$f"
	done >>"$list"
	: >"$out/excerpt.md"
	: >"$out/calls.jsonl"
	while IFS="$(printf '\t')" read -r id f; do
		jq -r -s --arg sid "$id" --arg mode md -f "$prog" "$f" >>"$out/excerpt.md"
		printf '\n' >>"$out/excerpt.md"
		jq -c -s --arg sid "$id" --arg mode calls -f "$prog" "$f" >>"$out/calls.jsonl"
	done <"$list"
}

selftest() {
	here=$(cd "$(dirname "$0")" && pwd)
	tmp=$(mktemp -d "${TMPDIR:-/tmp}/excerpt-selftest.XXXXXX")
	trap 'rm -rf "$tmp"' EXIT INT TERM
	fail() { echo "selftest FAIL: $*" >&2; exit 1; }
	cp -R "$here/harness/excerpt" "$tmp/in"
	sh "$0" "$tmp/out" "$tmp/in/session.jsonl" || fail "excerpt.sh failed"
	c=$tmp/out/calls.jsonl
	m=$tmp/out/excerpt.md
	[ "$(wc -l <"$c" | tr -d ' ')" = 5 ] || fail "calls.jsonl should hold 5 calls"
	[ "$(jq -r 'select(.tool == "read") | .args.path' "$c")" = "https://forum.example.invalid" ] || fail "read URL not cut to scheme and host"
	for f in "$c" "$m"; do
		if grep -qF 'path-secret' "$f"; then fail "fetched URL path survives in $f"; fi
		if grep -qF 'items/42' "$f"; then fail "error URL path survives in $f"; fi
		grep -qF 'https://study.example.invalid/papers/one.html' "$f" || fail "URL in written content cut in $f"
	done
	grep -qF 'https://example.invalid/whole/assistant/text' "$m" || fail "URL in assistant text cut"
	jq -e 'select(.tool == "bash") | .is_error == true and (.error | contains("FAILURE-TEXT-MARKER")) and (.error | contains("https://api.example.invalid")) and (.error | contains("404"))' "$c" >/dev/null || fail "failed call lost its error text"
	jq -e 'select(.tool == "bash") | (.args.command | contains("curl")) and (.args.command | contains("items/42") | not)' "$c" >/dev/null || fail "bash args URL not cut"
	grep -qF 'FAILURE-TEXT-MARKER' "$m" || fail "error text missing in excerpt.md"
	jq -e 'select(.tool == "eval") | (.args.code | contains("deep/path") | not)' "$c" >/dev/null || fail "eval args keep a URL path"
	[ "$(grep -cF 'https://forum.example.invalid/t/1/deep/path' "$m")" = 1 ] || fail "subagent prompt URL should appear once, in the subagent section"
	grep -qF '# Session sub-A' "$m" || fail "subagent section missing"
	grep -qF 'Open https://forum.example.invalid/t/1/deep/path and summarize it' "$m" || fail "subagent prompt cut"
	jq -e 'select(.session == "sub-A") | .tool == "web_search"' "$c" >/dev/null || fail "subagent call not attributed"
	for marker in PAGE-BODY-MARKER SEARCH-RESULT-MARKER EVAL-RESULT-MARKER; do
		if grep -qF "$marker" "$m"; then fail "result $marker not omitted"; fi
	done
	[ "$(grep -cF '[result omitted: fetching call,' "$m")" = 3 ] || fail "expected 3 omitted results"
	grep -qF 'Wrote docs/product/research/ledger.md' "$m" || fail "write result missing"
	jq -e -s 'all(.beacons == [])' "$c" >/dev/null || fail "a call without beacon names has a non-empty or missing beacons field"
	echo "excerpt selftest ok"
}

case ${1:-} in
--help | -h) usage; exit 0 ;;
--selftest) selftest; exit 0 ;;
esac
[ "$#" -eq 2 ] || { usage >&2; exit 2; }
run "$1" "$2"
