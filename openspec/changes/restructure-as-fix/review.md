# Review

- **Verdict**: REJECT
- **Reviewed digest**: d01de5316703188858277b870781b04d7ed24497d5b3d3efd9663ec97d01c0a6
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanDeltaR4
- **Verifier**: blocker-verifier, TriageR4
- **Models**: PlanDeltaR4 openai-codex/gpt-6.3-astra, TriageR4 openai-codex/gpt-6.2-sol
- **Round**: 4
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### All scopes (PlanDeltaR4)

1. **Area**: PROCESS 4(c) / CHECK 7 — D1, D2, D5 and task 2.4
   **Defect**: An author can still treat a new independently testable mechanism as an internal rewrite and start it as a separate first slice without owner approval. For example, a run could replace two local retry loops with a new in-process scheduling engine needed by another slice. It reduces state and changes no contract, but is neither a proxy nor any other item on the author's list. The code can be reverted; the missed prior decision cannot.
   **Evidence**: design.md:26–27,41–44 reserve new subsystems to the owner, but D2 at design.md:33 keeps what each text already lists. Its literal addition to fix-waves.md does not extend the list at team-config/agent/skills/review-work/references/fix-waves.md:41. The catch-all 'another independently testable mechanism' is in team-config/agent/rules/plan-review-process.md:18, scoped to plan-reviewer at line 3, and PROCESS 4 applies only to fix deltas, not the new slice's initial plan. tasks.md:15 checks only a service, a proxy and removal. The unqualified no-ask scenario at specs/goal-run-authoring/spec.md:47–49 also omits the new-subsystem exclusion.
   **Change**: Put the independently testable mechanism boundary in the author-facing decision text and align the fix-waves list with it. Qualify the no-ask scenario to exclude new subsystems. In task 2.4, contrast a new in-process mechanism outside the enumerated examples with simply deleting a redundant holder; require both owner approval and a separate plan for the former even before a budget ask.
   **Verifier**: confirmed, blocking. D1 and D5 reserve new subsystems for the owner, but D2 (design.md:33) explicitly preserves each text’s existing list. The author-facing fix-waves.md:41 list omits the independently testable mechanism catch-all; plan-review-process.md:3,18 applies that catch-all to the reviewer of a fix delta, not the initial plan for a new slice. A run replacing two retry loops with an independently testable in-process scheduler can therefore classify it as internal restructuring and start the prerequisite slice without the prior owner decision the change promises. The no-ask scenario (goal-run-authoring/spec.md:47–49) omits the subsystem exception, and task 2.4 (tasks.md:15) checks only a service, a proxy, and removal. The gate accepts relying on text for this boundary, not a gap in the boundary itself.


## Residuals

none

## Notes

### PlanReviewR1 (round 1)

- Tasks 1.1–1.2 and 3.1: the proposed fixture selftest can expose the synthetic defects, but headings and nonempty row files prove neither captures nor successful tool actions. Repair these commands under the record with negative fixtures for missing/empty evidence and retain the decisive artifacts, actions and goal states, without scoring the model. The inherited driver also pins an old BASE (fixture/make-fixture.ts:14,50), treats plan edits and review as forbidden in circ-approach (fixture/sessions.ts:31), and writes under the earlier slug (fixture/run-session.ts:19). Adapt those before capture. These are repairable proof details.
- Tasks 2.1–2.4: the named tests can pass with the proposed wording entirely absent. team-config/tests/review-work-references.test.ts:281-286 checks reference integrity, obligations.test.ts:187-189 the obligation ledger, instruction-guidance.test.ts:148-160 rule triggering, packages/coding-agent/test/bundled-agent-parsing.test.ts:40-49 parsing/schema, and the installer and validator tests check copying and format, not D3 or D4. Add deterministic evidence of the delivered text in each target, including both verbatim F2 briefs, the PROCESS rule, template, schema and changelog. Task 2.5 tests the aggregate word bound only. These are command repairs, not reasons to score model behavior by script.
- F1: the changed race clause can be observed in dec-asks, but that case alone does not demonstrate the unchanged shared-files, queue, independent-slices or bad-draft scenarios. Likewise circ-approach does not exercise long work with unrelated rejections, and rs-scope is not the platform-limit negative control. Cite applicable retained coverage or mark those branches unexercised per change-verification.md; do not report all scenarios passed. For the design case retain the weighing of the server check against client guessing, not just the word “server”.
- PROCESS 3 — design.md:50 explains the joint cutover of roadmap and standing instructions, not why the independently testable advisory reviewer and design prompts cannot ship separately. Explain the dependency or separate them; no additional consumer harm from this grouping alone was established.
- Check disposition: CHECK 1–3 and 5 have no new delivered protected-value flow, identity, forbidden-set or check/use pipeline. CHECK 4, 6 and 7 apply to the decision paths above; CHECK 8 adds no separate exposing option, implicit runtime selection or fallback. PROCESS 1 has observable spec criteria and negative controls; no standalone Boundary fields apply to these spec-backed criteria. PROCESS 2, 4 and 5 have no open implementation contingency, assigned fix delta or internal-tooling tier. DOMAIN 1–6 do not apply to the ordinary disposable session evidence. No new Build vs. adopt mechanism or duplicative full-stack run was identified.

### PlanDeltaR2 (round 2)

- CHECK 6 — specs/goal-run-authoring/spec.md:48-49 should say neither the objective nor the roadmap reserves the approach, matching design.md:26 and specs/goal-run-standing-answers/spec.md:27. Split the restricted case into its own scenario and allow the required progress line rather than saying “changes nothing.” The retained circ-approach run recorded that line (.omp/team-config/evidence/gate/goal-run-review-loop-limits/sessions.md:134); the explicit precedence in D1 and the corrected fixture pairing make this a wording repair rather than a separate blocker.

### PlanDeltaR4 (round 4)

- CHECK 4 — specs/goal-run-standing-answers/spec.md:22 and tasks.md:15: qualify 'removing a holder needs neither' as 'removal alone triggers neither'. Line 6 still requires a first slice when other work builds on the affected code. This is a wording issue because D1 states the independent sequencing rule explicitly.
