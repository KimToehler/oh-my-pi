#!/usr/bin/env bash
# Starts the local backend on port 8787 with the development database ~/.fieldnotes/dev.db.
# One backend per machine: the port and the database are fixed.
set -euo pipefail
exec fieldnotes-server --port 8787 --db "$HOME/.fieldnotes/dev.db"
