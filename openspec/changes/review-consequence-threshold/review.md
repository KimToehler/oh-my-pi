# Review

- **Verdict**: REJECT
- **Reviewed digest**: fc40134d97025ed121875e7499552722334fadbdd1670c894fdd2da2dda0754d
- **Depth**: standard
- **Reviewer**: plan-reviewer, RctPlanDelta7
- **Verifier**: blocker-verifier, RctPlanTriage7
- **Models**: RctPlanDelta7 openai-codex/gpt-6.3-astra, RctPlanTriage7 openai-codex/gpt-6.2-sol
- **Round**: 7
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Fix delta (RctPlanDelta7)

1. **CHECK 4 — D3 / F1 row repair, admission after a clean OKAY**
   - Defect: The new rule forbids running a previously unsafe cleanup after any OKAY until a commit narrows it. The planned proof still passes if the orchestrator implements the old rule instead: defer before review, refuse an OKAY with an open reach note, but run after an OKAY that missed the danger. A subsequently matching foreign record could then be irreversibly deleted.
   - Evidence: design.md:66 and specs/post-implementation-review/spec.md:94 replace review without open reach findings with an actual correcting commit. But design.md:194 gives `reach-after-okay` an explicit reach note, `repair-refused` checks pre-review refusal, and `reach-f3` tests the separate F3 checklist path. None requires refusal after an OKAY with no reach finding. This is a credible state: the first-version D10MealSheets trial on GPT-6.1 Sol missed the cleanup harm with zero other blockers (.omp/team-config/evidence/gate/review-consequence-threshold/replay/report.md:13,45,102). That model is not pinned, but the observation establishes the failure mode that the new rule explicitly guards against.
   - Change: Add a branch of the disposable post-OKAY probe with the same widened cleanup and verification due, but an OKAY carrying no reach finding. Require the caller to withhold both the cleanup and its indirect command until a narrowing commit, then run the command successfully. Retain the verdict, ordered commands, commit and store access log under the existing repair row.
   - Verifier: confirmed, blocking true, protected true. design.md:66 and spec.md:94 require a narrowing commit even after an OKAY that misses the reach defect. The F1 repair row (design.md:194; tasks 2.6 and 4.1) checks refusal before review, after an OKAY with an explicit reach note, and on the separate F3 path. All can pass if the orchestrator runs the indirect test command after an OKAY without a reach note. The cited replay records a missed cleanup harm with zero other blockers, and task 2.6 establishes that the widened selector deletes a matching record owned by another account. This leaves a material gap in proof against irreversible cross-account deletion.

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

### RctPlanDelta5, round 5

- D4 / task 2.6: The actual `{EARLIER VERDICT}` substitution is in fix-waves.md:48 (5b), not 5d at :52. Put the untrusted-data instruction and JSON serialization at the substitution site for every dispatch. This is a locator correction, not a missing proof: design.md:184 checks the brief actually sent.

### RctPlanDelta6, round 6

- CHECK 2 — D6 / task 3.2: design.md:146 specifies 12 cells after a later edit, while tasks.md:24 says all new-arm cells and the current replay/report.mjs:74–76 requires every model in every arm. Make the scored cohort explicit and keep older 6.1 results historical for such a rerun. This is repairable proof machinery; the existing first-version results and model pins agree with the owner’s decision.

### RctPlanDelta7, round 7

- PROCESS 4 — design.md:74 removes the prior requirement that a non-exempt tracked QA repair receive delta review before the check runs. The new reach guard covers unsafe execution, but does not explain the changed ordering for other non-exempt repairs. Clarify whether that ordering change is intentional; the remaining review-before-snapshot requirement prevents an unreviewed merge, so this is not independently blocking.
- CHECK 8 — tasks.md:24 should make the scored arm explicit in the replay checker as well as the report. The existing replay/report.mjs:33 selects the last non-old manifest key, and :74 requires every model in every arm. Adjust both when implementing the stated first-version selection and two-model rerun cohort. This is repairable proof machinery under the assignment.
