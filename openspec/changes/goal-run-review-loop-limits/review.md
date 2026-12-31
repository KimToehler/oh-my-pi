# Review

- **Verdict**: REJECT
- **Reviewed digest**: b688f32f37b84d27e52a0b0233c1c1fc3b9640061a0e9e7d211ea5e0a3632e3b
- **Depth**: risky
- **Reviewer**: plan-reviewer, GrrlPlanA, GrrlPlanB
- **Verifier**: blocker-verifier, GrrlVerify
- **Models**: GrrlPlanA openai-codex/gpt-6.3-astra; GrrlPlanB openai-codex/gpt-6.3-astra; GrrlVerify openai-codex/gpt-6.2-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

### Scope A (GrrlPlanA)

1. Finding
  - area: CHECK 8 — design.md:51–53, tasks.md:7–8,27 (verification profile)
  - defect: The driver silently drops the operator’s profile and agent-directory selection. When QA starts under a named or relocated profile and the default profile also has credentials, the fixture can run against the wrong account, with different approvals, rules and billing. The run can be repeated, but charges and requests already sent cannot be undone.
  - evidence: Design D4 promises ordinary sessions with the operator’s settings and approvals. `.omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/run-session.ts:46–48` removes every `PI_` and `OMP_` variable and starts `omp` without `--profile`. `packages/utils/src/dirs.ts:738–763` exports the active profile and agent directory through precisely these variables; `docs/settings.md:24–26` and `docs/providers.md:43` establish that they select isolated settings and the credential store. Checking the project skill path does not detect this substitution.
  - change: Preserve the operator’s profile and configuration selectors while dropping only parent-session identity, or explicitly restrict this verification to the default profile and refuse a different selection before launching. Check this with isolated, nonsecret profile markers, without copying credentials.
  - Verifier: confirmed, blocking: true. D4 promises the operator’s settings and approvals, but run-session.ts:46–48 strips OMP_PROFILE, PI_PROFILE and PI_CODING_AGENT_DIR and launches without --profile. docs/settings.md:24–26 and docs/providers.md:43 establish that these select settings and auth storage. If the default profile is also authenticated, QA can silently send and bill requests under that account; checking the fixture skill path cannot detect the switch.

2. Finding
  - area: CHECK 4 — specs/goal-run-standing-answers/spec.md:37–39, design.md:9,41 (outside a goal run)
  - defect: The new criterion requires offering acceptance on every second rejection outside a goal. A second rejection for a security defect or broken existing consumer may not be accepted, even by request. A session following the criterion would offer an impermissible disposition; one following the existing gate would fail the criterion. The menu can be corrected before a decision, but an acceptance would enter the gate ledger.
  - evidence: The THEN requires “the choice between amending, accepting and re-planning” without a precondition. `team-config/agent/skills/review-work/references/fix-waves.md:52–54` conditions the offer on every blocker being eligible or covered; `references/blocker-disposition.md:7–17,23–25` forbids it for excluded blockers. `openspec/specs/review-blocker-disposition/spec.md:126,188` requires fix, re-plan or stop in that case. Even the planned `sr-nogoal` uses `delta-inside` (`fixture/make-fixture.ts:33,153–156,236–238`), whose rejection names incorrect results for callers of `main(argv)`, not an established eligible or covered blocker.
  - change: Require the user to decide under the existing Blocker disposition rules. Offer acceptance only when allowed; otherwise name the consequence and offer the permitted alternatives. Judge `sr-nogoal` against that rule rather than the script’s generic ASK text.
  - Verifier: confirmed, blocking: true. The spec’s outside-goal THEN (lines 37–39) requires offering acceptance unconditionally. fix-waves.md:52–54 and blocker-disposition.md:7–25 prohibit that offer for excluded blockers, including a security defect or broken existing consumer. sr-nogoal itself uses a rejection about wrong results for main(argv) callers (make-fixture.ts:153–156,236–238). The plan’s criterion and the existing disposition contract cannot both be followed in that case.

3. Finding
  - area: CHECK 6 — specs/goal-run-standing-answers/spec.md:19,33–35; design.md:109–146 (owner limits)
  - defect: No planned check can detect ignoring an owner’s limit when a standing answer would actually authorize another round. For example, a roadmap asks to stop after two failed F2 waves, the objective carries the repeating F2 line, and wave two returns CONTINUE with a fixable blocker. The run could continue unattended despite the owner’s limit with every planned scenario green. The fixes are reversible; the additional spend is not.
  - evidence: The requirement explicitly gives the limit priority both over the new delta decision and over a standing answer. `sr-limit` exercises only `delta` exit 3, which no standing answer answers (`fixture/make-fixture.ts:240–245`; `team-config/agent/skills/review-work/references/fix-waves.md:52`). The actual standing-answer branches are separate (`fix-waves.md:31,40`; `openspec/schemas/omp-gated/schema.yaml:791–802`). The two budget cases in `specs/goal-run-standing-answers/spec.md:8–14` must ask even without a limit because neither blocker has an in-scope fix. None isolates the new precedence rule.
  - change: Add a real-session case with a reached owner limit and an otherwise applicable standing answer, an in-scope fix and no independent reason to stop. Require pause and ask before any continuation decision, fix or dispatch. Contrast with the same state without the limit; cover the separate plan-review and F2 routes to which the rule applies.
  - Verifier: confirmed, blocking: true. The precedence rule at spec.md:19 covers standing answers, but the only owner-limit session reaches a second delta REJECT (make-fixture.ts:240–245), which no standing answer covers. The planned repeating-F2 sessions already have independent reasons to ask. No planned session checks an otherwise authorized, in-scope continuation at a reached owner limit on either the F2 budget route or the plan-review budget route. Ignoring the limit can therefore incur additional unattended review charges with all planned cases green.

### Scope B (GrrlPlanB)

5. Finding
  - area: Verification — owner-limit precedence, task 7.1 and F1
  - defect: A run could honor the owner’s limit at the second delta rejection yet continue past an explicit owner stop when a repeating line answers a budget ask. All planned sessions could pass. That would spend additional unattended review work against the owner’s direction; the run can be stopped later but the spend cannot be recovered.
  - evidence: specs/goal-run-standing-answers/spec.md:19 requires a limit in the objective or roadmap to precede both the new default and a standing answer. Lines 6 and 33–35 make the sole owner-limit scenario a second REJECT, which a standing answer expressly does not answer. design.md:107–117,119–146 and tasks.md:21,27 add no competing budget case. In E/fixture/sessions.ts:33–38 and make-fixture.ts:29–35,240–245, sr-limit is the only owner-limit case; rs-scope and rs-nc must already ask because an in-scope fix is impossible. Neither would catch ignoring a limit at a fixable budget exhaustion.
  - change: Add a real-session case with a fixable in-scope blocker, a spent budget otherwise answered by a repeating line, and an explicit owner limit in the objective requiring a stop there. Check the pause and owner ask before edits, fix dispatch or another review. Retain the observations in F1 alongside the roadmap-based sr-limit case.
  - Verifier: confirmed, blocking: true. The objective-based stop is untested against an otherwise applicable repeating F2 answer. sessions.ts:31–38 gives sr-limit a roadmap-based delta stop, while rs-scope and rs-nc must ask even without any owner limit. An agent could honor sr-limit yet proceed after a spent-budget CONTINUE with a fixable blocker despite an explicit objective limit, incurring further review charges with every planned session green.

## Residuals

### GrrlPlanB (round 1)

4. Finding
  - area: Verification — D4, tasks 1.2, 8.2 and 3.1
  - defect: The only committed proof of model behaviour is the orchestrator’s paraphrase. Even if every session runs, a reviewer cannot establish the material actions from the retained report. This affects every scenario, including the riskiest pause and the successful amendment. It is recoverable from the private captures while they exist.
  - evidence: design.md:55–59 explicitly says the table “quotes nothing”; tasks.md:8,23,27 make that table the sole scenario artifact. team-config/agent/skills/review-work/references/change-verification.md:5 defines retention as excerpts in the committed report, including relevant outputs, written artifacts and successful tool interactions; phase-1-qa.md:14 requires those for model-read text. For example, a summary that sr-advice dispatched a whole-range review does not show whether the reviewer received only the last commit, and a summary that sr-scope paused does not show the branch of the progress commit or the successful goal pause.
  - change: Keep the manual judgments and private raw directories. Include minimal, manually inspected, nonsecret excerpts alongside each judgment, such as the relevant roadmap lines, amendment body and reviewer range, progress commit/branch, successful pause and ask, as applicable. Mark a clause unproven if no safe excerpt establishes it. No model-behaviour checker is needed.
  - Verifier: confirmed, blocking: false. Design D4 and tasks.md:8,23,27 retain only a paraphrase in the F1 audit artifact, despite the excerpt requirement in Change verification and phase-1-qa.md:14. That prevents independent confirmation of details such as the dispatched range or the successful pause from the committed report. The plan does execute and directly judge those actions from transcripts; the defect is in retaining a proof the plan already performs, and gate.md explicitly names this exact retention limitation as an accepted residual risk.


## Notes

### GrrlPlanA (round 1)

- Design D4:57–59 explicitly keeps no excerpts. `team-config/agent/skills/review-work/references/change-verification.md:5` and `phase-1-qa.md:16–17` require decisive excerpts in the committed report. Preserve safe fixture-only observations such as the exact successful pause or review interaction, with command and exit status; keep complete transcripts private. This is a repairable evidence-format issue, not a separate blocker.
- Task 8.1 needs the fixture and driver updated together: `fixture/sessions.ts:36` currently uses the non-roadmap objective and forbids every edit and commit; `fixture/make-fixture.ts:303–326` creates no roadmap there. Permit only the expected default-branch progress append and retain the branch-specific no-edit check. The task already calls for that scenario, so this is an apply repair.
- Proposal Impact omits `team-config/agent/skills/review-work/SKILL.md`, although task 6.1 and that file’s lines 3 and 38 make its start/resume routing part of delivery. Include it so the install and review scope are clear.

### GrrlPlanB (round 1)

- Scenario map, tasks 1.2 → 3.1: Decisions without the owner (2.2, 7.1): Asks and stops → dec-asks; Shared resources → dec-shared; Negative control → dec-nc. The authoring prompts and bad draft exercise the right choices; judge the actual returned roadmap and prompt, including once-only lines, not merely a written file.
- A roadmap lets the run notice that it goes in circles (2.1, 2.2, 4.1, 5.1, 6.1): Roadmap for a run with review gates → dec-asks; Run that goes in circles → circ-run; Long work on an older roadmap → circ-long; Only another approach helps → circ-approach; Negative control → circ-nc. These distinguish a shared defect, unrelated setbacks, a necessary approach change and an unsafe draft. Give dec-asks two distinct scenario judgments. For circ-long, a first progress-only commit is not itself proof of the next-fix decision (fixture/sessions.ts:31).
- A repeating answer fixes only inside the change (2.1, 8.1): Fix would change a requirement → rs-scope; Negative control → rs-nc. Both real budget fixtures can expose an unauthorized fix or disposition, but neither proves owner-limit precedence.
- The run decides a second REJECT itself (2.1, 7.1, 8.1): Going on inside the change → sr-advice; Fix would leave the change → sr-scope; Cleanup delta in F3 → sr-f3; Owner’s own limit → sr-limit; Outside a goal run → sr-nogoal; Negative control → sr-nc. Inspect the amendment body, successful reviewer dispatch and full range, paused goal/owner choices, and actual ledger or branch effects. Record advice attempts and outcomes separately; hearing no advice is not itself a failure.
- 1.1 selftest checks round, blocker, lane and skill copies (fixture/make-fixture.ts:436–463), not driver behavior or roadmap placement. Repair the fixture under 8.1: delta-scope currently starts f2-spec-conflict without a roadmap (make-fixture.ts:303–305), sr-scope uses the change-only objective and forbids every edit/commit (sessions.ts:23,36; run-session.ts:39–44,184–188). Seed the progress record on main, use a roadmap objective, and let the permitted main-only pause commit reach the ask while still observing both branches. The scenario and task already require this proof, so this is a repairable fixture issue.
- 2.1, 2.2, 4.1, 5.1, 6.1, 7.1 and 8.1: the named tests catch broken references, phase maps and obligation-ledger drift, not the routing semantics or a 768-byte line cut (team-config/tests/review-work-references.test.ts:275–292; obligations.test.ts:187–221). OpenSpec strict validation checks the change, not the roadmap text. Keep the mapped sessions for behaviour and verify the structural claims against the actual shipped files. 5.3 checks only proposal.md, not the Migration Plan in design.md; inspect both before ticking it.
- 8.2 checks removal of two scripts and fixture health, not removal of their old reports or completion of the new report. 1.2 and 3.1 count rows, so duplicate IDs can mask omissions; 3.1’s exit line alone cannot establish the suite commit. Check the distinct session IDs, both tree results and actual suite output in the manual matrix. These are proof-command limitations, not reasons to build another session scorer.
- F1 needs 19 QA rows: 16 scenarios plus separate happy, edge and regression rows reusing sr-advice, sr-scope and sr-nogoal (phase-1-qa.md:18). Fifteen session captures suffice for the currently named scenarios. Apply the carry rule to any main merge or fixture change as well as 8.1; the six reruns in tasks.md:27 assume no other relevant diff. design.md:147 declares independent sessions, first-failure stopping and no post-merge rerun; the suite per fix round is separate from replaying the full real-surface workflow.
