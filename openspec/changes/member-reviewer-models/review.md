# Review

- **Verdict**: REJECT
- **Reviewed digest**: d7efc43180508256a1a301b31bd3fc1ad20f3ea7648c26960338d7d32cd5c83b
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewR1
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewR1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Awaiting**: triage
- **Override**: none

## Blockers

### All scopes (PlanReviewR1)

#### Blocker 1 (PlanReviewR1)

{
  "area": "CHECK 6 — Consultation entry-path parity",
  "defect": "The new admission is placed only in step 3 and resolves architecture-oracle only at risky depth. A user-requested consultation of a standard change therefore dispatches despite an unresolved consultant pin. The existing current-review entry also reaches step 2a without step 3. That path can additionally finish without step 7, where the plan adds consultation warnings. Normal consultation requests or resumed reviews consequently violate the no-dispatch and warning requirements; the effects are recoverable.",
  "evidence": "openspec/changes/member-reviewer-models/design.md:64,88 and tasks.md:15 place admission in step 3 and warnings in step 7. team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml:437-445 explicitly admits current reviews directly into step 2a and then step 8; :530-534 also admits user-requested standard consultations. specs/plan-architecture-consultation/spec.md:29-32 requires no attempt when the role is unset; specs/reviewer-model-pins/spec.md:64 requires a warning for every counted non-cross-provider dispatch.",
  "change": "Apply consultant admission at the shared consultation entry/dispatch boundary regardless of depth, and persist its warnings on the no-new-round path. Exercise both a requested standard consultation and the current-review entry."
}

- **Verifier result**: not triaged: the verifier has not returned

#### Blocker 2 (PlanReviewR1)

{
  "area": "CHECK 2 — Author-model provenance",
  "defect": "The current review session's assistant models are not necessarily the models that authored the plan. On an ordinary re-review in a fresh session, this substitutes the reviewing orchestrator's model for the author's and can omit a required same-provider warning or report a false one. The label is recoverable, but it breaks the new independence requirement.",
  "evidence": "openspec/changes/member-reviewer-models/design.md:83 selects the review session's own $PI_SESSION_FILE; tasks.md:15 repeats that selection. specs/reviewer-model-pins/spec.md:64 requires comparison with the author's models. The existing schema explicitly supports re-running an already-current review at team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml:441-445; that need not occur in the authoring session.",
  "change": "Use known authoring-session provenance, including material authoring subagents when applicable. When it cannot be established, report unprovable rather than treating the current review session as the author. Add a fresh-session re-review control."
}

- **Verifier result**: not triaged: the verifier has not returned

#### Blocker 3 (PlanReviewR1)

{
  "area": "CHECK 5 — F1 deploys the wrong revision",
  "defect": "F1's stated head-deployment command actually deploys main. Before merge, it therefore installs the old scripts and instructions rather than the implementation being verified. This prevents the planned captures from proving the merging tree; the deployment is reversible.",
  "evidence": "openspec/changes/member-reviewer-models/design.md:157-159 and tasks.md:29 specify scripts/deploy-local.sh for deploying the head. scripts/deploy-local.sh:25 sets REF=\"${1:-main}\" and :44 resolves that ref to the deployed commit.",
  "change": "Pass the committed implementation head explicitly, for example scripts/deploy-local.sh HEAD, from the task worktree. Retain the deployed commit in the F1 evidence and distinguish it from the pre-change main capture."
}

- **Verifier result**: not triaged: the verifier has not returned

#### Blocker 4 (PlanReviewR1)

{
  "area": "Verification — Negative fixtures inherit assignments",
  "defect": "The proposed project-only fixtures do not create the missing assignments they claim to test. Under the documented seeded installation, omitting modelRoles.deep retains its global value; similarly, omitting the project's plan-reviewer override retains the global seed override. The required no-dispatch rows therefore run with valid assignments and cannot establish the intended failure boundary. This is a reversible fixture defect.",
  "evidence": "openspec/changes/member-reviewer-models/design.md:165 configures fixtures through .omp/config.yml; :185 expects no plan-reviewer pin after omitting its override, and :187-188 expects modelRoles.deep to be absent. team-config/seed/config.yml:15 sets deep and :69 sets plan-reviewer. docs/settings.md:103 explicitly states that missing project roles fall back to global roles; the plan itself acknowledges merged configuration at design.md:12,37.",
  "change": "Define negative fixtures against the effective merged settings, not merely omitted project keys. Use an actually absent consultant role and an explicitly isolated or safely shadowed configuration for the missing reviewer assignment. Retain the effective configuration proving each precondition."
}

- **Verifier result**: not triaged: the verifier has not returned

#### Blocker 5 (PlanReviewR1)

{
  "area": "Verification — Instruction checks do not prove the altered contract",
  "defect": "Tasks 2.1 and 3.1 verify a few marker strings and two selected diff lines, yet the design claims these checks establish preservation of entire retry, repair and counting rules. Removing an unqueried rejection/repair condition still passes these commands. The real-session matrix also uses only high-effort auditor pins, leaving the newly introduced no-effort branch without behavioural proof. An unsuffixed member pin could still be incorrectly refused while every listed row passes; this would block a supported configuration and is recoverable.",
  "evidence": "openspec/changes/member-reviewer-models/tasks.md:15,19 contain the marker-only Verify commands. design.md:133,155 claim whole-paragraph/bullet preservation from them. design.md:60 introduces skipping effort comparison for unsuffixed pins, while :193-195 exercises only high and an unresolved alias.",
  "change": "Replace the claimed whole-contract proof with retained, complete instruction-diff evidence for review and adequate delivered-artifact integrity checks. Add a fresh F2 session with a valid unsuffixed auditor pin, plus an explicit-effort mismatch control, without introducing a checker that re-scores model behaviour."
}

- **Verifier result**: not triaged: the verifier has not returned

## Residuals

none
