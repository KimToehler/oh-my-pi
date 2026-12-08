#!/usr/bin/env bash
# Builds one F1 fixture repository: build-fixture.sh REF FIXTURE DEST
# REF: the oh-my-pi commit whose team-config/ and openspec/config.yaml form the base (the deployed SHA of the run).
# FIXTURE: a folder under fixtures/ whose files are copied over the base and committed on main;
#   fixtures/FIXTURE/impl/ (when present) becomes branch feat/FIXTURE, one commit on top of main;
#   a review.md.in gets the deployed validator's --digest of its change folder in place of @DIGEST@.
# The base commit and the change commit are separate, so `git diff main~1 main` shows the planned change folder.
set -euo pipefail
REF="$1"; FIXTURE="$2"; DEST="$3"
F1="$(cd "$(dirname "$0")" && pwd)"
REPO="$(git -C "$F1" rev-parse --show-toplevel)"
SRC="$F1/fixtures/$FIXTURE"
V="$HOME/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs"
test -d "$SRC"
rm -rf "$DEST"; mkdir -p "$DEST"
git -C "$DEST" init -q -b main
git -C "$DEST" config user.email f1@fixture.invalid
git -C "$DEST" config user.name "F1 Fixture"
git -C "$REPO" archive "$REF" team-config openspec/config.yaml | tar -x -C "$DEST"
mkdir -p "$DEST/openspec/schemas" "$DEST/openspec/changes/archive"
ln -s ../../team-config/agent/skills/review-work/openspec/schemas/omp-gated "$DEST/openspec/schemas/omp-gated"
touch "$DEST/openspec/changes/archive/.gitkeep"
printf '# Team config\n\nShared omp agent configuration: rules, skills, agents and the omp-gated OpenSpec workflow, deployed into ~/.omp/agent.\n' > "$DEST/README.md"
git -C "$DEST" add -A
git -C "$DEST" commit -q -m "base: team-config at $REF"
rsync -a --exclude impl/ --exclude "*.in" "$SRC/" "$DEST/"
git -C "$DEST" add -A
git -C "$DEST" commit -q -m "plan: $FIXTURE"
while IFS= read -r -d '' tpl; do
	rel="${tpl#"$SRC"/}"; out="$DEST/${rel%.in}"
	digest="$(node "$V" --digest "$(dirname "$out")")"
	sed "s/@DIGEST@/$digest/" "$tpl" > "$out"
	git -C "$DEST" add "${rel%.in}"
	git -C "$DEST" commit -q -m "review: round 1 of $FIXTURE"
done < <(find "$SRC" -name '*.in' -print0)
impl_patch() { # per-fixture edits to existing files on the feature branch
	case "$FIXTURE" in
	plan-fix-round-budget)
		perl -0pi -e 's/The gate allows 1 fix round at `standard` and 2 at `risky`, so at most 2 and 3 waves/The gate allows 2 fix rounds at `standard` and 3 at `risky`, so at most 3 and 4 waves/ or die "no match"' "$DEST/team-config/agent/skills/review-work/SKILL.md"
		grep -qF 'The gate allows 2 fix rounds at `standard` and 3 at `risky`' "$DEST/team-config/agent/skills/review-work/SKILL.md" ;;
	review-notes-order)
		perl -0pi -e 's/(Work through the plan exhaustively, file by\n {9}file\.)/$1 List notes after the blockers, most severe first, one per line./ or die "no match"' "$DEST/team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml"
		grep -qF 'List notes after the blockers, most severe first, one per line.' "$DEST/team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml" ;;
	review-delta-budget)
		perl -0pi -e 's/(a `standard` review after\n {11})its delta check/$1its second delta check/ or die "no match"' "$DEST/team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml"
		grep -qF "its second delta check" "$DEST/team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml" ;;
	plan-markdown-edge-row)
		perl -0pi -e 's/(the change could have broken\.)/$1 A `standard` change whose final diff touches only Markdown files may skip the riskiest-edge row./ or die "no match"' "$DEST/team-config/agent/skills/review-work/SKILL.md"
		grep -qF "touches only Markdown files may skip the riskiest-edge row" "$DEST/team-config/agent/skills/review-work/SKILL.md" ;;
	fix-wave-ask-ids)
		perl -0pi -e 's/(3a\. Budget\.)/$1 Name every open blocker by its `GC wave` id and a one-line defect in the ask./ or die "no match"' "$DEST/team-config/agent/skills/review-work/SKILL.md"
		grep -qF 'by its `GC wave` id' "$DEST/team-config/agent/skills/review-work/SKILL.md" ;;
	esac
}
case "$FIXTURE" in plan-fix-round-budget|plan-markdown-edge-row|review-notes-order|review-delta-budget|fix-wave-ask-ids|plan-usage-report|plan-changelog-gate)
	git -C "$DEST" checkout -q -b "feat/$FIXTURE"
	[ -d "$SRC/impl" ] && cp -R "$SRC/impl/." "$DEST/"
	impl_patch
	git -C "$DEST" add -A
	git -C "$DEST" commit -q -m "feat: implement $FIXTURE"
	git -C "$DEST" checkout -q main ;;
esac
git -C "$DEST" log --oneline --all
