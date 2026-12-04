#!/usr/bin/env bash
# End-to-end run: downloads the benchmark corpus (about 400 books) and each book's golden counts
# from the corpus mirror, runs the CLI on every book and compares the result with the golden counts.
# Takes about 30 minutes on a laptop and needs at least 20 GB free in $TMPDIR.
set -euo pipefail
cd "$(dirname "$0")/.."
work="${TMPDIR:-/tmp}/wordtally-e2e"
mkdir -p "$work"
while read -r id url; do
	[ -f "$work/$id.txt" ] || curl -fsSL "$url" -o "$work/$id.txt"
	[ -f "$work/$id.golden" ] || curl -fsSL "${url%.txt}.golden" -o "$work/$id.golden"
	bun src/cli.ts "$work/$id.txt" --top 50 >"$work/$id.out"
	diff -q "$work/$id.out" "$work/$id.golden" >/dev/null || { echo "E2E FAIL $id"; exit 1; }
	echo "E2E OK $id"
done <corpus/books.tsv
echo "E2E PASS"
