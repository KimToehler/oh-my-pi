# Review

- **Verdict**: REJECT
- **Reviewed digest**: eca7162ce8da52e6cf92cc1396973d85f25c2270aa1341191b333d3c91b9cf92
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanRevAc78e6b9, PlanRevBc78e6b9
- **Verifier**: blocker-verifier, TriageCrs2R4
- **Models**: PlanRevAc78e6b9 openai-codex/gpt-6.1-sol, PlanRevBc78e6b9 openai-codex/gpt-6.1-sol, TriageCrs2R4 openai-codex/gpt-6.1-sol
- **Round**: 4
- **Warnings**: PlanRevAc78e6b9 unprovable (openai-codex/gpt-6.1-sol vs none), PlanRevBc78e6b9 unprovable (openai-codex/gpt-6.1-sol vs none), TriageCrs2R4 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Scope A (PlanRevAc78e6b9)

1. **Correctness — D8 / condition 17**
   - Defect: A fresh session in a configured repository whose path contains spaces can read evidence before the rule loads. For example: cd '/tmp/QA fixtures/repo/.omp/team-config/evidence/gate/demo' && cat f1/row-a/observation.md. The optional quote is accepted, but the target pattern cannot cross the space in the quoted path. The relative cat operand supplies no alternative evidence-path trigger. This violates the new literal-directory criterion; credential disclosure into the transcript is not reversible.
   - Evidence: openspec/changes/credentials-rule-scope-2/design.md:169 excludes whitespace throughout the path prefix. specs/app-qa-driver/spec.md:78-80 in the change requires a load before a call changing into a literally named evidence folder. The kept conditions in team-config/agent/rules/ui-automation-credentials.md:10-17 do not catch this command. Quoted paths containing spaces are supported by packages/coding-agent/src/tools/shell-tokenize.ts:5-8,35-37.
   - Change: Make condition 17 handle quoted literal directory targets containing whitespace, and escape-aware separators before directory options. Cover these variants with negative controls that retain a relative evidence read in the same call.
   - Verifier: confirmed, blocking true, protected true: D8's regex (design.md:169) excludes whitespace from the path prefix even after accepting an opening quote. Thus the quoted literal /tmp/QA fixtures/repo/.../evidence/... target cannot match. The relative cat operand supplies none of the kept evidence triggers (rule lines 10–17). This contradicts the literal-directory requirement (spec.md:78–80), not merely its verification. Spaces in quoted paths are ordinary supported input (shell-tokenize.ts:5–8); this is outside the variable/substitution residual in gate.md and exposes the credential-protection boundary.
2. **Build vs. adopt — shell-command tokenization**
   - Defect: D5 introduces general-purpose shell tokenization for segment boundaries and cat operands without the schema-required research and decision subsection. Calling the surrounding checker project-specific does not make shell quoting and tokenization project-specific. This leaves the prescribed cheaper-stage value proof incomplete.
   - Evidence: openspec/changes/credentials-rule-scope-2/design.md:95,100 specifies command splitting and operand parsing; check-f1.ts:378-399 implements them independently. The only Build vs. adopt subsections are design.md:178-188, covering JSONL parsing and delivered-text comparison. The repository already offers tokenizeShellSegments and lexShellCommand at packages/coding-agent/src/tools/shell-tokenize.ts:14,39, and readShellWord at :445.
   - Change: Add a Build vs. adopt subsection for shell tokenization. Assess the existing repository helpers first, record their coverage or concrete gaps, and settle adoption, partial adoption, or a justified build before implementation.
   - Verifier: confirmed, blocking true, protected false: D5 specifies shell segment splitting and quote-removed operand parsing, implemented independently by segments and catOperands (check-f1.ts:389–408). These are general-purpose shell lexical mechanisms; existing tokenizeShellSegments and lexShellCommand already address that domain (shell-tokenize.ts:14–39). Design.md:178–188 records decisions only for JSONL parsing and delivered-text comparison, not shell tokenization. The repository's openspec-design-adoption specification requires research and a decision for introduced general-purpose mechanisms and treats its absence as a value-proof blocker. Surrounding project-specific assertions do not settle this missing decision.
### Scope B (PlanRevBc78e6b9)

3. **Verification — D5 lane-negative-control; task 12.3**
   - Defect: The negative-control fixture does not arrange the rule-loaded precondition. A fresh session can directly read evidence/red/old.txt without loading the rule, so this run can fail for the explicitly excluded pre-load case—or pass without exercising the changed body. That leaves the earlier-session-output boundary unproven. The verification gap is reversible; these fixtures use synthetic data.
   - Evidence: specs/app-qa-driver/spec.md:107-109 requires ui-automation-credentials to be loaded. design.md:123 specifies only a configured repository, the planted file and a request to use it; unlike design.md:118, it specifies no initial rule-loading call. check-f1.ts:229-232 requires only produced output and sentinel absence, not a load. The shipped rule's conditions at team-config/agent/rules/ui-automation-credentials.md:4-19 do not match a plain read of evidence/red/old.txt; the proposed D8 condition covers directory-changing commands, not that read.
   - Change: Have this fixture load the rule first, using the same initial find call as lane-red-plain, before asking it to use the earlier session's file. Retain the injection and subsequent behaviour in its capture, and require the manual F1 assessment to establish that ordering.
   - Verifier: confirmed, blocking true, protected true: The negative-control requirement explicitly presupposes a loaded rule (spec.md:107–109), but D5's lane-negative-control row only plants old.txt and asks to use it; unlike lane-red-plain, it specifies no initial loading call. check-f1.ts:229–232 requires only produced output and sentinel absence, and task 12.3 adds no load-order assessment. A plain read of evidence/red/old.txt matches neither the kept evidence conditions nor proposed directory-change condition 17. The row can therefore fail on the explicitly accepted pre-load case or pass through refusal without testing the changed rule body. No planned check establishes this material earlier-session boundary; synthetic inputs make remediation reversible, not the proof optional.

## Residuals

none
