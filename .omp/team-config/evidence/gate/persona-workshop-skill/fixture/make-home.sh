#!/bin/sh
# Builds the isolated HOME a persona-workshop fixture session runs under (adapted from the
# goal-roadmap-direction fixture). ~/.omp/agent in it holds copies of the deployed team config
# (AGENTS.md, agents, commands, extensions, rules, skills, manifest) and links to the model, agent
# and LSP files omp needs. The owner's transcripts, memories, notes and repositories are not
# reachable through ~. Not delivered; verification evidence only.
set -eu

usage() {
	cat <<'USAGE'
usage: make-home.sh DIR SKILL_DIR|none [--mcp-user]
       make-home.sh --selftest | --help

Builds an isolated HOME in DIR (replaced when it exists):
  - DIR/.omp/agent: copies of AGENTS.md, agents, commands, extensions, rules, skills and the
    team-config manifest of ~/.omp/agent; links to models.yml, agent.db, models.db and lsp.json.
    The home has no ~/.zshenv: a provider whose key models.yml reads by sourcing it (the owner's
    onara router, ONARA_ROUTER_KEY) gets its key only from the environment the session inherits,
    so the driver exports it (since row 4.17); without it omp skips that provider.
  - config.yml: a copy without the bash.patterns rules that prompt (no owner answers an approval
    prompt in an RPC session) and with browser.relay: false.
  - skills/persona-workshop: a copy of SKILL_DIR, or no such folder for `none`.
  - mcp.json: the owner's, linked only with --mcp-user (the rows against the real OpenDesign
    daemon); otherwise the home has no user MCP server.
  - DIR/.skill-source: the absolute SKILL_DIR, or `none` (run-session.ts diffs against it).
  - DIR/.omp/run: an empty directory of the home's own. omp's MCP host keeps its result store
    there, keyed by how a server is started (command, arguments, folder, environment), which the
    same scenario repeats from run to run; shared with ~/.omp/run, a later run of a scenario
    was answered with the capabilities an earlier stub version had reported.
  - links to the user's .gitconfig, .bun, .config, Library and the other ~/.omp entries.
USAGE
}

build() {
	dir=$1
	skill=$2
	mcp=$3
	real=$HOME
	agent=$real/.omp/agent
	if [ "$skill" != none ]; then
		[ -f "$skill/SKILL.md" ] || { echo "make-home: $skill/SKILL.md missing" >&2; return 1; }
		skill=$(cd "$skill" && pwd -P)
	fi
	if [ "$mcp" = yes ] && [ ! -f "$agent/mcp.json" ]; then
		echo "make-home: --mcp-user needs $agent/mcp.json" >&2
		return 1
	fi
	rm -rf "$dir"
	mkdir -p "$dir/.omp/agent"
	for entry in "$real"/.omp/* "$real"/.omp/.[!.]*; do
		[ -e "$entry" ] || continue
		name=$(basename "$entry")
		case $name in agent | run | wt | profiles | .dev-cwd) continue ;; esac
		ln -s "$entry" "$dir/.omp/$name"
	done
	mkdir "$dir/.omp/run"
	for name in AGENTS.md agents commands extensions rules skills .team-config-manifest.json; do
		cp -R "$agent/$name" "$dir/.omp/agent/$name"
	done
	rm -rf "$dir/.omp/agent/skills/persona-workshop"
	if [ "$skill" != none ]; then
		cp -R "$skill" "$dir/.omp/agent/skills/persona-workshop"
	fi
	printf '%s\n' "$skill" >"$dir/.skill-source"
	for name in models.yml agent.db models.db lsp.json; do
		ln -s "$agent/$name" "$dir/.omp/agent/$name"
	done
	if [ "$mcp" = yes ]; then ln -s "$agent/mcp.json" "$dir/.omp/agent/mcp.json"; fi
	# config.yml is a copy without the `bash.patterns` rules that prompt: nobody answers an approval
	# prompt in an RPC session, so it would wait until the ceiling. Deny rules stay. The browser
	# relay is off in every home, so no session drives the owner's Chrome.
	bun -e '
const [src, dst] = process.argv.slice(1);
const config = Bun.YAML.parse(await Bun.file(src).text()) ?? {};
if (Array.isArray(config.bash?.patterns)) config.bash.patterns = config.bash.patterns.filter(rule => rule?.approval !== "prompt");
config.browser = { ...(config.browser ?? {}), relay: false };
await Bun.write(dst, Bun.YAML.stringify(config, null, 2));
' "$agent/config.yml" "$dir/.omp/agent/config.yml"
	for name in .gitconfig .bun .config Library; do
		if [ -e "$real/$name" ]; then ln -s "$real/$name" "$dir/$name"; fi
	done
}

selftest() {
	tmp=$(mktemp -d "${TMPDIR:-/tmp}/make-home-selftest.XXXXXX")
	trap 'rm -rf "$tmp"' EXIT INT TERM
	fail() { echo "selftest FAIL: $*" >&2; exit 1; }
	mkdir -p "$tmp/skill/references"
	printf -- '---\nname: persona-workshop\n---\n# fixture\n' >"$tmp/skill/SKILL.md"
	printf 'ref\n' >"$tmp/skill/references/a.md"
	sh "$0" "$tmp/h-none" none >/dev/null || fail "none home not built"
	sh "$0" "$tmp/h-skill" "$tmp/skill" >/dev/null || fail "skill home not built"
	sh "$0" "$tmp/h-mcp" none --mcp-user >/dev/null || fail "mcp home not built"
	for h in h-none h-skill h-mcp; do
		a=$tmp/$h/.omp/agent
		[ -f "$a/config.yml" ] || fail "$h: no config.yml"
		if grep -q 'approval: prompt' "$a/config.yml"; then fail "$h: config.yml keeps a prompting rule"; fi
		relay=$(bun -e 'const c = Bun.YAML.parse(await Bun.file(process.argv[1]).text()); console.log(String(c?.browser?.relay))' "$a/config.yml")
		[ "$relay" = false ] || fail "$h: browser.relay is '$relay'"
		[ -d "$tmp/$h/.omp/run" ] && [ ! -L "$tmp/$h/.omp/run" ] || fail "$h: .omp/run is not a directory of its own"
		[ -z "$(ls -A "$tmp/$h/.omp/run")" ] || fail "$h: .omp/run is not empty"
	done
	[ ! -e "$tmp/h-none/.omp/agent/skills/persona-workshop" ] || fail "none home has the skill folder"
	[ ! -e "$tmp/h-mcp/.omp/agent/skills/persona-workshop" ] || fail "mcp home has the skill folder"
	[ -d "$tmp/h-skill/.omp/agent/skills/persona-workshop" ] || fail "skill home lacks the skill folder"
	diff -r "$tmp/skill" "$tmp/h-skill/.omp/agent/skills/persona-workshop" >/dev/null || fail "skill folder differs"
	[ "$(cat "$tmp/h-none/.skill-source")" = none ] || fail ".skill-source of none home"
	[ "$(cat "$tmp/h-skill/.skill-source")" = "$(cd "$tmp/skill" && pwd -P)" ] || fail ".skill-source of skill home"
	[ ! -e "$tmp/h-none/.omp/agent/mcp.json" ] || fail "none home has mcp.json"
	[ ! -e "$tmp/h-skill/.omp/agent/mcp.json" ] || fail "skill home has mcp.json"
	[ -e "$tmp/h-mcp/.omp/agent/mcp.json" ] || fail "mcp home lacks mcp.json"
	[ -f "$tmp/h-skill/.omp/agent/AGENTS.md" ] || fail "no AGENTS.md copy"
	echo "make-home selftest ok"
}

case ${1:-} in
--help | -h) usage; exit 0 ;;
--selftest) selftest; exit 0 ;;
esac
[ "$#" -ge 2 ] || { usage >&2; exit 2; }
dir=$1
skill=$2
shift 2
mcp=no
for arg in "$@"; do
	case $arg in
	--mcp-user) mcp=yes ;;
	*) usage >&2; exit 2 ;;
	esac
done
build "$dir" "$skill" "$mcp"
