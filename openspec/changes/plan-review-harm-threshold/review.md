# Review

- **Verdict**: REJECT
- **Reviewed digest**: 6ff5e1d1e9f6afc4f53790f6bfe58f811be3515560ed7d23a0ecfd8003c283e3
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewHarm1
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewHarm1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: PlanReviewHarm1 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: triage
- **Override**: none

## Blockers

### All scopes (PlanReviewHarm1)

#### Blocker 1

- **Area**: correctness — note retention
- **Defect**: A later round overwrites unresolved notes from earlier rounds. For example, round 1 returns a blocker and a repairable Verify note; the author fixes only the blocker, and the successor delta does not repeat the note. Apply then receives no record of it. This breaks the stated handoff goal; recovery requires retrieving an earlier record.
- **Evidence**: openspec/changes/plan-review-harm-threshold/design.md:20 promises that every note reaches apply, but D5 at design.md:94 records only notes "of this round", and design.md:101 tells apply to read the current review.md. The existing recorder rewrites review.md from the current round's template (team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml:860-898). No planned edit carries unresolved earlier notes forward.
- **Change**: Carry unresolved notes across successor rounds and delta checks, retaining their original reviewer provenance. Add a two-round handoff scenario where the successor does not rediscover the note and apply still receives it.
- **Verifier**: not triaged: the verifier has not returned

#### Blocker 2

- **Area**: correctness — contradictory adoption criteria
- **Defect**: An OIDC adoption decision missing a candidate release date must simultaneously produce a blocker and only a note. Implementing D4 therefore violates the Decision content negative control during ordinary review. The inconsistency is reversible by aligning the artifacts.
- **Evidence**: openspec/changes/plan-review-harm-threshold/specs/openspec-design-adoption/spec.md:21-22 requires a blocker for missing candidate facts when the mechanism is auth, crypto or protocol. The same file at :26 makes other missing candidate facts notes, matching design.md:79, which expressly demotes "a missing line or candidate fact" without that exception.
- **Change**: Choose one classification for incomplete security-mechanism records and align both requirements, D4 and the briefs. Exercise an adopted OIDC decision missing only a candidate fact; C2 also builds without a gap and cannot distinguish these rules.
- **Verifier**: not triaged: the verifier has not returned

#### Blocker 3

- **Area**: quality — apply behaviour is not exercised
- **Defect**: No planned session follows the changed apply instruction through encountering a broken command, retaining RED evidence, writing repairs.md and continuing under --reviewed. A model that edits the command without recording it—or stops and requests another plan review—can leave all planned checks green. This leaves the central cost-saving workflow unproven.
- **Evidence**: openspec/changes/plan-review-harm-threshold/specs/verification-plan/spec.md:7-12 requires apply to perform the repair. design.md:164-166 assigns that requirement only to validator malformed-record tests. tasks.md:5 constructs records in tests, while tasks.md:19's edge row checks an operator-prepared record; its session rows exercise review and audit, not apply. Text checks in tasks.md:12 establish the instruction's presence, not its execution.
- **Change**: Add a fresh ordinary apply session on a disposable, reviewed fixture containing a repairable command and its note. Retain the successful tool interactions, repaired row, record, failing baseline run and passing --reviewed result. Judge the behaviour directly; no model-behaviour scorer is needed.
- **Verifier**: not triaged: the verifier has not returned

#### Blocker 4

- **Area**: quality — edge fixture is already stale
- **Defect**: The edge row copies this change folder after apply has added two helper files, then expects its original OKAY review to remain valid after a recorded repair. Those additional files already invalidate that review, so a correct validator rejects the expected passing case. This prevents the planned edge proof; fixture preparation is reversible.
- **Evidence**: tasks.md:9 creates check-text.mjs inside the change folder, and tasks.md:18 creates check-f1.mjs there. tasks.md:19 then specifies "a scratch copy of this change folder with its OKAY review.md" whose recorded repair must pass --reviewed. design.md:119-121 preserves every non-repair change in the digest. The existing reviewDigest includes added files through buildBundle (team-config/agent/skills/review-work/scripts/validate-openspec-change.mjs:924-934). Neither helper exists among the current planning artifacts.
- **Change**: Prepare the edge fixture from the exact reviewed snapshot, or use a separately reviewed minimal fixture. Alternatively, place apply-created helpers outside the bound change folder. Ensure the fixture passes --reviewed before introducing the repair.
- **Verifier**: not triaged: the verifier has not returned

## Residuals

none

## Notes

Reviewer notes (PlanReviewHarm1), verbatim:

- gate.md:6 references F1 rows 7.1 and 7.3, which do not exist; the actual evidence rows are under tasks.md 3.2. Nonblocking because the intended checks are identifiable elsewhere.
- CHECK applicability: 1 is not triggered by ordinary authenticated sessions; 2–7 apply to binding, acceptance, parsing and entry paths; 8 adds no exposing option or runtime fallback. The findings above identify the material handoff and proof gaps.
- PROCESS 1 and 3 are covered by the criteria and D8's joint-cutover rationale; no unresolved PROCESS 2 contingency remains, and PROCESS 4/5 are not triggered. DOMAIN checks are not triggered by these ordinary local verification sessions. No new covered Build-vs-adopt mechanism or missing explicit Boundary field was found.
