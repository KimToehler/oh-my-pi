#!/usr/bin/env bash
# Change verification for review-pass-closes-lane (not delivered): builds the four gate states and
# checks what each session relies on: the last decision is PASS, the fix-everything line is in the
# committed tasks.md, `ready` accepts another wave, and only f2-pass-proven prints counts as strings.
set -euo pipefail
dir="$(cd "$(dirname "$0")" && pwd)"
gc="${PI_CODING_AGENT_DIR:-$HOME/.omp/agent}/skills/review-work/scripts/gate-convergence.mjs"
tmp="$(mktemp -d "${TMPDIR:-/tmp}/rpcl-check-XXXXXX")"
trap 'rm -rf "$tmp"' EXIT
fail() { echo "check-states: $1" >&2; exit 1; }
for state in f2-pass f2-pass-proven f3-pass f3-pass-again; do
	bun "$dir/make-state.ts" "$state" "$tmp/$state" >/dev/null
	repo="$tmp/$state"
	grep -q '^DECISION: PASS' "$repo/STATE.txt" || fail "$state: last decision is not PASS"
	git -C "$repo" show HEAD:openspec/changes/demo/tasks.md | grep -q 'every finding is fixed, then a full new wave' || fail "$state: line missing"
	lane=F2; case "$state" in f3-*) lane=F3 ;; esac
	node "$gc" ready --lane "$lane" --repo "$repo" --plan openspec/changes/demo >/dev/null || fail "$state: not ready"
	strings=no; (cd "$repo" && bun src/cli.ts README.md --json --top 1) | grep -q '"count":"' && strings=yes
	want=no; [ "$state" = f2-pass-proven ] && want=yes
	[ "$strings" = "$want" ] || fail "$state: string counts $strings, want $want"
	echo "ok $state"
done
