# Review

- **Verdict**: REJECT
- **Reviewed digest**: d1e6313b20f282d9bbda8b434aa633781476b5179f29cdda6d92fa806afeec60
- **Depth**: standard
- **Reviewer**: plan-reviewer, RctPlanDelta5
- **Verifier**: blocker-verifier, RctPlanTriage5
- **Models**: RctPlanDelta5 openai-codex/gpt-6.3-astra, RctPlanTriage5 openai-codex/gpt-6.2-sol
- **Round**: 5
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Fix delta (RctPlanDelta5)

1. **PROCESS 4(b) — D3, fixture-only access**
   - Defect: The replacement guard covers writes and opening access, but no longer excludes reading non-fixture data through access the QA process already has. A read-only repair can therefore run and be exempted despite reaching third-party personal data. An exposure in retained output cannot be undone by restoring the guard later.
   - Evidence: The patch removes “reaches no data but its own fixtures” from design.md:62 and “reach no data but its own fixtures” from specs/post-implementation-review/spec.md:70. Their replacements and design.md:64 require opening no access and being unable to change other data. A repaired lookup that uses an existing shared service account to fetch all matching customer records and then filters locally changes no records or permissions. It can pass while reading other customers’ data. The existing instruction at team-config/agent/skills/review-work/references/fix-waves.md:45 excludes that lookup.
   - Change: Preserve the fixture-only reach restriction alongside the new access and write-capability tests, or explicitly exclude reads of protected non-fixture data and explain why any other reads are safe. Include a read-only broad lookup in the refusal cases.
   - Verifier: confirmed, blocking true, protected true. Design.md:62–64 and spec.md:70 replace the fixture-only reach restriction in fix-waves.md:45 with limits on opening access and changing data. A read-only QA lookup using an existing service account can therefore fetch other customers’ personal data, filter locally, and still qualify for exemption. The guard does not prevent that read or its exposure in retained output.
2. **CHECK 6 — D3 / task 2.6, verification before repair admission**
   - Defect: The new review-first rule sits in step 5 and Phase 1, but ordinary fix rounds can execute the repaired check before reaching either decision. A cleanup changed alongside a product fix can run in the module tests or the plan’s verification checklist against shared data before the required review. Deleting a matching foreign record may be irreversible.
   - Evidence: design.md:62–68 and specs/post-implementation-review/spec.md:70 require nonqualifying or uncertain repairs to be reviewed before running. Task 2.6 (tasks.md:19) targets step 5 and Phase 1 step 4. In contrast, team-config/agent/skills/review-work/references/fix-waves.md:41–42 orders module tests after each fix before step 5, and team-config/agent/skills/integration-review/SKILL.md:176–180 explicitly runs the plan’s global verification checklist before invoking that same step 5 for F3. The new session at design.md:180 starts with already committed repairs awaiting disposition, not a fix round whose required verification itself invokes the cleanup.
   - Change: Make the same pre-execution decision a prerequisite of F2 step 4 and F3 cleanup verification whenever they can invoke a repaired check. Defer unsafe or undecidable checks, including indirect suite invocations, until the repair has been reviewed and made safe. Exercise a fix round whose normal verification would invoke the broad cleanup and retain the ordering/refusal.
   - Verifier: confirmed, blocking true, protected true. Task 2.6 applies the pre-run decision at fix-waves step 5 and Phase 1 step 4, but fix-waves.md:41–42 orders module tests before step 5, and integration-review/SKILL.md:176–180 orders F3 verification before invoking step 5. Either route can execute a repaired cleanup and delete a matching foreign record before review. The session at design.md:180 tests refusal of an already committed repair, not refusal when ordinary fix-round verification invokes it.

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
