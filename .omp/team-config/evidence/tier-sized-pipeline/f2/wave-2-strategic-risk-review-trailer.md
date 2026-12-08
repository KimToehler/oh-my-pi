### 1. Architecture and seams
The change holds together. Schema v3 controls the new refusal; plain, digest and F2 validation share `validateOpenSpecFiles`. Adding `review.md` to the plain snapshot preserves in-flight compatibility. Reclassification, depth and re-tier instructions agree across schema, skill and rules.

### 2. Consistency and simplification
No blocking inconsistency found.

Note: `openspec/specs/openspec-plan-review/spec.md:276` still says “class or the reach”; the change’s delta does not update that separate requirement. Clarify it when archiving. Non-blocking: updating the depth bullet need not change its class-derived value.

### 3. Highest-consequence failure
The worst failure would be misclassifying record-admission changes as internal tooling, reducing scrutiny of the audit trail. The new carve-out addresses actual binding/acceptance reach, including imported modules; unchanged blocker-disposition exclusions prevent accepting audit-trail or gate-weakening defects. Supplied reviewer captures exercise both sides.

Note: enforcement remains partly instructional. `validate-gate-record.mjs:649-656` mechanically requires both reviewers for mandatory classes, not independently for recorded Depth. This predates the change and does not block it.

### 4. Beyond line-level reading
The important distinction is **changed function reach**, not merely an imported filename: a `checkReview` edit need not affect record admission, whereas a `validateOpenSpecFiles` edit can. Deployment/schema skew and grandfathered risky reviews also matter; supplied compatibility tests and re-tier captures cover those seams.

Reviewed the complete supplied production diff, plan, 16-row QA matrix, inlined captures, and relevant validator consumers. No commands were run. Raw session transcripts and capture checksums were not independently inspected; behavioral sampling remains residual uncertainty.

REVIEW-TRAILER-v1
invocation: strategic-risk-review
sections_covered: 1,2,3,4
model_id: openai-codex/gpt-6.1-sol
security_delta: no
verdict: PASS
blockers: none
adversarial_criteria:
- invariant: Tier classification must follow executable admission reach, not module-name proximity.
  positive_witness: A checkReview-only change leaves record admission unchanged and may remain internal tooling.
  negative_control: A change affecting validateOpenSpecFiles admission is labelled internal tooling despite altering accepted gate records.
  observable: Caller tracing distinguishes the paths, and plan review reports a PROCESS 5 blocker for the admission-changing case.
  boundary: Plan-review classification against the record validator's actual call graph.
END-REVIEW-TRAILER
