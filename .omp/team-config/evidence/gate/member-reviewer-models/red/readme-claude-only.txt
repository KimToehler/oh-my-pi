bun test v1.4.5 (826ef2a6f)

team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts:
165 | 
166 | 	it("README Claude-only configuration resolves every gate agent to Claude", async () => {
167 | 		const readme = await Bun.file(README).text();
168 | 		const section = readme.split(/^#+ Members signed in only to Anthropic$/m)[1];
169 | 		const block = section && /^```yaml\n([\s\S]*?)^```$/m.exec(section)?.[1];
170 | 		if (!block) throw new Error('README has no yaml block under "Members signed in only to Anthropic"');
                              ^
error: README has no yaml block under "Members signed in only to Anthropic"
      at <anonymous> (/Users/tim/git/oh-my-pi/.worktrees/member-reviewer-models/team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts:170:25)
(fail) reviewer-pin > README Claude-only configuration resolves every gate agent to Claude [8.02ms]

 0 pass
 14 filtered out
 1 fail
Ran 1 test across 1 file. [215.00ms]
