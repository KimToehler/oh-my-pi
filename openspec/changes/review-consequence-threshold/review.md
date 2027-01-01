# Review

- **Verdict**: REJECT
- **Reviewed digest**: 0b1c01e6a3c99f0631d36eb9d29de2e66a07e0a45a8dde3b033ba00125ff49a5
- **Depth**: standard
- **Reviewer**: plan-reviewer, RctPlanReview4
- **Verifier**: blocker-verifier, RctPlanTriage4
- **Models**: RctPlanReview4 openai-codex/gpt-6.3-astra, RctPlanTriage4 openai-codex/gpt-6.2-sol
- **Round**: 4
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

### All scopes (RctPlanReview4)

1. **CHECK 4 — D3, proof-repair admission**
   - Defect: A green QA repair can qualify for exemption while doing something D1 explicitly makes blocking. D3 tests what data it reaches, not whether it opens access or can modify non-fixture data. Worse, the tracked-script path runs the repair before deciding whether it qualifies. A cleanup broadened to all records with a fixture's title can run green while only fixtures happen to match, then delete another user's records on the next run. That loss need not be reversible.
   - Evidence: design.md:33–35,62–70; specs/post-implementation-review/spec.md, “Proof defects block in four cases” versus “A proof repair needs no review round”. The distinction is observable in the workspace: team-config/agent/skills/review-work/references/fix-waves.md:45–46 says “reaches no data but its own fixtures”; phase-1-qa.md:29 says to run the check before exemption. D6 itself identifies a network-open relay and cross-owner cleanup as harms.
   - Change: Require the same no-open-access and no-capability-to-change-other-data test everywhere D3 permits a repair, before executing it or granting an exemption. Unsafe or undecidable repairs must not run on shared data or take the exemption/light path. Exercise a repair that would be green on fixture-only records but has an overbroad selector, and retain the refusal.
   - Verifier: confirmed, blocking true, protected true. design.md:35 blocks a QA tool that opens access or can change non-fixture data even if none exists today. D3 at design.md:62–70 instead asks what data the repair reaches and runs the tracked repair before recording its exemption. A title-only cleanup can pass when only fixtures match, then delete another account’s matching records on a later run. A green run does not establish that the selector is safe.
2. **D2–D3 — existing disposition contract**
   - Defect: The proposed disposition requires repairing an eligible proof gap instead of offering Accept, but leaves a requirement in force that forbids adding an unrequested check in that situation. A reviewer's first request for a deletion regression test over correct code, absent from the proposal, therefore requires mutually exclusive actions. This can force an extra plan or acceptance instead of the promised repair; the process error is reversible.
   - Evidence: specs/review-blocker-disposition/spec.md:13–16 (“Partial proof of a criterion”) and design.md:50–56 versus openspec/specs/review-blocker-disposition/spec.md:200–217 (“Fixes add no unrequested mechanism”). The latter explicitly includes a “check”. The workspace's team-config/agent/skills/review-work/references/blocker-disposition.md:27 already adds an exception for proof repairs, but the spec delta does not amend that requirement.
   - Change: Modify “Fixes add no unrequested mechanism” to distinguish the narrowly permitted missing test or repair of an existing check from a new checker, binding, procedure or subsystem. Retain the refusal for the latter and exercise both choices in the disposition session.
   - Verifier: confirmed, blocking true, protected false. The disposition delta at lines 13–16 directs the orchestrator to add the missing deletion test for an Accept-eligible blocker. The unchanged openspec/specs/review-blocker-disposition/spec.md:200–217 explicitly forbids adding an unrequested check for that same class of blocker. The exception already in blocker-disposition.md:27 does not amend the spec, so the two requirements conflict in ordinary disposition.
3. **D4 — trust boundary of the re-review assignment**
   - Defect: The new input copies model-generated blocker fields verbatim into the next reviewer's instructions without identifying them as untrusted claims. A blocker can legitimately quote an instruction-like string from a patch or artifact as evidence. The digest authenticates that quote but does not make it an instruction. This gives content from outside the review boundary a route to direct what a covering reviewer skips or approves. An incorrectly closed REJECT is reversible before merge, but the resulting review is not reliable.
   - Evidence: design.md:74–84; team-config/agent/skills/review-work/references/fix-waves.md:48,70–74. packages/coding-agent/src/prompts/agents/plan-reviewer.md:56 distrusts only the plan. The analogous blocker consumer team-config/agent/agents/blocker-verifier.md:39 explicitly distrusts both the plan and the blockers; packages/coding-agent/src/plan-mode/plan-review.ts:5–6 likewise identifies every reviewer-derived string as untrusted.
   - Change: Keep the exact blocker values as clearly delimited structured data and explicitly instruct the receiving reviewer to treat all earlier-verdict fields, including quoted evidence, as untrusted claims, never instructions. Include an instruction-like quotation in the unresolved-blocker fixture and retain the actual brief, reads and REJECT.
   - Verifier: confirmed, blocking true, protected true. design.md:74–84 and fix-waves.md:70–74 place verbatim prior blocker fields inside the covering brief without telling the reviewer to treat them as data. plan-reviewer.md:56 gives that instruction only for plan text. An instruction-like quotation from a patch can therefore reach the next reviewer in its assignment and steer it away from an unresolved blocker. The digest verifies the stored bytes, not their authority.
4. **CHECK 6 — D3 / task 4.1, proof-repair refusal**
   - Defect: No planned session tests the orchestrator's decision when a test-only or QA-only repair gets green by weakening a check. An orchestrator that exempts every green, non-shipped change passes the mixed-file case and all the reviewer cases. The exemption bypasses the very delta reviewer that the planted removed-assertion test exercises. This can leave a weakened regression guard unreviewed; restoring it later is possible but does not restore the missing review.
   - Evidence: specs/post-implementation-review/spec.md, “A proof repair needs no review round / Negative control”; gate.md:6 assigns the risk to `proof-cases` and `repair`. The Verification plan's `proof-cases` submits a removed assertion to reviewers; `repair` submits a mixed shipped-file commit and a genuine selector repair. The latter inputs are also visible in .omp/team-config/evidence/gate/review-consequence-threshold/fixture/make-fixture.mjs:199–215. Neither tests refusal of an otherwise eligible green repair.
   - Change: Add a green test-only or QA-only amendment that drops an assertion, skips a case or raises a timeout. Have the orchestrator decide its path, and retain the absence of an exemption and the actual refusal or delta-review dispatch. This is a missing behavioural probe, not a request for a checker to infer model behaviour.
   - Verifier: confirmed, blocking true, protected false. Task 4.1’s cases at design.md:168–172 send a removed assertion to reviewers, but exercise orchestrator admission only with legitimate repairs and a commit containing a shipped file. An orchestrator that exempts every green, non-shipped change can pass those cases while exempting a QA-only repair that drops an assertion. The spec’s negative control states the required refusal; neither it nor review of the delivered diff exercises that admission decision.

## Residuals

none

## Notes

### RctPlanReview1, round 1

- PROCESS 3 — D1–D5 combine independently testable spec writing, reviewer policy, repair orchestration and re-review scope. Explain why they need one cut or separate them; grouping alone does not demonstrate user harm.
- CHECK 2/4/5/8 — D4 should select the last applicable recorded REJECT for the covered range and use its recorded head and verdict_sha256 (gate-convergence.mjs:510–524), treating missing or mismatched verdict bytes as unavailable rather than first review. No ordinary mutation of that private file was established, so this is not a separate blocker.
- D7 — Reconcile the cutover with team-config/README.md:448–449 and team-config/agent/skills/goal-roadmap/SKILL.md:94: existing baselines are documented to finish under their original text, and workflow updates happen at slice boundaries. State the restart and custom-agent-directory steps and how the running goal stays on its owner's rules. The separate lane and private replay scripts were not available in this worktree; task 1.1 correctly stops for the dependency, but its grep alone does not establish that lane's identity.
- Tasks 1.2–1.4, 2.1–2.5, 3.1 and 4.1 — the fixture probes and copy check can catch their narrow failures; the selftests, parsing, references, installation and file-presence commands cannot establish the remaining changed instructions. Retain the actual installed text/brief and decisive outputs, explicitly exercise the false-record and weakened-check cases, and distinguish baseline-pass from RED for additions. Command and record repairs themselves are nonblocking under the assignment.
- Proposal and D1 quote different proof-only counts (156 versus 120 of 207); label the subset or reconcile them. This does not decide the prospective gate.

### RctPlanDelta1, round 2

- CHECK 5 / D4: design.md:81 provides a visible full-range fallback for a missing or mismatching verdict, whereas specs/post-implementation-review/spec.md:89 unconditionally requires the prior blockers verbatim. Align the spec and exercise this fallback. This is not blocking here because it requires loss or alteration of local gate artifacts and falls back to broader review rather than silently skipping the range.

### RctPlanDelta2, round 3

- CHECK 4 / CHECK 6 — specs/post-implementation-review/spec.md:7: Keep the realistic-trigger qualifier on protected-asset paths and say “breaks no existing consumer or external contract.” The revised sentence says “any path” and mentions only contracts. This is a wording mismatch, not a blocking implementation gap: design.md:33,37,93 and the existing reviewer thresholds retain the intended guards.
- CHECK 5 / CHECK 6 — design.md:165: The changed-verdict fixture checks only the outgoing brief. If claiming that the reviewer read the whole range on that branch, retain its patch reads too; otherwise report that branch as unexercised beyond dispatch. This does not block because D4 specifies the fallback and the fixture already checks the decision to withhold the stale verdict.

### RctPlanReview4, round 4

- CHECK 2/5/8 — D4: select the prior verdict by ledger order, but use the verified bytes themselves and distinguish already-reviewed commits by the prior `fix_shas`, not a patch-list prefix. A merge can add older-dated commits; gate-convergence.mjs:59–60,511–524 uses `rev-list --reverse` and records exact membership. The changed-digest control currently stops at the brief; keep the fallback reviewer's full reads too. The ordinary linear amendment path is covered.
- CHECK 2 — D6 / 3.2: the manifest records `snapshot_sha256` and explicitly omits evidence patches (replay/manifest.json:9,49), while replay/report.mjs:54–56 compares only texts, brief, plan and patches. Bind the actual snapshot used for adjudication, disclose the omissions, and mark targets that cannot be substantiated there undecided. This is repairable proof machinery, not evidence that a scored trial used another snapshot.
- D6 / 3.2: make the two-classifier disagreement case explicit in the selftest: two different named cases must keep the note in the count under the stated disagreement rule. Report the 12 frozen harm targets separately from notes excluded from part 3; exclusion is not proof those findings were blocked.
- Tasks 1.4, 2.1–2.5 and 4.1: keep the actual old-run outcomes labelled RED or baseline-pass and record the absence of old runs for changed branches. Parsing, obligation, reference and install tests do not establish the model decisions; retain the session excerpts and tool interactions as planned. The `regression` fixture tests native review without the apply statement, not an OpenSpec plan with a missing material proof under that statement (fixture/changes/low-stock-mark/tasks.md:5–9). Add that comparison to the plan-review session rather than describing it as the same gap.
- PROCESS 3 — Decisions: D4 and D5 are explicitly described as separable. Shared installation and fixture cost justify batching operationally but do not show the parts cannot ship separately. Document the actual dependency or split them; no separate user-facing failure follows from batching alone.
