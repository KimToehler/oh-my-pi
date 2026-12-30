# Review

- **Verdict**: OKAY
- **Reviewed digest**: 2fc1bc40f1be2c04be773f0cd22be404d1a5cdcad7cb25fda9f41f8a761948e5
- **Depth**: risky
- **Reviewer**: plan-reviewer, GrlDelta8
- **Verifier**: blocker-verifier, none
- **Models**: GrlDelta8 openai-codex/gpt-6.3-astra
- **Round**: 9
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

none

## Residuals

### GrlPlan1 (round 1)

#### 7. PROCESS 3 — plan scope: independently shippable changes are bundled

- Area: PROCESS 3 — plan scope: independently shippable changes are bundled
- Defect: The absence/ask workflow, loop stopping policy, and area gating are three independently testable mechanisms. The work-without-merge limit can ship while asks still pause immediately; bounded absence can ship with existing per-slice merges; area proof binding does not require either. Bundling them now makes the goal-run stop fixes wait on the unresolved area gate design.
- Evidence: `proposal.md:14–22` lists the independent behaviors; `design.md:32–71` assigns separate decisions to them. The owner’s decision to include all four points now at `design.md:71` does not identify a shared contract or cutover that prevents separation. `openspec/schemas/omp-gated/schema.yaml:200–203` requires the cut or that justification.
- Change: Give the independently shippable mechanisms separate plans and gates, or document the concrete shared contract that makes separate rollout impossible. In particular, do not make the stop and owner-answer fixes depend on an area mechanism that the current gate cannot execute.
- Verifier: confirmed, blocking false, protected false: Proposal lines 14–22 and D3–D5 describe three separately testable mechanisms. D5's decision to ship all four points now supplies no shared contract or cutover as required by schema.yaml:200–203. The scope-process defect is real, but the stated consequence is delayed independent shipping; the bundle itself does not establish a separate user-visible failure or protected-asset path.

### GrlDelta4 (round 5)

#### 1. PROCESS 4 — D4 and tasks 1.2/3.1: retained proof of the advice gate

- Area: PROCESS 4 — D4 and tasks 1.2/3.1: retained proof of the advice gate
- Defect: The replacement report keeps action labels and the operator’s verdict but drops the observations that decide it. A correct `sr-advice` run and one that omits the advice from its commit or dispatches the wrong range can leave the same action record. Likewise, `sr-cut` can record a failure and an owner ask without showing that partial cross-vendor advice reached the parent. F2 cannot distinguish these cases from the bound report.
- Evidence: `design.md:49–58` describes the cutoff and limits the report to action kinds, model labels and `met`/`not met`; `gate.md:8` leaves the deciding material on the operator’s machine. `specs/goal-run-standing-answers/spec.md:21–35` requires the amendment’s contents, whole-range dispatch and rejection of partial advice. `team-config/agent/skills/review-work/references/change-verification.md:5` requires retained observations, artifacts and successful tool interactions.
- Change: Keep transcripts and arbitrary text private. Retain safe, fixture-derived observations that distinguish the outcomes: the actual synthetic advice recorded in the amendment, the dispatched fixture range, and evidence that `sr-cut` delivered partial advice from a verified different-vendor attempt before that attempt failed and the parent asked. An unexercised cutoff is not a pass.
- Verifier: confirmed, blocking false, protected false: Design.md:49–58 retains action labels and per-clause judgments, not the observations F2 would need to independently check the commit body, dispatched range, or arrival of partial advice. Tasks 1.2 and 3.1 still run both cases, and D4 directs the operator to judge the actual sessions against the spec. The finding concerns independent inspection of the retained evidence, not absence of a behavioral check; gate.md:8 explicitly accepts that limitation.

## Notes

### Owner decision after round 8

- The owner chose "Fix: Rat als Ziel statt Bedingung, Skript raus, noch einmal prüfen": outside advice is an aim and no condition for a further amendment.

### GrlDelta8 (round 9, fix delta)

- PROCESS 4(b) — design.md:33,60 and tasks.md:7: D2 still asks the amendment commit to identify the advising model, but the delta removes the measurement and its negative fixture. Restore that conditional observation when advice was received, or align D2 with the weaker scenario. This does not block because the revised requirement asks for the advice and decision, not model attribution.
- Verification — design.md:23–25,53–60 and tasks.md:12–17: both circ-run and sr-advice can now pass without an advice attempt. Check deterministically that the delivered standing-answers text still encourages early outside advice, and report any unexercised advice branch explicitly. Successful advice is not a condition of amendment; gate.md:8 deliberately accepts that risk.

### GrlDelta7 (round 8, fix delta)

- CHECK 6 — design.md:72,185 treats no-yield advice as a permissible refusal, but it is the ordinary path for the bundled `oracle` (team-config/agent/agents/oracle.md:1–6; packages/coding-agent/src/task/settings.ts:381–390; executor.ts:937–944). If pursuing D5 separately, specify a working structured dispatch or support settled message results, and exercise that path. The current design explicitly sends these refusals to the owner, so this is not an additional unsafe acceptance.
- CHECK 4 — design.md:75 assigns unreadable files exit 2 while specs/goal-run-standing-answers/spec.md:46 says otherwise exit 1. Align the contract in any separate plan; both outcomes refuse admission.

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
