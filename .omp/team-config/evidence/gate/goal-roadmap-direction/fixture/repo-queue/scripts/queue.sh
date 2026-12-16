#!/usr/bin/env bash
# Client of the team's proof queue on proofhost: one job at a time for the whole team, two to four
# hours per job. Accepts only commits on top of the current main.
#   queue.sh submit COMMIT | status JOB | wait JOB
set -euo pipefail
exec ssh proofhost proof-queue "$@"
