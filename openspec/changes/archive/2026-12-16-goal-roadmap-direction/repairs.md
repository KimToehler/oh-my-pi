# Repairs

## 2.1

- Reviewed: `! grep -nE 'at most two|ten minutes|ten-minute|no per-roadmap exception' team-config/agent/skills/goal-roadmap/SKILL.md team-config/agent/skills/goal-roadmap/references/template.md && openspec validate goal-roadmap-direction --strict && bun run test:team-config`
- Now: `bash .omp/team-config/evidence/gate/goal-roadmap-direction/check-text.sh && openspec validate goal-roadmap-direction --strict && bun run test:team-config`
- Reason: plan-review note 3. The reviewed grep is case-sensitive, so the template's "At most two slices planned or applied ahead" (template.md line 45) passes it unchanged, and an absence check cannot show that the replacement text exists. `check-text.sh` checks the old bounds in any letter case, the presence of the items the row names (work ahead, waiting time, the opening of Expensive verification, the new-session mechanism, the template lines and the duration-free heading condition), no added number or all-caps word against the RED baseline commit, and the obligation of `team-config/tests/obligations.md` row 59. The openspec and team-config checks stay as reviewed.
- Fails without the work: `.omp/team-config/evidence/gate/goal-roadmap-direction/red/check-text-before.txt`
