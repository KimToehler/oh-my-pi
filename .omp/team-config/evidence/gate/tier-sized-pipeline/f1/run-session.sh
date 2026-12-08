#!/usr/bin/env bash
# Runs one fresh omp session for an F1 row: run-session.sh ROW CWD PROMPT_FILE
# Writes captures/ROW/: prompt.txt, reply.txt (the session's stdout: its final reply), stderr.txt,
# exit.txt, deployed-before.txt and deployed-after.txt (~/.local/bin/omp.deployed around the run), and
# session.jsonl (the main session file). Subagent session files are kept under captures/ROW/subagents/.
set -uo pipefail
ROW="$1"; CWD="$2"; PROMPT="$3"
F1="$(cd "$(dirname "$0")" && pwd)"
C="$F1/captures/$ROW"
S="/tmp/tsp/sessions/$ROW"
rm -rf "$C" "$S"; mkdir -p "$C" "$S"
cp "$PROMPT" "$C/prompt.txt"
cp "$HOME/.local/bin/omp.deployed" "$C/deployed-before.txt"
start=$(date +%s)
timeout 3600 "$HOME/.local/bin/omp" -p --session-dir "$S" --cwd "$CWD" "$(cat "$PROMPT")" > "$C/reply.txt" 2> "$C/stderr.txt"
echo "exit $? after $(( $(date +%s) - start ))s" > "$C/exit.txt"
cp "$HOME/.local/bin/omp.deployed" "$C/deployed-after.txt"
main="$(find "$S" -maxdepth 1 -name '*.jsonl' | head -1)"
cp "$main" "$C/session.jsonl"
sub="${main%.jsonl}"
if [ -d "$sub" ]; then mkdir -p "$C/subagents"; cp "$sub"/*.jsonl "$C/subagents/" 2>/dev/null; fi
cat "$C/exit.txt"
