# Follow-ups: omp's own code

- No evidence shows what an ACP host does when it auto-resumes a paused goal before delivering "Stop", while `review-work` requires Stop to leave the goal paused; an ACP-specific Stop probe would settle it. `packages/coding-agent/src/goals/runtime.ts:617`. Source: `goal-run-playbook` `.omp/team-config/evidence/gate/goal-run-playbook/wave-2/strategic-risk-review-trailer.txt`, Residual verification risk
