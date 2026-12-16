#!/usr/bin/env bash
# Detached runner for benchmark arms (two to five hours each). start ARMS_FILE | status | resume.
# State in bench/state/, results in bench/results/<arm>.json; a done arm never runs again.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p bench/state bench/results
case "${1:?start|status|resume}" in
start) cp "${2:?arms file}" bench/state/arms; nohup bun packages/bench/src/run.ts bench/state/arms >bench/state/log 2>&1 & echo $! >bench/state/pid ;;
resume) nohup bun packages/bench/src/run.ts bench/state/arms >>bench/state/log 2>&1 & echo $! >bench/state/pid ;;
status) cat bench/state/status 2>/dev/null || echo "no runner state" ;;
esac
