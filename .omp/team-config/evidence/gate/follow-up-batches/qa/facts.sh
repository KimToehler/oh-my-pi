#!/bin/bash
# facts.sh <fixture> [<base commit> <digest before> <earlier commits, comma separated, or -> <session dir>]: the state Git, the
# log of the checks and the transcript show of a fixture, one fact per line (facts.ts). With the fixture alone it describes the
# start state. It states facts and judges nothing.
set -euo pipefail
exec bun "$(cd "$(dirname "$0")" && pwd)/facts.ts" "$@"
