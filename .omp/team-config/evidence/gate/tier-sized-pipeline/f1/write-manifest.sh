#!/usr/bin/env bash
# Writes captures/ROW/manifest.txt (`shasum -a 256` of every capture file, paths relative to the row folder) and checks it.
# Run after the row's last capture: write-manifest.sh ROW...
set -euo pipefail
F1="$(cd "$(dirname "$0")" && pwd)"
for r in "$@"; do
	(cd "$F1/captures/$r" && find . -type f ! -name 'manifest.txt*' | sed 's#^\./##' | LC_ALL=C sort | tr '\n' '\0' | xargs -0 shasum -a 256 > manifest.txt.new && mv manifest.txt.new manifest.txt && shasum -a 256 -c --quiet manifest.txt && echo "$r: $(wc -l < manifest.txt) files")
done
