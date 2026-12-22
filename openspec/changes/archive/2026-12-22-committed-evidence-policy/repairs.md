# Repairs

## 4.2

- Reviewed: `bun test team-config/tests/review-work-references.test.ts team-config/tests/rule-listing.test.ts && bash -c 'cd team-config/agent && for f in skills/review-work/references/phase-1-qa.md skills/review-work/references/phase-5-record.md skills/review-work/references/change-verification.md rules/evidence-discipline.md; do grep -q "evidence-policy.mjs" "$f" || exit 1; done; ! grep -q "That path is addable, except" skills/review-work/references/fix-waves.md'`
- Now: `node .omp/team-config/evidence/gate/committed-evidence-policy/qa/check-evidence.mjs guidance && bun test team-config/tests/review-work-references.test.ts team-config/tests/rule-listing.test.ts`
- Reason: plan-review note 1 and F2 wave 1 blocker B1. The reviewed command looks for a file name only, so it passes on a text that names the script and states no policy; a search for more of the text would pin wording and still not show that a session follows it. The command now requires that all three fresh sessions on the changed texts meet the design's three pass conditions, as `qa/facts.sh` read them from the committed files and the kept output, and runs the suites that read the files' machine-consumed parts.
- Fails without the work: `.omp/team-config/evidence/gate/committed-evidence-policy/red/guidance-check.txt`
