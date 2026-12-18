# Review

- **Verdict**: REJECT
- **Reviewed digest**: b4a81df777ca74df945ce8e6e456998773761886b3a30581742de4c282e743f2
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewDelta3
- **Verifier**: blocker-verifier, BlockerVerifier3
- **Models**: PlanReviewDelta3 openai-codex/gpt-6.1-sol, BlockerVerifier3 openai-codex/gpt-6.1-sol
- **Round**: 3
- **Warnings**: none
- **Awaiting**: exception
- **Override**: none

## Blockers

### Delta (PlanReviewDelta3)

[
  {
    "area": "CHECK 4 — design D4: completed-read decision",
    "defect": "The revised predicate accepts any successful ranged read, even when it returns none of the guardrails. During ordinary selective reading, a session can read only the rule's opening lines and drive in its next reply; the monitor then omits it. This leaves the fix entry's partial-evidence case unresolved. The incorrect report is reversible by fixing and rerunning the replay.",
    "evidence": "design.md:115 explicitly accepts paths 'with or without a selector' and requires only a matching result whose isError is not true; :117 adds no successful-but-partial result case. packages/coding-agent/src/internal-urls/rule-protocol.ts:44-47 supports line selectors, and packages/coding-agent/src/tools/read.ts:2561-2562 parses them. A successful read selecting just the title therefore satisfies D4 without delivering the login-surface, Maestro or evidence guardrails in team-config/agent/rules/ui-automation-credentials.md:15-46.",
    "change": "Require evidence that the rule's guardrails were actually delivered, not merely that a selected read succeeded. Treat incomplete coverage or truncated result content as unproven, and add successful partial-read negative controls alongside the failed/aborted/same-reply cases.",
    "triage": "confirmed, blocking: false, protected: true. D4 (design.md:115–117) expressly accepts successful selector reads without checking delivered content; rule-protocol.ts:44–47 supports line selectors. A title-only read followed by driving in a later reply therefore suppresses the listing despite omitting the guardrails at ui-automation-credentials.md:15–46. Task 3.2 adds no successful partial-read control. However, D4 makes this listing informational, with no acceptance or enforcement role: the stated consequence is a reversible replay-report omission, not credential exposure or a broken consumer contract. This meets conditions 1–3 but not the blocking threshold; defects in a planned proof mechanism alone do not meet that threshold."
  }
]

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

### PlanReviewA2 (round 2)

- design.md:71 adds an immediate read of ui-automation-credentials “before any other tool call”, while the preserved team-config/agent/skills/app-qa-drivers/SKILL.md:12 requires the same immediate position for app-qa-evidence. Specify one ordered pair of prerequisite reads before any other action. Nonblocking: reading both before acting preserves the safety intent, but the literal instructions currently conflict.

### PlanReviewB2 (round 2)

- Repairable task ordering: tasks.md:13–15 now makes 2.1 apply the revised D2 agents-pointer, while 2.3 subsequently requires that same text to be absent for its RED. Conversely, an existing implementation awaiting 2.3 cannot pass 2.2's full text check. Separate the original cutover from the revised-pointer task and bind its RED to the actual preceding revision. This is proof sequencing, not missing behavioural coverage.
- Repairable evidence references: design.md:170,174 names single content-search-outside-qa.jsonl and gate-report-outside-qa.jsonl captures, but D6 and task 5.1 require three captures per row, suffixed -s1 through -s3. Update those Proof references so requirement observations cite every retained session.
- Record unexercised variants explicitly: routing scenarios at specs/app-qa-driver/spec.md:89–103 include multiline commands, Maestro wrappers, driver commands without the skill-folder path, and changing into evidence directories. Tasks 1.4/5.1 exercise plain Maestro, an explicitly located driver, and direct evidence-path requests instead. These sessions cover the changed mechanism, but do not establish that each additional variant passed; identify that uncertainty in the scenario observations.
- Task 4.1 describes lint/format checking changed scripts, but package.json:89 defines check:tools as repository-wide oxlint plus formatting across package sources and scripts. Use scoped checks for the changed files, or accurately describe and justify the broader check. This does not block the behaviour proof.
