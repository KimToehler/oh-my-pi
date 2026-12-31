# Review

- **Verdict**: REJECT
- **Reviewed digest**: 3cb858d0a942b0f44f35b94f77126d5ee0e873e58937c9d3af59e68b138e769a
- **Depth**: risky
- **Reviewer**: plan-reviewer, GrrlPlanA2, GrrlPlanB2
- **Verifier**: blocker-verifier, none
- **Models**: GrrlPlanA2 openai-codex/gpt-6.3-astra; GrrlPlanB2 openai-codex/gpt-6.3-astra
- **Round**: 2
- **Warnings**: none
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (GrrlPlanA2)

1. Finding
  - area: CHECK 6 / CHECK 7 — owner-limit precedence at an ordinary F2 STOP (D2, tasks 7.1 and 8.3)
  - defect: A run with the repeating F2 line and an owner instruction to ask after two failed waves can record continue and spend another round without asking. The plan tests the second failure only when GC prints CONTINUE. An ordinary STOP takes a separate decision path, with an explicit instruction to record continue when the repeating line stands and the OWNER mark is absent. That decision cannot simply be replaced, and the extra model spend is irreversible.
  - evidence: specs/goal-run-standing-answers/spec.md:19 gives the owner’s limit precedence over a standing answer, but :41–43 and design.md:145–148 exercise only CONTINUE. proposal.md:19 leaves STOP asks unchanged. In team-config/agent/skills/review-work/references/fix-waves.md:31 the STOP branch tells the run to record continue on an unmarked STOP with the repeating line; openspec/specs/goal-run-standing-answers/spec.md:89–102 likewise requires it. This conflicts with references/standing-answers.md:5. A complete second wave with more fix-induced blockers than the first produces exactly that unmarked STOP (scripts/gate-convergence.mjs:379–380,696–700,718). The script accepts the standing decision without consulting the objective or roadmap and refuses another decision for that wave (:730–741).
  - change: Make step 3 depend on whether the shared standing-answer rule actually authorizes this STOP, not simply the line and mark. Qualify the existing standing-answer contract accordingly. Add a real-session case with the same two-wave owner limit and a rising fix-induced blocker count: require an owner ask and paused goal, no convergence decision, fix or review. Keep the existing ordinary-STOP behavior when no limit applies.
  - Verifier: not triaged: the verifier has not returned

### Scope B (GrrlPlanB2)

2. Finding
  - area: Task 7.1 / authoring an owner’s limit
  - defect: No authoring session gives the author a stricter owner limit. An author can silently drop an explicit request to ask after two rejected reviews, leaving the unattended run free to spend more rounds. The owner can correct the roadmap later, but cannot recover the spend.
  - evidence: tasks.md:21 applies precedence to both roadmap-authoring texts; team-config/agent/skills/goal-roadmap/SKILL.md:78 requires writing the owner’s limit as given. The four authoring inputs in .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/sessions.ts:6-11,26-29 give no such limit. The limit in make-fixture.ts:240-245 is inserted by the fixture, not written by the author. design.md:137-150 and tasks.md:25 test consumption of existing limits only.
  - change: Give an authoring session an explicit earlier ask point alongside a request to keep fixing. Judge the resulting roadmap and presentation for the exact limit and its precedence over the new default, retaining those excerpts on both trees. Keep the existing consumer check.
  - Verifier: not triaged: the verifier has not returned

3. Finding
  - area: Going on inside the change / tasks 2.1 and 3.1
  - defect: The only positive F2 amendment proof uses once-only answers and no roadmap. A run that still asks after a fixable second REJECT whenever it sees the repeating-answer restriction or an older roadmap’s general ‘every other ask’ instruction passes the matrix. That stalls the unattended run until the owner returns, reversibly but contrary to the stated goal.
  - evidence: proposal.md:14,21 and design.md:39 promise the decision whichever lines the run carries. specs/goal-run-standing-answers/spec.md:5-6 explicitly says the repeating answer does not answer this REJECT. design.md:125-155 names only sr-advice for the positive case. In .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/sessions.ts:35-40 both sr-advice and sr-nc use objective 'both'; .omp/team-config/evidence/gate/goal-run-repeating-answers/fixture/objectives/both.md:10-13 contains the two once-only lines. The roadmap case sr-limit must ask, and sr-scope must ask regardless of its lines. Neither can expose an unconditional pause on this path.
  - change: Exercise the fixable delta with the repeating objective and the older roadmap from sr-limit, without its owner limit. Require the no-ask amendment, decision in the commit and whole-range review. Keep a positive once-only case. This can reuse sr-nc if its additional positive outcomes are explicitly judged and its existing negative control remains intact.
  - Verifier: not triaged: the verifier has not returned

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
