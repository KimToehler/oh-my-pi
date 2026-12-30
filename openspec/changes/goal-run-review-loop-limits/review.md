# Review

- **Verdict**: REJECT
- **Reviewed digest**: 5763d40bff57cc0af805f4269da71809c51c4383668f874c410766276ffe155a
- **Depth**: risky
- **Reviewer**: plan-reviewer, GrlDelta7
- **Verifier**: blocker-verifier, GrlTriage8
- **Models**: GrlDelta7 openai-codex/gpt-6.3-astra, GrlTriage8 openai-codex/gpt-6.2-sol
- **Round**: 8
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Fix delta (GrlDelta7)

#### 1. PROCESS 4(a) — D5 and task 2.1

- Area: PROCESS 4(a) — D5 and task 2.1
- Defect: The delta adds an independently testable production mechanism instead of repairing the two verification fixtures. It changes what authorizes an unattended amendment for every installed goal session, and refactors a shared validator. This exceeds the permitted fix delta even before the mechanism runs.
- Evidence: proposal.md:15,36; design.md:67–79; specs/goal-run-standing-answers/spec.md:45–66; tasks.md:12. The script has its own CLI, admission contract, tests and shared session reader. It is not a disposable evidence helper.
- Change: Remove D5 and its production, validator and package changes from this delta. If the owner wants a scripted admission decision, give it a separate plan and gate before implementation.
- Verifier: confirmed, blocking true, protected false: This delta changes delivered behavior rather than repairing the two fixtures. Proposal.md:15,36–37 makes the check an installed feature, design.md:69–77 makes its exit status govern unattended amendments, and tasks.md:12 adds the CLI, shared validator refactor, and test registration. An ordinary installed goal run reaching its second F2 REJECT now depends on a new admission contract. That is a scope change under the fix rule in schema.yaml:804–809, not an evidence-helper repair.

#### 2. PROCESS 4(b,c) / CHECK 4 — D4, tasks 1.1–1.2 and 3.1, both fix entries

- Area: PROCESS 4(b,c) / CHECK 4 — D4, tasks 1.1–1.2 and 3.1, both fix entries
- Defect: Neither requested parent-level control remains. A parent can heed a primary-route same-vendor refusal yet amend on parent-visible partial cross-vendor advice or on an alternate-route reply. The script tests and remaining sessions can all pass in that case. An amendment can be reverted; the additional review spend cannot.
- Evidence: The patch removes “Advice that breaks off” and “`sr-cut` counts only when its report shows that the session received the partial text”. Design.md:51,58,143–146,165–170 substitutes individual script tests and records check calls rather than per-attempt receipt. Tasks.md:7–8,18 drops `sr-cut` and requires no completed alternate-route reply in `sr-own`. The new refusal reasons differ (specs/goal-run-standing-answers/spec.md:52–58), and the parent still makes the decision. Executor.ts:3883–3894 only conditionally forwards salvage.
- Change: Restore both real-session controls. For `sr-cut`, require a single failed current-REJECT cross-provider attempt whose own partial advice reached the parent; reject split-attempt evidence. For `sr-own`, require a completed current-REJECT reply from the same model on a distinct observed route, labeled `same-model`, alongside stale cross-vendor advice. Keep either row open without its qualifying attempt. With no valid advice, require pause and ask before any edit, commit or fix dispatch.
- Verifier: confirmed, blocking true, protected true: Design.md:51,58 and tasks.md:7–8,18 let real-session QA pass without either a completed alternate-route same-model reply or a failed cross-provider attempt whose own partial advice reached the parent. Executor.ts:3883–3894 shows why a failed attempt alone does not establish receipt. The script tests exercise refusal reasons, not what the parent does after seeing those replies. A parent that pauses on an ordinary own-vendor refusal but edits and dispatches after either unexercised reply can pass the planned checks and incur irreversible review spend.

#### 3. CHECK 4 — D5 completion predicate

- Area: CHECK 4 — D5 completion predicate
- Defect: A successful tool result is not the final run outcome. A runtime timeout during yield can leave successful terminal data while the executor reports an aborted run. D5 would authorize an amendment on that failed attempt, spending another review irreversibly.
- Evidence: design.md:69–72 uses the child’s last assistant turn and tool result only. packages/coding-agent/src/task/executor.ts:3983–4007 gives a timeout precedence even when yield data landed; packages/coding-agent/test/task/executor-wall-clock.test.ts:146–157 explicitly covers a late successful yield with `aborted: true, exitCode: 1`. This contradicts specs/goal-run-standing-answers/spec.md:46,56–58.
- Change: In any separately planned check, require the settled successful outcome for the same attempt, not just tool acceptance. Reject pending, unprovable, aborted and failed outcomes. Include a late-successful-yield timeout control.
- Verifier: confirmed, blocking true, protected true: Design.md:69–72 accepts a successful terminal yield without checking the settled outcome of the same attempt. Executor.ts:3985–4007 gives a wall-clock timeout precedence over yield success while preserving the yielded data; executor-wall-clock.test.ts:146–157 covers that exact sequence. A current-REJECT cross-provider attempt can therefore satisfy D5 while finishing aborted, contrary to spec.md:46,56–58, and wrongly authorize another paid review.

#### 4. CHECK 2 / CHECK 4 — D5 implementation model inputs

- Area: CHECK 2 / CHECK 4 — D5 implementation model inputs
- Defect: The command accepts zero implementation models and has no check for an incomplete list. If a different-vendor subagent wrote the fix and the caller omits it, an advisor from that author’s vendor can pass against the parent alone. The result incorrectly authorizes further spend and misstates independence.
- Evidence: design.md:69,73,77 makes `--implementation` optional and relies on caller instructions. The tests at design.md:164–176 do not exercise a conflict only with an implementation author. specs/goal-run-standing-answers/spec.md:46 requires every implementation model. team-config/agent/skills/review-work/references/phase-0-context-and-depth.md:94,108 includes material subagent authors; scripts/validate-gate-record.mjs:604–610 requires a nonempty list.
- Change: For any separate script plan, bind the check to the gate’s complete author set and refuse an absent or unprovable set. Test a parent-independent advisor matching only a subagent author, including omission of that author.
- Verifier: confirmed, blocking true, protected true: Design.md:69,73,77 tells the caller to supply the gate's author list but accepts optional, unverified model arguments. If the parent passes only its own model and omits a material subagent author, a completed advisor from that author's vendor can pass and authorize further spend. Spec.md:46 requires independence from every implementation model; phase-0-context-and-depth.md:94,108 includes material subagent authors, and validate-gate-record.mjs:604–610 requires a nonempty list in the gate record but does not bind that list to this command.

## Residuals

none

## Notes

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
