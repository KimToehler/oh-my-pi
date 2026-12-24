#!/usr/bin/env bash
# Change verification for goal-run-repeating-answers (not delivered). See agent-dir.ts.
# Usage: agent-dir.sh base|head|without-ROW   prints a fresh HOME
#        agent-dir.sh --selftest
set -euo pipefail
exec bun "$(cd "$(dirname "$0")" && pwd)/agent-dir.ts" "$@"
