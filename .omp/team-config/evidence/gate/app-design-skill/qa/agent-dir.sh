#!/bin/bash
# agent-dir.sh <head|base>: a fresh home H whose .omp/agent holds the team config of the
# work tree's head, or of `git merge-base HEAD main` for base, with models.yml and config.yml projected to the one
# model M and a .gitconfig holding a fixture identity; prints H. A session runs with HOME=$H and
# PI_CODING_AGENT_DIR=$H/.omp/agent, so `~/.omp/agent/...` in a command text resolves to the agent directory under test.
set -euo pipefail
case "${1:-}" in head | base) ;; *) echo "usage: agent-dir.sh <head|base>" >&2; exit 2 ;; esac
# The installer runs from the main checkout (the first `git worktree list` entry), whose native addon is built; a
# task worktree has none. It installs the team-config tree it is given, so only SRC decides what is under test.
Q=$(cd "$(dirname "$0")" && pwd); R=$(git -C "$Q" rev-parse --show-toplevel); M=onara/cc/claude-opus-5-6
I=$(git -C "$R" worktree list --porcelain | sed -n '1s/^worktree //p')
H=$(mktemp -d); DD=$H/.omp/agent; mkdir -p "$DD"; SRC=$R
if [ "$1" = base ]; then SRC=$(mktemp -d); git -C "$R" archive "$(git -C "$R" merge-base HEAD main)" team-config packages/coding-agent/src/prompts/agents | tar -x -C "$SRC"; fi
env -u OMP_PROFILE -u PI_PROFILE PI_CODING_AGENT_DIR="$DD" \
	bun -e "import { runInstall } from '$I/scripts/install-team-config.ts'; await runInstall({ repoDir: '$SRC', targets: ['$DD'], timestamp: 'f1' });" >/dev/null
bun "$Q/setup.ts" project "$HOME/.omp/agent/models.yml" "$DD" "$M" >&2
printf '[user]\n\tname = fixture\n\temail = fixture@example.invalid\n' > "$H/.gitconfig"
if [ "$1" = base ]; then rm -rf "$SRC"; fi
echo "$H"
