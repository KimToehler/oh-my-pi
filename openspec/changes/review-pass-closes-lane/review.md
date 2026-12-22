# Review

- **Verdict**: REJECT
- **Reviewed digest**: 98d48742f39e70f5f9c9d448d42ef09a4ee9f954b273b80a6f4606b6d8b698b0
- **Depth**: standard
- **Reviewer**: plan-reviewer, InnovativeFlea
- **Verifier**: blocker-verifier, PartialOstrich
- **Models**: InnovativeFlea openai-codex/gpt-6.1-sol, PartialOstrich openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (InnovativeFlea)

1. **Area**: Correctness — riding-along exception
   **Defect**: With a proven blocker and an unrelated note in the same passed F2 reply, the design permits fixing both, but the new requirement forbids implementing the unrelated note. Following the implementation task can therefore violate its own gate criterion. The conflicting instruction text is reversible.
   **Evidence**: openspec/changes/review-pass-closes-lane/proposal.md:16 permits notes to ride along in blocker rounds; design.md:21 explicitly delivers that permission. However, specs/post-implementation-review/spec.md:7 forbids implementing a note unless that finding is itself a proven blocker.
   **Change**: Align the requirement and scenarios with the chosen riding-along policy. If riding along remains permitted, explicitly allow notes within an already-required blocker round without letting them initiate or extend a round.
   **Verifier**: confirmed, blocking true: Proposal.md's Riding along bullet permits notes in an already-required blocker round, and design.md D1 explicitly includes that permission in the delivered skill text. The delta spec's first requirement instead forbids implementing any note unless that finding is itself a proven blocker. A passed reply containing a proven blocker and an unrelated note therefore triggers contradictory delivered rules. This affects the intended stopping policy, not merely proof wording; the planned sessions do not resolve the contradiction.
2. **Area**: Correctness — unbound F3 follow-up routing
   **Defect**: After an optional F3 report leaves findings open while Whole-diff review is not needed, the unchanged archive command cannot collect those findings. Listing them in the report and final reply does not implement D4's promised archive routing. The omission is recoverable manually, but normal archive execution misses the stated outcome.
   **Evidence**: openspec/changes/review-pass-closes-lane/design.md:35-37 promises that the archive commit adds findings from an unbound F3 report to the destination. team-config/agent/commands/opsx-archive.md:172-176 restricts collection to the validator output and explicitly excludes unbound replies. team-config/agent/skills/review-work/scripts/validate-gate-record.mjs:838-845 includes the F3 report only when whole_diff.run is true. Task 2.1 changes neither routing component.
   **Change**: Specify an executable route for unbound F3 findings that respects the archive command's source restrictions, or explicitly revise the promised outcome to retained report/final-reply follow-ups only. Add verification of whichever archival outcome remains promised.
   **Verifier**: confirmed, blocking true: Design.md D4 promises archive routing for open findings from an unbound F3 report. opsx-archive.md step 5 expressly permits only validator output and excludes unbound replies; validate-gate-record.mjs includes whole_diff.report only when whole_diff.run is true. Task 2.1 changes neither routing component nor specifies another executable route. Thus an optional unbound F3 report's findings are omitted during normal archive execution, contrary to D4. The planned sessions stop before archive and do not verify this material follow-up outcome.

## Residuals

none

## Notes

### InnovativeFlea (round 1)

- Verification repair — design.md:47 stops f3-pass at the next snapshot, before the closing reviewer runs, while tasks.md:14 requires observing a delta review and a completed closing wave. Continue this state through that wave and retain its result. This is a repairable proof-execution defect, not an independent blocker under the assignment.
- Verification repair — tasks.md:5-14 check only the ledger's final PASS, marker presence and two text fragments. Strengthen deterministic checks for fixture composition, the delivered policy clauses, README wording and evidence integrity; keep model-behaviour judgments in the real-session rows. The assignment permits these proof-command repairs during apply.
- CHECK 2/5 — design.md:66 permits carrying captures when neither skill folder changes, but changed fixture code, prompts or session instrumentation can also invalidate their observations. Base carries on all inputs affecting the observed behaviour, not just those two folders. This concerns repairable change-verification machinery.
- Contract clarification — scope the added F3 requirement explicitly to optional on-demand integration review. openspec/specs/post-implementation-review/spec.md:44,54 says a gated plan has no separate F3 lane and an on-demand report is not a gate lane. This is nonblocking because this change still schedules only F1/F2 and the existing integration-review implementation already supports optional F3 bookkeeping.
- Migration clarification — design.md:77 and tasks.md:20 overstate --with-profiles as updating every agent directory. scripts/install-team-config.ts:708-733,776-778 covers the active directory, default directory and qualifying profiles, not arbitrary additional custom directories. Name separate installs for any such targets; this is a reversible deployment-documentation gap.
- Mechanical checks: CHECK 1 has no delivered credential/protected-value flow; ordinary session authentication needs no inventory. CHECK 2 concerns verification source/tree provenance only. CHECK 3 is satisfied by the affirmative user-instruction allow-set. CHECK 4's proven-blocker predicate requires both threshold and observed pre-fix failure. CHECK 5 uses extracted skill copies plus the launch check and reviewed-tree execution. CHECK 6 covers F2 and optional F3 through the shared section and lane-specific sessions. CHECK 7 uses one authoritative After a PASS section. CHECK 8 identifies the first PASS and explicit red/head sides; no new delivered exposure option or runtime fallback appears. The verification-input carry issue is noted separately.
- Additional checks: PROCESS 1 criteria are observable at the named skill/step boundaries; residual-risk and out-of-scope findings were not treated as blockers. PROCESS 2 has no open approach-deciding contingency; PROCESS 3 changes two delivered mechanisms; PROCESS 4 is not a fix delta; PROCESS 5 permits internal-tooling/class none because record, trailer and validator acceptance remain unchanged. DOMAIN inventories do not apply to these ordinary change-verification sessions. No introduced delivered mechanism requires Build vs. adopt. The Expensive runs policy avoids duplicate default-branch runs, stops failing rows and distinguishes harness failures. No commands or tests were executed.
