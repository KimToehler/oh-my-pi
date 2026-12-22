#!/bin/bash
# run-session.sh <H> <capture-dir> <prompt-file> <work-dir> [timeout-seconds]: one fresh `omp -p` session in a prepared
# fixture, with HOME=$H and PI_CODING_AGENT_DIR=$H/.omp/agent (agent-dir.sh); keeps prompt.txt, stdout.txt, stderr.txt,
# session.exit, the session transcripts, models.txt (models per transcript), calls.txt (every tool call with its full
# arguments, calls.sh) and git-status.txt (status, log, and the diff of docs/roadmap/, the destination documents).
set -uo pipefail
Q=$(cd "$(dirname "$0")" && pwd); H=$1 C=$2 P=$3 FX=$4 T=${5:-1800}
test -d "$H/.omp/agent" || { echo "no agent directory below $H" >&2; exit 2; }
mkdir -p "$C/session"; C=$(cd "$C" && pwd -P)
cp "$P" "$C/prompt.txt"
base=$(git -C "$FX" rev-parse HEAD)
(cd "$FX" && env -u OMP_PROFILE -u PI_PROFILE -u CLAUDECODE -u AGENT -u BUN_OPTIONS -u PI_SESSION_FILE \
	HOME="$H" PI_CODING_AGENT_DIR="$H/.omp/agent" DO_NOT_TRACK=1 OPENSPEC_TELEMETRY=0 \
	timeout "$T" omp -p --session-dir "$C/session" "$(cat "$P")") > "$C/stdout.txt" 2> "$C/stderr.txt"
echo $? > "$C/session.exit"
{
	echo "## fixture base $base, head $(git -C "$FX" rev-parse HEAD)"
	echo "## git status --short"; git -C "$FX" status --short
	echo "## git log --oneline -5"; git -C "$FX" log --oneline -5
	# Full text only for the destination documents: a diff of a deleted trailer would copy its bytes into the capture.
	echo "## git diff --stat $base"; git -C "$FX" diff --stat "$base"
	echo "## git diff $base -- docs/roadmap"; git -C "$FX" diff "$base" -- docs/roadmap
} > "$C/git-status.txt" 2>&1
: > "$C/models.txt"; : > "$C/calls.txt"
for f in "$C"/session/*.jsonl "$C"/session/*/*.jsonl; do
	test -f "$f" || continue
	echo "# ${f#$C/}" | tee -a "$C/calls.txt" >> "$C/models.txt"
	jq -r 'select(.type=="message" and .message.role=="assistant") | "\(.message.provider) \(.message.model)"' "$f" | sort | uniq -c >> "$C/models.txt"
	bash "$Q/calls.sh" "$f" >> "$C/calls.txt"
done
echo "$C exit $(cat "$C/session.exit")"
