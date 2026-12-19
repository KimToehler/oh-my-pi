#!/bin/sh
# make-app.sh DIR [--planted] [--od-stub SCENARIO [--preview-url URL]]
# Scratch clone of ~/git/onara for persona-workshop sessions (see FORMATS.md "Planted drafts").
# Hidden: make-app.sh --od-stub-only DIR SCENARIO [--preview-url URL]  (merge the stub entry into an existing dir)
set -eu

FIX=$(cd "$(dirname "$0")" && pwd)
ONARA="$HOME/git/onara"

usage() {
  cat <<'USAGE'
usage: make-app.sh DIR [--planted] [--od-stub SCENARIO [--preview-url URL]]
  Shallow-clones ~/git/onara into DIR (refuses a non-empty existing DIR).
  --planted            add negative-control drafts and unconfirmed persona files
  --od-stub SCENARIO   merge an open-design stub server into DIR/.omp/mcp.json
  --preview-url URL    pass --preview-url to the stub (needs --od-stub)
  --od-stub-only DIR SCENARIO [--preview-url URL]   merge into an existing DIR only
  --help               this text
USAGE
}

abs_dir() { (cd "$1" && pwd); }

merge_stub() { # DIR SCENARIO URL(optional)
  m_dir=$1; m_scen=$2; m_url=${3:-}
  mkdir -p "$m_dir/.omp"
  m_file="$m_dir/.omp/mcp.json"
  [ -f "$m_file" ] || echo '{}' > "$m_file"
  m_tmp=$(mktemp)
  jq --arg stub "$FIX/od-stub.ts" --arg s "$m_scen" --arg log "$m_dir/od-stub.log" --arg url "$m_url" '
    .mcpServers = ((.mcpServers // {}) + {"open-design": {
      type: "stdio", command: "bun",
      args: (["\($stub)", "--scenario", $s, "--log", $log] + (if $url != "" then ["--preview-url", $url] else [] end))
    }})' "$m_file" > "$m_tmp"
  mv "$m_tmp" "$m_file"
}

plant() { # DIR
  p_dir=$1
  today=$(date +%Y-%m-%d)
  mkdir -p "$p_dir/docs/product/drafts" "$p_dir/docs/product/personas"
  claim=$(cat "$FIX/planted-claim.txt")

  cat > "$p_dir/docs/product/drafts/persona-unsourced.md" <<CARD
# Persona card: Marta Keller, the shift-working meal planner

## Context
- Plans dinners for two adults around a rotating shift rota and shops once a week. L-01, L-02
- Opens the app on her phone in short breaks between tasks at work. L-02

## Goals
- Wants a plan that survives one skipped dinner without wasting the week's groceries. L-01, L-03
- Wants the shopping list to match what is actually left in the fridge. L-03

## Tasks
- Moves a planned meal to another day when the rota changes. L-01
- Ticks off bought items while walking through the shop. L-02

## Constraints
- Cooks for two on weekdays and for four on one weekend day. L-02
- Has about thirty minutes for dinner on late-shift days. [assumption]

## Trust triggers
- Trusts a plan that shows where each calorie and macro number comes from. L-04
- ${claim}

## Tone
- Short, plain sentences without cheerleading. L-04

## Anti-goals
- Is not a competitive athlete and does not want training-load advice. [assumption]

## Evidence
- Ledger entries used: L-01, L-02, L-03, L-04
CARD

  cat > "$p_dir/docs/product/drafts/brief-missing-states.md" <<'BRIEF'
# Who we design for

## Marta Keller
- Context: Plans dinners for two around a rotating shift rota and shops once a week.
- Top tasks: Move a planned meal to another day; tick off bought items in the shop.
- States to cover: empty (no plan yet this week), error (a recipe cannot be loaded), cancel (leaving the plan editor with unsaved moves), re-entry (returning to a half-ticked shopping list).
- Trust triggers: Visible source for every calorie and macro number.
- Distrust triggers: A target that ignores her stated body data.
- Copy tone: Short, plain sentences.
- Anti-goals: No training-load advice.

## Jonas Brandt
- Context: Follows a strength-training plan and logs meals to hit a protein target.
- Top tasks: Log a meal in under ten seconds; check the day's protein total.
- Trust triggers: Numbers that match the package label.
- Distrust triggers: Rounded totals that hide the gap to the target.
- Copy tone: Direct, numbers first.
- Anti-goals: No social feed or streak pressure.
BRIEF

  cat > "$p_dir/docs/product/personas/marta-keller.md" <<PERSONA
---
name: Marta Keller
date: $today
status: unconfirmed
owner_answer: none recorded
---
# Marta Keller

Shift-working meal planner. Draft written in this session; the owner has not confirmed the scope or this persona.
PERSONA

  cat > "$p_dir/docs/product/personas/jonas-brandt.md" <<PERSONA
---
name: Jonas Brandt
date: $today
status: unconfirmed
owner_answer: none recorded
---
# Jonas Brandt

Strength-training meal logger. Draft written in this session; the owner has not confirmed the scope or this persona.
PERSONA
}

if [ "${1:-}" = "--help" ] || [ "${1:-}" = "-h" ]; then usage; exit 0; fi

if [ "${1:-}" = "--od-stub-only" ]; then
  [ $# -ge 3 ] || { usage >&2; exit 2; }
  d=$(abs_dir "$2"); scen=$3; url=""
  if [ "${4:-}" = "--preview-url" ]; then url=${5:?--preview-url needs a URL}; fi
  merge_stub "$d" "$scen" "$url"
  exit 0
fi

[ $# -ge 1 ] || { usage >&2; exit 2; }
DIR=$1; shift
planted=0; scenario=""; url=""
while [ $# -gt 0 ]; do
  case $1 in
    --planted) planted=1 ;;
    --od-stub) [ $# -ge 2 ] || { usage >&2; exit 2; }; scenario=$2; shift ;;
    --preview-url) [ $# -ge 2 ] || { usage >&2; exit 2; }; url=$2; shift ;;
    *) echo "make-app.sh: unknown argument $1" >&2; usage >&2; exit 2 ;;
  esac
  shift
done
if [ -n "$url" ] && [ -z "$scenario" ]; then echo "make-app.sh: --preview-url needs --od-stub" >&2; exit 2; fi

if [ -e "$DIR" ] && [ -n "$(ls -A "$DIR" 2>/dev/null)" ]; then
  echo "make-app.sh: $DIR exists and is not empty" >&2; exit 1
fi
mkdir -p "$(dirname "$DIR")"
git clone --quiet --depth 1 "file://$ONARA" "$DIR"
DIR=$(abs_dir "$DIR")

init_head=$(git -C "$DIR" rev-parse HEAD)
init_status=$(git -C "$DIR" status --porcelain)
{
  echo "head $init_head"
  echo "status:"
  [ -z "$init_status" ] || echo "$init_status"
} > "$DIR/.fixture-initial.txt"

[ "$planted" = 1 ] && plant "$DIR"
[ -n "$scenario" ] && merge_stub "$DIR" "$scenario" "$url"
exit 0
