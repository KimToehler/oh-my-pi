#!/bin/bash
# F1 rows of plan-reviewer-team-agent (tasks.md 4.1). Run from the checkout root on a clean tree:
#   bash .omp/team-config/evidence/gate/plan-reviewer-team-agent/f1.sh [row...]
# Each row's commands run in their own shell with `set -euo pipefail` in a temporary directory, never in the member's
# agent directory. A row file holds the commands, their output and the exit status; the script fails when a row fails.
# `set -e` ignores `! command` and all but the last command of `a && b`, so a row uses `absent` and separate lines.
set -uo pipefail
E=.omp/team-config/evidence/gate/plan-reviewer-team-agent
absent() { if grep -nE "$1" "$2"; then echo "unexpected match for $1"; return 1; fi; }
export -f absent
ROWS="happy-path riskiest-edge regression req-installs-from-built-in req-retired-override req-readme-own-models req-pinned-model"

commands() {
	case $1 in
	happy-path) cat <<'EOF'
export PI_CODING_AGENT_DIR="$T/agent"
bun scripts/install-team-config.ts > "$T/out"
grep -E '^Team config|notice:|warning:' "$T/out"
grep -E '^  added' "$T/out" | tr ',' '\n' | grep -x ' agents/plan-reviewer.md'
absent 'notice:|warning:' "$T/out"
cmp packages/coding-agent/src/prompts/agents/plan-reviewer.md "$T/agent/agents/plan-reviewer.md"
grep -n '^model:' "$T/agent/agents/plan-reviewer.md"
node "$T/agent/skills/review-work/scripts/reviewer-pin.mjs" plan-reviewer | tee "$T/pin"
grep -F "$(sed -n 's/^model: //p' "$T/agent/agents/plan-reviewer.md")" "$T/pin" > /dev/null
grep -F "agent/agents/plan-reviewer.md" "$T/pin" > /dev/null
EOF
		;;
	riskiest-edge) cat <<'EOF'
export HOME="$T"
D="$T/.omp/agent"; P="$T/.omp/profiles/p/agent"
PI_CODING_AGENT_DIR="$D" bun scripts/install-team-config.ts > /dev/null
PI_CODING_AGENT_DIR="$P" bun scripts/install-team-config.ts > /dev/null
sed -i.bak 's|^    reviewer: "@review"|&\n    plan-reviewer: onara/cx/gpt-6.1-sol:high|' "$P/config.yml"
grep -n 'plan-reviewer' "$P/config.yml"
absent 'plan-reviewer' "$D/config.yml"
shasum -a 256 "$D/config.yml" "$P/config.yml" | tee "$T/before"
bun scripts/install-team-config.ts --with-profiles | tee "$T/out"
shasum -a 256 "$D/config.yml" "$P/config.yml" | tee "$T/after"
cmp "$T/before" "$T/after"
test "$(grep -c 'notice:' "$T/out")" = 1
sed -n '/profiles\/p\/agent$/,$p' "$T/out" | grep -c 'notice: .*profiles/p/agent/config.yml: task.agentModelOverrides.plan-reviewer is "onara/cx/gpt-6.1-sol:high"'
EOF
		;;
	regression) cat <<'EOF'
bun run test:team-config 2>&1 | grep -E '^\(fail\)|^ *[0-9]+ (pass|fail)$|^Ran '
bun test --timeout 120000 packages/coding-agent/test/bundled-agent-parsing.test.ts packages/coding-agent/test/plan-review-dispatch.test.ts packages/coding-agent/test/plan-review.test.ts 2>&1 | grep -E '^\(fail\)|^ *[0-9]+ (pass|fail)$|^Ran '
bun run check:ts > "$T/check" 2>&1
echo "check:ts exit 0"
EOF
		;;
	req-installs-from-built-in) cat <<'EOF'
bun test --timeout 120000 scripts/install-team-config.test.ts -t 'built-in plan-reviewer' 2>&1 | grep -E '^\((pass|fail)\)|^ *[0-9]+ (pass|fail)$|^Ran '
mkdir "$T/copy"
git archive HEAD scripts team-config packages/coding-agent/src/prompts/agents package.json | tar -x -C "$T/copy"
ln -s "$PWD/node_modules" "$T/copy/node_modules"
PI_CODING_AGENT_DIR="$T/control" bun "$T/copy/scripts/install-team-config.ts" > /dev/null
test -s "$T/control/agents/plan-reviewer.md"
echo "control: the complete copy installs"
rm "$T/copy/packages/coding-agent/src/prompts/agents/plan-reviewer.md"
s=0; PI_CODING_AGENT_DIR="$T/agent" bun "$T/copy/scripts/install-team-config.ts" > "$T/out" 2>&1 || s=$?
echo "without the source file: exit $s"
test "$s" != 0
grep -E 'nothing was installed|plan-reviewer.md: ' "$T/out"
grep -F 'packages/coding-agent/src/prompts/agents/plan-reviewer.md: missing' "$T/out" > /dev/null
test ! -e "$T/agent"
echo "no agent directory created"
EOF
		;;
	req-retired-override) cat <<'EOF'
bun test --timeout 120000 scripts/install-team-config.test.ts -t 'retired plan-reviewer override' 2>&1 | grep -E '^\((pass|fail)\)|^ *[0-9]+ (pass|fail)$|^Ran '
EOF
		;;
	req-readme-own-models) cat <<'EOF'
bun test --timeout 120000 team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts -t README 2>&1 | grep -E '^\((pass|fail)\)|^ *[0-9]+ (pass|fail)$|^Ran '
export PI_CODING_AGENT_DIR="$T/agent"
bun scripts/install-team-config.ts > /dev/null
sed -n '/^### Choose your own review models$/,/^### Members/p' team-config/README.md | sed -n '/^```yaml$/,/^```$/p' | grep -v '^```' | tee "$T/example.yml"
EXAMPLE="$T/example.yml" CONFIG="$T/agent/config.yml" bun -e 'const read = async p => Bun.YAML.parse(await Bun.file(p).text()); const [e, c] = [await read(process.env.EXAMPLE), await read(process.env.CONFIG)]; Object.assign(c.modelRoles, e.modelRoles); Object.assign(c.task.agentModelOverrides, e.task.agentModelOverrides); await Bun.write(process.env.CONFIG, Bun.YAML.stringify(c, null, 2));'
bun scripts/install-team-config.ts > "$T/out"
absent 'notice:|warning:' "$T/out"
for a in plan-reviewer blocker-verifier auditor architecture-oracle; do node "$T/agent/skills/review-work/scripts/reviewer-pin.mjs" $a; done | tee "$T/pins"
for v in '"plan-reviewer".*gpt-6.1-sol:xhigh' '"blocker-verifier".*gpt-6.1-sol:medium' '"auditor".*gpt-6.1-sol:xhigh' '"architecture-oracle".*gpt-6.1-terra:high'; do tr -d '\n' < "$T/pins" | sed 's/}/}\n/g' | grep -E "$v" > /dev/null; echo "ok $v"; done
EOF
		;;
	req-pinned-model) cat <<'EOF'
bun test --timeout 120000 scripts/install-team-config.test.ts -t 'shipped pins' 2>&1 | grep -E '^\((pass|fail)\)|^ *[0-9]+ (pass|fail)$|^Ran '
git diff --exit-code --stat "$(git merge-base main HEAD)" HEAD -- team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml
echo "schema.yaml unchanged against the merge base"
EOF
		;;
	*) echo "unknown row $1" >&2; return 1 ;;
	esac
}

mkdir -p "$E/f1"
failed=0
for row in ${*:-$ROWS}; do
	text=$(commands "$row") || exit 2
	T=$(cd "$(mktemp -d)" && pwd -P)
	{
		echo "head: $(git rev-parse HEAD)"
		echo "uncommitted outside the evidence: $(git status --porcelain | grep -v "$E" | wc -l | tr -d ' ')"
		echo; echo "$text" | sed 's/^/$ /'; echo
		env -u CLAUDECODE -u AGENT -u PI_PROFILE -u OMP_PROFILE -u PI_CODING_AGENT_DIR T="$T" bash -c "set -euo pipefail
$text" 2>&1 | sed -e $'s/\x1b\\[[0-9;]*m//g' -e "s|$T|<tmp>|g"
		status=${PIPESTATUS[0]}
		echo "exit $status"
	} > "$E/f1/$row.txt"
	rm -rf "$T"
	echo "$row: $(tail -1 "$E/f1/$row.txt")"
	[ "$(tail -1 "$E/f1/$row.txt")" = "exit 0" ] || failed=1
done
exit $failed
