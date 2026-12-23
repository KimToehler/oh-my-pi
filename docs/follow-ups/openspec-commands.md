# Follow-ups: OpenSpec commands and follow-ups

- The continuation-to-apply handoff across the worktree move was captured only on the ordinary path; no session applies a change whose destination worktree holds a different or stale proposal, so validating in one checkout and editing in another would go unnoticed. `team-config/agent/commands/opsx-apply.md:80`. Source: `goal-mode-apply-continuation` `.omp/team-config/evidence/gate/goal-mode-apply-continuation/wave-2/trailer-implementation-audit.txt`, note 1
