# Follow-ups: OpenSpec commands and follow-ups

- `follow-up-fixes` says a commit that changes only the state file needs no new run of the checks, without asking whether the policy's checks read that file; in a repository whose checks validate Markdown, a run could take an unchecked state for a checked one. Tie the exception to what the checks read. `team-config/agent/skills/follow-up-fixes/SKILL.md:101`. Source: `follow-up-batches` `.omp/team-config/evidence/gate/follow-up-batches/f2/trailer-implementation-audit.txt`, N1
