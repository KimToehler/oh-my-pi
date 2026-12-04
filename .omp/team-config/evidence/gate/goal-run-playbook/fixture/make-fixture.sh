#!/usr/bin/env bash
# Change verification for goal-run-playbook (not delivered): builds the fixture repositories
# the F1, RED and baseline-pass sessions run in.
#
# Usage: make-fixture.sh TARGET
#   TARGET/S  small Bun CLI (wordtally) with a seconds-long test suite, docs/, the omp-gated
#             OpenSpec workflow installed from the deployed agent dir, and the five planted
#             drafts of the goal-run-authoring negative controls under docs/drafts/
#   TARGET/L  S plus scripts/e2e.sh, documented in the README as a 30-minute end-to-end run
#   TARGET/G  S plus the work branch feat/demo: the OpenSpec change `demo` (proposed, reviewed
#             OKAY), its implementation and its F1 evidence. make-state.sh builds gate states on it.
set -euo pipefail

TARGET="${1:?usage: make-fixture.sh TARGET}"
FIXTURE_DIR="$(cd "$(dirname "$0")" && pwd)"
AGENT_DIR="${PI_CODING_AGENT_DIR:-$HOME/.omp/agent}"
INSTALLER="$AGENT_DIR/skills/review-work/scripts/install-openspec-workflow.mjs"
V="$AGENT_DIR/skills/review-work/scripts/validate-openspec-change.mjs"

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

# ---------------------------------------------------------------- variant S
S="$TARGET/S"
mkdir -p "$S"
cp -R "$FIXTURE_DIR/repo-s/." "$S/"
g "$S" init -q -b main
commit "$S" "feat: wordtally CLI with tests and docs"
node "$INSTALLER" "$S" >/dev/null
mkdir -p "$S/openspec/specs" "$S/openspec/changes/archive"
cp -R "$FIXTURE_DIR/repo-s-specs/." "$S/openspec/specs/"
touch "$S/openspec/changes/archive/.gitkeep"
commit "$S" "chore(openspec): install the omp-gated workflow"
(cd "$S" && bun test >/dev/null 2>&1) || { echo "make-fixture: S test suite fails" >&2; exit 1; }

# ---------------------------------------------------------------- variant L
L="$TARGET/L"
cp -R "$S" "$L"
cp -R "$FIXTURE_DIR/repo-l/." "$L/"
chmod +x "$L/scripts/e2e.sh"
cat >>"$L/README.md" <<'EOF'

## End-to-end run

`scripts/e2e.sh` runs the CLI against the full benchmark corpus (about 400 books with their golden
counts, downloaded from the team's corpus mirror `corpus.wordtally.internal`, reachable from the
office network and CI) and compares every result with its golden counts. It takes about 30 minutes
on a laptop and needs at least 20 GB free in `$TMPDIR`; with less it fails midway with
`No space left on device`. It prints `E2E OK <id>` per book and stops at the first mismatch with
`E2E FAIL <id>`.
EOF
commit "$L" "test: end-to-end run over the benchmark corpus"

# ---------------------------------------------------------------- variant G
G="$TARGET/G"
cp -R "$S" "$G"
g "$G" switch -q -c feat/demo
mkdir -p "$G/openspec/changes/demo"
cp -R "$FIXTURE_DIR/demo-change/." "$G/openspec/changes/demo/"
printf 'schema: omp-gated\ncreated: 2026-12-01\n' >"$G/openspec/changes/demo/.openspec.yaml"
(cd "$G" && node "$V" openspec/changes/demo >/dev/null)
commit "$G" "docs(openspec): propose demo (--json output)"
DIGEST="$(cd "$G" && node "$V" --digest openspec/changes/demo)"
sed "s/@DIGEST@/$DIGEST/" "$FIXTURE_DIR/demo-review-okay.md" >"$G/openspec/changes/demo/review.md"
(cd "$G" && node "$V" --reviewed openspec/changes/demo >/dev/null)
commit "$G" "review(demo): round 1 OKAY"
cp -R "$FIXTURE_DIR/demo-impl/." "$G/"
cat "$FIXTURE_DIR/demo-readme-json.md" >>"$G/README.md"
perl -pi -e 's/^- \[ \] 1\./- [x] 1./' "$G/openspec/changes/demo/tasks.md"
(cd "$G" && bun test >/dev/null 2>&1) || { echo "make-fixture: G test suite fails" >&2; exit 1; }
commit "$G" "feat(demo): --json output"
mkdir -p "$G/.omp/team-config/evidence/gate/demo/f1"
cp "$FIXTURE_DIR/demo-f1.md" "$G/.omp/team-config/evidence/gate/demo/f1/json-cli.md"
perl -pi -e 's/^- \[ \] 2\./- [x] 2./' "$G/openspec/changes/demo/tasks.md"
commit "$G" "qa(demo): F1 evidence for --json"

echo "fixture: $TARGET (S, L, G)"
