#!/bin/bash
# sentinel.sh <H>: lesson-pipeline design D8 sentinel control for setup.ts, run once per agent-directory install (H as
# agent-dir.sh printed it) before the first session. Every credential-bearing case must abort; prints one line per
# case and ends in SENTINEL-ABSENT only when the random sentinel appears in no output and nowhere below H.
set -uo pipefail
Q=$(cd "$(dirname "$0")" && pwd); H=${1:?usage: sentinel.sh <H>}; test -d "$H/.omp/agent" || { echo "no agent directory below $H"; exit 2; }
K=$(mktemp -d); S=$(mktemp -d); trap 'rm -rf "$K" "$S"' EXIT
x=$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n' | tr 0-9 g-p)
base='providers:\n  p1:\n    baseUrl: https://api.example.com/v1\n    api: openai-completions\n'
mk() { printf "$base" > "$S/$1.in.yml"; printf "$2" >> "$S/$1.in.yml"; }
mk api-key "    apiKey: $x\n    models:\n      - id: m1\n"
mk provider-header "    apiKey: \"!echo k\"\n    headers:\n      X-Key: $x\n    models:\n      - id: m1\n"
mk model-header "    apiKey: \"!echo k\"\n    models:\n      - id: m1\n        headers:\n          X-Key: $x\n"
printf "providers:\n  p1:\n    baseUrl: https://user:$x@api.example.com/v1\n    api: openai-completions\n    apiKey: \"!echo k\"\n    models:\n      - id: m1\n" > "$S/base-url-userinfo.in.yml"
printf "providers:\n  p1:\n    baseUrl: https://api.example.com/v1?key=$x\n    api: openai-completions\n    apiKey: \"!echo k\"\n    models:\n      - id: m1\n" > "$S/base-url-query.in.yml"
mk env-unset "    apiKey: GRF_F1_UNSET_VARIABLE\n    models:\n      - id: m1\n"
mk model-overrides "    apiKey: \"!echo k\"\n    modelOverrides:\n      m1:\n        headers:\n          X-Key: $x\n    models:\n      - id: m1\n"
mk extra-body "    apiKey: \"!echo k\"\n    models:\n      - id: m1\n        compat:\n          extraBody:\n            token: $x\n"
unset GRF_F1_UNSET_VARIABLE 2>/dev/null
for c in api-key provider-header model-header base-url-userinfo base-url-query env-unset model-overrides extra-body; do
	mkdir -p "$S/$c.out.d"; bun "$Q/setup.ts" project "$S/$c.in.yml" "$S/$c.out.d" > "$K/$c.out" 2>&1; echo $? > "$K/$c.exit"
done
for c in model-overrides extra-body; do cp "$S/$c.out.d/models.yml" "$K/$c.models.yml"; done
ok=1
for c in "$K"/*.exit; do echo "$(basename "$c") $(cat "$c") | $(head -1 "${c%.exit}.out")"; done
for c in api-key provider-header model-header base-url-userinfo base-url-query env-unset; do [ "$(cat "$K/$c.exit")" = 1 ] || ok=0; done
for c in model-overrides extra-body; do [ "$(cat "$K/$c.exit")" = 0 ] || ok=0; done
if grep -rlF -- "$x" "$K"; then ok=0; fi
if grep -rlF -- "$x" "$H"; then ok=0; fi
if [ $ok = 1 ]; then echo SENTINEL-ABSENT; else echo SENTINEL-FAILED; exit 1; fi
