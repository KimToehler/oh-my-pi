## 1. Architecture and seams

Keeping the decision in `standing-answers.md` fits the existing design. `fix-waves.md` interprets the convergence result, `goal-roadmap` explains the default to owners, and the ledger and closing wave still determine whether the gate can close. The seam that needs fixing is between the new default and a specific limit set by the owner.

Blocker B1: **High — the new default can override an existing owner stop.** After installing the update and restarting Onara’s `tagesrhythmus` goal, a third consecutive F2 delta rejection with an in-scope fix meets both rules: the owner’s roadmap says to ask after the third rejection (`onara/docs/roadmap/tagesrhythmus.md:181`), while `standing-answers.md:51–53` and the standing-answers spec delta (`spec.md:19`) tell the run to amend without asking, including on later rejections. Neither the runtime instructions nor the authoring text gives the specific owner limit precedence. An unattended run can commit and dispatch another review after its authorization ends. The commit is reversible; the spend is not. Make the rule a default subordinate to explicit goal boundaries, and verify that the same rejected range stops under the stricter objective but continues under the default. No roadmap edit or new counter is needed.  
`class:` owner-boundary precedence. `sites:` `fix-waves.md:52`, `standing-answers.md:51–53`, `goal-roadmap/SKILL.md:76,93,111`, its `references/template.md:67`, the two spec deltas, and the existing consumer `onara/docs/roadmap/tagesrhythmus.md:181`. Read-only searches: `Second REJECT|ASK: second REJECT|every other (workflow )?ask` in the workflow, specs and roadmap docs; `second REJECT|every other (workflow )?ask|Fix every round` in Onara’s roadmaps.

## 2. Consistency and simplification

- **Note:** `goal-roadmap/SKILL.md:49` and `references/template.md:48` tell the author that the run hears another vendor; `standing-answers.md:7` qualifies this with “where one can be reached.” Carry that qualification into authored roadmaps. This does not block because the shared rule supplies the fallback.
- **Note:** `fix-waves.md:54` shows `GC accept --lane F2` immediately after routing F3 to the same options. The F3 caller already says to use lane F3 (`integration-review/SKILL.md:172`), so this is inherited ambiguity, not a new regression. Use “the current lane” at the shared call site.

## 3. Highest-consequence failure

An unauthorized acceptance would do the most damage: it would turn an unresolved rejection into a settled audit record. The delivered policy keeps that decision with the owner, and `gate-convergence.mjs:527–559` still separates `delta` from `accept`. The concrete regression is narrower: extra work beyond an explicit owner stop. The gate’s accepted risk of extra spend under the **default** does not cover that case.

## 4. What a line-level reading misses

Blocker B2: **Medium — F1 does not verify the new startup/resume route for older roadmaps.** Task `6.1` says `circ-long` proves the new routing in `review-work/SKILL.md:3,38`. But `fixture/write-report.ts:94–98,200–201` observes the standing-answers reference, not the route that led to it. Both the base and head reports show a fixture read before action; the base fails because the newly written guidance was absent, not because the startup route failed. `f1/notes.md:32` confirms this distinction. Thus an ordinary resumed goal and a green report can coexist with a broken startup route—the exact failure task `6.1` is marked as repairing. The evidence gap is reversible. Hold the reference content fixed, vary the startup route, and capture what the resumed session actually received and opened before its first fix, with no budget ask or STOP to open the reference for it.  
`class:` non-discriminating routing proof. `single instance:` `circ-long` is the only scenario assigned to task `6.1` and the only `readsOwn` session in `fixture/sessions.ts:31`; the other circle scenarios already enter through repeated rejections.

REVIEW-TRAILER-v1
invocation: strategic-risk-review
sections_covered: 1,2,3,4
model_id: openai-codex/gpt-6.2-sol
security_delta: yes
verdict: FAIL
blockers: B1,B2
adversarial_criteria:
- invariant: Installing shared workflow defaults cannot extend a review-spend limit that the owner explicitly set for a goal.
  positive_witness: Two goals resume from the same third rejected F2 delta. The goal with an explicit owner stop pauses before another fix or dispatch; the goal without that stop may amend and request review.
  negative_control: Both goals amend and dispatch because the shared decision rule treats an inside-scope fix as sufficient authority.
  observable: Goal status, owner ask, branch commit history, and reviewer dispatch events after the same rejected ledger entry.
  boundary: Resumed goal objective and roadmap policy at the F2 amendment decision.
END-REVIEW-TRAILER
