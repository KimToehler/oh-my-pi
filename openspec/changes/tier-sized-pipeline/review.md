# Review

- **Verdict**: REJECT
- **Reviewed digest**: 2fdb5a2437a8b2b489dc71d7dcebdf26bc64ea30c3ddbfe27c5890dc53c2aa62
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewA2, PlanReviewB2
- **Verifier**: blocker-verifier, VerifTspR2
- **Models**: PlanReviewA2 openai-codex/gpt-6.1-sol; PlanReviewB2 openai-codex/gpt-6.1-sol; VerifTspR2 openai-codex/gpt-6.1-sol
- **Round**: 2
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Scope B (PlanReviewB2)

#### Finding 1

{
  "area": "Verification plan / tasks 1.1, 2.1, 3.1 and 4.1",
  "defect": "Several instruction-behaviour scenarios inherit unit proofs that cannot expose their failure. Consequently, F1 cannot produce the per-scenario baseline/RED and GREEN evidence required for its requirement rows. A regression in reviewer selection or dispatch ordering could leave every named proof green; this is reversible, but breaks the stated verification criteria.",
  "evidence": "design.md:85-87 assigns the planner requirement two validator tests, although specs/openspec-plan-review/spec.md:9-17 requires planner depth selection and one-versus-two reviewer dispatch. Those tests only validate gate files (validate-openspec-change.test.ts:473-478); they never consume the changed instructions. Similarly, design.md:102-104 assigns the F2 requirement an internal-tooling/class rejection test and a successful two-trailer record test (validate-gate-record.test.mjs:901-908,2213-2217). Neither proves the Standard change or Risky change scenarios at specs/post-implementation-review/spec.md:9-17, including QA-failure dispatch suppression and batch composition. Task 4.1 (tasks.md:22) nevertheless requires req-review-depth.md and req-gate-depth.md to cite evidence per cheaper-level scenario. Its real-session rows do not supply those missing proofs.",
  "change": "Map each remaining scenario to a proof that can observe its stated failure. Use deterministic delivered-instruction checks where sufficient, with retained baseline-pass/GREEN evidence for preserved behaviour; use fresh-session evidence for material orchestration behaviour that those checks cannot establish. Update the effective levels and F1 rows accordingly rather than citing unrelated validator results."
}

- **Verifier result**: confirmed, blocking true, protected false: The cited proof mismatch exists. design.md:85-87 assigns planner instruction behaviour validator-unit proofs, but validate-openspec-change.test.ts:473-478 only validates supplied gate fields, not planner selection or dispatch. Likewise design.md:102-104 names record-validation tests that do not exercise F2 dispatch ordering or QA-failure suppression. Task 4.1 requires per-scenario requirement evidence, yet its fresh-session rows stop before dispatch and do not exercise the Standard/Risky F2 scenarios in specs/post-implementation-review/spec.md:9-17. Tasks 2.1 and 3.1 check edited wording, not these preserved orchestration behaviours. Thus an incorrect dispatch implementation can leave the named proofs green, leaving material required behaviour unproved.

#### Finding 2

{
  "area": "F1 evidence integrity / task 4.1 Verify",
  "defect": "The final Verify command can pass after an interrupted or incomplete capture without the required session outputs or written artifacts. This prevents the command from proving the deterministic artifact-presence portion of F1; the evidence can be repaired, but the incomplete run currently appears complete.",
  "evidence": "tasks.md:22 requires every command output, final session reply, written/edited file and structured reviewer reply. Its Verify command checks only that each row Markdown file is nonempty, mentions captures/<row>/, that the directory contains anything, and that mentioned paths exist. A partially written row mentioning only its capture directory, with one metadata file in that directory, satisfies every check despite missing the session reply, fixture gate.md and reviewer output. test -e also accepts directory references rather than requiring captured files.",
  "change": "Define a concrete per-row capture manifest and verify that each required artifact is listed, is a nonempty regular file, and satisfies the chosen evidence-integrity check. Retain the relevant successful tool interactions as well as replies and resulting files. Keep behavioural judgement with the QA lane; no model-behaviour scorer is needed."
}

- **Verifier result**: confirmed, blocking true, protected false: Task 4.1 explicitly requires command outputs, final session replies, written/edited files and structured reviewer replies. Its Verify command requires only nonempty row Markdown, a capture-path mention, a nonempty capture directory and existence of mentioned paths. An interrupted capture leaving one metadata file and a row mentioning only captures/<row>/ passes those predicates, including test -e on the directory, without the required session or reviewer artifacts. No listed check enforces a complete artifact inventory or nonempty regular captured files. This is a concrete normal interruption state that defeats the deterministic artifact-presence proof required for F1; subsequent qualitative QA does not make this command establish completeness.

## Residuals

- Round 1 (PlanReviewA1, PlanReviewB1; triage VerifTspR1): two findings confirmed blocking (no positive class or reclassification proof; baseline, RED and F1 evidence checks not reading outcomes or captures) fixed in d79be305d6.
