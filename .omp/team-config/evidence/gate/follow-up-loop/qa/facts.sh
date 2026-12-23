#!/bin/bash
# facts.sh <fixture> [<base commit> <digest before>]: the state Git shows of a fixture, one fact per line (facts.ts).
# Without a base commit it describes the start state. It states facts and judges nothing.
set -euo pipefail
exec bun "$(cd "$(dirname "$0")" && pwd)/facts.ts" "$@"
