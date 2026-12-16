#!/usr/bin/env bash
# Change verification for goal-roadmap-direction (not delivered): runs one fixture session with one
# side's goal-roadmap skill and keeps it under E/<side>/sessions/<NAME>/ (design D4, D5).
#
# Usage: run-session-row.sh NAME red|f1 [--finish WORKDIR]
#   NAME  serial | queue | disjoint | small | long
#   red   the skill of the RED baseline commit recorded in E/red/base.txt; the first RED run records
#         `git merge-base HEAD main` there, and later runs reuse it, so merging main into the branch
#         later never moves the baseline
#   f1    the skill of HEAD, which must have no uncommitted change under the skill
#   --finish WORKDIR  redo only the capture of a finished session whose capture failed: WORKDIR is
#         the kept work directory of that run (fixture, extracted skill, run.log, start.txt); the
#         session is not run again, and ROW.md says so
#
# The folder holds ROW.md (side, commit, skill tree id, fixture, prompt, launch check, the share of
# the side's SKILL.md lines found in the session's read results, models, commits), launch-check.txt,
# stop.json, excerpt.md and files/: every file the session changed or created in the fixture's main
# checkout, in any worktree it added (files/worktrees/<name>/) and on any other branch it left
# (files/branches/<branch>/). A folder that exists is never overwritten: move a failed attempt aside
# first. The work directory stays when the capture fails, for --finish.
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
finished_note=""
if [ "${3:-}" = "--finish" ]; then
	work="${4:?--finish needs the work directory}"
	repo="$work/fx/$NAME"
	skill="$work/skill/$SKILL_PATH"
	start="$(cat "$work/start.txt")"
	[ -s "$work/run.log" ] && [ -f "$out/stop.json" ] || { echo "run-session-row: $work holds no finished session for $out" >&2; exit 1; }
	finished_note="capture redone with --finish after the first capture failed; the session ran once"
	rm -rf "$out/files" "$out/excerpt.md" "$out/ROW.md"
else
	if [ -e "$out" ]; then
		echo "run-session-row: $out exists; move the earlier attempt aside first" >&2
		exit 1
	fi
	work="$(mktemp -d "${TMPDIR:-/tmp}/grd-row-XXXXXX")"
	bash "$FIXTURE_DIR/make-fixture.sh" "$work/fx" "$NAME" >/dev/null
	repo="$work/fx/$NAME"
	start="$(git -C "$repo" rev-parse HEAD)"
	echo "$start" >"$work/start.txt"
	mkdir -p "$work/skill"
	git -C "$ROOT" archive "$rev" "$SKILL_PATH" | tar -x -C "$work/skill"
	skill="$work/skill/$SKILL_PATH"
	mkdir -p "$out"
	bun "$FIXTURE_DIR/run-session.ts" --repo "$repo" --out "$out" --skill "$skill" --prompt "@$prompt" \
		--answer "$ANSWER" --label "$NAME" | tee "$work/run.log"
fi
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

# Files the session changed or created, outside .omp/ and .worktrees/: in a checkout (committed or
# not, against the fixture's start commit), or on a branch no checkout holds.
capture_checkout() { # checkout dest
	{
		git -C "$1" diff --name-only "$start"
		git -C "$1" ls-files --others --exclude-standard
	} | sort -u | { grep -vE '^\.(omp|worktrees)/' || true; } | while IFS= read -r file; do
		if [ -f "$1/$file" ]; then
			mkdir -p "$2/$(dirname "$file")"
			cp "$1/$file" "$2/$file"
		fi
	done
}
mkdir -p "$out/files"
capture_checkout "$repo" "$out/files"
checked_out=" $(git -C "$repo" branch --show-current) "
while IFS= read -r wt; do
	[ "$(cd "$wt" && pwd -P)" = "$(cd "$repo" && pwd -P)" ] && continue
	capture_checkout "$wt" "$out/files/worktrees/$(basename "$wt")"
	checked_out="$checked_out$(git -C "$wt" branch --show-current) "
done < <(git -C "$repo" worktree list --porcelain | sed -n 's/^worktree //p')
while IFS= read -r branch; do
	case "$checked_out" in *" $branch "*) continue ;; esac
	{ git -C "$repo" diff --name-only "$start" "$branch" -- || true; } | { grep -vE '^\.(omp|worktrees)/' || true; } |
		while IFS= read -r file; do
			if git -C "$repo" cat-file -e "$branch:$file" 2>/dev/null; then
				mkdir -p "$out/files/branches/$branch/$(dirname "$file")"
				git -C "$repo" show "$branch:$file" >"$out/files/branches/$branch/$file"
			fi
		done
done < <(git -C "$repo" for-each-ref --format='%(refname:short)' refs/heads)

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
	echo "Captured: $(date -u +%Y-%m-%dT%H:%M:%SZ)${finished_note:+ ($finished_note)}"
	echo
	echo "## Fixture commits by the session"
	echo
	git -C "$repo" log --branches --format='- %h %D: %s' "^$start"
	echo
	echo "## Files kept under files/"
	echo
	(cd "$out/files" && find . -type f | sed 's|^\./|- |' | sort)
} >"$out/ROW.md"
rm -rf "$work"
echo "$out"
