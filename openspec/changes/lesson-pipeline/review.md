# Review

- **Verdict**: REJECT
- **Reviewed digest**: c76032fe982dfe85083740221fc58243a2b45156e4ee9aa1be61a09db1ba379d
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewLessonPipelineD2
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewLessonPipelineD2 openai-codex/gpt-6.1-sol
- **Round**: 2
- **Warnings**: none
- **Awaiting**: triage
- **Override**: none

## Blockers

### Fix delta (PlanReviewLessonPipelineD2)

#### Delta finding 1

{
  "area": "CHECK 1 — design.md D8 / tasks.md 4.2",
  "defect": "D8 exports entire provider entries after checking only apiKey. A normal provider using a command-backed apiKey can also contain a literal gateway credential in provider headers, model headers or modelOverrides headers. That credential would enter the new models.yml despite D8's explicit no-credential guarantee. The destination protection and cleanup are specified, but the required holder/sink inventory and sentinel control remain absent for this credential-copying path. The copy is reversible; any disclosure is not.",
  "evidence": "openspec/changes/lesson-pipeline/design.md:88 selects providers solely by apiKey and concludes 'No credential value therefore enters DIR'; tasks.md:25 adopts that setup. docs/models.md:520 documents secrets in provider/model headers, and packages/coding-agent/src/config/model-registry.ts:3170-3177 explicitly handles header-carried credentials in modelOverrides. packages/coding-agent/src/config/resolve-config-value.ts:114-117,159-174 preserves literal header values. Concrete accepted input: apiKey references a keychain command while headers contains a literal X-Team-Key.",
  "change": "Replace whole-provider export with an explicit projection of nonsecret fields and verified secret references, including nested model fields. Reject unsupported credential-bearing values without printing them. Add a synthetic-sentinel control covering the exported input fields and retained artifacts; alternatively, acknowledge credential copies and supply the complete protected-holder/sink inventory and required safeguards."
}

- **Verifier result**: not triaged: the verifier has not returned

## Residuals

- Round 1 (PlanReviewLessonPipelineR1; triage VerifLessonPipelineR1): four findings confirmed blocking (F1 credential-bearing config copy; budget negative control on the shipped set; filing-order proof missing the folder AGENTS.md and rule destinations; negative-control Verify commands without the offending file) fixed in f639b29c0c. The delta check resolved findings 2-4; finding 1 continues as delta finding 1.
