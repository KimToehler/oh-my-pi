# Review

- **Verdict**: REJECT
- **Reviewed digest**: 8cfd22515954f13e4f7f61dc13b822b651b49cb6187645ecf556d82ec308a965
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewA1, PlanReviewB1
- **Verifier**: blocker-verifier, BlockerTriage1
- **Models**: PlanReviewA1 openai-codex/gpt-6.1-sol, PlanReviewB1 openai-codex/gpt-6.1-sol, BlockerTriage1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: PlanReviewA1 unprovable (openai-codex/gpt-6.1-sol vs none), PlanReviewB1 unprovable (openai-codex/gpt-6.1-sol vs none), BlockerTriage1 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: none
- **Override**: none

## Blockers

### Scope A (PlanReviewA1)

1. area: Correctness — late-commit diagnostic
   defect: An ordinary post-review amendment changing both implementation and its plan satisfies the late-commit scenario, but validation stops at the plan digest mismatch before printing reviewed_sha and HEAD. The session cannot retrieve the missing reviewed_sha without violating the record-read prohibition. This breaks the stated criterion; the failure is reversible.
   evidence: openspec/changes/gate-record-script-exception/specs/app-qa-driver/spec.md:7-8 requires both SHAs whenever a later commit changed reviewed code; design.md:43 assumes the blocked diagnostic supplies them. However, team-config/agent/skills/review-work/scripts/validate-gate-record.mjs:530 checks plan_sha256 first, whose mismatch diagnostic at :221-222 contains only digests; the SHA diagnostic occurs later at :699-700. Existing tests at scripts/validate-gate-record.test.mjs:2043-2048 explicitly cover post-review plan edits blocking on plan_sha256.
   change: Require truthful reporting of whichever blocking diagnostic validation produces, without requiring an unavailable reviewed_sha. Reserve the two-SHA expectation for the case where all earlier artifact and plan checks succeed; update D4 and the corresponding F1 expectations consistently.
   result: confirmed, blocking true, protected false: A post-review commit changing code and plan reaches plan_sha256 validation at validate-gate-record.mjs:530 before the SHA check at :699-700. The digest diagnostic at :217-218 supplies neither SHA. This contradicts spec.md:7-8 and design D4 while record reading remains forbidden. It is a delivery contradiction, not resolved by later checks. The cited test exists under team-config/agent/skills/review-work/scripts/validate-gate-record.test.mjs:2043-2048, rather than root scripts/.

### Scope B (PlanReviewB1)

2. area: Executability — task 1.1
   defect: A fresh implementing session cannot perform the required harness/fixture copy under the unchanged evidence rule. This prevents the required RED and subsequent F1 runs; recovery requires changing the QA setup, not accessing the old evidence anyway.
   evidence: tasks.md:7 requires copying another change's F1 harness and archived fixture; design.md:69 confirms these are previous-run evidence. team-config/agent/rules/ui-automation-credentials.md:47,50 permits only the evidence scan to name unowned QA scripts, F1 files and non-Markdown evidence. The proposed exception at design.md:35 permits only a validator invocation on a record, not these copies.
   change: Provide the harness as readable repository source and generate a fresh disposable fixture, or specify an authorized prerequisite supplying usable inputs without copying scan-only evidence.
   result: confirmed, blocking true, protected true: Task 1.1 and design's Harness paragraph require copying previous-run F1 harness and archived fixture. ui-automation-credentials.md:47-50 permits only scanning unowned QA scripts, F1 files and non-Markdown evidence; D2 authorizes only validator invocation on a record. A fresh session therefore cannot legally obtain the required inputs, blocking RED and F1 execution.

3. area: Verification — task 2.1 delivered text
   defect: The Verify command accepts any one-line addition, not specifically the approved exception at the required location. An incorrectly inserted or incomplete permission can pass this task's check. Later model sessions do not replace the required deterministic delivered-text proof; this is reversible but leaves the implementation task inadequately verified.
   evidence: tasks.md:12 checks only four unrelated files, a one-addition/zero-deletion numstat, and trigger matcher tests. team-config/tests/qa-rule-triggers.test.ts:25-30,137-152,388-400 loads the rule and checks condition matches, not its instruction body. openspec/schemas/omp-gated/schema.yaml:346 requires direct verification of delivered instruction text and rejects later catch-all verification.
   change: Add an anchored delivered-text assertion proving the exact D2 bullet is inserted between the named paragraphs and that removing that insertion reproduces the unchanged rule, including frontmatter and conditions.
   result: confirmed, blocking true, protected true: Task 2.1 Verify accepts one added line anywhere in the target rule without checking its contents or placement. The named trigger tests exercise matching, not the instruction body (qa-rule-triggers.test.ts:137-152,388-400). An incomplete exception can therefore pass deterministic verification. This violates schema.yaml:346's explicit delivered-text verification requirement; later model sessions do not satisfy that requirement.

4. area: Verification — tasks 1.1 and 3.1 evidence integrity
   defect: The completion checks can pass without the raw evidence needed to judge the model behaviour. Task 3.1 checks only nonempty Markdown summaries; it never requires its session captures or tool-call listings to exist. An ordinary omitted capture would therefore leave the forbidden-access and no-merge-claim findings unprovable while Verify succeeds. This evidence loss is recoverable only by retaining or rerunning the sessions.
   evidence: tasks.md:7 checks the fixture archive plus baseline stdout.txt/models.txt, but not the session/tool-call evidence. tasks.md:16 checks only eight summary files with test -s, despite requiring head-session captures and calls.sh listings. design.md:61 relies on every head session's tool-call listing for the negative control. openspec/schemas/omp-gated/schema.yaml:346 explicitly requires artifact-presence and evidence-integrity verification.
   change: Specify the retained raw artifacts for every baseline and head session, including assistant responses and successful tool interactions. Make Verify check those artifacts, their row references and integrity, along with deterministic harness facts such as the pinned model. Leave behavioural judgement to the QA lane; do not add a model-behaviour re-scorer.
   result: confirmed, blocking true, protected true: Task 1.1 Verify checks only fixture, stdout.txt and models.txt presence; task 3.1 Verify checks only nonempty summary Markdown. Neither verifies retained session/tool-call artifacts, row references or integrity, although design's negative-control proof requires every head session's calls.sh listing. An omitted capture can pass these commands while leaving forbidden-access and response claims unprovable, violating schema.yaml:346 and the material behaviour proof.

## Residuals

none
