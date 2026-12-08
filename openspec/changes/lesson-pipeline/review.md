# Review

- **Verdict**: REJECT
- **Reviewed digest**: 420c3bdb4be23fa250771cb002ff10351ca4ac600f1abb7935c6633a6741e334
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewLessonPipelineD3
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewLessonPipelineD3 openai-codex/gpt-6.1-sol
- **Round**: 3
- **Warnings**: none
- **Awaiting**: triage
- **Override**: none

## Blockers

### Fix delta (PlanReviewLessonPipelineD3)

#### Delta finding 1

{
  "area": "CHECK 1 — design.md D8 / tasks.md 4.2",
  "defect": "The projection treats baseUrl as nonsecret without checking it. A configured gateway URL containing authentication information is copied verbatim into DIR, contradicting D8's no-credential guarantee. The sentinel cases never exercise this retained field. The copy is removable; any subsequent disclosure is not reversible.",
  "evidence": "openspec/changes/lesson-pipeline/design.md:90 retains baseUrl without validation; :93 claims credentials remain in the keychain/environment; :95 omits URL credentials from its controls. packages/coding-agent/src/config/models-config-schema-bundle.ts:448 accepts baseUrl as a string. packages/coding-agent/src/utils/redact-url.ts:1,12-20 explicitly recognises URL userinfo and credential-bearing query parameters. Concrete input: a command-backed apiKey alongside baseUrl: https://user:password@gateway.example/v1.",
  "change": "Include baseUrl in the credential-safe projection boundary: reject credential-bearing URLs without printing their values, or construct the endpoint from explicitly verified nonsecret metadata. Add sentinel coverage for retained URL fields and scan the projected files and setup output."
}

- **Verifier result**: not triaged: the verifier has not returned

#### Delta finding 2

{
  "area": "PROCESS 4 — design.md D8 / tasks.md 4.2",
  "defect": "Replacing the user's enabledModels with the installed seed's allow-list can exclude M. With a normal custom provider such as onara, setting every model role to onara/model does not make that model eligible. Fresh F1 sessions then cannot start on M, or select another authenticated provider instead, invalidating the required real-surface proof. This verification regression is reversible.",
  "evidence": "openspec/changes/lesson-pipeline/design.md:91 now specifies the installed seed plus only modelRoles; the delta removes the previous enabledModels merge. team-config/seed/config.yml:44-46 allows only anthropic/** and openai-codex/**. packages/coding-agent/src/sdk.ts:2446,2492-2501 resolves the default role against resolveAllowedModels; packages/coding-agent/src/config/model-resolver.ts:2301-2310 filters through enabledModels. tasks.md:25 and design.md's Verification plan prescribe fresh omp -p sessions without an explicit model override.",
  "change": "Derive enabledModels from the explicitly chosen, provider-qualified M in both fresh agent directories, rather than retaining the incompatible seed scope. Check and retain the actual selected model before judging each session; exercise this setup with a custom provider outside the seed's two provider patterns."
}

- **Verifier result**: not triaged: the verifier has not returned

## Residuals

- Round 1 (PlanReviewLessonPipelineR1; triage VerifLessonPipelineR1): four findings confirmed blocking (F1 credential-bearing config copy; budget negative control on the shipped set; filing-order proof missing the folder AGENTS.md and rule destinations; negative-control Verify commands without the offending file) fixed in f639b29c0c.
- Round 2 delta check (PlanReviewLessonPipelineD2; triage VerifLessonPipelineD2): findings 2-4 of round 1 resolved; one finding confirmed blocking and protected (provider filter by apiKey alone copies literal header credentials). Tim answered the exhaustion ask with Fix; fixed in c39eaaa63e (allowlist projection, sentinel control). This delta check resolved the header finding.
