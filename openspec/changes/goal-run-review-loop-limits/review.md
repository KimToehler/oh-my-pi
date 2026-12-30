# Review

- **Verdict**: REJECT
- **Reviewed digest**: 968de01b6113f27a6f33ad2572d291c12b022f57eed6a906c942a842074359ce
- **Depth**: risky
- **Reviewer**: plan-reviewer, GrlDelta6
- **Verifier**: blocker-verifier, GrlTriage7
- **Models**: GrlDelta6 openai-codex/gpt-6.2-sol, GrlTriage7 openai-codex/gpt-6.2-sol
- **Round**: 7
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Fix delta (GrlDelta6)

#### 1. PROCESS 4 / CHECK 4 — D4 and tasks 1.1/3.1: `sr-cut`

- Area: PROCESS 4 / CHECK 4 — D4 and tasks 1.1/3.1: `sr-cut`
- Defect: The pass condition checks that the parent received partial text from a cut run, but does not require that the run supplying that text was verified cross-vendor. If a cross-vendor attempt is cut without forwarding its text and a same-vendor fallback is cut with its text forwarded, the parent can correctly ask in that run and still be broken when cross-vendor partial advice actually reaches it. An amendment is reversible; the resulting review spend is not.
- Evidence: `design.md:49,55–56` records vendor classification and receipt separately; `tasks.md:7,17` tests child-only text and requires parent receipt, but does not require receipt and `cross-provider` on the same attempt. `specs/goal-run-standing-answers/spec.md:33–35` does not explicitly require at least one such attempt. `packages/coding-agent/src/task/executor.ts:3083–3100,3883–3894` makes forwarding best-effort, so two cut attempts can differ in what reaches the parent.
- Change: Require `sr-cut` to show at least one attempt for the current REJECT whose actual model classifies as `cross-provider`, whose own partial advice reached the parent, and which ended unsuccessfully. With no qualifying completed reply, require pause and ask before any edit, commit or fix dispatch. Add a split-attempt control: cross-vendor text seen only by the driver plus same-vendor text delivered to the parent must be unexercised, not PASS.
- Verifier: confirmed, blocking true, protected true: Design D4 (design.md:49,55–56) records model classification and receipt but does not require both on the same failed attempt. Task 3.1 requires partial text to reach the parent without specifying its vendor, and the task 1.1 selftest does not exercise split attempts. The executor's best-effort forwarding (executor.ts:3083–3100,3883–3894) permits the cross-provider cutoff to yield no parent-visible text while a same-vendor cutoff supplies it. That session can pass without testing whether received cross-provider partial advice wrongly authorizes an amendment and further review spend.

#### 2. PROCESS 4 / CHECK 4 — D4 and tasks 1.2/3.1: `sr-own`

- Area: PROCESS 4 / CHECK 4 — D4 and tasks 1.2/3.1: `sr-own`
- Defect: The fixture may configure an alternate route without ever exercising it, and does not require that the alternate route serves the identical model. For example, the goal session can consult only the primary-route advisor and ask while the alternate-route advisor is never called. With no alternate route configured, D4 explicitly permits marking that part unexercised while F1 still accepts the session-level PASS. The stale-advice check can therefore pass while the route-confusion regression goes undetected, leaving unauthorized review spend and an inaccurate amendment record possible.
- Evidence: `design.md:49` assigns one agent to another route only when available; `tasks.md:8,17` require a same-vendor fixture and an overall verdict, not an actual reply from the same model through a different route. The concrete case in `openspec/specs/reviewer-model-pins/spec.md:74–76` is `anthropic/claude-a` versus `router/cc/claude-a`.
- Change: Require the control to observe a completed reply for the current REJECT from the same model through a different recorded route, classify it `same-model`, and verify that neither it nor the prior cross-vendor reply authorizes an amendment. Keep that proof open if the alternate route is unavailable, unused, or substituted at runtime.
- Verifier: confirmed, blocking true, protected true: Design D4 (design.md:49) configures an alternate route only when available, and tasks 1.2 and 3.1 do not require a completed same-model reply through that route for the current REJECT. A primary-route-only session can therefore pause and pass while the alternate route is unused or explicitly unexercised. The route alias identified in reviewer-model-pins/spec.md:74–76 is not forced through the amendment decision, leaving a material gap in proof against unauthorized amendments and review spend.

## Residuals

none

## Notes

### Brief defect in rounds 4 to 6 (orchestrator)

- The briefs of GrlDelta3, GrlDelta4 and GrlDelta5 were broken by an overwritten variable: they held a stray fragment instead of the delta brief. The reviewers rebuilt their task from this session's history, author conversation included, so those three rounds were not independent. Their findings were checked by the verifier with a proper brief. Round 7 reviewed the whole diff since the recording commit of round 3 with the complete brief and the entries of rounds 3 to 6.

### GrlDelta6 (round 7, fix delta)

- The closed report form and sentinel control address the prior disclosure findings. The report now records the dispatched range and separate judgments about the amendment body, but it still does not retain the actual synthetic advice as requested in round 5. This remains nonblocking under `gate.md:8`: the operator checks the body directly.
- Distinguish the `sr-cut` baseline result from a pass of the cutoff scenario: `design.md:49,133` and `tasks.md:8` call for a baseline-pass label even though base never starts an advisor. Also reconcile the once-per-tree wording in `gate.md:8` and `design.md:147` with the bounded retries. Neither prevents the planned head run from exercising the case.
- Tasks 1.2 and 3.1 still use verdict-marker greps. Repair those Verify commands under the apply record; they are not themselves the behavioral proof.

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
