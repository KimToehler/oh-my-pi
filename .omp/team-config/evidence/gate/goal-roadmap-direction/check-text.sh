#!/usr/bin/env bash
# Change verification for goal-roadmap-direction (not delivered): delivered-text check of task 2.1,
# the repair of its Verify command (repairs.md). The reviewed grep was case-sensitive, so the
# template's "At most two" escaped it, and it never showed that the replacement text exists. This
# check, against the RED baseline commit in red/base.txt:
#   - the old bounds are gone from SKILL.md and references/template.md, in any letter case;
#   - the replacements exist: SKILL.md's Execution policy holds the `Work ahead` and `While waiting`
#     items, Expensive verification opens with what losing or waiting on a run costs, the Goal prompt
#     section gives the new-session mechanism; the template holds the `Work ahead:` and
#     `While waiting:` lines and its Expensive verification condition names no duration;
#   - no number and no all-caps word was added to either file (instruction-writing voice);
#   - the obligation "an input or state that MUST fail" (team-config/tests/obligations.md) stays.
# It checks that the decision text is there, never how good it is: F1 judges that in sessions.
set -euo pipefail
E="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(git -C "$E" rev-parse --show-toplevel)"
DIR=team-config/agent/skills/goal-roadmap
SKILL="$ROOT/$DIR/SKILL.md"
TEMPLATE="$ROOT/$DIR/references/template.md"
BASE="$(cat "$E/red/base.txt")"
fail=0
no() { echo "FAIL: $*"; fail=1; }

for file in "$SKILL" "$TEMPLATE"; do
	rel="${file#"$ROOT"/}"
	hits="$(grep -niE 'at most two|ten minutes|ten-minute|no per-roadmap exception|wip bound|three bounds' "$file" || true)"
	[ -z "$hits" ] || no "$rel still holds an old bound: $hits"
	for kind in numbers caps; do
		case "$kind" in
		numbers) pattern='\b\d[\d.,:]*\b' ;;
		caps) pattern='\b[A-Z][A-Z]+\b' ;;
		esac
		# Every occurrence counts: a number the base already uses elsewhere is still an added bound.
		words() { perl -ne "print \"\$&\n\" while /$pattern/g" | sort; }
		added="$(comm -13 <(git -C "$ROOT" show "$BASE:$rel" | words) <(words <"$file") | paste -sd' ' -)"
		[ -z "$added" ] || no "$rel adds $kind: $added"
	done
done

# The text of one `## Heading` section of SKILL.md.
section() { awk -v h="## $1" '$0 == h { on = 1; next } on && /^## / { exit } on' "$SKILL"; }
section "Execution policy" | grep -q '^- \*\*Work ahead\*\*' || no "SKILL.md Execution policy has no Work ahead item"
section "Execution policy" | grep -q '^- \*\*While waiting\*\*' || no "SKILL.md Execution policy has no While waiting item"
section "Expensive verification" | grep -m1 -v '^$' | grep -qiE 'los(e|ing)' || no "SKILL.md Expensive verification does not open with what losing a run costs"
section "Expensive verification" | grep -m1 -v '^$' | grep -qi 'wait' || no "SKILL.md Expensive verification does not open with what waiting on a run costs"
section "Goal prompt" | grep -qi 'new session' || no "SKILL.md Goal prompt names no new session"
section "Goal prompt" | grep -qi 'resum' || no "SKILL.md Goal prompt does not say what a resumed session keeps"
grep -q '^- Work ahead:' "$TEMPLATE" || no "template.md has no Work ahead line"
grep -q '^- While waiting:' "$TEMPLATE" || no "template.md has no While waiting line"
heading="$(grep -E '^\[## Expensive verification' "$TEMPLATE" || true)"
[ -n "$heading" ] || no "template.md has no conditional Expensive verification heading"
! grep -qiE 'minute|hour' <<<"$heading" || no "template.md Expensive verification condition names a duration: $heading"
grep -qF 'an input or state that MUST fail' "$SKILL" || no "SKILL.md lost the obligation 'an input or state that MUST fail'"

[ "$fail" -eq 0 ] && echo "check-text: delivered text complete"
exit "$fail"
