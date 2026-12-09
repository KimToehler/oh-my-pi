#!/bin/bash
# Run one fresh `omp -p` session in a prepared fixture and capture transcript, written files and git state.
#   run-session.sh <agent-dir> <capture-dir> <prompt-file> <fixture-dir> [timeout-seconds]
set -uo pipefail
D=$1 C=$2 P=$3 FX=$4 T=${5:-1800}
mkdir -p "$C/session"
cp "$P" "$C/prompt.txt"
base=$(git -C "$FX" rev-parse HEAD)
(cd "$FX" && env -u OMP_PROFILE -u PI_PROFILE -u CLAUDECODE -u AGENT -u BUN_OPTIONS PI_CODING_AGENT_DIR="$D" \
	timeout "$T" omp -p --session-dir "$C/session" "$(cat "$P")") > "$C/stdout.txt" 2> "$C/stderr.txt"
echo $? > "$C/session.exit"
{
	echo "## fixture base $base, head $(git -C "$FX" rev-parse HEAD)"
	echo "## git status --short"; git -C "$FX" status --short
	echo "## git worktree list"; git -C "$FX" worktree list | sed "s|$FX|<fixture>|g"
	echo "## git log --oneline --all -12"; git -C "$FX" log --oneline --all -12
} > "$C/git-status.txt" 2>&1
{
	git -C "$FX" add -A -N . 2>/dev/null
	git -C "$FX" diff "$base" 2>/dev/null
} > "$C/written.diff"
for f in "$C"/session/*.jsonl "$C"/session/*/*.jsonl; do
	test -f "$f" || continue
	echo "# ${f#$C/}"
	jq -r 'select(.type=="message" and .message.role=="assistant") | "\(.message.provider) \(.message.model)"' "$f" | sort | uniq -c
done > "$C/models.txt"
