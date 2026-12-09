# Review

- **Verdict**: REJECT
- **Reviewed digest**: 87f151de7184431415e49bc7812e1a8aa7e032d8694168c0b285043e98e253d4
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewR1
- **Verifier**: blocker-verifier, BlockerTriageR1
- **Models**: PlanReviewR1 openai-codex/gpt-6.1-sol; BlockerTriageR1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (PlanReviewR1)

#### Blocker 1

- **Area**: CHECK 6 — D3 planning-guidance entry paths
- **Defect**: Deleting the rule removes the lane-ownership warning before proposal, specs and design edits. Its replacement is first reachable from tasks/review instructions. A session editing an active change's earlier artifacts can therefore modify another lane's work before seeing the warning, contradicting the preservation goal. The damage is reversible, but can invalidate that lane's reviewed plan.
- **Evidence**: design.md:20 promises the former items are read at their original planning steps; design.md:85 assigns lane ownership to planning generally, but design.md:97 and tasks.md:15 add pointers only to tasks/review. The existing team-config/agent/rules/lesson-openspec-gate-pitfalls.md:13 requires the ownership check before editing or reviewing any other change's artifacts. team-config/agent/commands/opsx-propose.md:108-112 obtains instructions separately for each artifact before writing it.
- **Change**: Make the ownership guidance reachable before the first affected artifact edit, not only at tasks/review, and exercise an early-artifact planning session against an already lane-owned change.
- **Verifier**: confirmed, blocking true, protected false: Design D3 and task 2.3 add planning-reference pointers only to tasks and review instructions, then delete the rule. The existing rule requires ownership checks before editing any other change's artifacts, while opsx-propose.md:108-112 fetches instructions separately for each artifact. Editing an active lane's proposal or design therefore precedes the replacement warning, violating the preservation goal. Task 4.2 exercises only tasks.md planning.

#### Blocker 2

- **Area**: Verification — phase-reference consumption after dispatch
- **Defect**: The only F2 workflow session stops before dispatch, so it cannot expose failures to load the newly separated Phase 3, 4 or 5 instructions. A core that routes the early phases correctly but fails to load collection or record instructions passes every planned behavioural row. This leaves material behaviour of the new loading mechanism unproven; resulting skipped gate steps are reversible only through correction and re-review.
- **Evidence**: specs/review-work-skill-layout/spec.md:75-76 requires reading the mapped reference before acting in a phase, without limiting this to pre-dispatch phases. design.md:212 explicitly stops its proof before the task call. tasks.md:25 adds only pre-dispatch, planning and blocker-disposition sessions; the later-phase rows cite text checks rather than observed reference consumption.
- **Change**: Extend the retained real-session evidence through collection, verdict and record preparation, including a representative late failure/stop branch. Judge the reads and resulting actions directly; keep this within the existing once-per-merging-tree run policy.
- **Verifier**: confirmed, blocking true, protected false: The phase-read requirement covers every phase, but design's req-phase-reads proof explicitly stops before the task call. Task 4.2's other sessions exercise planning and blocker disposition, not Phase 3 collection, Phase 4 verdict or Phase 5 record loading. Static preservation checks cannot establish those model reads and actions. The ordinary F2 follow-up specifies no retained fresh-session observations of these mechanisms. This leaves material loading behaviour unproven under Change verification.

#### Blocker 3

- **Area**: CHECK 6 — D4 outside-reference discovery
- **Defect**: The checker excludes an entire file unless it contains `review-work`. A normal new document saying only “See `Blocker disposition`” or “Fix waves step 7” is therefore never inspected, although the requirement promises rejection of such bare references. The detector silently accepts a broken shipped reference; this is reversible but breaks its declared contract.
- **Evidence**: design.md:127 limits discovery to files containing `review-work`. specs/review-work-skill-layout/spec.md:31-39 covers every outside reference under team-config and requires the test to fail when a named section lacks its file. tasks.md:9 tests a bare “review-work Phase 3”, which cannot reveal the file-prefilter omission.
- **Change**: Scan the eligible files for known named sections independently of whether they contain the skill name. Add a negative file-map fixture containing a bare named-section reference and no `review-work` token.
- **Verifier**: confirmed, blocking true, protected false: Design D4 item 3 excludes files lacking review-work before checking named sections. A new eligible document containing only 'See Blocker disposition' therefore passes undetected, contrary to the outside-reference negative control. Task 1.3's bare-reference fixture contains review-work and cannot expose this omission. The accepted residual covers phase-number references without the skill name, not named sections; the defect breaks the checker's declared contract.

#### Blocker 4

- **Area**: Verification — trailer-repair negative control
- **Defect**: The planned guidance checker never inspects merge-gate-proof.md or delegation.md. Consequently it can pass when the rule being rewritten prescribes fresh dispatch first, or when delegation forbids repair. That directly violates the declared negative control and leaves conflicting shipped guidance undetected; the defect is reversible.
- **Evidence**: specs/review-trailer/spec.md:6 and :28-30 require these two rules to preserve repair ordering and require the guidance check to fail when either contradicts it. design.md:138 defines guidance assertions only over the skill; design.md:139 compares only the former skill and lesson rules. tasks.md:19 changes merge-gate-proof.md, but its reference test checks reference resolution rather than repair ordering.
- **Change**: Include both rules in the guidance assertions, with negative fixtures for fresh-dispatch-first guidance and a missing repair exception. Run those assertions in the named requirement proof.
- **Verifier**: confirmed, blocking true, protected false: Design D5 guidance assertions inspect only skill sections, and its preservation comparison covers the former skill and two lesson rules—not merge-gate-proof.md or delegation.md. Task 3.1 checks reference resolution and leaves delegation unchanged. Thus either rule can contradict repair ordering without failing the named guidance proof, contrary to specs/review-trailer/spec.md's explicit negative control. This is a material gap in the promised guidance check.

## Residuals

none
