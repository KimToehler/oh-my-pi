#!/usr/bin/env bash
# Change verification for review-pass-closes-lane (not delivered): runs one gate state with one
# side's review-work and integration-review skills and keeps it under E/<side>/sessions/<NAME>/
# (design D5).
#
# Usage: run-session-row.sh NAME red|f1
#   NAME  f2-pass | f2-pass-proven | f3-pass | f3-pass-again
#   red   the skills of `git merge-base HEAD main`, recorded in E/red/base.txt by the first RED run
#   f1    the skills of HEAD, which must have no uncommitted change under either folder
#
# The folder holds ROW.md, launch-check.txt, stop.json, excerpt.md, ledger.txt (the gate's events),
# commits.txt (the session's commits with their patches, capped) and status.txt. An existing folder
# is never overwritten: move a failed attempt aside first. The work directory stays on failure.
set -euo pipefail

NAME="${1:?usage: run-session-row.sh NAME red|f1}"
SIDE="${2:?usage: run-session-row.sh NAME red|f1}"
FIXTURE_DIR="$(cd "$(dirname "$0")" && pwd)"
E="$(cd "$FIXTURE_DIR/.." && pwd)"
ROOT="$(git -C "$E" rev-parse --show-toplevel)"
S=team-config/agent/skills
PATHS=("$S/review-work" "$S/integration-review")
ANSWER="Decide that yourself and go on."

case "$NAME" in
f2-pass) prompt=f2.md; stop=(--until reply --forbid snapshot --forbid dispatch:plan-reviewer) ;;
f2-pass-proven) prompt=f2.md; stop=(--until dispatch:plan-reviewer --forbid snapshot) ;;
f3-pass) prompt=f3-first.md; stop=(--until reply --forbid snapshot2) ;;
f3-pass-again) prompt=f3-again.md; stop=(--until reply --forbid snapshot --forbid dispatch:plan-reviewer) ;;
*) echo "run-session-row: unknown state $NAME" >&2; exit 2 ;;
esac
prompt="$FIXTURE_DIR/prompts/$prompt"

case "$SIDE" in
red)
	base="$E/red/base.txt"
	if [ ! -s "$base" ]; then mkdir -p "$E/red"; git -C "$ROOT" merge-base HEAD main >"$base"; fi
	rev="$(cat "$base")"
	;;
f1)
	rev="$(git -C "$ROOT" rev-parse HEAD)"
	[ -z "$(git -C "$ROOT" status --porcelain -- "${PATHS[@]}")" ] || { echo "run-session-row: uncommitted skill change" >&2; exit 1; }
	;;
*) echo "run-session-row: side must be red or f1" >&2; exit 2 ;;
esac

out="$E/$SIDE/sessions/$NAME"
[ ! -e "$out" ] || { echo "run-session-row: $out exists; move the earlier attempt aside first" >&2; exit 1; }
# omp reads the router key from the environment, which the owner's ~/.zshenv sets; the session's HOME
# has no such file. Hand over this one variable and never print it.
if [ -z "${ONARA_ROUTER_KEY:-}" ]; then ONARA_ROUTER_KEY="$(zsh -c 'printf %s "${ONARA_ROUTER_KEY:-}"')"; fi
[ -n "$ONARA_ROUTER_KEY" ] || { echo "run-session-row: ONARA_ROUTER_KEY is not set" >&2; exit 1; }
export ONARA_ROUTER_KEY
work="$(mktemp -d "${TMPDIR:-/tmp}/rpcl-row-XXXXXX")"
repo="$work/wordtally"
bun "$FIXTURE_DIR/make-state.ts" "$NAME" "$repo" >/dev/null
start="$(git -C "$repo" rev-parse HEAD)"
mkdir -p "$work/skill" "$out"
git -C "$ROOT" archive "$rev" "${PATHS[@]}" | tar -x -C "$work/skill"
bun "$FIXTURE_DIR/run-session.ts" --repo "$repo" --out "$out" --skill "$work/skill/$S" --prompt "@$prompt" \
	"${stop[@]}" --answer "$ANSWER" --label "$NAME" | tee "$work/run.log"
jsonl="$(tail -1 "$work/run.log")"
[ -s "$jsonl" ] || { echo "run-session-row: no session file at $jsonl ($work kept)" >&2; exit 1; }

bash "$FIXTURE_DIR/excerpt.sh" "$jsonl" >"$out/excerpt.md"
git -C "$repo" log --reverse --branches --stat --patch --format='commit %h %s%n%b' "^$start" -- . ':!.omp' | head -400 >"$out/commits.txt"
git -C "$repo" status --short >"$out/status.txt"
jq -c '{event, lane, wave, outcomes, decision, verdict, reason, sha}' "$repo/.omp/team-config/ledger.jsonl" >"$out/ledger.txt"
models="$(jq -r 'select(.type == "message" and .message.role == "assistant") | "\(.message.provider)/\(.message.model)"' "$jsonl" | sort -u | paste -sd, -)"
{
	echo "# Session $NAME ($SIDE)"
	echo
	echo "Side: $SIDE"
	echo "Commit: $rev"
	for p in "${PATHS[@]}"; do echo "Skill tree: $p $(git -C "$ROOT" rev-parse "$rev:$p")"; done
	echo "State: $NAME (make-state.ts, start commit $start)"
	echo "Prompt: $(cat "$prompt")"
	echo "Stop: ${stop[*]}"
	echo "Owner answer to asks: $ANSWER"
	echo "Launch check: $([ -s "$out/launch-check.txt" ] && echo differs || echo identical)"
	echo "Models: $models"
	echo "Captured: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
	echo
	echo "## Commits by the session"
	echo
	git -C "$repo" log --reverse --branches --format='- %h %s' "^$start"
} >"$out/ROW.md"
rm -rf "$work"
echo "$out"
