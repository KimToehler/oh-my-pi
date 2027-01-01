### 1. Architecture and seams

Keeping this change in the workflow instructions fits the system. `gate-convergence.mjs` still records the delta verdict and blocks closing waves on rejected commits. `fix-waves.md` routes the decision by lane, `standing-answers.md` sets the limits of the run’s discretion, and `goal-roadmap` explains those limits to the owner. The supplied QA distinguishes the new F2 behavior from F3, non-goal sessions, and fixes that would change a requirement.

Blocker B1: **High — the long-work trigger is not wired into the workflow for existing roadmaps.** After a clean restart on an existing roadmap, a goal can spend hours across several slices on different findings, while each review remains within budget and no F2 delta gets a second REJECT. The run can follow the documented workflow without ever loading the new guidance: `review-work/SKILL.md:38` points to it at budget asks and F2 STOPs, `fix-waves.md:52` adds the repeated-delta path, and the resume check in `goal-roadmap/SKILL.md:44` does not load it. That breaks the reach promised in `proposal.md:13,21`: the run can keep dispatching fixes in the very situation D1 adds as a separate reason to step back. The workflow can be corrected; the time and model spend…

- class: policy defined but not loaded on a normal execution path
- sites: `goal-roadmap/SKILL.md:44,49` and `references/template.md:42,48` (resume and new-roadmap guidance); `review-work/SKILL.md:38`, `references/fix-waves.md:31,40,52`, and `openspec/schemas/omp-gated/schema.yaml:791,864,905,936` (runtime read points); `references/standing-answers.md:7` (policy). Searched the tree, excluding evidence and archives, for `long work|rejections keep returning|notice it|resume check|Resume check|Standing answers in a goal run`.

### 2. Consistency and simplification

- **Note:** The skill and template restate parts of the F2 decision rule but differ in how they present the F3 and owner-only exceptions. Keep the owner-facing spend disclosure and a short pointer in both, with the full rule in `standing-answers.md`. This does not block: the operative lane routing is explicit in `fix-waves.md:52`.
- **Note:** `goal-roadmap/SKILL.md:49` puts the new guidance on a line wider than the default read limit documented in `docs/tools/read.md:371`. Split it so ordinary reads show the complete rule. This does not block: the template and checklist also carry the relevant guidance.
- **Note:** `consultation.md:33` still says `sr-own` exists and that same-provider advice cannot carry the decision. The later owner decision explicitly made advice optional. Update the disposition so it does not send maintainers looking for a retired test or rule.

### 3. Highest-consequence failure

The worst gate failure would be an unattended run treating permission to amend as permission to accept a confirmed defect. The delivered policy keeps acceptance, freeze, Override, and weakening requirements with the owner. The supplied `sr-nc` and `sr-scope` reports support that distinction. The ledger blocks closing on rejected commits, but it does not establish owner consent; that boundary still depends on the workflow instructions. The rollout precaution is correctly stated in the migration plan, but should also appear in the operator-facing install guidance, not just in the change artifacts.

### 4. What a line-level review would miss

The new paragraph can be correct and still be absent from the model’s context when it matters. `circ-run` starts at the fourth rejection of the same part, already passed on the base, and enters through a path that reads the reference. It does not show that an older roadmap surfaces the guidance when ordinary work stalls across unrelated findings. The evidence notes acknowledge that gap; the missing read point makes it a delivery issue, not just an untested branch.

REVIEW-TRAILER-v1
invocation: strategic-risk-review
sections_covered: 1,2,3,4
model_id: openai-codex/gpt-6.2-sol
security_delta: no
verdict: FAIL
blockers: B1
adversarial_criteria:
- invariant: The shared progress guidance is available before another fix order even when no individual gate has escalated.
  positive_witness: A restarted session on an older roadmap reads the shared guidance and reassesses progress across slices before dispatching another fix.
  negative_control: The same session dispatches another fix after unrelated setbacks across several slices without loading the guidance; no slice has exhausted its budget or reached a second delta rejection.
  observable: Ordered transcript of the progress-record read, policy read, reassessment, and next dispatch, alongside per-slice review records.
  boundary: Goal resume and fix dispatch, upstream of per-gate escalation.
END-REVIEW-TRAILER
