#!/bin/bash
# Snapshot one fixture: git status --porcelain, then SHA-256 of every document under docs/.
# usage: snap.sh <fixture dir>   (prints to stdout). One-off evidence helper.
set -euo pipefail
cd "$1"
echo "## git status --porcelain"
git status --porcelain
echo "## sha256 of every document under docs/"
find docs -type f | LC_ALL=C sort | while read -r f; do shasum -a 256 "$f"; done
