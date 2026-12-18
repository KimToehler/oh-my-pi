# Review

- **Verdict**: OKAY
- **Reviewed digest**: 1f160048d7a709595529d05f7f5e1f5dc74b7ae5254c93ec09bf5d530ea3eaa7
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewA1, PlanReviewB1
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewA1 openai-codex/gpt-6.1-sol, PlanReviewB1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

none

## Residuals

none

## Notes

### PlanReviewA1 (round 1)

- D2 introduces conflicting read order: design.md:70 requires reading the credentials rule immediately after the skill, before any other call, while team-config/agent/skills/app-qa-drivers/SKILL.md:12 already requires that position for app-qa-evidence. Specify one ordered pair of reads. Nonblocking: both can be read before any protected operation.
- D4’s lower-call-index metric (design.md:114) can count an unsuccessful read, or a read sent alongside driving in the same assistant reply, as prior delivery. The retained reader also discards calls before --from (scripts/qa-rule-replay.ts:337), potentially losing an earlier read. Distinguish attempted reads from successful reads consumed before driving, and retain pre-window read history. Nonblocking: these information-only statistics decide no acceptance or access.
- CHECK 1, design D1–D4: add the missing explicit holder/sink inventory and map the preserved protections to it: host/guest credential files, driver memory and environment, Maestro processes and streams, artifacts, UI captures, tool results and transcripts, and replay output. The repository provides redaction/sweep chokepoints in qa.mjs:407-438,1069-1099,1364-1398. Nonblocking here: no new credential-bearing sink is introduced, and the delivery weakness is expressly accepted.

### PlanReviewB1 (round 1)

- Coverage limitation — design.md:162 treats “Evidence folder reached by changing into it” as covered by representative evidence-access sessions, but D6 contains no compound directory-change/relative-read task. Likewise, driver-run-named covers direct commands, not the wrapper-script and multiline variants of spec.md:89. Exercise representative indirect forms or explicitly retain their uncertainty; the general delivery mechanism already has real-session coverage, so these variant gaps do not independently block.
- Task 1.3 (tasks.md:7) verifies only check-f1.ts selftest, not that f1/rows.json contains every D6 row, session and expectation. Add deterministic manifest validation, including a negative fixture with an omitted session or expectation. This is a repairable proof-command gap.
- F1 (tasks.md:25) checks that green.txt and observation files are nonempty; check-f1.ts deliberately does not score judged items. Preserve that human judgment, but ensure each session has an explicit judgment and that green.txt establishes successful completion of both the tests and check-text.ts. Nonempty files alone establish neither. Repairable under the stated apply/F2 workflow.
- Task 4.1 describes checks over changed scripts, but package.json:89 defines check:tools as repository-wide oxlint and broad formatting checks. Scope those commands to the changed files; unrelated repository failures should not determine this change’s verification result.
