# Repairs

## 4.2

- Reviewed: `bun test team-config/tests/review-work-references.test.ts team-config/tests/rule-listing.test.ts && bash -c 'cd team-config/agent && for f in skills/review-work/references/phase-1-qa.md skills/review-work/references/phase-5-record.md skills/review-work/references/change-verification.md rules/evidence-discipline.md; do grep -q "evidence-policy.mjs" "$f" || exit 1; done; ! grep -q "That path is addable, except" skills/review-work/references/fix-waves.md'`
- Now: `node .omp/team-config/evidence/gate/committed-evidence-policy/qa/check-text.mjs . && node .omp/team-config/evidence/gate/committed-evidence-policy/qa/check-text.mjs --selftest && bun test team-config/tests/review-work-references.test.ts team-config/tests/rule-listing.test.ts`
- Reason: plan-review note 1. The reviewed command looks for a file name only, so it passes on a text that names the script and states no policy. `check-text.mjs` requires, per file, one paragraph that states the report content, the raw directory, the check, the types and the limits, compares types and limits with the constants of `gate-layout.mjs`, refuses the replaced claims, and has one negative case per required phrase.
- Fails without the work: `.omp/team-config/evidence/gate/committed-evidence-policy/red/check-text.txt`
