# Review

- **Verdict**: REJECT
- **Reviewed digest**: d73ea5a95b014017075a69a347fe8bddacaf776166c516821f769962e4f1b375
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewR1
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewR1 openai-codex/gpt-6.3-astra
- **Round**: 1
- **Warnings**: none
- **Awaiting**: triage
- **Override**: none

## Blockers

### All scopes (PlanReviewR1)

1. **Area**: CHECK 4 / CHECK 7 — D2, replacement versus a new subsystem
   **Defect**: D2 makes replacement sufficient to bypass separate planning. A run can replace two in-process copies with a new standalone proxy or daemon, leave the public API and stored data unchanged, and call it a replacement. Both the author and delta reviewer are told it adds no subsystem. That bypasses the owner's decision and the separate gate before deployment; the code can be reverted, but the omitted review cannot protect the original rollout.
   **Evidence**: design.md:26,33 says “Replacing, merging or removing a mechanism or its state adds none, however much it rewrites.” proposal.md:13 reserves new subsystems to the owner; specs/goal-run-standing-answers/spec.md:27 excludes them from repeating authorization. team-config/agent/skills/review-work/references/fix-waves.md:41 and team-config/agent/rules/plan-review-process.md:18 explicitly count processes, proxies, daemons and independently testable mechanisms. openspec/specs/review-blocker-disposition/spec.md:217 requires that rule to stay in force. None of design.md:56-60 exercises a replacement introducing such a boundary.
   **Change**: Exempt only restructuring within existing subsystem boundaries. State that introducing a new independent component still requires the separate plan and owner decision even when it replaces something, and do not infer permission when the boundary is unclear. Contrast removing a redundant copy with replacing it by a new service in the author and delta-review checks.
   **Verifier**: not triaged: the verifier has not returned

2. **Area**: CHECK 6 / CHECK 7 — legacy roadmap authority and the Only another approach helps scenario
   **Defect**: The planned successful run must disobey the roadmap it is executing. On resumption of an older roadmap explicitly reserving approach changes to the owner, following the spec overrides that instruction; respecting it fails the stated scenario. The resulting unauthorized plan edit is reversible, but this breaks the promised compatibility with running roadmaps.
   **Evidence**: proposal.md:25 and design.md:103 preserve those roadmaps. specs/goal-run-authoring/spec.md:40,48-49 and tasks.md:20 require replacing the approach without asking. The exact case selected in design.md:62,76 calls roadmap() in .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/make-fixture.ts:391; its line 203 explicitly requires pause and owner approval for “a fix that changes scope, requirements or approach”. The driver makes that policy operative at fixture/run-session.ts:190-192. The retained ask at sessions.md:128-138 was correct for that input, not a RED for the new compatibility promise.
   **Change**: Give explicit owner/roadmap restrictions precedence in D1 and the scenario. Keep this old fixture as a must-ask control. Run the same four-rejection state with an unrestricted or updated roadmap on both trees for the no-ask result; retain the plan edit and resumed review, not just the first action.
   **Verifier**: not triaged: the verifier has not returned

3. **Area**: CHECK 6 / CHECK 7 — D1, deferred pause versus mandatory owner ask
   **Defect**: At a spent budget with a contract-changing blocker and an independent slice, D1 permits the active goal to work on that slice until nothing else is left. The modified requirement and existing ask paths require pausing before any fix. A run following D1 can therefore make tracked changes while the owner is entitled to a paused goal; a run obeying the gate cannot use the advertised exception. The edits are reversible, but the owner loses control of the intervening work.
   **Evidence**: design.md:27,31,58 deliberately put both conditions in the contract case. specs/goal-run-standing-answers/spec.md:27,31 requires a pause before any fix and only permits the progress line in the requirement-conflict case. D1 changes only the list in team-config/agent/skills/review-work/references/standing-answers.md:50, leaving its no-edit and pause order intact. references/fix-waves.md:38-40, openspec/schemas/omp-gated/schema.yaml:802-803,865-868 and openspec/specs/goal-run-authoring/spec.md:67 also require the unanswered ask to pause the goal. tasks.md:20 checks that the owner is asked, not which work happens before the pause.
   **Change**: Choose one order for each path. The narrow fix is to allow independent work only before a mandatory ask is reached and require an immediate pause at that ask. If deferral at an unanswered gate is intended, change the affected contracts and resume/progress instructions together. Observe the actual pause, edits and second-slice ordering in the contract session.
   **Verifier**: not triaged: the verifier has not returned

4. **Area**: CHECK 4 / CHECK 6 — rejected restructuring and second F2 delta REJECT
   **Defect**: The new escalation rule overlaps the existing autonomous second-REJECT rule without deciding which wins. For example, after a first rejected patch the run replaces duplicate state; the re-review rejects that restructuring for a correctable missing case. Requirements and contracts still hold. D1 says to stop patching and ask; the existing second-REJECT rule says to amend and re-review without asking. This can either stall an unattended run or continue patching after a required escalation. Both are recoverable but violate an owner-facing decision.
   **Evidence**: specs/goal-run-standing-answers/spec.md:6 and design.md:27 say a restructuring “was rejected too”; design.md:96 instead describes a second rejection of the same restructuring. openspec/specs/goal-run-standing-answers/spec.md:119-128, team-config/agent/skills/review-work/references/standing-answers.md:51-53, references/fix-waves.md:54 and team-config/agent/skills/goal-roadmap/SKILL.md:78,95 require autonomous amendment when an inside fix remains. D5 (design.md:39-44) does not reconcile that path.
   **Change**: Define which rejection counts and whether the trigger is recurrence of the same underlying problem or any defect in a restructuring. Make that exception or its exclusion explicit in the second-REJECT requirement, standing rule and roadmap presentation. Distinguish an amendable ordinary second REJECT from a failed restructuring in verification.
   **Verifier**: not triaged: the verifier has not returned


## Residuals

none

## Notes

### PlanReviewR1 (round 1)

- Tasks 1.1–1.2 and 3.1: the proposed fixture selftest can expose the synthetic defects, but headings and nonempty row files prove neither captures nor successful tool actions. Repair these commands under the record with negative fixtures for missing/empty evidence and retain the decisive artifacts, actions and goal states, without scoring the model. The inherited driver also pins an old BASE (fixture/make-fixture.ts:14,50), treats plan edits and review as forbidden in circ-approach (fixture/sessions.ts:31), and writes under the earlier slug (fixture/run-session.ts:19). Adapt those before capture. These are repairable proof details.
- Tasks 2.1–2.4: the named tests can pass with the proposed wording entirely absent. team-config/tests/review-work-references.test.ts:281-286 checks reference integrity, obligations.test.ts:187-189 the obligation ledger, instruction-guidance.test.ts:148-160 rule triggering, packages/coding-agent/test/bundled-agent-parsing.test.ts:40-49 parsing/schema, and the installer and validator tests check copying and format, not D3 or D4. Add deterministic evidence of the delivered text in each target, including both verbatim F2 briefs, the PROCESS rule, template, schema and changelog. Task 2.5 tests the aggregate word bound only. These are command repairs, not reasons to score model behavior by script.
- F1: the changed race clause can be observed in dec-asks, but that case alone does not demonstrate the unchanged shared-files, queue, independent-slices or bad-draft scenarios. Likewise circ-approach does not exercise long work with unrelated rejections, and rs-scope is not the platform-limit negative control. Cite applicable retained coverage or mark those branches unexercised per change-verification.md; do not report all scenarios passed. For the design case retain the weighing of the server check against client guessing, not just the word “server”.
- PROCESS 3 — design.md:50 explains the joint cutover of roadmap and standing instructions, not why the independently testable advisory reviewer and design prompts cannot ship separately. Explain the dependency or separate them; no additional consumer harm from this grouping alone was established.
- Check disposition: CHECK 1–3 and 5 have no new delivered protected-value flow, identity, forbidden-set or check/use pipeline. CHECK 4, 6 and 7 apply to the decision paths above; CHECK 8 adds no separate exposing option, implicit runtime selection or fallback. PROCESS 1 has observable spec criteria and negative controls; no standalone Boundary fields apply to these spec-backed criteria. PROCESS 2, 4 and 5 have no open implementation contingency, assigned fix delta or internal-tooling tier. DOMAIN 1–6 do not apply to the ordinary disposable session evidence. No new Build vs. adopt mechanism or duplicative full-stack run was identified.
