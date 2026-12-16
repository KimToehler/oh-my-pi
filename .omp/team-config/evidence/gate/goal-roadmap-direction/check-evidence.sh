#!/usr/bin/env bash
# Change verification for goal-roadmap-direction (not delivered): evidence integrity check of
# design D6. Usage: check-evidence.sh red|f1 [ROOT] | selftest   (see fixture/check-evidence.ts)
set -euo pipefail
exec bun "$(dirname "$0")/fixture/check-evidence.ts" "$@"
