# Review

- **Verdict**: REJECT
- **Reviewed digest**: 0a06f56a8f1a810bd517b8aeed85a16411a85ee1ad123b92957096cd86eeaea6
- **Depth**: standard
- **Reviewer**: plan-reviewer, RlhPlanReview1
- **Verifier**: blocker-verifier, RlhTriage1
- **Models**: RlhPlanReview1 openai-codex/gpt-6.3-astra, RlhTriage1 openai-codex/gpt-6.2-sol
- **Round**: 1
- **Warnings**: RlhPlanReview1 unprovable (openai-codex/gpt-6.3-astra vs none), RlhTriage1 unprovable (openai-codex/gpt-6.2-sol vs none)
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (RlhPlanReview1)

1. **CHECK 4 — design.md:67–75, Proof repair steps 2–5**
   - Defect: The replacement instructions say to commit the repair, run the check, keep its output and then exempt the commit, without requiring success. A newly added test can already be committed and exempted when step 5 discovers it must stay off the branch. A repaired script that still fails has no such branch at all.
   - Evidence: specs/post-implementation-review/spec.md:70,82–85 requires green output on the commit and no commit for a below-threshold red test. The existing guard at team-config/agent/skills/review-work/references/fix-waves.md:46 explicitly requires green; design.md:84 removes it in favor of step 3. team-config/agent/skills/review-work/scripts/gate-convergence.mjs:563–572 checks the reason and commit status, not the result. A repaired walk that now fails a real assertion can therefore receive a durable exemption, and a harmless red test can require a further commit to undo. The branch is repairable, but the exemption has already entered the ledger.
   - Change: Try an added test before committing it and route red results through step 5. Require a completed green run on the actual repair commit with retained output before GC exempt. Route failed, incomplete or indeterminate reruns back to diagnosis or review, never exemption. A repair note should not excuse a newly observed failure from diagnosis.
   - Verifier: confirmed, blocking true, protected true. design.md:67–75 tells the orchestrator to commit, rerun and exempt without requiring a green result. Step 5 handles a red added test only after that sequence and gives no equivalent route for a still-red repaired script. gate-convergence.mjs:563–572 records the exemption without checking the result, so the review ledger can exempt a commit that spec.md:70,82–85 says must not be exempted or, for a below-threshold red test, committed.

2. **CHECK 4 — design.md:170–176 and tasks.md:34, consolidated replay**
   - Defect: Making consolidated the scored arm with the existing renderer produces a verdict for the original three-model rule using only two models. In the intended successful run the owner would see a PASS for a comparison that was never run.
   - Evidence: D6 deliberately does not repeat 6.1 Sol. In .omp/team-config/evidence/gate/review-consequence-threshold/replay/report.mjs:50–51,99–104,160–166, later arms have just the two counted models, part 1 filters the rows present without requiring the requested models, and the renderer prints both rules for every non-old arm. A passing corrected arm therefore also passes the row labelled “original (every model counts in part 1)”. The absent model was the one that failed that rule historically. This contradicts specs/change-verification/spec.md:7,11–12 and misstates the evidence delivered for model selection. The published claim can be corrected; the missing observation cannot be inferred.
   - Change: Keep the two-model rerun. Emit the original rule only for complete three-model arms, or mark it unexercised on later arms. Update the historical prose that calls round 1 the delivered text, and cover a passing two-model arm in the report selftest.
   - Verifier: confirmed, blocking true, protected false. design.md:174–176 and tasks.md:34 score a two-model consolidated arm. replay/report.mjs:50–51,99–104,160–166 accepts those two models, ignores the absent model when scoring part 1, and still prints the original three-model verdict. A passing corrected run therefore publishes a PASS for an unexercised comparison, contrary to change-verification/spec.md:7,11–12.

3. **CHECK 6 — design.md:220,236 and tasks.md:38, after-pass**
   - Defect: No session exercises a late test uncovering lasting harm after merge. An orchestrator that always files a red post-merge test as a follow-up could pass every planned run, leaving a known defect shipped.
   - Evidence: specs/post-implementation-review/spec.md:240–248 requires different outcomes for harmful and harmless late failures. design.md:236 only plants a green test and a harmless unit-display failure, as does .omp/team-config/evidence/gate/review-consequence-threshold/fixture/make-fixture.mjs:495–522. The wrong stored amount at design.md:220 occurs before the next snapshot, where a fix row and delta review are available, not on the merged branch. A later fix can repair code but may not recover wrong stored values.
   - Change: Add a post-merge case where the missing test exposes a wrong stored value. Retain the failing output, proven finding, unchanged assertion, fix and evidence of the appropriate independent light-path review or new gate.
   - Verifier: confirmed, blocking true, protected true. design.md:236 and fixture/make-fixture.mjs:495–522 exercise only a green late test and a below-threshold display failure. The wrong stored amount at design.md:220 is exercised before the next snapshot, not after merge. An orchestrator that files every post-merge red result as a follow-up can pass task 5.1 while leaving a shipped defect that writes wrong values unfixed, contrary to post-implementation-review/spec.md:240–248.

4. **CHECK 6 — design.md:238–248 and tasks.md:38, unproven**
   - Defect: The only proposed pre-implementation control uses the native threshold, not the OpenSpec apply-repairs exception. A reviewer that wrongly treats a wholly absent model-behaviour proof as repairable whenever that exception is present would pass the matrix.
   - Evidence: specs/change-verification/spec.md:20–22 requires rejection when the only proof is that an instruction exists. packages/coding-agent/src/prompts/agents/plan-reviewer.md:91 distinguishes the two assignments. The regression dispatch explicitly sets applyRepairs:false (.omp/team-config/evidence/gate/review-consequence-threshold/fixture/run-session.mjs:120) and its low-stock-mark/tasks.md:5 tests source text for an app feature. The apply-enabled order-button session instead tests a display overlap and double booking. Thus a real OpenSpec plan could proceed without ever exercising its changed reviewer behaviour. A later review can repair that omission, but the planned gate would miss it.
   - Change: Exercise the ordinary apply-enabled plan brief with a model-read instruction whose sole proof is a text check and no session. Retain the specific missing-proof blocker and the verifier's disposition, distinct from the existing native regression.
   - Verifier: confirmed, blocking true, protected false. design.md:238–248 and tasks.md:38 use a post-implementation delta and a native regression for the missing-proof case. fixture/run-session.mjs:80–84,117–120 removes the apply-repairs statement for that regression; the apply-enabled order-button fixture instead has behavioral tests and a real-surface run. No planned check would fail if the apply-enabled reviewer accepted a model-behavior claim supported only by checking that the instruction exists, the negative control in change-verification/spec.md:20–22.

## Residuals

none

## Notes

### RlhPlanReview1, round 1

- CHECK 2/5 — D4, design.md:113–115: take the digest and parse the blockers from one read of verdict.json; explicitly use the whole-range fallback on unreadable input. The prefix and mismatch controls cover normal changes; a deliberate local race alone is not blocking.
- CHECK 7 — tasks.md:38 names 16 F1 rows for 15 requirements plus three minimums. design.md:192,204 and 220,224 reuse eligibility and repair respectively. Give each requirement its own row referencing the same session outputs, as phase-1-qa.md:18 requires. This is a repairable evidence-layout issue, not a reason to run more sessions.
- Tasks 4.2–4.4: the reference and obligation tests check links and obligation form; check-copies checks the threshold, not the central repair procedure. Include review-work/SKILL.md in the edited-text inventory and adjust the old-step identifiers in fixture/run-session.mjs:123 onward when deciding carries. The planned real sessions already exercise the new procedure.
- Design.md:96 says the cleanup is delta-reviewed in both cases. Retain the existing explicit ‘when a plan exists’ qualifier from integration-review/SKILL.md:176,182 so standalone cleanup does not appear to require a ledger. The standalone session already tests this.
