# Review

- **Verdict**: OKAY
- **Reviewed digest**: fcc12ed0b35520775286cd799b3115e1b8f5b1c0b83645ec74c7d9cda803a3fb
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewD4
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewD4 openai-codex/gpt-6.1-sol
- **Round**: 4
- **Awaiting**: none
- **Override**: none

## Blockers

none

## Residuals

- Round 1 (PlanReviewR1; triage VerifMrmR1): findings 1, 2 and 5 confirmed blocking, fixed in 76a98ecd76; findings 3 and 4 refuted, below.

#### Round 1 finding 3 (PlanReviewR1)

{
  "area": "CHECK 5 — F1 deploys the wrong revision",
  "defect": "F1's stated head-deployment command actually deploys main. Before merge, it therefore installs the old scripts and instructions rather than the implementation being verified. This prevents the planned captures from proving the merging tree; the deployment is reversible.",
  "evidence": "openspec/changes/member-reviewer-models/design.md:157-159 and tasks.md:29 specify scripts/deploy-local.sh for deploying the head. scripts/deploy-local.sh:25 sets REF=\"${1:-main}\" and :44 resolves that ref to the deployed commit.",
  "change": "Pass the committed implementation head explicitly, for example scripts/deploy-local.sh HEAD, from the task worktree. Retain the deployed commit in the F1 evidence and distinguish it from the pre-change main capture."
}

- **Verifier result**: refuted, blocking false, protected false: Condition 3 fails. The deployment-command mismatch is real: deploy-local.sh:25 defaults to main. However tasks.md:29 actually runs head-specific real-session and deployed-CLI checks, including successful reviewer-pin.mjs resolution and role-pinned counted reviews; design.md's F1 rows require their retained outcomes. Deploying unchanged main fails those checks rather than producing accepted head verification. The existing pre-change controls explicitly document main's contrary outcomes.

#### Round 1 finding 4 (PlanReviewR1)

{
  "area": "Verification — Negative fixtures inherit assignments",
  "defect": "The proposed project-only fixtures do not create the missing assignments they claim to test. Under the documented seeded installation, omitting modelRoles.deep retains its global value; similarly, omitting the project's plan-reviewer override retains the global seed override. The required no-dispatch rows therefore run with valid assignments and cannot establish the intended failure boundary. This is a reversible fixture defect.",
  "evidence": "openspec/changes/member-reviewer-models/design.md:165 configures fixtures through .omp/config.yml; :185 expects no plan-reviewer pin after omitting its override, and :187-188 expects modelRoles.deep to be absent. team-config/seed/config.yml:15 sets deep and :69 sets plan-reviewer. docs/settings.md:103 explicitly states that missing project roles fall back to global roles; the plan itself acknowledges merged configuration at design.md:12,37.",
  "change": "Define negative fixtures against the effective merged settings, not merely omitted project keys. Use an actually absent consultant role and an explicitly isolated or safely shadowed configuration for the missing reviewer assignment. Retain the effective configuration proving each precondition."
}

- **Verifier result**: refuted, blocking false, protected false: Condition 3 fails. Seed config supplies deep and plan-reviewer, so project omission does not establish absence. But design.md's F1 setup retains effective merged settings, and tasks.md:29 executes rows requiring no dispatch and the specific missing-setting error. Inherited valid assignments produce dispatches or successful resolution instead, failing those planned checks. The fixture problem is exposed by verification the plan already executes, not an undetected negative-boundary proof.

- Round 2 delta check (PlanReviewD2; triage VerifMrmD2): its one finding confirmed blocking; the budget was spent, the user answered the exhaustion ask with Fix, fixed in 0acb8842a4.

#### Delta finding 1 (PlanReviewD2)

{
  "area": "CHECK 2 — Author-model provenance",
  "defect": "A write call does not prove creation. During ordinary fresh-session revisions, rewriting an existing proposal qualifies the reviewing session as its creator, discarding the original author's models. A subsequent same-provider review can consequently be labelled cross-provider without a warning. This recoverable failure leaves Blocker 2 unresolved; it is distinct from the accepted exclusion of later editors when the actual creating session reviews.",
  "evidence": "design.md:90 and specs/reviewer-model-pins/spec.md:66 infer creation from a write call on proposal.md. However, packages/coding-agent/src/tools/write.ts:390-393 explicitly defines write as creating OR overwriting files. Concrete sequence: Claude authors the plan; a fresh GPT session rewrites proposal.md to address findings; a Claude reviewer is compared only against GPT and labelled cross-provider. This violates specs/reviewer-model-pins/spec.md:85's negative control against comparison with a reviewing session that did not create the plan, and gate.md:22's promised unprovable label for that session.",
  "change": "Require evidence of initial creation, not merely a write call; retain unprovable when creation cannot be established. Extend the fresh-session control to revise an existing proposal before re-review and require the warning to remain."
}

- **Verifier result**: confirmed, blocking true, protected false: design.md:90 and specs/reviewer-model-pins/spec.md:66 treat a recorded proposal.md write as proof of creation, but write.ts:390 explicitly allows overwrites. Thus an ordinary fresh GPT session rewriting a Claude-authored proposal satisfies that rule, causing a Claude reviewer to be compared only with GPT and labelled cross-provider without warning. This contradicts spec.md:85 and gate.md:22, which require unprovable for a non-creating reviewing session. This is a delivered provenance defect, not merely missing verification; later checks do not resolve it. The accepted residual excludes later editors when the actual creator reviews, not misidentifying an overwriting session as creator. The realistic revision sequence breaks the promised independence-warning behaviour.

- Round 3 delta check (PlanReviewD3): OKAY, no blockers and no notes; it judged delta finding 1 resolved.
- Round 4 delta check (PlanReviewD4): the user asked to fix round 1 finding 3 (F1 deployed `main`) after the OKAY; fixed in 10470dd778. OKAY, no blockers; note: both F1 instructions pass the committed HEAD to deploy-local.sh and record the deployed commit per row.
