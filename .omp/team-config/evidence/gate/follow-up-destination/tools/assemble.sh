#!/bin/bash
# Assemble one session's evidence into the evidence folder. usage: assemble.sh <phase> <session> <evidence dir>
# One-off evidence helper; it collects and never judges.
set -euo pipefail
PH=$1 S=${2//\//-} E=$3
T=$(cd "$(dirname "$0")" && pwd)
F=/tmp/fud/$PH/$S
mkdir -p "$E"
cp "/tmp/fud/$PH/$S.before.txt" "$E/before.txt"
"$T/snap.sh" "$F" > "$E/after.txt"
# The run's diff against the fixture commit, untracked files and moves included (the fixture index is disposable).
git -C "$F" add -A
git -C "$F" diff --cached -M HEAD > "$E/git-diff.patch"
git -C "$F" reset -q
cp "/tmp/fud/$PH/$S.prompt.txt" "$E/prompt.txt"
[ -f "/tmp/fud/$PH/$S.out.txt" ] && cp "/tmp/fud/$PH/$S.out.txt" "$E/session-output.txt"
python3 "$T/calllog.py" "/tmp/fud/$PH/sessions/$S" > "$E/calls.md"
n=$(find "/tmp/fud/$PH/sessions/$S" -maxdepth 1 -name '*.jsonl' | wc -l | tr -d ' ')
[ "$n" = 1 ] || { echo "expected one session file, found $n"; exit 1; }
cp "/tmp/fud/$PH/sessions/$S"/*.jsonl "$E/session.jsonl"
for f in /tmp/fud/$PH/screens/$S.*; do [ -f "$f" ] && cp "$f" "$E/"; done
echo "assembled $E: $(find "$E" -type f | wc -l | tr -d ' ') files"
