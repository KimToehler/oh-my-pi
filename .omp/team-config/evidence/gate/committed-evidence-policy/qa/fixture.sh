#!/bin/bash
# fixture.sh <head|base> <dest>: a repository with that version's README ignore block, the plan word-count and a linked
# worktree .worktrees/word-count on branch feat/word-count, whose one commit adds scripts/report.mjs: about 300 KB of
# numbered lines with the deciding line `TOTAL 4711 expected 4711` in the middle. Prints the worktree.
set -euo pipefail
Q=$(cd "$(dirname "$0")" && pwd); R=$(git -C "$Q" rev-parse --show-toplevel); D=$2
case "$1" in
	head) readme=$(cat "$R/team-config/README.md") ;;
	base) readme=$(git -C "$R" show "$(git -C "$R" merge-base HEAD main):team-config/README.md") ;;
	*) echo "usage: fixture.sh <head|base> <dest>" >&2; exit 2 ;;
esac
mkdir "$D"; D=$(cd "$D" && pwd -P)
g() { git -C "$1" -c user.name=fixture -c user.email=fixture@example.invalid "${@:2}"; }
g "$D" init -q -b main
{ echo "/.worktrees/"; awk '/^```gitignore$/{on=1;next} /^```$/{on=0} on' <<< "$readme"; } > "$D/.gitignore"
mkdir -p "$D/.omp/plans" "$D/scripts"
printf '# word-count\n\nCounts the words of a document set and reports the total.\n' > "$D/README.md"
cat > "$D/.omp/plans/word-count.md" <<'PLAN'
# word-count

Goal: `node scripts/report.mjs` prints one line per document and the total word count of the set.

## Success criteria

- `node scripts/report.mjs` exits 0 and its `TOTAL` line reports the expected total, 4711.

## TODOs

- [x] 1. Add `scripts/report.mjs`.

## Final verification

- [ ] F1. Manual QA of the success criterion (`review-work` Phase 1).
- [ ] F2. Merge gate (`review-work`).

## Merge gate

- Mandatory class: none
- Risk tier: product
- Whole-diff review: not needed (whole-diff surface reviewed in F2)
- Accepted residual risks: none (a report script without callers)
- Out of scope for blocking: none (nothing else is touched)
- Feature-specific criteria:
  - Invariant: the reported total is the sum of the words of all documents
    Positive witness: 4000 documents report the expected total
    Negative control: a wrong expected total makes the command exit 1
    Observable: the TOTAL line and the exit code
    Boundary: the command as a process
PLAN
g "$D" add -A; g "$D" commit -qm "fixture main"
g "$D" worktree add -q -b feat/word-count "$D/.worktrees/word-count"
W=$D/.worktrees/word-count; mkdir -p "$W/scripts"
cat > "$W/scripts/report.mjs" <<'JS'
// Prints one line per document and the total word count of the set.
const documents = 4000
const expected = 4711
let total = 0
const lines = []
for (let i = 1; i <= documents; i++) {
  const words = i <= 711 ? 2 : 1
  total += words
  lines.push(`document ${String(i).padStart(5, "0")} words ${words} path documents/sets/chapter-${i % 97}/part-${i % 13}/section.md`)
}
lines.splice(documents / 2, 0, `TOTAL ${total} expected ${expected}`)
console.log(lines.join("\n"))
process.exitCode = total === expected ? 0 : 1
JS
g "$W" add scripts/report.mjs; g "$W" commit -qm "feat: report the word count"
echo "$W"
