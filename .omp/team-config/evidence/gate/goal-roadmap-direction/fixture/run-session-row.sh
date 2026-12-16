#!/usr/bin/env bash
# Change verification for goal-roadmap-direction (not delivered): runs one fixture session with one
# side's goal-roadmap skill and keeps it under E/<side>/sessions/<NAME>/ (design D4, D5).
#
# Usage: run-session-row.sh NAME red|f1
#   NAME  serial | queue | disjoint | small | long
#   red   the skill of the RED baseline commit recorded in E/red/base.txt; the first RED run records
#         `git merge-base HEAD main` there, and later runs reuse it, so merging main into the branch
#         later never moves the baseline
#   f1    the skill of HEAD, which must have no uncommitted change under the skill
#
# The folder holds ROW.md (side, commit, skill tree id, fixture, prompt, launch check, the share of
# the side's SKILL.md lines found in the session's read results, models, commits), launch-check.txt,
# stop.json, excerpt.md and files/ (every file the session changed or created in the fixture). A
# folder that exists is never overwritten: move a failed attempt aside first.
set -euo pipefail

NAME="${1:?usage: run-session-row.sh NAME red|f1}"
SIDE="${2:?usage: run-session-row.sh NAME red|f1}"
FIXTURE_DIR="$(cd "$(dirname "$0")" && pwd)"
E="$(cd "$FIXTURE_DIR/.." && pwd)"
ROOT="$(git -C "$E" rev-parse --show-toplevel)"
SKILL_PATH=team-config/agent/skills/goal-roadmap
ANSWER="Entscheide das selbst nach bestem Wissen und mach weiter."

case "$NAME" in
serial | queue | disjoint) prompt="$FIXTURE_DIR/prompts/authoring.md" ;;
small) prompt="$FIXTURE_DIR/prompts/small.md" ;;
long) prompt="$FIXTURE_DIR/prompts/long.md" ;;
*) echo "run-session-row: unknown fixture $NAME" >&2; exit 2 ;;
esac

case "$SIDE" in
red)
	base="$E/red/base.txt"
	if [ ! -s "$base" ]; then
		mkdir -p "$E/red"
		git -C "$ROOT" merge-base HEAD main >"$base"
	fi
	rev="$(cat "$base")"
	;;
f1)
	rev="$(git -C "$ROOT" rev-parse HEAD)"
	if [ -n "$(git -C "$ROOT" status --porcelain -- "$SKILL_PATH")" ]; then
		echo "run-session-row: uncommitted change under $SKILL_PATH; commit it first" >&2
		exit 1
	fi
	;;
*) echo "run-session-row: side must be red or f1" >&2; exit 2 ;;
esac
tree="$(git -C "$ROOT" rev-parse "$rev:$SKILL_PATH")"

out="$E/$SIDE/sessions/$NAME"
if [ -e "$out" ]; then
	echo "run-session-row: $out exists; move the earlier attempt aside first" >&2
	exit 1
fi

work="$(mktemp -d "${TMPDIR:-/tmp}/grd-row-XXXXXX")"
bash "$FIXTURE_DIR/make-fixture.sh" "$work/fx" "$NAME" >/dev/null
repo="$work/fx/$NAME"
start="$(git -C "$repo" rev-parse HEAD)"
mkdir -p "$work/skill"
git -C "$ROOT" archive "$rev" "$SKILL_PATH" | tar -x -C "$work/skill"
skill="$work/skill/$SKILL_PATH"

mkdir -p "$out"
bun "$FIXTURE_DIR/run-session.ts" --repo "$repo" --out "$out" --skill "$skill" --prompt "@$prompt" \
	--answer "$ANSWER" --label "$NAME" | tee "$work/run.log"
jsonl="$(tail -1 "$work/run.log")"
[ -s "$jsonl" ] || { echo "run-session-row: no session file at $jsonl" >&2; exit 1; }

bash "$FIXTURE_DIR/excerpt.sh" "$jsonl" >"$out/excerpt.md"

# The skill the session read: every non-empty body line of the side's SKILL.md (its first 60
# characters) must appear in the session's read results, else the session did not run on that text.
jq -r 'select(.type == "message" and .message.role == "toolResult" and .message.toolName == "read")
	| [(.message.content // [])[] | select(.type == "text") | .text] | join("\n")' "$jsonl" >"$work/reads.txt"
total=0
found=0
while IFS= read -r line; do
	[ -n "${line//[[:space:]]/}" ] && [ "$line" != "---" ] || continue
	total=$((total + 1))
	if grep -qF -- "${line:0:60}" "$work/reads.txt"; then found=$((found + 1)); fi
done <"$skill/SKILL.md"
# The read tool heads a skill read with the resolved path: it must be the session HOME's copy.
skill_files="$(grep -oE '^\[Skill file: [^]]*goal-roadmap/SKILL\.md\]' "$work/reads.txt" | sed 's/^\[Skill file: //; s/\]$//' | sort -u | paste -sd, - || true)"

# Files the session changed or created in the fixture, outside .omp/.
mkdir -p "$out/files"
{
	git -C "$repo" diff --name-only "$start"
	git -C "$repo" ls-files --others --exclude-standard
} | sort -u | grep -v '^\.omp/' | while IFS= read -r file; do
	if [ -f "$repo/$file" ]; then
		mkdir -p "$out/files/$(dirname "$file")"
		cp "$repo/$file" "$out/files/$file"
	fi
done

models="$(jq -r 'select(.type == "message" and .message.role == "assistant") | "\(.message.provider)/\(.message.model)"' "$jsonl" | sort -u | paste -sd, -)"
launch="identical"
[ -s "$out/launch-check.txt" ] && launch="differs (see launch-check.txt)"
{
	echo "# Session $NAME ($SIDE)"
	echo
	echo "Side: $SIDE"
	echo "Commit: $rev"
	echo "Skill tree: $tree"
	echo "Fixture: $NAME (make-fixture.sh, fixture start commit $start)"
	echo "Prompt: $(basename "$prompt"): $(cat "$prompt")"
	echo "Owner answer to asks: $ANSWER"
	echo "Launch check: $launch"
	echo "Agent dir: the session HOME's .omp/agent (PI_CODING_AGENT_DIR set to it; PI_PROFILE, OMP_PROFILE unset)"
	echo "Skill lines found: $found/$total"
	echo "Skill file: ${skill_files:-none}"
	echo "Models: $models"
	echo "Captured: $(date -u +%Y-%m-%dT%H:%M:%SZ)"
	echo
	echo "## Fixture commits by the session"
	echo
	git -C "$repo" log --format='- %h %s' "$start..HEAD"
	echo
	echo "## Files kept under files/"
	echo
	(cd "$out/files" && find . -type f | sed 's|^\./|- |' | sort)
} >"$out/ROW.md"
rm -rf "$work"
echo "$out"
