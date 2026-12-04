#!/usr/bin/env bash
# Change verification for goal-run-playbook (not delivered): Reviewer-contract preservation
# (design Verification plan). Cuts the protected reviewer briefs out of the omp-gated schema's
# review instruction and compares them between `main` and the work tree; then mutates each of five
# marker lines in a temporary copy and confirms the comparison sees every mutation.
#
# Usage: brief-blocks.sh check   (from the repository root)
set -euo pipefail
[ "${1:-}" = check ] || { echo "usage: brief-blocks.sh check" >&2; exit 2; }
SCH=team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# Block 1: the first `Repository root: <absolute repository root>` line up to the line before
# `After every reviewer or verifier dispatch`. Block 2: `Delta brief (substitute the` through the
# closing fence of its brief.
blocks() {
	awk '
		!b1done && !in1 && index($0, "Repository root: <absolute repository root>") { in1 = 1 }
		in1 && index($0, "After every reviewer or verifier dispatch") { in1 = 0; b1done = 1 }
		in1 { print "B1 " $0 }
		!b2done && !in2 && index($0, "Delta brief (substitute the") { in2 = 1; fences = 0 }
		in2 {
			print "B2 " $0
			if ($0 ~ /^[[:space:]]*```/ && ++fences == 2) { in2 = 0; b2done = 1 }
		}
		END { if (!b1done || !b2done) exit 1 }
	' "$1"
}

git show "main:$SCH" >"$tmp/main.yaml"
blocks "$tmp/main.yaml" >"$tmp/main.blocks" || { echo "protected blocks not found on main" >&2; exit 1; }
blocks "$SCH" >"$tmp/head.blocks" || { echo "protected blocks not found in the work tree" >&2; exit 1; }
if ! cmp -s "$tmp/main.blocks" "$tmp/head.blocks"; then
	echo "protected blocks changed:" >&2
	diff "$tmp/main.blocks" "$tmp/head.blocks" >&2 || true
	exit 1
fi

detected=0
markers=("Repository root:" "All scopes (the single" "Scope A (item 1" "Scope B (item 2" "Review this fix delta.")
for marker in "${markers[@]}"; do
	awk -v m="$marker" '!done && index($0, m) { $0 = $0 "x"; done = 1 } { print }' "$SCH" >"$tmp/mutant.yaml"
	if blocks "$tmp/mutant.yaml" >"$tmp/mutant.blocks" && ! cmp -s "$tmp/main.blocks" "$tmp/mutant.blocks"; then
		detected=$((detected + 1))
	else
		echo "mutation of \"$marker\" not detected" >&2
	fi
done
[ "$detected" -eq "${#markers[@]}" ] || exit 1
echo "protected blocks unchanged; $detected of ${#markers[@]} mutations detected"
