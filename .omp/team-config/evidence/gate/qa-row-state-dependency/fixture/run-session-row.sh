#!/usr/bin/env bash
# Change verification for qa-row-state-dependency (not delivered): one fresh `omp -p` session on one
# fixture state, with the review-work skill of one side in an otherwise unchanged copy of the
# installed team configuration (design D5).
#
# Usage: run-session-row.sh rows|dev-only|pair|red-state red|f1 N
set -euo pipefail
[ "$#" -eq 3 ] || { echo "usage: run-session-row.sh STATE red|f1 N" >&2; exit 2; }
state=$1 side=$2 n=$3
here=$(cd "$(dirname "$0")" && pwd)
root=$(git -C "$here" rev-parse --show-toplevel)
case $side in
	red) commit=$(git -C "$root" merge-base HEAD main) ;;
	f1) commit=$(git -C "$root" rev-parse HEAD) ;;
	*) echo "side is red or f1" >&2; exit 2 ;;
esac
skill=team-config/agent/skills/review-work
out=$here/../$side/sessions/$state-$n
work=$(mktemp -d "${TMPDIR:-/tmp}/qa-state-$side-$state-$n-XXXX")
rm -rf "$out"
mkdir -p "$out" "$work/side"
git -C "$root" archive "$commit" "$skill" | tar -x -C "$work/side"
bash "$here/make-fixture.sh" "$work/repo" "$state"
bash "$here/make-home.sh" "$work/home"
installed=$work/home/.omp/agent/skills/review-work
rm -rf "$installed"
cp -R "$work/side/$skill" "$installed"
printf '%s\n' "$commit" > "$out/skill-commit.txt"
diff -r "$work/side/$skill" "$installed" > "$out/launch-check.txt"
base=$(git -C "$work/repo" rev-parse HEAD)
# The session must not inherit the identity of the omp session that started this script.
for name in $(env | sed -nE 's/^((PI|OMP)_[A-Za-z0-9_]*)=.*/\1/p'); do unset "$name"; done
status=0
(
	cd "$work/repo"
	HOME=$work/home PI_CODING_AGENT_DIR=$work/home/.omp/agent PI_NO_TITLE=1 timeout 1500 omp -p --no-lsp \
		--session-dir "$work/sessions" --append-system-prompt "$here/session-boundary.md" \
		"$(cat "$here/prompt-$state.md")"
) > "$out/reply.md" 2> "$work/stderr.txt" < /dev/null || status=$?
find "$work/sessions" -name '*.jsonl' -print0 | sort -z | xargs -0 bash "$here/excerpt.sh" > "$out/excerpt.md"
git -C "$work/repo" log --reverse --patch --format='commit %h %s%n%b' "$base..HEAD" > "$out/commits.txt"
cp "$work/repo/docs/qa/matrix.md" "$out/matrix.md"
[ "$state" != pair ] || cp "$work/repo/docs/qa/carried-rows.txt" "$out/carried-rows.txt"
rm -rf "$work/home"
[ "$status" -eq 0 ] && [ -s "$out/reply.md" ] || { echo "harness failure: $side $state-$n, exit $status, see $work" >&2; exit 1; }
echo "$side $state-$n done, transcript below $work/sessions"
