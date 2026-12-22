#!/usr/bin/env bash
# Change verification for review-pass-closes-lane (not delivered; copied from the
# goal-roadmap-direction harness): builds the HOME every fixture session runs under. Its ~/.omp/agent holds copies of the
# deployed team config (AGENTS.md, agents, commands, extensions, rules, skills) and links to the
# settings, model and credential files omp needs. The owner's transcripts, memories, notes, backups,
# managed skills, worktrees and repositories are not reachable through ~, and recursive greps do not
# follow the links. The one change against the original: SKILLS_DIR holds
# the side's review-work and integration-review folders (extracted from git), which replace the
# deployed ones (design D5).
#
# Usage: make-home.sh DIR SKILLS_DIR
set -euo pipefail
[ "$#" -eq 2 ] || { echo "usage: make-home.sh DIR SKILLS_DIR" >&2; exit 2; }
dir=$1
skills=$2
for name in review-work integration-review; do
	[ -f "$skills/$name/SKILL.md" ] || { echo "make-home: $skills/$name/SKILL.md missing" >&2; exit 1; }
done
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
for name in review-work integration-review; do
	rm -rf "$dir/.omp/agent/skills/$name"
	cp -R "$skills/$name" "$dir/.omp/agent/skills/$name"
done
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
