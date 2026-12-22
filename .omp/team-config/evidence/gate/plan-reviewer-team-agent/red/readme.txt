head: ec68bc6d3a95523f501defa4b66ff18abb1dde68
uncommitted:  M openspec/changes/plan-reviewer-team-agent/tasks.md
uncommitted:  M packages/coding-agent/CHANGELOG.md
uncommitted:  M packages/coding-agent/src/prompts/agents/plan-reviewer.md
uncommitted:  M scripts/install-team-config.test.ts
uncommitted:  M scripts/install-team-config.ts
uncommitted:  M scripts/team-config-models.ts
uncommitted:  M scripts/team-config-settings.ts
uncommitted:  M team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts
uncommitted:  M team-config/seed/config.yml
uncommitted: ?? .omp/team-config/evidence/gate/plan-reviewer-team-agent/

$ bun test team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts -t README
bun test v1.5.0 (9749a871a)

team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts:
63 | 
64 | /** The first YAML block of the README section `heading`. */
65 | async function readmeExample(heading: string): Promise<string> {
66 | 	const section = (await Bun.file(README).text()).split(new RegExp(`^#+ ${heading}$`, "m"))[1]?.split(/^#+ /m)[0];
67 | 	const block = section && /^```yaml\n([\s\S]*?)^```$/m.exec(section)?.[1];
68 | 	if (!block) throw new Error(`README has no yaml block under "${heading}"`);
                            ^
error: README has no yaml block under "Choose your own review models"
      at readmeExample (/Users/tim/git/oh-my-pi/.worktrees/plan-reviewer-team-agent/team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts:68:24)
      at async <anonymous> (/Users/tim/git/oh-my-pi/.worktrees/plan-reviewer-team-agent/team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts:227:25)
(fail) reviewer-pin > README own-models example resolves every gate agent to its assigned value [0.36ms]

 1 pass
 15 filtered out
 1 fail
 12 expect() calls
Ran 2 tests across 1 file. [815.00ms]
exit 1
