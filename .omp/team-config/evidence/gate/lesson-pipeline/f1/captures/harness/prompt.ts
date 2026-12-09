import { captureState } from "/Users/tim/git/oh-my-pi/.worktrees/lesson-pipeline/team-config/agent/skills/context-review/scripts/measure-context.ts";
const state = await captureState(process.argv[2], "omp");
await Bun.write(process.argv[3], state.systemPrompt);
