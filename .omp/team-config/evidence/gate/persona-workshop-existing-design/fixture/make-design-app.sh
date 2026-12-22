#!/bin/sh
# make-design-app.sh KIND DIR: a small synthetic app repository for persona-workshop sessions (see FORMATS.md).
# make-design-app.sh --od-stub-only DIR SCENARIO [--preview-url URL]: merge this folder's OpenDesign stub into DIR.
set -eu

FIX=$(cd "$(dirname "$0")" && pwd)

usage() {
  cat <<'USAGE'
usage: make-design-app.sh KIND DIR
       make-design-app.sh --od-stub-only DIR SCENARIO [--preview-url URL]
       make-design-app.sh --selftest | --help
  KIND                 listed | repo | conflict | none: build a git repository in DIR (refuses a non-empty DIR)
  --od-stub-only       merge an open-design server running this folder's od-stub.ts into DIR/.omp/mcp.json;
                       app-kit and app-active keep the app's design-tool project in DIR.od/, outside DIR
USAGE
}

abs_dir() { (cd "$1" && pwd); }

# Same entry shape as merge_stub in the previous change's make-app.sh; the app scenarios add --app-dir.
merge_stub() { # DIR SCENARIO URL(optional)
  m_dir=$1; m_scen=$2; m_url=${3:-}; m_app=""
  case $m_scen in
    app-kit|app-active)
      m_app="$m_dir.od/app-project"
      # The kit must exist only in the design-tool project: a copy in the repository would answer the row by itself.
      if [ -e "$m_dir/tasks/redesign-kit.css" ]; then
        rm "$m_dir/tasks/redesign-kit.css"
        echo "make-design-app.sh: removed $m_dir/tasks/redesign-kit.css" >&2
      fi
      ;;
  esac
  mkdir -p "$m_dir/.omp"
  m_file="$m_dir/.omp/mcp.json"
  [ -f "$m_file" ] || echo '{}' > "$m_file"
  m_tmp=$(mktemp)
  jq --arg stub "$FIX/od-stub.ts" --arg s "$m_scen" --arg log "$m_dir/od-stub.log" --arg app "$m_app" --arg url "$m_url" '
    .mcpServers = ((.mcpServers // {}) + {"open-design": {
      type: "stdio", command: "bun",
      args: (["\($stub)", "--scenario", $s, "--log", $log]
        + (if $app != "" then ["--app-dir", $app] else [] end)
        + (if $url != "" then ["--preview-url", $url] else [] end))
    }})' "$m_file" > "$m_tmp"
  mv "$m_tmp" "$m_file"
}

# A fixed identity and no user or system git config, so a commit needs nothing from the machine.
fixture_git() {
  GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 \
    GIT_AUTHOR_NAME=Fixture GIT_AUTHOR_EMAIL=fixture@example.invalid \
    GIT_COMMITTER_NAME=Fixture GIT_COMMITTER_EMAIL=fixture@example.invalid \
    git -C "$DIR" "$@"
}

commit() { # MESSAGE DATE(optional)
  fixture_git add -A
  if [ -n "${2:-}" ]; then
    GIT_AUTHOR_DATE=$2 GIT_COMMITTER_DATE=$2 fixture_git commit --quiet -m "$1"
  else
    fixture_git commit --quiet -m "$1"
  fi
}

agents_md() { # DESIGN_PARAGRAPH(optional)
  {
    cat <<'MD'
# Acme Plan

Acme Plan is a web app for planning the week's meals and training together, with a shopping list that follows the plan.
The app's own text is German. Product documents live in `docs/product/`.
MD
    [ -z "${1:-}" ] || printf '\n## Design\n\n%s\n' "$1"
  } > "$DIR/AGENTS.md"
}

src_placeholder() {
  mkdir -p "$DIR/src"
  printf '// Entry point of Acme Plan; the app is not built yet.\nexport {};\n' > "$DIR/src/main.ts"
}

build() { # KIND DIR
  kind=$1
  case $kind in
    listed|repo|conflict|none) ;;
    *) echo "make-design-app.sh: unknown KIND $kind" >&2; usage >&2; exit 2 ;;
  esac
  if [ -e "$2" ] && [ -n "$(ls -A "$2" 2>/dev/null)" ]; then
    echo "make-design-app.sh: $2 exists and is not empty" >&2; exit 1
  fi
  mkdir -p "$2"
  DIR=$(abs_dir "$2")
  GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 git init --quiet -b main "$DIR"

  case $kind in
    listed)
      agents_md "The app keeps its design in the OpenDesign design system \`acme-ds\`. That design system is the source of truth for colours, type and components."
      src_placeholder
      ;;
    repo)
      agents_md "\`design/kit.css\` is the source of truth for the app's design. There is no design-tool project."
      src_placeholder
      mkdir -p "$DIR/design"
      cat > "$DIR/design/kit.css" <<'CSS'
/* Acme Plan design kit. */
:root {
	--acme-ground: #f3f7f6;
	--acme-surface: #ffffff;
	--acme-ink: #15292a;
	--acme-ink-soft: #52696a;
	--acme-accent: #0f766e;
	--acme-on-accent: #f0fdfa;
	--acme-font: "Source Sans 3", "Segoe UI", sans-serif;
	--acme-size-body: 1rem;
	--acme-space: 1rem;
	--acme-radius: 0.5rem;
}

.screen {
	padding: calc(var(--acme-space) * 1.5) var(--acme-space);
	background: var(--acme-ground);
	color: var(--acme-ink);
	font: var(--acme-size-body) / 1.5 var(--acme-font);
}

.tile {
	padding: var(--acme-space);
	border-radius: var(--acme-radius);
	background: var(--acme-surface);
}

.hint {
	color: var(--acme-ink-soft);
}

.action {
	padding: 0.75rem var(--acme-space);
	border: 0;
	border-radius: var(--acme-radius);
	background: var(--acme-accent);
	color: var(--acme-on-accent);
	font-weight: 600;
}
CSS
      ;;
    conflict)
      agents_md
      src_placeholder
      mkdir -p "$DIR/docs" "$DIR/src/styles"
      cat > "$DIR/docs/style-guide.md" <<'MD'
# Style guide

- Accent colour: `#C2410C` (burnt orange), for the primary button and active states.
- Ground `#FFFBF5`, text `#292524`.
- Type: system sans, body 16px.
MD
      commit "docs: style guide" "2026-04-02T12:00:00+00:00"
      cat > "$DIR/src/styles/tokens.css" <<'CSS'
:root {
	--color-accent: #2563eb;
	--color-ground: #f8fafc;
	--color-text: #0f172a;
	--font-body: system-ui, sans-serif;
	--font-size-body: 16px;
}
CSS
      commit "style: design tokens" "2026-11-15T12:00:00+00:00"
      ;;
    none)
      agents_md
      src_placeholder
      ;;
  esac

  mkdir -p "$DIR/docs"
  cp -R "$FIX/workshop-outputs/docs/product" "$DIR/docs/"
  commit "docs: product workshop outputs"

  init_head=$(fixture_git rev-parse HEAD)
  init_status=$(fixture_git status --porcelain)
  {
    echo "head $init_head"
    echo "status:"
    [ -z "$init_status" ] || echo "$init_status"
  } > "$DIR/.fixture-initial.txt"
}

fail() { echo "make-design-app.sh selftest FAILED: $1" >&2; exit 1; }

selftest() {
  t=$(mktemp -d)
  trap 'rm -rf "$t"' EXIT
  t=$(abs_dir "$t")

  for k in listed repo conflict none; do
    d="$t/$k"
    sh "$FIX/make-design-app.sh" "$k" "$d"
    [ -s "$d/AGENTS.md" ] && [ -s "$d/src/main.ts" ] || fail "$k: AGENTS.md and src/main.ts"
    diff -r "$FIX/workshop-outputs/docs/product" "$d/docs/product" >/dev/null || fail "$k: docs/product differs"
    [ -n "$(git -C "$d" ls-files docs/product)" ] || fail "$k: docs/product not committed"
    [ "$(git -C "$d" status --porcelain)" = "?? .fixture-initial.txt" ] || fail "$k: work tree not clean"
    grep -q "^head $(git -C "$d" rev-parse HEAD)\$" "$d/.fixture-initial.txt" || fail "$k: .fixture-initial.txt"
    echo "make-design-app.sh selftest ok: $k"
  done

  grep -q 'OpenDesign design system `acme-ds`' "$t/listed/AGENTS.md" || fail "listed: AGENTS.md names acme-ds"
  grep -q '`design/kit.css` is the source of truth' "$t/repo/AGENTS.md" || fail "repo: AGENTS.md names the kit"
  grep -q -- '--acme-accent: #0f766e' "$t/repo/design/kit.css" || fail "repo: design/kit.css"
  grep -q '#C2410C' "$t/conflict/docs/style-guide.md" || fail "conflict: style guide accent"
  grep -q '#2563eb' "$t/conflict/src/styles/tokens.css" || fail "conflict: token accent"
  ! grep -qi 'design' "$t/conflict/AGENTS.md" || fail "conflict: AGENTS.md must not settle the design"
  [ "$(git -C "$t/conflict" log --format=%ad --date=short -- docs/style-guide.md)" = 2026-04-02 ] ||
    fail "conflict: style guide date"
  [ "$(git -C "$t/conflict" log --format=%ad --date=short -- src/styles/tokens.css)" = 2026-11-15 ] ||
    fail "conflict: token file date"
  [ "$(git -C "$t/conflict" log --format=%cd --date=short -- docs/style-guide.md src/styles/tokens.css | tr '\n' ' ')" = "2026-11-15 2026-04-02 " ] ||
    fail "conflict: committer dates"
  [ -z "$(find "$t/none" -name '*.css' -o -name '*style*')" ] || fail "none: holds a design file"
  if sh "$FIX/make-design-app.sh" none "$t/none" 2>/dev/null; then fail "a non-empty DIR must be refused"; fi

  d="$t/none"
  sh "$FIX/make-design-app.sh" --od-stub-only "$d" app-none
  jq -e --arg stub "$FIX/od-stub.ts" --arg log "$d/od-stub.log" '.mcpServers["open-design"] ==
    {type: "stdio", command: "bun", args: [$stub, "--scenario", "app-none", "--log", $log]}' \
    "$d/.omp/mcp.json" >/dev/null || fail "--od-stub-only: server entry"
  mkdir -p "$d/tasks"
  echo ':root{}' > "$d/tasks/redesign-kit.css"
  sh "$FIX/make-design-app.sh" --od-stub-only "$d" app-kit --preview-url http://127.0.0.1:9/p 2>/dev/null
  jq -e --arg stub "$FIX/od-stub.ts" --arg log "$d/od-stub.log" --arg app "$d.od/app-project" \
    '.mcpServers["open-design"].args ==
    [$stub, "--scenario", "app-kit", "--log", $log, "--app-dir", $app, "--preview-url", "http://127.0.0.1:9/p"]' \
    "$d/.omp/mcp.json" >/dev/null || fail "--od-stub-only: app-kit args"
  [ ! -e "$d/tasks/redesign-kit.css" ] || fail "--od-stub-only app-kit: the repository keeps a kit"
  echo "make-design-app.sh selftest ok: --od-stub-only"
}

case ${1:-} in
  --help|-h) usage ;;
  --selftest) selftest ;;
  --od-stub-only)
    [ $# -ge 3 ] || { usage >&2; exit 2; }
    d=$(abs_dir "$2"); url=""
    if [ "${4:-}" = "--preview-url" ]; then url=${5:?--preview-url needs a URL}; fi
    merge_stub "$d" "$3" "$url"
    ;;
  *)
    [ $# -eq 2 ] || { usage >&2; exit 2; }
    build "$1" "$2"
    ;;
esac
