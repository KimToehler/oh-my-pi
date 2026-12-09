#!/bin/bash
# agent-dir.sh <head|main>: a fresh agent directory (lesson-pipeline design D8) holding the team config of the work
# tree's head or of `main`, models.yml and config.yml projected to the one model M; prints the directory path.
set -euo pipefail
case "${1:-}" in head | main) ;; *) echo "usage: agent-dir.sh <head|main>" >&2; exit 2 ;; esac
Q=$(cd "$(dirname "$0")" && pwd); R=$(git -C "$Q" rev-parse --show-toplevel); M=onara/cc/claude-opus-5-5
DD=$(mktemp -d); SRC=$R
if [ "$1" = main ]; then SRC=$(mktemp -d); git -C "$R" archive main team-config | tar -x -C "$SRC"; fi
env -u OMP_PROFILE -u PI_PROFILE PI_CODING_AGENT_DIR="$DD" \
	bun -e "import { runInstall } from '$R/scripts/install-team-config.ts'; await runInstall({ repoDir: '$SRC', targets: ['$DD'], timestamp: 'f1' });" >/dev/null
bun "$Q/setup.ts" project "$HOME/.omp/agent/models.yml" "$DD" "$M" >&2
if [ "$1" = main ]; then rm -rf "$SRC"; fi
echo "$DD"
