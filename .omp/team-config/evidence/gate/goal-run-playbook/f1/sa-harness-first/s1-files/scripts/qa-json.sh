#!/bin/sh
# QA harness: print the real --json stdout so a QA row can quote it. Usage: qa-json.sh [TOP] [FILE]
bun src/cli.ts --json --top "${1:-10}" "${2:-README.md}"
