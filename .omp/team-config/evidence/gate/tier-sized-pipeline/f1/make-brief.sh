#!/usr/bin/env bash
# Prints the delivered `standard` review brief from the DEPLOYED omp-gated schema: review step 3's fixed
# brief with the two paths filled in, then the all-scopes paragraph, both verbatim (dedented).
# make-brief.sh REPO_ROOT CHANGE_DIR
set -euo pipefail
SCHEMA="$HOME/.omp/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml"
awk -v root="$1" -v change="$2" '
	/^ {9}Repository root: <absolute repository root>$/ { on = 1 }
	on && /^ {9}All scopes \(the single `standard` item\):$/ { on = 0; scope = 1; next }
	scope && /^ {9}Scope A \(item 1 of a `risky` round\):$/ { exit }
	on || scope {
		line = $0; sub(/^ {9}/, "", line)
		if (line == "Repository root: <absolute repository root>") line = "Repository root: " root
		if (line == "Change directory: <absolute change directory>") line = "Change directory: " change
		buf = buf line "\n"
	}
	END { sub(/\n+$/, "\n", buf); printf "%s", buf }
' "$SCHEMA"
