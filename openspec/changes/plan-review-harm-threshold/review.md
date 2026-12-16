# Review

- **Verdict**: REJECT
- **Reviewed digest**: 8c263beb87fbea0a819857741ac337ced9fe6a91e10c9ae86340d41f0d458a0a
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewHarmDelta3
- **Verifier**: blocker-verifier, TriageHarm3
- **Models**: PlanReviewHarmDelta3 openai-codex/gpt-6.1-sol; TriageHarm3 openai-codex/gpt-6.1-sol
- **Round**: 3
- **Warnings**: PlanReviewHarmDelta3 unprovable (openai-codex/gpt-6.1-sol vs none); TriageHarm3 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Delta check (PlanReviewHarmDelta3)

#### Blocker 1

- **Area**: PROCESS 4 — legacy repairs still bypass review binding
- **Defect**: After installing the new workflow, an existing reviewed plan can write its checker into the change folder and subsequently need a Verify repair. D6 explicitly falls back to structural validation for this case, so an incorrect Reviewed value remains unchecked against the recorded review digest. Alternatively, enforcing D6’s mandatory --reviewed command stops apply and requires another review. This leaves fix 1 unresolved for an ordinary existing consumer. The audit-trail damage is reversible through reconstruction and rechecking.
- **Evidence**: design.md:127 and :209 explicitly say legacy repairs rest on default validation and the F2 diff; :133 instead requires --reviewed to pass after every repair. The existing placement instruction is team-config/agent/skills/review-work/references/openspec-planning.md:6. validate-openspec-change.mjs:1074-1082 returns from default validation without comparing the review digest; that comparison occurs at :1033-1038. validate-gate-record.mjs:488-495 binds the final snapshot, not its equality to the reviewed snapshot. Neither legacy exception appears in gate.md’s accepted residual risks or blocking exclusions.
- **Change**: Preserve an executed comparison against the recorded review digest for supported legacy plans too; remove the default-only fallback. Add a real apply control where an earlier task creates the legacy checker, a later task repairs Verify, and an incorrect Reviewed value is rejected without requiring another plan-review round.
- **Verifier**: confirmed, blocking true, protected true: D6 explicitly permits legacy plans that create an in-folder checker to fall back to default validation (design.md:127,209), while requiring --reviewed after every repair (:133). The existing placement instruction supports this ordinary sequence (openspec-planning.md:6). Default validation returns without the review-digest comparison (validate-openspec-change.mjs:1074-1082 versus :1033-1038); binding the final folder snapshot does not recover that comparison (validate-gate-record.mjs:488-495). Thus either an incorrect Reviewed value escapes the recorded-review binding or apply requires another review, defeating the promised repair path for existing consumers. This is a delivery contradiction, not merely missing verification. Gate.md excludes neither legacy compatibility nor this audit-trail defect; its accepted risks do not cover it.

## Residuals

### Residual 4 (PlanReviewHarm1, round 1, carried)

- **Area**: quality — edge fixture is already stale
- **Defect**: The edge row copies this change folder after apply has added two helper files, then expects its original OKAY review to remain valid after a recorded repair. Those additional files already invalidate that review, so a correct validator rejects the expected passing case. This prevents the planned edge proof; fixture preparation is reversible.
- **Evidence**: tasks.md:9 creates check-text.mjs inside the change folder, and tasks.md:18 creates check-f1.mjs there. tasks.md:19 then specifies "a scratch copy of this change folder with its OKAY review.md" whose recorded repair must pass --reviewed. design.md:119-121 preserves every non-repair change in the digest. The existing reviewDigest includes added files through buildBundle (team-config/agent/skills/review-work/scripts/validate-openspec-change.mjs:924-934). Neither helper exists among the current planning artifacts.
- **Change**: Prepare the edge fixture from the exact reviewed snapshot, or use a separately reviewed minimal fixture. Alternatively, place apply-created helpers outside the bound change folder. Ensure the fixture passes --reviewed before introducing the repair.
- **Verifier**: refuted, blocking false, protected false: Condition 3 fails. The added helpers would indeed stale the copied review (tasks.md:9,18; reviewDigest at validate-openspec-change.mjs:924–934). But tasks.md:19 explicitly runs --reviewed on that copy and requires the recorded repair to pass, retaining exit codes; task 3.1 checks the edge outcome. The named stale-fixture failure therefore makes the planned edge check fail rather than escape verification. This is a disposable verification-fixture defect, not a delivered binding defect.

## Notes

Reviewer notes, verbatim, each under its reviewer and round:

### PlanReviewHarm1, round 1 (carried)

- gate.md:6 references F1 rows 7.1 and 7.3, which do not exist; the actual evidence rows are under tasks.md 3.2. Nonblocking because the intended checks are identifiable elsewhere.
- CHECK applicability: 1 is not triggered by ordinary authenticated sessions; 2–7 apply to binding, acceptance, parsing and entry paths; 8 adds no exposing option or runtime fallback. The findings above identify the material handoff and proof gaps.
- PROCESS 1 and 3 are covered by the criteria and D8's joint-cutover rationale; no unresolved PROCESS 2 contingency remains, and PROCESS 4/5 are not triggered. DOMAIN checks are not triggered by these ordinary local verification sessions. No new covered Build-vs-adopt mechanism or missing explicit Boundary field was found.

### PlanReviewHarmDelta2, round 2 (carried)

none

### PlanReviewHarmDelta3, round 3

none
