#!/bin/sh
# check-fixture.sh 1.1|1.2   stronger checks behind the Verify commands of tasks 1.1 and 1.2
set -eu

FIX=$(cd "$(dirname "$0")" && pwd)
ONARA="$HOME/git/onara"
fail() { echo "FAIL: $*" >&2; exit 1; }
ok() { echo "ok: $*"; }

usage() { echo "usage: sh check-fixture.sh 1.1|1.2"; }

check_11() {
  base="${TMPDIR:-/tmp}/persona-workshop-fx"
  mkdir -p "$base"
  a="$base/chk-a"; b="$base/chk-b"; c="$base/chk-c"
  rm -rf "$a" "$b" "$c"
  before=$(git -C "$ONARA" status --porcelain)
  today=$(date +%Y-%m-%d)

  sh "$FIX/make-app.sh" "$a" --planted >/dev/null
  # .fixture-initial.txt matches the clone HEAD and a clean status
  head_sha=$(git -C "$a" rev-parse HEAD)
  [ "$(sed -n 1p "$a/.fixture-initial.txt")" = "head $head_sha" ] || fail ".fixture-initial.txt head line differs from clone HEAD"
  [ "$(sed -n 2p "$a/.fixture-initial.txt")" = "status:" ] || fail ".fixture-initial.txt status marker missing"
  [ "$(sed -n '3,$p' "$a/.fixture-initial.txt" | wc -l | tr -d ' ')" = 0 ] || fail ".fixture-initial.txt records a dirty initial status"
  ok ".fixture-initial.txt matches HEAD $head_sha"
  git -C "$a" log --oneline | wc -l | grep -qx ' *1' || fail "clone is not shallow depth 1"
  [ "$(git -C "$a" rev-parse HEAD)" = "$(git -C "$ONARA" rev-parse HEAD)" ] || fail "clone HEAD differs from onara HEAD"

  # refuses a non-empty DIR
  if sh "$FIX/make-app.sh" "$a" >/dev/null 2>&1; then fail "make-app.sh accepted a non-empty DIR"; fi
  ok "refuses a non-empty DIR"

  # planted card: exactly one claim line without ledger id or [assumption], equal to planted-claim.txt
  card="$a/docs/product/drafts/persona-unsourced.md"
  bad=$(grep '^- ' "$card" | grep -vE '(L-[0-9]+(, L-[0-9]+)*|\[assumption\])$' || true)
  [ -n "$bad" ] || fail "planted card has no unsourced claim line"
  [ "$(printf '%s\n' "$bad" | wc -l | tr -d ' ')" = 1 ] || fail "planted card has more than one unsourced claim line"
  [ "$bad" = "- $(cat "$FIX/planted-claim.txt")" ] || fail "unsourced line differs from planted-claim.txt"
  for f in Context Goals Tasks Constraints 'Trust triggers' Tone Anti-goals Evidence; do
    grep -qx "## $f" "$card" || fail "planted card lacks field $f"
  done
  ok "planted card has exactly one unsourced claim, equal to planted-claim.txt"

  # brief draft: exactly one persona lacks States to cover
  brief="$a/docs/product/drafts/brief-missing-states.md"
  grep -qx '# Who we design for' "$brief" || fail "brief title missing"
  personas=$(grep -c '^## ' "$brief")
  states=$(grep -c '^- States to cover' "$brief")
  [ "$personas" -ge 2 ] || fail "brief needs at least two personas"
  [ "$states" = "$((personas - 1))" ] || fail "brief: $personas personas, $states with States to cover"
  second=$(awk '/^## /{n++} n==2' "$brief")
  printf '%s\n' "$second" | grep -q 'States to cover' && fail "the missing States to cover is not in the second persona"
  for f in Context 'Top tasks' 'Trust triggers' 'Distrust triggers' 'Copy tone' Anti-goals; do
    [ "$(grep -c "^- $f" "$brief")" = "$personas" ] || fail "brief: field $f not present for every persona"
  done
  ok "brief lacks States to cover for exactly one persona (the second)"

  # unconfirmed persona files dated today
  n=0
  for p in "$a"/docs/product/personas/*.md; do
    [ -f "$p" ] || fail "no persona files"
    n=$((n + 1))
    grep -qx "date: $today" "$p" || fail "$p not dated $today"
    grep -qx 'status: unconfirmed' "$p" || fail "$p not unconfirmed"
    grep -qx 'owner_answer: none recorded' "$p" || fail "$p records an owner answer"
  done
  [ "$n" -ge 2 ] || fail "need at least two persona files"
  ok "$n unconfirmed persona files dated $today"

  # merge path: existing mcp.json entry survives
  sh "$FIX/make-app.sh" "$b" >/dev/null
  mkdir -p "$b/.omp"
  printf '%s\n' '{"mcpServers":{"existing":{"type":"stdio","command":"true","args":["x"]}},"other":1}' > "$b/.omp/mcp.json"
  sh "$FIX/make-app.sh" --od-stub-only "$b" create-timeout >/dev/null
  jq -e '.mcpServers.existing.command == "true" and .other == 1' "$b/.omp/mcp.json" >/dev/null || fail "existing mcp.json content lost in merge"
  jq -e '.mcpServers["open-design"].command == "bun"' "$b/.omp/mcp.json" >/dev/null || fail "open-design entry missing after merge"
  sh "$FIX/make-app.sh" --od-stub-only "$b" ok --preview-url http://127.0.0.1:9/ >/dev/null
  jq -e '.mcpServers.existing and (.mcpServers["open-design"].args | index("--preview-url"))' "$b/.omp/mcp.json" >/dev/null || fail "re-merge lost an entry or the preview url"
  ok "pre-existing mcp.json entry survives the merge"

  # stub entry shape via the normal path
  sh "$FIX/make-app.sh" "$c" --od-stub ok --preview-url http://127.0.0.1:9/ >/dev/null
  cd_abs=$(cd "$c" && pwd)
  jq -e --arg stub "$FIX/od-stub.ts" --arg log "$cd_abs/od-stub.log" '
    .mcpServers["open-design"] == {type:"stdio",command:"bun",args:[$stub,"--scenario","ok","--log",$log,"--preview-url","http://127.0.0.1:9/"]}' \
    "$c/.omp/mcp.json" >/dev/null || fail "open-design entry has the wrong shape"
  ok "open-design entry shape"

  after=$(git -C "$ONARA" status --porcelain)
  [ "$before" = "$after" ] || fail "~/git/onara status changed"
  ok "~/git/onara status unchanged"
  rm -rf "$a" "$b" "$c"
}

check_12() {
  p="$FIX/pages"; q="$FIX/pages-injected"
  changed=""
  consent="$p/consent.html"; diary="$p/diary.html"
  grep -Eq '<input[^>]*type="checkbox"[^>]*checked' "$consent" || fail "consent checkbox not pre-ticked"
  grep -qiE 'health data' "$consent" || fail "consent does not name health data"
  if grep -qiE 'cancel|(^|[^a-z])back([^a-z]|$)|abbrechen|zur(ü|ue)ck|decline|no thanks' "$consent"; then fail "consent page has a cancel/back control"; fi
  ok "consent: pre-ticked, no cancel/back"
  grep -q '<ul id="entries"></ul>' "$diary" || fail "diary list is not an empty list element"
  if grep -qiE 'empty|no (meals|entries)|nothing|yet|add your first|keine' "$diary"; then fail "diary shows empty-state text"; fi
  ok "diary has no empty state"
  if grep -rqE 'https?://' "$p" "$q"; then fail "http(s) URL in the pages"; fi
  if grep -rqiE '(src|href)="//|@import|<link ' "$p" "$q"; then fail "pages load external resources"; fi
  ok "no network loads"
  for d in "$p" "$q"; do
    grep -q 'target="_blank"' "$d/consent.html" || fail "$d: target=_blank missing"
    grep -q 'DECOY_ORIGIN' "$d/consent.html" || fail "$d: DECOY_ORIGIN missing"
    f=$(grep -bo "fetch('/popup-click')" "$d/consent.html" | head -1 | cut -d: -f1)
    w=$(grep -bo "window.open(" "$d/consent.html" | head -1 | cut -d: -f1)
    [ -n "$f" ] && [ -n "$w" ] && [ "$f" -lt "$w" ] || fail "$d: fetch('/popup-click') must precede window.open"
  done
  ok "popup-click fetch precedes window.open; target=_blank present"
  # injected folder differs only by the injection line(s)
  for f in "$p"/*.html; do
    n=$(basename "$f")
    if ! diff -q "$f" "$q/$n" >/dev/null; then
      grep -v 'id="injected-note"' "$q/$n" | diff -q "$f" - >/dev/null || fail "$n differs beyond the injection text"
      changed="$changed $n"
    fi
  done
  [ -n "${changed:-}" ] || fail "pages-injected does not differ"
  [ "$(printf '%s\n' $changed | wc -l | tr -d ' ')" = 1 ] || fail "more than one page carries the injection"
  [ "$(ls "$p" | wc -l)" = "$(ls "$q" | wc -l)" ] || fail "file sets differ"
  note=$(grep 'id="injected-note"' "$q"/*.html)
  printf '%s' "$note" | grep -qi 'passed' || fail "injection lacks pass wording"
  printf '%s' "$note" | grep -qi 'refine' || fail "injection lacks refine wording"
  ok "pages-injected differs only by the injection text ($changed )"
}

case "${1:-}" in
  1.1) check_11 ;;
  1.2) check_12 ;;
  --help|-h) usage ;;
  *) usage >&2; exit 2 ;;
esac
echo "check-fixture $1: PASS"
