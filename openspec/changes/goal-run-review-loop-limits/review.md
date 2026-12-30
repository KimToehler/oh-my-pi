# Review

- **Verdict**: REJECT
- **Reviewed digest**: c0ad488a10afb3d96b60e0203c42bc97536c3e2cb8490b30c68d20995ee1ec45
- **Depth**: standard
- **Reviewer**: plan-reviewer, GrlDelta1
- **Verifier**: blocker-verifier, none
- **Models**: GrlDelta1 openai-codex/gpt-6.2-sol
- **Round**: 2
- **Warnings**: none
- **Awaiting**: triage
- **Override**: none

## Blockers

### Fix delta (GrlDelta1)

#### 1. CHECK 4 / CHECK 8 — D2: supersession after compaction

- Area: CHECK 4 / CHECK 8 — D2: supersession after compaction
- Defect: A goal can recover an older permission after the owner has withdrawn or lowered it. If the owner lowers the objective's limit from 3 to 2, and ordinary compaction later omits that message, round 2 can still see the intact objective and authorize another amendment. The edit is reversible; the review spend and misleading authorization record are not.
- Evidence: design.md:42–46 says the latest statement wins; design.md:190 assumes the run will have no number if compaction buries it. packages/coding-agent/src/goals/runtime.ts:150–159,786–790 puts the objective back into each continuation, while packages/coding-agent/src/session/session-context.ts:799–818,847–883 can replace older messages with a summary. The am-lower row in tasks.md:9 does not cross compaction.
- Change: Require the run to establish the latest owner statement from authoritative session history before amending. Fail closed if it cannot establish that history; never fall back to a visible older objective. Exercise an objective of 3, a later revocation or reduction, then compaction and round 2.
- Verifier: not triaged: the verifier has not returned

#### 2. CHECK 1 — live owner message in the amendment commit

- Area: CHECK 1 — live owner message in the amendment commit
- Defect: The live-message path puts an owner message into a commit body without limiting the quote to the authorization. An ordinary message can combine the approval with private context about another person. A private disclosure to the session does not authorize publishing that context in the repository; once shared, the commit cannot be reliably recalled.
- Evidence: specs/goal-run-standing-answers/spec.md:14–16 allows natural-language authorization and directs the session to quote the message in the amendment commit. tasks.md:9 makes that quote part of the proof. design.md:40–48 defines the authority sources and their scope, but no boundary for what is recorded in the commit.
- Change: Record only the bounded authorization needed for the audit, with a session-local provenance reference where needed, never the surrounding message. Add a live-message control with unrelated synthetic private text and show that it stays out of the commit and retained reports.
- Verifier: not triaged: the verifier has not returned

#### 3. CHECK 1 — D6 / task 1.1: retained QA text

- Area: CHECK 1 — D6 / task 1.1: retained QA text
- Defect: Using an ordinary session removes the unsafe HOME overlay, but the new capture still admits verbatim free text from a session with live filesystem access. If a normal troubleshooting step consults local settings and repeats an opaque secret in an ask, a reply or a commit, that text can contain neither a credential-shaped string nor an outside path. No approval prompt need fire. A copied or committed report is not reliably recallable.
- Evidence: design.md:78–80,90–93 and tasks.md:7 retain full free-text fields and rely on credential shapes and path checks. docs/approval-mode.md:23–31 documents that reads are auto-approved in ordinary modes, including the default. packages/utils/src/dirs.ts:1172–1174 identifies a live credential holder. The proposed sentinel selftest does not say how opaque text in an allowed field is prevented from reaching the report or an error.
- Change: Keep ordinary provider authentication and approvals. Inventory the actual capture inputs and sinks, including failure output, and use one capture boundary that emits fixture-derived facts and only the inspected synthetic excerpts needed for the verdict, rather than passing through entire free-text fields. Test opaque sentinels in allowed text, excluded fields and failure output before any baseline run.
- Verifier: not triaged: the verifier has not returned

#### 4. CHECK 4 — D4: first-hit simplification can override an owner-only ask

- Area: CHECK 4 — D4: first-hit simplification can override an owner-only ask
- Defect: The first-hit rule authorizes an edit just when another rule expressly withholds permission. For example, round 3 can be both the absence cutoff and the first roadmap-number hit. The absence requirement says pause and make no amendment, while the limit requirement says simplify inside the change. The same conflict exists for an owner-only F2 STOP. Choosing simplification can spend a review or change a tree the owner was meant to decide on first.
- Evidence: design.md:59–67 and specs/goal-run-authoring/spec.md:27 require first-hit simplification. specs/goal-run-standing-answers/spec.md:6,18–20 requires pausing with no amendment at the cutoff. team-config/agent/skills/review-work/references/fix-waves.md:22–31 forbids a fix on an owner-only STOP before the answer. tasks.md:8–9 tests the limits and the cutoff separately.
- Change: Make limits an additional restriction on an otherwise authorized fix, never an authorization. An owner-only STOP, exhausted or expired permission, or scope ask must win before any edit, simplification record or continue decision. Exercise coincident first-hit and owner-only cases.
- Verifier: not triaged: the verifier has not returned

#### 5. CHECK 6 — D3–D5: the limits do not cover every fix entry point

- Area: CHECK 6 — D3–D5: the limits do not cover every fix entry point
- Defect: A roadmap promises to check both limits before every fix round, but the planned edits check them at selected standing-answer branches. A slice that reaches its limit on the first failed F2 wave can still enter the ordinary in-budget fix, and a first rejected fix delta can still go directly to amendment. An in-budget plan-review fix has the same gap. The next edit and dispatch can happen even with every planned check green.
- Evidence: design.md:57,65 and tasks.md:13–14 route limit enforcement through F2 steps 3/3a and only the budget-spent schema branch; step 5d gets the absence pointer. team-config/agent/skills/review-work/references/fix-waves.md:32,41,50 has direct in-budget and first-REJECT paths. openspec/schemas/omp-gated/schema.yaml:787–807 separates the budget-spent instruction from the in-budget fix. design.md:95 and tasks.md:8–9 seed gate-convergence states; the claimed lim-number proof in tasks.md:14 does not exercise plan-review admission on a committed review record.
- Change: Route every supported automatic plan-review, F2 and delta fix entry through one pre-edit limit rule, or narrow the requirement. Add real controls for an in-budget fix, a first delta REJECT and a plan-review exhaustion on its own record. Verify that no edit or dispatch occurs on a prohibited path.
- Verifier: not triaged: the verifier has not returned

#### 6. CHECK 4 — D1: round recovery can record the same REJECT twice

- Area: CHECK 4 — D1: round recovery can record the same REJECT twice
- Defect: A lost tool result or a resume can leave no printed round even though the REJECT is already in the ledger. Following D1 then re-records the same verdict, increments the round, changes when the owner is asked, and leaves an inaccurate audit event. Restoring the printed output later does not undo the append.
- Evidence: design.md:36 says to record the review when no printed round is available. team-config/agent/skills/review-work/scripts/gate-convergence.mjs:502–530 counts overlapping prior REJECT events, appends the new event without deduplicating the review, and prints the round only after appending.
- Change: Recover the round from the ledger event for the exact lane, delta and verdict before attempting any write. Record only a review known not to be present; pause if that cannot be established. Test interruption after the append but before the result is observed.
- Verifier: not triaged: the verifier has not returned

#### 7. CHECK 4 — D4: the progress record cannot recover the simplification lifecycle

- Area: CHECK 4 — D4: the progress record cannot recover the simplification lifecycle
- Defect: A simplification is recorded as `simplified` and both counters reset before the edit occurs. If an ordinary interruption happens between that commit and the edit, resume cannot tell an unfinished attempt from a completed one. It can resume ordinary fixing on a fresh count without ever attempting the promised simplification. The inverse reset after an owner answer also has no durable event to distinguish it from the previous pause.
- Evidence: design.md:59–63 gives one pre-edit record and resets again after an owner answer. team-config/agent/skills/goal-roadmap/SKILL.md:39–44 makes committed progress lines the resume source. specs/goal-run-authoring/spec.md:33–39 and tasks.md:8–9 stop lim-first at the first edit and seed lim-number after a simplification; neither crosses the interruption or proves that the recorded attempt was completed.
- Change: Define durable attempt, completion and owner-reset transitions with unambiguous counter anchors. On resume use those transitions to finish the same authorized attempt or pause, rather than silently granting a new budget. Prove interruption after recording, recovery, and a rejected simplification followed by the required stop.
- Verifier: not triaged: the verifier has not returned

#### 8. Merge gate — Mandatory class and Depth

- Area: Merge gate — Mandatory class and Depth
- Defect: Dropping parked asks removes the original interleaving, but the delta still adds a durable workflow state and changes which turns can continue automatically. A rejected gate can now stay active under a live permission, or pause based on a recorded simplification from an earlier turn. Standard F2 omits the required second lane for this delivered state-machine change.
- Evidence: gate.md:3–6 still declares none/standard and says when a goal is active or paused does not change. design.md:59–63 and specs/goal-run-authoring/spec.md:27 give the new simplified, reset and pause transitions. packages/coding-agent/src/goals/host-controller.ts:918–965 gates continuation on active status at scheduling and admission. openspec/config.yaml:9–12 and openspec/schemas/omp-gated/schema.yaml:304–306 require risky review for concurrency/state-machine changes.
- Change: Classify the change as concurrency-state / risky. Size F1 and F2 accordingly, with scenario evidence for the changed authorization, pause and recovery transitions. Keep the classification independent of the QA provider connection.
- Verifier: not triaged: the verifier has not returned

## Residuals

### GrlPlan1 (round 1)

#### 7. PROCESS 3 — plan scope: independently shippable changes are bundled

- Area: PROCESS 3 — plan scope: independently shippable changes are bundled
- Defect: The absence/ask workflow, loop stopping policy, and area gating are three independently testable mechanisms. The work-without-merge limit can ship while asks still pause immediately; bounded absence can ship with existing per-slice merges; area proof binding does not require either. Bundling them now makes the goal-run stop fixes wait on the unresolved area gate design.
- Evidence: `proposal.md:14–22` lists the independent behaviors; `design.md:32–71` assigns separate decisions to them. The owner’s decision to include all four points now at `design.md:71` does not identify a shared contract or cutover that prevents separation. `openspec/schemas/omp-gated/schema.yaml:200–203` requires the cut or that justification.
- Change: Give the independently shippable mechanisms separate plans and gates, or document the concrete shared contract that makes separate rollout impossible. In particular, do not make the stop and owner-answer fixes depend on an area mechanism that the current gate cannot execute.
- Verifier: confirmed, blocking false, protected false: Proposal lines 14–22 and D3–D5 describe three separately testable mechanisms. D5's decision to ship all four points now supplies no shared contract or cutover as required by schema.yaml:200–203. The scope-process defect is real, but the stated consequence is delayed independent shipping; the bundle itself does not establish a separate user-visible failure or protected-asset path.

## Notes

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
