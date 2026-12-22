# Repairs

## 1.3

- Reviewed: `bun test team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts && git diff --exit-code $(git merge-base HEAD main) -- team-config/seed team-config/agent`
- Now: `awk 'BEGIN{RS=""} {gsub(/\n/," ")} hit{p=$0} {hit=/The seed runs .default. at/} END{exit !(p ~ /newer model/ && p ~ /seed\/config.yml/ && p ~ /agent definition/ && p ~ /effort/ && p ~ /specs name no model version/)}' team-config/README.md && bun test team-config/agent/skills/review-work/scripts/reviewer-pin.test.ts && git diff --exit-code $(git merge-base HEAD main) -- team-config/seed team-config/agent`
- Reason: The reviewed command passes without the README paragraph (review.md, Notes). The repair also requires, right after the paragraph on the seeded `default` effort, a paragraph that names the newer model, the seed file, the agent definition, the effort and that the specs name no model version.
- Fails without the work: `.omp/team-config/evidence/gate/spec-model-neutral/red/repair-1.3-without-work.txt`

## 2.1

- Reviewed: `for r in happy-path riskiest-edge regression req-reviewer-briefs req-review-dispatch req-consultation-brief req-consultation-counts req-gate-reviewers req-fix-delta req-member-pin req-independence req-built-in-providers req-selector-check req-seed-effort; do test -s .omp/team-config/evidence/gate/spec-model-neutral/f1/$r.txt || exit 1; done`
- Now: `bun .omp/team-config/evidence/gate/spec-model-neutral/f1.ts check`
- Reason: The reviewed command accepts any non-empty row file, so a failed or unrelated output passes (review.md, Notes). The repair requires in each row the row's own commands at exit 0 with the results it names, one head for all rows, and no change outside the evidence and the change folder after that head.
- Fails without the work: `.omp/team-config/evidence/gate/spec-model-neutral/red/repair-2.1-without-work.txt`
