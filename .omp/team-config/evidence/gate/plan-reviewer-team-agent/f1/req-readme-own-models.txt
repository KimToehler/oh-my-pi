head: 0b030f5b847c77445533fd0765a5b684d86305ce
uncommitted outside the evidence: 0

$ bun test --timeout 120000 team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts -t README 2>&1 | grep -E '^\((pass|fail)\)|^ *[0-9]+ (pass|fail)$|^Ran '
$ export PI_CODING_AGENT_DIR="$T/agent"
$ bun scripts/install-team-config.ts > /dev/null
$ sed -n '/^### Choose your own review models$/,/^### Members/p' team-config/README.md | sed -n '/^```yaml$/,/^```$/p' | grep -v '^```' | tee "$T/example.yml"
$ EXAMPLE="$T/example.yml" CONFIG="$T/agent/config.yml" bun -e 'const read = async p => Bun.YAML.parse(await Bun.file(p).text()); const [e, c] = [await read(process.env.EXAMPLE), await read(process.env.CONFIG)]; Object.assign(c.modelRoles, e.modelRoles); Object.assign(c.task.agentModelOverrides, e.task.agentModelOverrides); await Bun.write(process.env.CONFIG, Bun.YAML.stringify(c, null, 2));'
$ bun scripts/install-team-config.ts > "$T/out"
$ absent 'notice:|warning:' "$T/out"
$ for a in plan-reviewer blocker-verifier auditor architecture-oracle; do node "$T/agent/skills/review-work/scripts/reviewer-pin.mjs" $a; done | tee "$T/pins"
$ for v in '"plan-reviewer".*gpt-6.1-sol:xhigh' '"blocker-verifier".*gpt-6.1-sol:medium' '"auditor".*gpt-6.1-sol:xhigh' '"architecture-oracle".*gpt-6.1-terra:high'; do tr -d '\n' < "$T/pins" | sed 's/}/}\n/g' | grep -E "$v" > /dev/null; echo "ok $v"; done

(pass) reviewer-pin > README Claude-only configuration resolves every gate agent to Claude [514.00ms]
(pass) reviewer-pin > README own-models example resolves every gate agent to its assigned value [1992.04ms]
 2 pass
 0 fail
Ran 2 tests across 1 file. [2.55s]
modelRoles:
  review: openai-codex/gpt-6.1-sol:xhigh
task:
  agentModelOverrides:
    plan-reviewer: "@review"
    blocker-verifier: "@review:medium"
    auditor: "@review"
    architecture-oracle: openai-codex/gpt-6.1-terra:high
{"agent":"plan-reviewer","pin":"openai-codex/gpt-6.1-sol:xhigh","model":"gpt-6.1-sol","effort":"xhigh","source":["task.agentModelOverrides.plan-reviewer","modelRoles.review"]}
{"agent":"blocker-verifier","pin":"openai-codex/gpt-6.1-sol:medium","model":"gpt-6.1-sol","effort":"medium","source":["task.agentModelOverrides.blocker-verifier","modelRoles.review"]}
{"agent":"auditor","pin":"openai-codex/gpt-6.1-sol:xhigh","model":"gpt-6.1-sol","effort":"xhigh","source":["task.agentModelOverrides.auditor","modelRoles.review"]}
{"agent":"architecture-oracle","pin":"openai-codex/gpt-6.1-terra:high","model":"gpt-6.1-terra","effort":"high","source":["task.agentModelOverrides.architecture-oracle"]}
ok "plan-reviewer".*gpt-6.1-sol:xhigh
ok "blocker-verifier".*gpt-6.1-sol:medium
ok "auditor".*gpt-6.1-sol:xhigh
ok "architecture-oracle".*gpt-6.1-terra:high
exit 0
