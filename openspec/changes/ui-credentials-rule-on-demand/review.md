# Review

- **Verdict**: REJECT
- **Reviewed digest**: 3ca889651a02e69e944a0591d7c95bb045bdffae45ea962462a169595762376d
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewDelta4
- **Verifier**: blocker-verifier, BlockerVerifier4
- **Models**: PlanReviewDelta4 openai-codex/gpt-6.1-sol, BlockerVerifier4 openai-codex/gpt-6.1-sol
- **Round**: 4
- **Warnings**: none
- **Awaiting**: exception
- **Override**: none

## Blockers

### Delta (PlanReviewDelta4)

[
  {
    "area": "CHECK 4 — design D4 / task 3.2: completed-read decision",
    "defect": "The fix still accepts column-truncated installed-file reads. During ordinary use, a selector-free read can succeed while dropping guardrail text; rejecting only the named continuation notice does not establish whole-rule delivery. The subsequent driving session can therefore disappear from the residual-risk report. The incorrect report is reversible by fixing and rerunning the replay.",
    "evidence": "design.md:115 and tasks.md:20 require no selector, a non-error result and no continuation notice identified as `more lines in file`; design.md:117 adds no column-truncation negative control. However, packages/coding-agent/src/tools/settings.ts:222-232 defaults the read column cap to 768. Selector-free filesystem reads apply that cap at packages/coding-agent/src/tools/read.ts:3426-3429, including the long guardrail bullets at team-config/agent/rules/ui-automation-credentials.md:20,36,39-40. Their notice is emitted separately through read.ts:3800-3811 and output-meta-format.ts:250-264, not as `more lines in file`.",
    "change": "Explicitly reject column-truncated results, along with other result-level truncation or elision, rather than treating absence of the named continuation string as proof of completeness. Add a successful selector-free installed-file read with column-truncated guardrails as a negative control; it must leave the session listed.",
    "triage": "confirmed, blocking: false, protected: true. D4 and task 3.2 operationalize completeness through selector absence, successful result and absence of `more lines in file`; they name no column-truncation case. settings.ts:222-232 defaults to 768 columns, read.ts:3426-3429 applies the cap without a selector, and read.ts:3800-3811/output-meta-format.ts:250-264 emit a distinct notice. Thus a successful installed-file read can omit guardrails yet remove the session from the report. Conditions 1–3 hold. Condition 4 does not: the identified consequence is a repairable misclassification in the informational residual replay, explicitly without acceptance in D4, not a credential exposure or a missing material-behaviour proof established by this scenario. This is a defect in carrying out the stated proof/report, rather than a demonstrated new security path."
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
