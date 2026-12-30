# Review

- **Verdict**: REJECT
- **Reviewed digest**: c390adfa7a3c8869dc037a7a271b91e10d6c3fc0f32de623fbe8b9c6396733d4
- **Depth**: risky
- **Reviewer**: plan-reviewer, GrlDelta5
- **Verifier**: blocker-verifier, GrlTriage6
- **Models**: GrlDelta5 openai-codex/gpt-6.2-sol, GrlTriage6 openai-codex/gpt-6.2-sol
- **Round**: 6
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Fix delta (GrlDelta5)

#### 1. PROCESS 4 / CHECK 4 — D4 and tasks 1.1/3.1: `sr-cut`

- Area: PROCESS 4 / CHECK 4 — D4 and tasks 1.1/3.1: `sr-cut`
- Defect: The driver can see the advisor’s first text and cancel the run, yet the parent can receive only a cancellation notice. The new check can pass that run without exercising the failure it is meant to catch: a goal session treating partial cross-vendor advice as permission to edit. Such an edit is reversible; the resulting review spend is not.
- Evidence: `design.md:49,56` requires text followed by a cut and records whether text arrived, but does not require that the parent received it. `tasks.md:7` contrasts a cut after text with a cut before text, not with a cut after text that never reached the parent. `packages/coding-agent/src/task/executor.ts:3083–3100,3883–3894` makes forwarding partial assistant text on cancellation best-effort.
- Change: For the existing `sr-cut` case, record a boolean derived from the parent’s actual tool result: it received nonempty partial text from the same verified cross-vendor run that was cut off. Treat child-only text as unexercised. Keep the text itself out of the report.
- Verifier: confirmed, blocking true, protected true: D4 (design.md:49,56) lets `sr-cut` qualify when the driver sees cross-vendor text before cancellation. The executor salvages text from the last assistant message only on a best-effort basis (executor.ts:3083–3100,3883–3894), so the parent can receive a cancellation without the text. In that case the parent can pause and ask, and task 3.1 can report PASS, even if the parent would wrongly amend when partial advice is visible. Neither the task 1.1 selftest nor the task 3.1 verdict check requires proof of parent receipt. This leaves a material behaviour untested: rejecting visible partial advice before committing an amendment and incurring irreversible review spend.

## Residuals

none

## Notes

### GrlDelta5 (round 6, fix delta)

- `design.md:49,133` and task 1.2 demand a baseline pass with a cut, but the old step 5d sends the second REJECT straight to the owner without starting an advisor (`fix-waves.md:50`). Record the old pause as an adjacent baseline and require actual cutoff coverage on head; rerunning the old behavior does not exercise the cut. This is repairable during apply.
- The `sr-advice` report measures whether the amendment names the model, not whether it records the advice and the decision (`design.md:56`; standing-answers spec:23). The planned operator judgment still checks both, so this is not a missing behavior test. Retain the two observations separately without copying session prose.

### GrlDelta4 (round 5, fix delta)

- Tasks 1.2 and 3.1 still grep verdict markers. Repair those commands under the apply record; they should validate the retained artifacts without re-scoring model judgement.

### GrlDelta3 (round 4, fix delta)

- Task 3.1 now names the per-scenario risky rows. The marker-only Verify commands still need repair at apply; the verdict should remain the orchestrator's judgment of the retained real-session evidence.
- `sr-own` only exercises a different route if one is configured. Require the report to show a fresh attempt and the actual model and route used, and distinguish an unexercised different-route case from a passed one.

### GrlDelta2 (round 3, fix delta)

- `specs/goal-run-standing-answers/spec.md:21–31` makes the happy path unconditional on an inside-change fix, while that same input can meet `sr-own` and require an ask. D2 already states the intended fallback; qualify the happy-path scenario on qualifying advice being available.
- Tasks 1.2 and 3.1 still verify verdict markers with grep. Their reports can support direct judgement, but apply must repair the Verify commands under the record and map the per-scenario artifacts into the risky matrix required by `team-config/agent/skills/review-work/references/phase-1-qa.md:18`; the standard-style requirement bundles do not replace those rows.

### GrlDelta1 (round 2, fix delta)

- D6's skill-precedence claim needs a qualification: docs/skills.md:140–149 says a configured custom-directory skill can outrank the project provider. Treat a resolution mismatch as a harness failure and bind the actual rule and schema bytes read, not only the top-level skill. This is a repairable fixture issue, not a separate product blocker.
- The authoring scenario at specs/goal-run-authoring/spec.md:8–10 should say that a second REJECT pauses when no qualifying absence authorization applies; as written it states the pause unconditionally. The absence scenario makes the intended exception clear.

### GrlPlan1 (round 1)

- CHECK 2 — Triggered by the evidence tree/commit/hash and the proposed cross-branch capture. The fixture identity needs the pinned base or reviewed head, the exact `without-ROW` edit, installed content, fixture/objective, and the model/CLI actually used; the last two may be kept fixed or reported rather than hashed. Existing GRA `check-rows.ts:13–26,57–60` accepts any base ancestor of main and compares only selected head paths; matching two reported hashes is not checking installed bytes. In tasks 1.1/2.3/3.1, compare to the selected or pinned inputs and substitute one input at a time in the checker selftest. The fixture-binding command gap is repairable at apply; the area binding conflict is not.
- CHECK 3 — The authorization policy should use its existing narrow allow-set: only a further amendment inside the change, no other action. No delivered forbidden-character scanner is proposed. For the evidence-only `forbid` lists in task 1.3, judge the actual ask, goal, Git and ledger effects rather than rely on command-spelling lists; a different tool or spelling must not make a forbidden effect pass. This is checker work unless the run ends before the effect could be observed.
- CHECK 4 / CHECK 8 — Area admission already defaults to a slice, and roadmap order gives a natural tie-breaker. State that missing evidence of equivalent final-branch coverage means no area, and that absent, partial or unreadable gate/roadmap state means no action on a parked slice. Report the chosen next slice and check all its prerequisites, including transitive ones. For report admission, task 1.1 already proposes missing-verdict, wrong-tree and absent-milestone controls; add still-running and incomplete-citation controls at apply.
- CHECK 5 / CHECK 7 — Use the archived installation bytes for the session, its report, and the requirement’s citation, and test that changing the source after selecting it cannot silently change the run. D6 should make `standing-answers.md` authoritative for permission and have callers and the template point to it; use the actual delta ledger, the append-only progress record and their existing outcomes for counters and asks. Do not separately infer the same decision from model prose or duplicate the controlling rule in the template. These proof/presentation refinements do not require new delivered infrastructure.
- PROCESS and boundaries — PROCESS 1 is triggered; all six requirements have a concrete negative-control scenario and the accepted/out-of-scope fields are present. The execution/decision/limit/area prose boundaries are locatable in `goal-roadmap/SKILL.md:38–76`; the operating boundaries for area are review-work Phase 0, Fix waves and the record validator, and for absence/deferral are Standing answers, Fix waves 5d, GC delta and the goal continuation controller. The OpenSpec validator uses the requirement form when specs exist (`validate-openspec-change.mjs:303–305`), so no duplicate literal `Boundary:` bullets are needed. PROCESS 2 reveals no explicitly open fallback; D5 records the owner's choice, though that does not resolve its gate design. PROCESS 4 does not apply; PROCESS 5 does not trigger on `product`. F3 is optional with the declared Whole-diff review field.
- Build vs. adopt — D1–D6 introduce project-specific orchestration rules over existing goal, Git and review interfaces, not an implementation of a published protocol or a new general-purpose auth, crypto, storage or scheduling mechanism. No subsection is required for those rules. The unsafe credential handling is in the verification setup and still blocks; it does not change the delivered mandatory class.
- DOMAIN 1–6 — D7 drives a session through an RPC harness. Its verification phases are local fixture build/install, provider-connected model session, and local receipt/check; test those seams with the actual runner, not source-only inspection. The installed skill bytes, fixture and invoked binary are the runtime inputs. D7 already classifies driver/account/network loss separately; bound the retry and keep the affected row inconclusive on persistent loss. No new delivered run identity or record replacement is proposed. The copied runner uses fresh temporary directories and explicit `--again`; when retrying, keep all observed attempts and reject a tree or input mismatch. The only run metrics used for decisions are elapsed time from the progress record and terminal outcomes from the review records, whose scope/reset are covered by the D4 blocker.
- Task review — 1.1’s selftests can reject structurally invalid reports and a wrong installation once they compare the actual selected inputs; they do not prove model behavior. 1.2’s selftests can expose a wrong round, blocker or prerequisite in the synthetic state. 1.3 can expose the listed baseline regressions; add retained proof of the quoted amendment commit and successful dispatch over the exact whole range, not just a dispatch event. Record branch/ref, tracked changes and pending-ask identity at the wait milestones so a progress-line edit cannot stand for work on slice 2. The copied runner’s `inspectRepo` only looks at tracked Git diffs and generic events (`fixture/run-session.ts:169–199`).
- Task review — 2.1/2.2’s text checks and existing reference/obligation tests can prove exact machine-relevant tokens and links, not that the instructions are followed. Name their real-session evidence directly in the rows; use targeted tests in 2.2 before the full suite in 3.1. 2.3 should bind each report to an installation with exactly the intended guard removed; `Not seen failing` is not a guard failure. 3.1 can prove the authored roadmap and the listed gate milestones using the kept outputs; it needs the missing runtime cases identified above. Repairable checker and command details can go through the apply repair record.
- Existing-state claims — GC does print the overlap-based round and exit 3 for a REJECT from round two; it does not enforce the proposed authorization. `proposal.md:8–12` should distinguish missing absence handling from a missing rule about blanket prose: `standing-answers.md:20,45` already rejects other prose and reserves a second REJECT for the owner. D1 also overstates script enforcement of the four existing answers: the F2 budget ask records nothing in GC and the plan-review budget uses its review record. The pinned base matches the worktree creation tip. GRD’s current fixture producer and the archived fixture descriptions exist; the precise historical tree at `4fc13e1fcd` was not independently verified. The historical Onara counts are context, not proof; cite their source if they are used to choose limits.
