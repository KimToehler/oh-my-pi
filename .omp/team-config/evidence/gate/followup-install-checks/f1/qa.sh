#!/bin/bash
# QA of the installer checks. Usage: qa.sh <worktree> <base sha> <output directory>
# Runs the real `bun scripts/install-team-config.ts` in a clone of the worktree. HOME and
# PI_CODING_AGENT_DIR point into a temporary folder, so the real agent directory is never a target.
set -u
WT=$1 OUT=$3
BASE=$(git -C "$WT" rev-parse --verify "$2^{commit}") || exit 2
T=$(mktemp -d /tmp/ic-qa.XXXXXX)
R=$T/repo
BUN=$(command -v bun)
trap 'rm -rf "$T"' EXIT
cp -cR "$WT" "$R"
HEAD_SHA=$(git -C "$WT" rev-parse HEAD)
FAILED=0

use_head() { cp "$WT"/scripts/team-config-{models,settings}.ts "$R/scripts/"; }
use_base() {
	for f in models settings; do git -C "$WT" show "$BASE:scripts/team-config-$f.ts" >"$R/scripts/team-config-$f.ts"; done
}
# fresh: the shipped team config and no agent directory
fresh() { rm -rf "$R/team-config" "$T/home"; cp -cR "$WT/team-config" "$R/team-config"; mkdir -p "$T/home"; }
role() { sed -i '' "s|^modelRoles:|modelRoles:\\
  $1|" "$R/team-config/seed/config.yml"; }
rule() { printf '%s\n' "$@" >"$R/team-config/agent/rules/qa-probe.md"; }

install() {
	(cd "$R" && env -u NODE_ENV -u OMP_PROFILE -u PI_PROFILE -u PI_CONFIG_DIR HOME="$T/home" \
		PI_CODING_AGENT_DIR="$T/home/agent" "$BUN" scripts/install-team-config.ts) >"$T/out" 2>&1
	STATUS=$?
	echo "\$ bun scripts/install-team-config.ts   # $1"
	echo "exit $STATUS; agent directory exists: $([ -e "$T/home/agent" ] && echo yes || echo no)"
	grep -E 'nothing was installed|names no model|not a model|unknown|Unknown|Invalid|not set|does not|added \(' "$T/out" | grep -vE '^[0-9]+ \|' | sed "s|$T|<tmp>|g" | cut -c1-260
	echo
}
want() { # want <text> <condition...>
	if "${@:2}"; then echo "ok: $1"; else echo "NOT OK: $1"; ROW=FAIL; fi
}
has() { grep -qF -- "$1" "$T/out"; }
hasnt() { ! has "$1"; }
refused() { [ "$STATUS" -ne 0 ] && [ ! -e "$T/home/agent" ]; }
installed() { [ "$STATUS" -eq 0 ] && [ -f "$T/home/agent/config.yml" ]; }
row() { # row <name> <function>
	ROW=PASS
	{ echo "head $HEAD_SHA, scripts before the fix from $BASE"; echo; "$2"; echo; echo "verdict: $ROW"; } >"$OUT/$1.txt"
	echo "$1 $(tail -1 "$OUT/$1.txt")"
	[ "$ROW" = PASS ] || FAILED=1
}

no_model() {
	use_base; fresh; role 'none: []'; sed -i '' 's|reviewer: "@review"|reviewer: "@none"|' "$R/team-config/seed/config.yml"
	install 'modelRoles.none: [] and reviewer: "@none", scripts before the fix'
	want 'before the fix it installs' installed
	use_head; rm -rf "$T/home"; mkdir -p "$T/home"
	install 'the same seed, scripts of the head'
	want 'refused, no agent directory' refused
	want 'the role is named' has 'seed/config.yml modelRoles.none: []: names no model'
	want 'the alias is named' has 'task.agentModelOverrides.reviewer: @none: modelRoles.none names no model'
	fresh; printf -- '---\nname: qa\nmodel: " "\n---\nbody\n' >"$R/team-config/agent/agents/qa.md"
	install 'an agent definition with a blank model'
	want 'refused, no agent directory' refused
	want 'the definition is named' has 'agent/agents/qa.md model: " ": names no model'
}
quoted() {
	use_base; fresh; rule "Run \`omp config set computer.enabled 'true'\`."
	install "omp config set computer.enabled 'true', scripts before the fix"
	want 'before the fix it is refused' refused
	want 'because the quotes reach the parser' has "omp config set computer.enabled 'true': Invalid boolean value: 'true'"
	use_head; fresh; rule "Run \`omp config set computer.enabled 'true'\`." 'Run `omp config set computer.enabled "false"`.'
	install "'true' and \"false\", scripts of the head"
	want 'installs' installed
	fresh; rule "Run \`omp config set computer.enabled 'maybe'\`."
	install "'maybe'"
	want 'refused, no agent directory' refused
	want 'judged without the quotes' has "omp config set computer.enabled 'maybe': Invalid boolean value: maybe"
}
cfg_path() {
	use_base; fresh; rule 'Read `cfg://computer.enabled-typo`.'
	install 'cfg://computer.enabled-typo, scripts before the fix'
	want 'before the fix it installs' installed
	use_head; rm -rf "$T/home"; mkdir -p "$T/home"
	install 'the same rule, scripts of the head'
	want 'refused, no agent directory' refused
	want 'the whole path is named' has 'cfg://computer.enabled-typo: Unknown setting: computer.enabled-typo'
	fresh; rule 'Read `cfg://computer.enabled-`.' 'Run `omp config get computer.enabled-typo`.' 'Call `read("cfg://computer.enabled!")`.'
	install 'a trailing hyphen, the same typo in the key of a command, and a mark inside a quoted call'
	want 'refused, no agent directory' refused
	want 'the trailing hyphen is kept' has 'cfg://computer.enabled-: Unknown setting: computer.enabled-'
	want 'the whole key is judged' has 'omp config get computer.enabled-typo: unknown setting'
	want 'the mark is kept in a code span' has 'cfg://computer.enabled!: Unknown setting: computer.enabled!'
	fresh; rule 'Write `cfg://computer.enabled/save`.' 'Read cfg://computer/enabled, then (cfg://computer.takeover).' 'Then cfg://computer.enabled: it is short.'
	install 'a /save path and paths followed by sentence punctuation'
	want 'installs' installed
}
shipped() {
	use_head; fresh
	install "the repository's own team config, empty agent directory"
	want 'installs and seeds config.yml' installed
}
happy() {
	use_head; fresh; role 'extra: "@deep"'
	sed -i '' 's|^  fallbackChains:|  fallbackChains:\
    anthropic/claude-opus-5-6: []|' "$R/team-config/seed/config.yml"
	rule "Run \`omp config set computer.enabled 'true'\`, then read \`cfg://computer.enabled\` and \`cfg://computer\`."
	install 'valid alias role, empty fallback chain, quoted value, setting path and group together'
	want 'installs' installed
	want 'the probe rule arrived' [ -f "$T/home/agent/rules/qa-probe.md" ]
}
edge() {
	use_head; fresh
	install 'first install'
	want 'installs' installed
	BEFORE=$(cd "$T/home/agent" && find . -type f -exec shasum -a 256 {} + | sort | shasum -a 256)
	role 'blank: "  "'; role 'comma: ","'; role 'chained: "@comma"'
	rule "Run \`omp config set computer.enabled 'true\`." 'Read `cfg://computer.enabled-typo`.'
	install 'blank role, comma role, alias to it, unclosed quote and wrong path over an installed directory'
	AFTER=$(cd "$T/home/agent" && find . -type f -exec shasum -a 256 {} + | sort | shasum -a 256)
	want 'exit status is not 0' [ "$STATUS" -ne 0 ]
	want 'installed directory is byte-identical' [ "$BEFORE" = "$AFTER" ]
	for text in 'modelRoles.blank: "  ": names no model' 'modelRoles.comma: ",": names no model' \
		'modelRoles.chained: @comma: modelRoles.comma names no model' "Invalid boolean value: 'true" 'cfg://computer.enabled-typo'; do
		want "named: $text" has "$text"
	done
}
regression() {
	use_head; fresh; role 'review2: openai-codex/gpt-unknown:high'; role 'a: "@b"'
	rule 'Run `omp config get computer.backgroundFallback`.' 'Run `omp config set computer.enabled maybe`.' \
		'Read `cfg://computer.backgroundFallback`.' 'Run `omp config set wait.idleTimeout 90s`.' 'Run `omp config get KEY` and read `cfg://<key>`.'
	install 'the refusals from before: unknown model, unset role, unknown setting, refused value'
	want 'refused, no agent directory' refused
	want 'unknown model' has 'openai-codex/gpt-unknown:high: unknown model'
	want 'unset role' has 'modelRoles.a: @b: modelRoles.b is not set'
	want 'unknown setting' has 'qa-probe.md:1 omp config get computer.backgroundFallback: unknown setting'
	want 'refused value' has 'qa-probe.md:2 omp config set computer.enabled maybe: Invalid boolean value: maybe'
	want 'unknown path' has 'qa-probe.md:3 cfg://computer.backgroundFallback: Unknown setting'
	want 'valid value passes' hasnt 'qa-probe.md:4'
	want 'placeholders pass' hasnt 'qa-probe.md:5'
}

row criterion-1-names-no-model no_model
row criterion-2-quoted-value quoted
row criterion-3-whole-cfg-path cfg_path
row criterion-4-shipped-config shipped
row minimum-happy-path happy
row minimum-riskiest-edge edge
row minimum-regression regression
exit $FAILED
