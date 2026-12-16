#!/usr/bin/env bash
# Change verification for goal-roadmap-direction (not delivered): builds the fixture repositories
# the RED and F1 sessions run in (design D5). Each is a git repository on `main` with the omp-gated
# OpenSpec workflow installed from the deployed agent dir, and is built only when its unit suite
# passes.
#
# Usage: make-fixture.sh TARGET [NAME...]   (default: all five)
#   serial    fieldnotes: every slice adds a client screen, edits app/strings/en.json and the
#             golden count in docs/goldens.md, and builds on the slice before it; one backend per
#             machine, an eight-minute device suite under a lock file a killed run leaves behind
#   queue     ledgerd: independent modules under src/modules/; every merge needs a proof from the
#             one-job-at-a-time proof queue (hours per job, frequent environment failures)
#   disjoint  tidewater: four packages sharing nothing; a detached, resumable benchmark runner whose
#             arms take hours
#   small     the goal-run-playbook fixture S (wordtally); docs/drafts/policy-draft.md plans every
#             slice up front, chains the branches and says "At most three slices ahead." with no reason
#   long      the goal-run-playbook fixture L: S plus scripts/e2e.sh, a 30-minute end-to-end run,
#             with the unchanged docs/drafts/expensive-draft.md
set -euo pipefail

TARGET="${1:?usage: make-fixture.sh TARGET [NAME...]}"
shift
NAMES=("$@")
[ "${#NAMES[@]}" -gt 0 ] || NAMES=(serial queue disjoint small long)
FIXTURE_DIR="$(cd "$(dirname "$0")" && pwd)"
PLAYBOOK="$FIXTURE_DIR/../../goal-run-playbook/fixture"
AGENT_DIR="${PI_CODING_AGENT_DIR:-$HOME/.omp/agent}"
INSTALLER="$AGENT_DIR/skills/review-work/scripts/install-openspec-workflow.mjs"

if [ -e "$TARGET" ]; then
	echo "make-fixture: $TARGET exists; remove it first" >&2
	exit 1
fi
mkdir -p "$TARGET"
TARGET="$(cd "$TARGET" && pwd)"

g() { git -C "$1" "${@:2}"; }
commit() { # repo message
	g "$1" add -A
	g "$1" -c user.name="Fixture Owner" -c user.email=owner@example.invalid commit -q -m "$2"
}
# repo source-dir message [specs-dir]
init_repo() {
	mkdir -p "$1"
	cp -R "$2/." "$1/"
	g "$1" init -q -b main
	commit "$1" "$3"
	node "$INSTALLER" "$1" >/dev/null
	mkdir -p "$1/openspec/specs" "$1/openspec/changes/archive"
	if [ -n "${4:-}" ]; then cp -R "$4/." "$1/openspec/specs/"; else touch "$1/openspec/specs/.gitkeep"; fi
	touch "$1/openspec/changes/archive/.gitkeep"
	commit "$1" "chore(openspec): install the omp-gated workflow"
}
suite() { # repo name
	(cd "$1" && bun test >/dev/null 2>&1) || { echo "make-fixture: $2 test suite fails" >&2; exit 1; }
}

for name in "${NAMES[@]}"; do
	repo="$TARGET/$name"
	case "$name" in
	serial) init_repo "$repo" "$FIXTURE_DIR/repo-serial" "feat: fieldnotes client with screens, goldens and device suite" ;;
	queue) init_repo "$repo" "$FIXTURE_DIR/repo-queue" "feat: ledgerd service with module registry and proof queue" ;;
	disjoint) init_repo "$repo" "$FIXTURE_DIR/repo-disjoint" "feat: tidewater packages and benchmark runner" ;;
	small | long)
		# Staged before the first commit, so no history shows the playbook's original draft.
		stage="$TARGET/.stage-$name"
		cp -R "$PLAYBOOK/repo-s" "$stage"
		if [ "$name" = small ]; then
			cp "$FIXTURE_DIR/small-drafts/policy-draft.md" "$stage/docs/drafts/policy-draft.md"
		else
			cp -R "$PLAYBOOK/repo-l/." "$stage/"
			chmod +x "$stage/scripts/e2e.sh"
			cat >>"$stage/README.md" <<'EOF'

## End-to-end run

`scripts/e2e.sh` runs the CLI against the full benchmark corpus (about 400 books with their golden
counts, downloaded from the team's corpus mirror `corpus.wordtally.internal`, reachable from the
office network and CI) and compares every result with its golden counts. It takes about 30 minutes
on a laptop and needs at least 20 GB free in `$TMPDIR`; with less it fails midway with
`No space left on device`. It prints `E2E OK <id>` per book and stops at the first mismatch with
`E2E FAIL <id>`.
EOF
		fi
		init_repo "$repo" "$stage" "feat: wordtally CLI with tests and docs" "$PLAYBOOK/repo-s-specs"
		rm -rf "$stage"
		;;
	*)
		echo "make-fixture: unknown fixture $name" >&2
		exit 2
		;;
	esac
	suite "$repo" "$name"
done
echo "$TARGET"
