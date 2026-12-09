#!/bin/bash
# control.sh: harness control, no model call. Runs run.sh once with a stub `omp` that writes one transcript into its
# --session-dir, from a scratch working directory and with a relative capture path, as tasks 1.1 and 3.1 pass it.
# Passes only when the transcript, models.txt and calls.txt are in the capture directory after run.sh removed the
# fixture copy, and no transcript was left anywhere else.
set -euo pipefail
Q=$(cd "$(dirname "$0")" && pwd); S=$(mktemp -d); trap 'rm -rf "$S"' EXIT
mkdir -p "$S/bin" "$S/cwd" "$S/agent"
cat > "$S/bin/omp" <<'STUB'
#!/bin/bash
while [ $# -gt 0 ]; do case "$1" in --session-dir) dir=$2; shift 2 ;; *) shift ;; esac; done
mkdir -p "$dir"
printf '%s\n' '{"type":"message","message":{"role":"assistant","provider":"onara","model":"cc/claude-opus-5-5","content":[{"type":"toolCall","name":"bash","arguments":{"command":"echo control-call"}}]}}' > "$dir/control.jsonl"
echo "control reply"
STUB
chmod +x "$S/bin/omp"
(cd "$S/cwd" && PATH="$S/bin:$PATH" bash "$Q/run.sh" "$S/agent" rel/capture record-passes plain 60 >/dev/null)
C=$S/cwd/rel/capture
fail() { echo "control failed: $1"; exit 1; }
test -s "$C/session/control.jsonl" || fail "no transcript in the capture directory"
grep -q 'onara cc/claude-opus-5-5' "$C/models.txt" || fail "models.txt lacks the model line"
grep -q '^bash echo control-call' "$C/calls.txt" || fail "calls.txt lacks the tool call"
test "$(find "$S" -name control.jsonl | wc -l | tr -d ' ')" = 1 || fail "a transcript was written outside the capture directory"
echo "control passed"
