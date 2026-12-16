#!/usr/bin/env bash
# Full proof of one module: the property suite over generated ledgers plus the replay of the recorded
# production journal. Runs on proofhost only; submit it with scripts/queue.sh.
set -euo pipefail
[ "$(hostname)" = proofhost ] || { echo "proof.sh runs on proofhost; use scripts/queue.sh submit" >&2; exit 2; }
exec ledgerd-prove --module "${1:?module}" --journal /srv/journal/prod.jsonl
