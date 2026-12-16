# Review

- **Verdict**: REJECT
- **Reviewed digest**: 68c52e0e653f0424ab3c8d444091bc48cda9c537454605f22dd66f053898a06b
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewFud1
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewFud1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: PlanReviewFud1 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: triage
- **Override**: none

## Blockers

### All scopes (PlanReviewFud1)

1. **Area**: CHECK 8 — destination selection
   - **Defect**: The delivered instruction does not resolve several qualifying programs to `none`. When a change belongs to two roadmaps with Follow-ups sections, both are its programs, so the instruction’s ambiguity condition is false and it permits an arbitrary choice. Archive then writes there unasked. This violates the explicit several-program requirement; the resulting Markdown changes are reversible.
   - **Evidence**: specs/review-follow-ups/spec.md:6 requires “Several programs … give `none`”. design.md:34 instead says `none` when several documents qualify and “none of them is the change’s program”. Task 1.1 at tasks.md:7 installs that text verbatim.
   - **Change**: Require exactly one qualifying program before selecting it; explicitly declare `none` when several programs qualify. Include that branch in the retained session evidence.
   - **Verifier**: not triaged: the verifier has not returned

2. **Area**: Quality — per-task deterministic verification
   - **Defect**: The command-text Verify commands can pass with material instructions missing. For example, task 1.1 passes if the new bullet retains its title but omits the section opt-in restriction. Task 1.2 passes if its one-line replacement retains the two checked fragments but drops the legacy/none fallback. These are ordinary implementation omissions affecting routing, and later F1 checks do not satisfy the requirement for each task’s own deterministic proof.
   - **Evidence**: tasks.md:7-8 check a few substrings, relative order and a one-line diff, rather than the D4 text they require verbatim. openspec/schemas/omp-gated/schema.yaml:344 requires deterministic proof of delivered instruction text and explicitly disallows later catch-all verification.
   - **Change**: Make these Verify commands compare the complete changed instruction blocks and their required placement against D4, including preservation of the unchanged surrounding text. Do not add a model-behaviour classifier.
   - **Verifier**: not triaged: the verifier has not returned

3. **Area**: Quality — req-bump proof
   - **Defect**: The planned bump proof cannot produce its expected artifact using the named procedure. The README commands compare upstream skills from two versions, not upstream commands against the team’s edited commands. Neither generated skills tree contains this change’s destination bullet, so their diff cannot demonstrate that the README names that addition. This blocks the only planned proof for the bump requirement; no irreversible damage is involved.
   - **Evidence**: tasks.md:15 expects running the README’s pinned-version commands to produce a diff containing only named team additions, including the new bullet. team-config/README.md:413-423 instead initializes upstream 1.15.0 and the pinned version and diffs their skills directories. README.md:404-405 explains that OpenSpec 2.0 stopped generating command files; team-config/openspec-version:1 pins 2.1.0.
   - **Change**: Define an executable comparison that actually exposes the team additions in the delivered commands, accounting for the documented upstream ports, and compare the README’s inventory against that result.
   - **Verifier**: not triaged: the verifier has not returned

4. **Area**: Quality — before-change evidence
   - **Defect**: Every behavioural Proof points only to post-implementation F1 rows. No task retains a failing before-change proof for altered behaviour or a labelled baseline-pass for preserved behaviour. Implementation could therefore finish without the before/after evidence the schema requires.
   - **Evidence**: design.md:50-64 maps every requirement to task 2.1. tasks.md:15 runs F1 only on the head after the last code commit; tasks.md:7-9 contain no before-change capture or RED evidence path. openspec/schemas/omp-gated/schema.yaml:230-239 requires retained RED evidence for altered behaviour and baseline-pass plus GREEN for preserved behaviour.
   - **Change**: Add named, retained before-change captures using the cheapest applicable proof, with matching evidence paths in tasks and Proof entries. Label preserved branches baseline-pass rather than RED; keep the merging-head session campaign single-run.
   - **Verifier**: not triaged: the verifier has not returned

## Residuals

none
