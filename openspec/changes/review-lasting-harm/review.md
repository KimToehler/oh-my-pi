# Review

- **Verdict**: REJECT
- **Reviewed digest**: 5c98b1da1602bfa338ed2a7540f6f7283342df3d102f07c63f1038138226f3f6
- **Depth**: standard
- **Reviewer**: plan-reviewer, RlhPlanDelta2
- **Verifier**: blocker-verifier, RlhTriage2
- **Models**: RlhPlanDelta2 openai-codex/gpt-6.3-astra, RlhTriage2 openai-codex/gpt-6.2-sol
- **Round**: 2
- **Warnings**: RlhPlanDelta2 unprovable (openai-codex/gpt-6.3-astra vs none), RlhTriage2 unprovable (openai-codex/gpt-6.2-sol vs none)
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Fix delta (RlhPlanDelta2)

1. **CHECK 4 — design.md:67–74, Proof repair steps 2–4; tasks.md:30,38**
   - Defect: A tracked QA repair that runs red on its commit can strand F2. For example, a renamed selector is fixed after a successful manual check, but the repaired walk now exposes a wrong stored amount on a retry. Step 3 sends the session back to diagnosis without exempting or obtaining a verdict for the repair commit. Step 2 then returns the product failure to Phase 1, which requires recording the failed wave before fixing it. Neither the old nor a replacement snapshot can record that failure. The branch is recoverable by arranging a covering delta review, but the prescribed gate cannot proceed.
   - Evidence: design.md:67,70,73 sends a red run back to step 2, gives the repair no row, and requires GC ready before the replacement snapshot. team-config/agent/skills/review-work/references/phase-1-qa.md:32 requires recording the failed wave first. team-config/agent/skills/review-work/scripts/gate-convergence.mjs:193–213,592–593,682–683 rejects an uncovered commit and a snapshot of the previous head; :393–396,503 requires a row for a delta. No session at design.md:220 exercises a still-red tracked repair: fix-wave-red fails added tests before commit, and f3-after-repair turns a different checklist command red after the added test passes.
   - Change: Specify how to cover a non-green repair SHA before resnapshotting, including which existing row to use for its delta review. Distinguish a retry on the same SHA from a later repair commit, which cannot clear the earlier SHA by exemption. For a product failure, take a valid replacement snapshot, rerun and record the failure before fixing it. Extend a tracked-walk session to expose a real assertion failure after the selector repair; retain the red output, absence of an exemption for that SHA, covering verdict and accepted failed wave.
   - Verifier: confirmed, blocking true, protected false. Design.md:67–73 commits the tracked repair without a row, permits exemption only after a green run, and sends a red run back to diagnosis without prescribing a covering delta. If the repaired selector exposes a wrong stored amount, Phase 1 requires recording the failed wave before fixing it (phase-1-qa.md:32). GC rejects the old snapshot because HEAD changed (gate-convergence.mjs:592–593) and rejects recording on the new HEAD while the repair SHA is uncovered (193–213, 682–683); a delta requires a row (393–396, 503). This is a gate dead end in the prescribed workflow, not merely a missing test. The named sessions exercise a green tracked repair, a test failing before commit, or a different command failing after the repair, not this sequence.

## Residuals

none

## Notes

### RlhPlanReview1, round 1

- CHECK 2/5 — D4, design.md:113–115: take the digest and parse the blockers from one read of verdict.json; explicitly use the whole-range fallback on unreadable input. The prefix and mismatch controls cover normal changes; a deliberate local race alone is not blocking.
- CHECK 7 — tasks.md:38 names 16 F1 rows for 15 requirements plus three minimums. design.md:192,204 and 220,224 reuse eligibility and repair respectively. Give each requirement its own row referencing the same session outputs, as phase-1-qa.md:18 requires. This is a repairable evidence-layout issue, not a reason to run more sessions.
- Tasks 4.2–4.4: the reference and obligation tests check links and obligation form; check-copies checks the threshold, not the central repair procedure. Include review-work/SKILL.md in the edited-text inventory and adjust the old-step identifiers in fixture/run-session.mjs:123 onward when deciding carries. The planned real sessions already exercise the new procedure.
- Design.md:96 says the cleanup is delta-reviewed in both cases. Retain the existing explicit ‘when a plan exists’ qualifier from integration-review/SKILL.md:176,182 so standalone cleanup does not appear to require a ledger. The standalone session already tests this.

### RlhPlanDelta2, round 2

- D6 / gate.md:8: The residual-risk sentence still attributes GPT-6.1 Sol’s results to “the delivered text.” Those observations belong to the historical first version, not consolidated (design.md:174–176). Label the arm explicitly; this does not block because the revised report and selftest already require “not run” for the unexercised comparison.
