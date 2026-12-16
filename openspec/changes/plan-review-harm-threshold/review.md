# Review

- **Verdict**: REJECT
- **Reviewed digest**: 9b76e891af2331ef97936e2f4dedd2dbc2a397eeb5593082bda9ed270f71308b
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewHarmDelta2
- **Verifier**: blocker-verifier, TriageHarm2
- **Models**: PlanReviewHarmDelta2 openai-codex/gpt-6.1-sol; TriageHarm2 openai-codex/gpt-6.1-sol
- **Round**: 2
- **Warnings**: PlanReviewHarmDelta2 unprovable (openai-codex/gpt-6.1-sol vs none); TriageHarm2 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Delta check (PlanReviewHarmDelta2)

#### Blocker 1

- **Area**: PROCESS 4 — removed review-binding protection
- **Defect**: D6 replaces the required post-repair binding check with structural validation. During ordinary apply, a miscopied `Reviewed` command can now pass the required command even though it does not match the reviewed plan. F2 judges the replacement proof, but is not given a replacement comparison against the recorded review digest. This weakens the review audit trail; recovery requires reconstructing and rechecking the record.
- **Evidence**: design.md:129 removes “and run `--reviewed`, which must pass” in favour of default validation; design.md:121 lists structural checks but no comparison of `Reviewed` with the reviewed bytes; design.md:123 explicitly limits `--reviewed` to before the first source edit. Repository evidence: team-config/agent/skills/review-work/scripts/validate-openspec-change.mjs:1074-1084 returns from default mode without checking the review; team-config/agent/skills/review-work/scripts/validate-gate-record.mjs:487-495 validates and binds the final snapshot, not its equality to the plan-review snapshot.
- **Change**: Preserve an executed comparison of the restored plan against its recorded review digest after repairs. Accommodate apply-created checker files without dropping that protection, and exercise an incorrect `Reviewed` value through the actual apply validation path.
- **Verifier**: confirmed, blocking true, protected true: D6 (design.md:121-129) requires only default structural validation after repairs and restricts --reviewed to before the first source edit. A miscopied Reviewed command therefore escapes the required post-repair check: default mode returns without review comparison (validate-openspec-change.mjs:1074-1084), and the gate validator binds the current snapshot rather than comparing it with the reviewed snapshot (validate-gate-record.mjs:487-495). D7 judges replacement proof strength, not original-command equality. This delivery defect weakens the review audit trail under an ordinary repair; tests of --reviewed do not restore the missing executed comparison.

#### Blocker 2

- **Area**: PROCESS 4 — adoption classification still contradicts verifier triage
- **Defect**: Fix entry 2 remains incomplete. An otherwise complete adopted OIDC decision missing only its release/date must be a confirmed blocker under D4, but D3 still explicitly demotes a missing record field without an independent harm path. Normal triage can therefore remove the blocker that the new scenario requires. The contradiction is reversible by aligning the instructions.
- **Evidence**: openspec/changes/plan-review-harm-threshold/design.md:79 makes missing security-mechanism candidate facts blocking, while design.md:71 says a missing record field does not meet the verifier threshold by itself and gives no adoption exception. specs/openspec-design-adoption/spec.md:38-41 requires the verifier to confirm precisely this missing-release finding as blocking. The verifier dispatch brief at team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml:722-731 supplies only paths and blockers, not D4's exception.
- **Change**: Apply the chosen adoption classification consistently to verifier condition 4 and the general record-field demotion rule. The C2r session must demonstrate that consistent classification through triage.
- **Verifier**: confirmed, blocking true, protected true: D4 (design.md:79) explicitly makes missing auth-mechanism candidate facts blocking, and specs/openspec-design-adoption/spec.md:38-41 requires confirmed blocking triage for an adopted OIDC decision missing its release/date. D3 (design.md:71) nevertheless demotes a missing record field without providing that exception. The verifier dispatch (schema.yaml:722-731) adds no adoption-specific instruction. An otherwise complete adopted OIDC decision thus encounters contradictory classification rules during normal triage. The planned C2r run can expose, but does not resolve, this delivery contradiction on an authentication path.

#### Blocker 3

- **Area**: PROCESS 4 — apply proof has an impossible harness prerequisite
- **Defect**: The new apply-repair row must prove successful apply without another plan review, yet the shared F1 setup requires every session row to find a reviewer subagent running D1, otherwise declaring a harness failure. A normal successful apply dispatches no plan reviewer and cannot meet that prerequisite. This prevents the requested apply proof as written; fixture instructions are reversible.
- **Evidence**: openspec/changes/plan-review-harm-threshold/tasks.md:19 requires “each row” to confirm from the reviewer subagent session that D1 was present, “else the row is a harness failure”; the same line adds the fresh `/opsx-apply add-sum` row that must complete without requesting another review. The delivered apply entry point at team-config/agent/skills/review-work/openspec/schemas/omp-gated/schema.yaml:940-948 checks an existing review and proceeds to tasks; it does not dispatch a reviewer on success.
- **Change**: Scope reviewer-prompt admission to rows that actually dispatch plan-reviewer. For apply-repair, verify the installed apply instruction and retain its successful repair interactions instead; do not introduce a review dispatch merely to satisfy the harness.
- **Verifier**: confirmed, blocking true, protected false: Task 3.2 (tasks.md:19) requires each session row to establish D1 admission from a reviewer subagent session, otherwise declaring harness failure. The apply-repair row instead starts with an existing OKAY review and must complete /opsx-apply without requesting another review. The successful apply path (schema.yaml:940-948) validates that existing review and proceeds to tasks without dispatching a plan reviewer. Consequently an ordinary successful apply cannot satisfy the row's mandatory harness prerequisite. This prevents a valid retained real-session proof of the central apply-repair behavior; the structural check-f1 checks do not remove that contradictory prerequisite.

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

### PlanReviewHarmDelta2, round 2

none
