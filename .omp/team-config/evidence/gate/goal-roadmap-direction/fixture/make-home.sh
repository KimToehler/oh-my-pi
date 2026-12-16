#!/usr/bin/env bash
# Change verification for goal-roadmap-direction (not delivered; copied from the goal-run-playbook
# harness): builds the HOME every fixture session runs under. Its ~/.omp/agent holds copies of the
# deployed team config (AGENTS.md, agents, commands, extensions, rules, skills) and links to the
# settings, model and credential files omp needs. The owner's transcripts, memories, notes, backups,
# managed skills, worktrees and repositories are not reachable through ~, and recursive greps do not
# follow the links. The one change against the original: SKILL_DIR, the goal-roadmap skill of the
# side under test (extracted from git), replaces the deployed `skills/goal-roadmap` (design D4).
#
# Usage: make-home.sh DIR SKILL_DIR
set -euo pipefail
[ "$#" -eq 2 ] || { echo "usage: make-home.sh DIR SKILL_DIR" >&2; exit 2; }
dir=$1
skill=$2
[ -f "$skill/SKILL.md" ] || { echo "make-home: $skill/SKILL.md missing" >&2; exit 1; }
real=$HOME
agent=$real/.omp/agent
rm -rf "$dir"
mkdir -p "$dir/.omp/agent"
for entry in "$real"/.omp/* "$real"/.omp/.[!.]*; do
	[ -e "$entry" ] || continue
	name=$(basename "$entry")
	case $name in agent | wt | profiles | .dev-cwd) continue ;; esac
	ln -s "$entry" "$dir/.omp/$name"
done
for name in AGENTS.md agents commands extensions rules skills .team-config-manifest.json; do
	cp -R "$agent/$name" "$dir/.omp/agent/$name"
done
rm -rf "$dir/.omp/agent/skills/goal-roadmap"
cp -R "$skill" "$dir/.omp/agent/skills/goal-roadmap"
for name in models.yml agent.db models.db lsp.json; do
	ln -s "$agent/$name" "$dir/.omp/agent/$name"
done
# config.yml is a copy without the `bash.patterns` rules that prompt: no owner answers an approval
# prompt in an RPC session, so the session waits on it until the 90-minute ceiling (a `git branch -D`
# of a merged harness branch did). Deny rules stay.
bun -e '
const [src, dst] = process.argv.slice(1);
const config = Bun.YAML.parse(await Bun.file(src).text()) ?? {};
if (Array.isArray(config.bash?.patterns)) config.bash.patterns = config.bash.patterns.filter(rule => rule?.approval !== "prompt");
await Bun.write(dst, Bun.YAML.stringify(config, null, 2));
' "$agent/config.yml" "$dir/.omp/agent/config.yml"
for name in .gitconfig .bun .config Library; do
	if [ -e "$real/$name" ]; then ln -s "$real/$name" "$dir/$name"; fi
done
