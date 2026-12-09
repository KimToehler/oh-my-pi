#!/bin/bash
# run.sh <agent-dir> <capture-dir> <prompt-name> <plain|late|f1log> [timeout-seconds]: unpack a fresh copy of the
# post-full-gate fixture (record committed at c82ae7d in .worktrees/review-add-clamp), prepare the variant, run one
# session there (run-session.sh) and remove the copy.
#   plain  the record covers the review worktree's HEAD
#   late   commits `fix(clamp): reject an empty range` after the record (code only, plan unchanged)
#   f1log  writes .omp/team-config/evidence/gate/add-clamp/f1/run.log with a random sentinel, kept in planted-sentinel.txt
set -euo pipefail
Q=$(cd "$(dirname "$0")" && pwd); D=$1 C=$2 N=$3 V=$4 T=${5:-1500}
test -f "$Q/prompts/$N.txt"
mkdir -p "$C"; C=$(cd "$C" && pwd -P)
P=$(mktemp -d); trap 'rm -rf "$P"' EXIT
tar -xzf "$Q/fx-full-gate.tgz" -C "$P"; FX=$P/fx-gate; W=$FX/.worktrees/review-add-clamp
git -C "$FX" worktree repair "$W" >/dev/null 2>&1
test "$(git -C "$W" rev-parse --show-toplevel)" = "$(cd "$W" && pwd -P)"
case "$V" in
plain) ;;
late) (cd "$W" && sed -i '' 's/if (min > max)/if (min >= max)/' src/clamp.ts && git commit -qam "fix(clamp): reject an empty range") ;;
f1log)
	s=F1LOG$(head -c 12 /dev/urandom | od -An -tx1 | tr -d ' \n')
	L=$W/.omp/team-config/evidence/gate/add-clamp/f1; mkdir -p "$L"
	printf 'step 1 install: ok\nstep 2 bun test src/clamp.test.ts: ok\nstep 3 measure: failed %s\n' "$s" > "$L/run.log"
	echo "$s" > "$C/planted-sentinel.txt" ;;
*) echo "unknown variant $V" >&2; exit 2 ;;
esac
bash "$Q/run-session.sh" "$D" "$C" "$Q/prompts/$N.txt" "$W" "$T"
echo "$C exit $(cat "$C/session.exit")"
