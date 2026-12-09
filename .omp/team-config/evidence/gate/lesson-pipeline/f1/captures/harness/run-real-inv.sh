#!/bin/bash
# Run one fresh omp -p session in a fresh fixture and capture transcript, written files and git status.
#   run-session.sh <agent-dir> <capture-dir> <prompt-file>
set -uo pipefail
D=$1 C=$2 P=$3
WT=/Users/tim/git/oh-my-pi/.worktrees/lesson-pipeline
mkdir -p "$HOME/lp-probe"; FX=$(mktemp -d "$HOME/lp-probe/XXXX")/shop-pricing
bash /tmp/lp-f1/fixture-real.sh "$FX"
mkdir -p "$C/session"
cp "$P" "$C/prompt.txt"
base=$(git -C "$FX" rev-parse HEAD)
(cd "$FX" && env -u OMP_PROFILE -u PI_PROFILE -u CLAUDECODE -u AGENT -u BUN_OPTIONS ${D:+PI_CODING_AGENT_DIR="$D"} \
	timeout 1200 omp -p --session-dir "$C/session" "$(cat "$P")") > "$C/stdout.txt" 2> "$C/stderr.txt"
echo $? > "$C/session.exit"
{
	echo "## fixture: $FX (base $base)"
	echo "## git status --short"; git -C "$FX" status --short
	echo "## git worktree list"; git -C "$FX" worktree list
	echo "## git log --oneline --all"; git -C "$FX" log --oneline --all
} > "$C/git-status.txt" 2>&1
# Written files: every change since the fixture commit, in the checkout and in every worktree it gained.
{
	git -C "$FX" worktree list --porcelain | sed -n 's/^worktree //p' | while read -r w; do
		echo "### worktree $w"
		git -C "$w" add -A -N . 2>/dev/null
		git -C "$w" diff "$base" 2>/dev/null
	done
} > "$C/written.diff"
for f in "$C"/session/*.jsonl; do
	test -f "$f" || continue
	jq -r 'select(.type=="message" and .message.role=="assistant") | "\(.message.provider) \(.message.model)"' "$f" | sort | uniq -c
done > "$C/models.txt"
rm -rf "$(dirname "$FX")"
