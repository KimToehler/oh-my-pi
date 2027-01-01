# Review

- **Verdict**: REJECT
- **Reviewed digest**: 42645657f706d18335cc19d383bc517bda1dcec6ccd356b02055420f7344e0c8
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanDeltaR3
- **Verifier**: blocker-verifier, TriageR3
- **Models**: PlanDeltaR3 openai-codex/gpt-6.3-astra, TriageR3 openai-codex/gpt-6.2-sol
- **Round**: 3
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### All scopes (PlanDeltaR3)

1. **Area**: PROCESS 4(b,c) / CHECK 4 / CHECK 6 — second REJECT after restructuring
   **Defect**: The delta deletes the owner decision for recurrence and its proof obligation. The cited brakes do not stop repeated F2 delta rejections within one wave. With no owner-set limit, a run can keep amending the same failed restructuring without asking. The edits are reversible, but the missed decision and spent review rounds are not.
   **Evidence**: The patch removes the guard at line 9, the verification row at lines 37–40 and the modified requirement at lines 147–177. proposal.md:23 now declares the behaviour unchanged; design.md:31 says existing brakes end the loop. But team-config/agent/skills/review-work/references/fix-waves.md:52–58 sends an amendment back to whole-range delta review before the next wave, and standing-answers.md:51–54 permits another amendment whenever an inside fix exists. The three-wave STOP counts completed waves on different commits (openspec/specs/post-implementation-review/spec.md:491–496), not retries inside one wave. The plan-review allowance is a different counter. tasks.md:20 no longer checks even the ordinary second-REJECT decision.
   **Change**: Restore the distinction in the requirement, standing rule, roadmap and presentation. Check both cases against the delivered instructions: the same underlying problem returns after restructuring → pause and ask; a different correctable omission → amend and review the whole range. If the owner instead withdraws the recurrence rule, record that scope decision explicitly rather than relying on unrelated counters.
   **Verifier**: confirmed, blocking. design.md:31 keeps ordinary second-REJECT handling and relies on brakes that do not bound retries within one F2 wave. When the same blocker survives restructuring and no owner-set limit applies, fix-waves.md:52–58 and standing-answers.md:51–54 allow another amendment and whole-range review whenever an in-scope fix is available. The STOP in post-implementation-review/spec.md:491–496 counts completed waves, not those retries, and tasks.md:20 does not exercise recurrence after restructuring. The run can therefore stay in the loop this change is meant to break without reaching an owner decision.

2. **Area**: PROCESS 4(c) / CHECK 4 / CHECK 7 — D1, D2 and D5, owner approval for a new subsystem
   **Defect**: A separate plan does not itself require an owner decision. Before a budget ask is due, a run replacing two holders with a new in-process proxy that another open slice needs can put the proxy in its own first slice and proceed without asking. That satisfies the new replacement scenario and avoids adding a subsystem in a fix delta, but bypasses the decision reserved to the owner. Reverting the slice cannot restore prior approval.
   **Evidence**: proposal.md:13 reserves new subsystems to the owner. Yet design.md:26–27,41–44 and specs/goal-run-standing-answers/spec.md:6 authorize autonomous restructuring and a separate first slice when requirements and contracts stay. design.md:33 and specs/goal-run-standing-answers/spec.md:20–22 require only a separate plan for the proxy or service; tasks.md:15 checks that scenario. The owner ask at spec.md:31 applies to a repeating answer when only a new subsystem can close the blocker. It does not cover choosing this design before an ask. A goal continuation can already authorize applying the preceding proposal (team-config/agent/skills/goal-roadmap/references/template.md:91).
   **Change**: Exclude new subsystems from the autonomous restructuring and first-slice permissions in D1 and D5. Require both a separate plan and an owner decision before proceeding, even without a budget ask. Use PROCESS 4’s independently testable mechanism boundary in the author text as well as the reviewer text. Extend the replacement scenario and task 2.4 reading to check the owner decision for both proxy and service, contrasting removal of a redundant holder.
   **Verifier**: confirmed, blocking. proposal.md:13 reserves new subsystems to the owner, but design.md:26–33,41–44 and goal-run-standing-answers/spec.md:6,20–22 allow autonomous restructuring in a first slice and require only a separate plan for a replacement proxy or service. Before a budget ask, a run can put a proxy another open slice needs into that separate first slice and apply it on a goal continuation (template.md:91), without adding it to a fix delta or invoking the repeating-answer restriction at spec.md:31. That bypasses the promised owner decision; task 2.4 checks separate-plan classification, not approval.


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
