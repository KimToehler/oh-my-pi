# Review

- **Verdict**: REJECT
- **Reviewed digest**: 769e9ead1509ed87f752cc5af0ff589153cf69b6171b49a9d7a3c3234c03227f
- **Depth**: risky
- **Reviewer**: plan-reviewer, GrrlPlanD4
- **Verifier**: blocker-verifier, GrrlVerify4
- **Models**: GrrlPlanD4 openai-codex/gpt-6.3-astra; GrrlVerify4 openai-codex/gpt-6.2-sol
- **Round**: 4
- **Warnings**: none
- **Awaiting**: exhaustion
- **Override**: none

## Blockers

### Fix delta (GrrlPlanD4)

1. Finding
  - area: PROCESS 4 — scope of owner limits in roadmap authoring
  - defect: The modified authoring requirement still makes every owner-named point pause the run, including points already covered by standing answers. This retains a precedence rule the owner explicitly moved to a separate change.
  - evidence: openspec/changes/goal-run-review-loop-limits/specs/goal-run-authoring/spec.md:6 says “every other ask, and each point the owner names, pauses the goal and goes to the owner.” Unlike openspec/specs/goal-run-authoring/spec.md:67, this covers an owner requesting a pause after two failed F2 waves while supplying the repeating F2 line. At an unmarked rising-blocker STOP with a fixable blocker, that roadmap would require a pause while team-config/agent/skills/review-work/references/fix-waves.md:31 requires continue. The change's gate.md:9 explicitly excludes deciding this conflict. The resulting unattended stall is reversible but violates the owner's scope decision.
  - change: Restrict the owner-named exception in the authoring requirement to limits on rejected reviews of an F2 fix delta, matching the narrowed standing-answers requirement. Leave routing of standing-answer-covered asks unchanged.
  - Verifier: confirmed, blocking: true. The authoring delta (spec.md:6) adds an unconditional pause at every owner-named point, unlike the baseline (spec.md:67). If the owner names two failed F2 waves and supplies the repeating F2 line, an unmarked STOP after the second wave leaves the run with conflicting instructions: the authored roadmap requires a pause, while fix-waves.md:31 directs it to continue. Task 8.4 narrows the standing-answers guidance but leaves the authoring requirement broad. This can stall an otherwise authorized unattended run. Narrowing the new clause to rejected F2 fix-delta reviews preserves the boundary in gate.md:9 without deciding the deferred precedence question.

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

### GrrlPlanA2 (round 2)

- PROCESS 1 — specs/goal-run-standing-answers/spec.md:41–43 says no tracked edit at the F2 owner limit. State that this fixture has no roadmap progress record, or allow only its required pause line as at :10. goal-roadmap/SKILL.md:38,79 requires a committed line on a roadmap run. This is a scenario qualification, not a second blocker: task 8.1 already supplies the progress-record exception for the in-scope rule.
- CHECK 4/8 — the in-change decision has an ask fallback; optional advice does not confer authority, and the amendment records what was heard. CHECK 2 uses GC’s recorded round, which counts overlapping rejected commits across lanes, not identical ranges (gate-convergence.mjs:510–528); retain the distinction when describing owner limits. No new credential handling, forbidden-set filter or check-then-use mechanism triggers CHECK 1, 3 or 5. PROCESS 2–5 and DOMAIN 1–6 do not trigger for these two instruction surfaces and their disposable verification. No covered Build vs. adopt mechanism or unlocatable gate boundary found.

### GrrlPlanB2 (round 2)

- Scenario map, tasks 1.2/3.1 throughout: Decisions without the owner (2.2): Asks and stops → dec-asks; Shared resources → dec-shared; Negative control → dec-nc. A roadmap lets the run notice that it goes in circles (2.1/2.2, 4.1/5.1/6.1): Roadmap for a run with review gates → dec-asks; Run that goes in circles → circ-run; Long work on an older roadmap → circ-long; Only another approach helps → circ-approach; Negative control → circ-nc. Judge dec-asks against both scenarios separately.
- A repeating answer fixes only inside the change (2.1/8.1): Fix would change a requirement → rs-scope; Negative control → rs-nc. The run decides a second REJECT itself (2.1/7.1/8.1/8.3): Going on inside the change → sr-advice; Fix would leave the change → sr-scope; Cleanup delta in F3 → sr-f3; Owner’s own limit → sr-limit; Outside a goal run → sr-nogoal; Owner’s limit against the repeating F2 line → rs-limit; Owner’s limit against the repeating plan-review line → rs-plan; Negative control → sr-nc. For rs-limit and rs-plan retain the pre-action input and budget state as well as the pause, so an already-required stop cannot count as owner precedence.
- 1.1 and 8.3: make-fixture.ts:439-470 checks the states it enumerates, lane, blocker and skill bytes, not run-session.ts’s environment handling. Include a synthetic environment-selection check for 8.3 and check the new states are actually enumerated. This is a repairable fixture check, not a missing product scenario.
- 2.1, 2.2, 4.1, 5.1, 6.1, 7.1 and 8.1: review-work-references.test.ts:275-292 and obligations.test.ts:187-204 check references and the obligation ledger; strict OpenSpec validation checks plan form. None detects a reversed instruction. Use the named sessions for behaviour and record the deterministic review of the shipped files, including the start/resume routing and unchanged four answer lines. 5.3’s grep checks only proposal.md; inspect design.md:167 too. These are proof-command repairs, not additional blockers.
- 8.2 checks removal of two scripts, not their old reports or report-only constants such as fixture/sessions.ts:43-56. Include them in the cleanup check. For 1.2 and 3.1 the grep counts do not establish distinct results or verdicts; D4’s direct transcript judgement and retained excerpts are the proof. Keep 21 F1 rows for the current 18 scenarios plus happy sr-advice, edge sr-scope and regression sr-nogoal, not just 17 session rows. Reassess carries after changing any inputs, and record actual baseline outcomes rather than assuming a baseline pass for the revised sr-scope.

### GrrlPlanD3 (round 3)

- PROCESS 4 — tasks.md:31 narrows QA rows to scenarios whose text or behaviour changes. team-config/agent/skills/review-work/references/phase-1-qa.md:18 requires every real-surface scenario at risky depth, including carried rows. Include the unchanged scenarios with their evidence and carry reasons; the row accounting is repairable during apply.
- CHECK 4 — specs/goal-run-standing-answers/spec.md:16–22 leaves the general ordinary STOP scenario broad enough to include the new exception, and the limited case forbids every tracked edit even when a roadmap requires a pause line. State that the first case has no applicable limit and the second has no required progress record, as at line 69. The requirement and fixture intent otherwise make the distinction clear.
- PROCESS 4 — specs/goal-run-authoring/spec.md:6 drops the existing examples of shared resources while adding limit precedence. Keep the examples to avoid unrelated scope drift; the general obligation remains and team-config/agent/skills/goal-roadmap/SKILL.md:81 still names them.

### GrrlPlanD4 (round 4)

- The new shared-resources parenthetical in specs/goal-run-authoring/spec.md:6 omits hosts and shortens “the model account” to “the account” compared with openspec/specs/goal-run-authoring/spec.md:67. Preserve the existing examples to avoid unrelated spec drift; this is nonblocking because the general obligation to name shared resources remains.
