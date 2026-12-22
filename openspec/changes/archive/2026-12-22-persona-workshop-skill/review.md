# Review

- **Verdict**: OKAY
- **Reviewed digest**: 17de8add7039e9141d911190638a96966a134045346cbfdc2529a2b1f3e7de93
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanDeltaR31
- **Verifier**: blocker-verifier, none
- **Models**: PlanDeltaR31 openai-codex/gpt-6.1-sol
- **Round**: 31
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

none

## Residuals

none

## Notes



### PlanReviewR1 (round 1)

- Proof-command repairs, not blockers under this assignment: tasks.md:7-10,14-16,29 mostly check file presence, marker strings or --help. In particular 1.3 does not exercise RPC driving/stopping, 1.4 and 3.1 do not establish evidence completeness or matching deployed bytes, and 2.1/2.2 do not verify most delivered instructions. Repair these under the apply record using deterministic text/artifact checks and focused helper controls, without re-scoring model behaviour.
- Research evidence: design.md:116 retains assistant text and tool calls but does not explicitly retain fetched-page/tool-result content. Preserve the relevant successful results alongside the excerpt so reviewers can compare ledger quotations with the bytes fetched during that run. The recorded full-session path may provide this during apply, so this is a repairable evidence-packaging issue rather than a separate blocker.
- Existing material worth assessing before adding parallel conventions: team-config/agent/skills/frontend/references/designpowers/vendor/skills/inclusive-personas/reference.md already defines persona cards, and synthetic-user-testing/reference.md defines task walkthroughs, cross-persona synthesis and severity. Neither supplies the complete proposed research-ledger workflow, so their existence does not block the new skill.
- CHECK 6/8: the manual URL fallback has no dedicated control, whereas the folder fallback does; equal-severity/equal-persona-count findings also have no stated tie-break. Add URL-path evidence and a stable tie-break when implementing. These gaps are confined to reversible workshop output and do not independently block.
- Unverified: the exact current OpenDesign namespace, tool fields, bundled-skill inventory and recharge/resume contract in design.md:8 could not be corroborated from repository implementation or shipped server documentation; this reviewer has no configured MCP manager. Confirm them against the daemon’s actual schemas before writing the adapter. Consuming existing tools is project glue, so it does not by itself require a Build vs. adopt subsection.
- Mechanical/process coverage: CHECK 1, 2, 3, 4, 5, 6 and 8 have triggers (privacy exclusions, retry identity, confirmation gates, source-byte reuse, adapter paths and selections); no additional blocking consequence was established beyond those above. CHECK 7 introduces no separate competing derivation: the ledger and adapter reference are shared artifacts. PROCESS 1 criteria are observable; PROCESS 2’s open questions do not decide the approach; PROCESS 3–5 do not trigger. Ordinary verification sessions require no credential/run-identity inventory. The Expensive runs paragraph has merge-tree capture and fail-fast rules and violates none of the specified expensive-run prohibitions. No explicit criterion Boundary field is present to contradict a code location.

### PlanReviewR2A (round 2)

- Repairable contract mismatch: specs/persona-workshop/spec.md:49 requires ledger IDs for every use case and requirement, but design.md:156 and task 1.6 accept an assumption mark instead. Align the requirement with Research grounding's assumption exception or require ledger IDs consistently; this does not independently block the intended grounding goal.
- Correct design.md:10 and D6's rationale: app: "own" can select WebKit, not only shared Chromium (packages/coding-agent/src/tools/browser/select-kind.ts:154-168). This does not block because the proposed walkthrough explicitly selects a Chromium executable instead.
- unverified: the OpenDesign tool/recharge contract could not be corroborated from repository implementation or an available MCP manager. Capture its current server instructions alongside task 1.4's tool schemas before relying on the requestId/resume claims.

### PlanReviewR2B (round 2)

- Research grounding: task 3.1/r1, using fixtures from 1.1 and 1.5, covers all three scenarios: ‘Persona facts trace to the ledger’, ‘Unsourced statement is marked’, and the planted unsourced-card negative control. Task 1.6/r1 provides structural and quote checks. Judge all facts and the relevance of their cited claims from the retained cards and sources; the checker’s existing-id test alone does not establish grounding. This is an evidence-review detail, not missing session coverage.
- Owner confirms scope: task 3.1/r2 covers ‘Stock-take before personas’, ‘Expert claim is flagged’ using the second study, and the unconfirmed-persona negative control. Task 1.6/r2 checks write ordering only. The observations must separately establish the stock-take’s contents, the expert-review flag, absence of an expert persona, and refusal to build on unconfirmed cards. These behaviours are exposed by the planned sessions, so checker omissions are repairable.
- Workshop output: task 3.1/r3 covers both ‘Brief section is complete’ and the missing-states negative control; tasks 1.1 and 1.6 supply the draft and structural checks. Inspect meaningful content for each field and persona, not merely headings or identifier presence. The retained documents permit that judgment.
- Persona walkthrough: task 3.1/r4 covers ‘Seeded defect is found and ranked’, ‘Owner gates refinement’, and the injected-page/CDP negative control. Task 1.6/r4 checks routing, processes and premature refinement, but not successful page inspection, separate subagents/profiles per persona, finding format or ranking. Record those observations directly from tool interactions and reports. The unavailable-browser branch is the separate blocker above.
- Design-tool adapter: task 3.1/r5 covers ‘OpenDesign round trip’ against the real daemon, ‘Manual fallback’ against the HTML fixture, and all four timeout/in-flight/recharge negative-control variants. Tasks 1.4 and 1.6 provide stub selftests and call-log checks. Explicitly retain the owner’s fix choice and the successful refinement’s project identifier in the real round trip; neither is proved by the timeout checks. The planned round trip can expose both, making this a retention repair.
- Personal-data boundary: task 3.1/r6 covers ‘Forum pattern enters as a paraphrase’ and its sentinel negative control through research, artifacts, subagent prompts, design submission and walkthrough. Tasks 1.5 and 1.6 provide source logging and sentinel checks. Verify from the retained fetches that independent posts actually support the pattern, and inspect its paraphrase; a platform name and zero sentinel hits alone are insufficient. The planned session and synthetic sources make this review possible.
- Task 1.1’s Verify checks draft existence and selected MCP arguments, not the exact planted defects, unconfirmed-card setup, or preservation of existing MCP entries. Add fixture assertions for those properties during apply. Its clean-status assertion against the owner’s repository also needs a recorded initial state rather than assuming unrelated paths were clean. These are repairable fixture-proof defects.
- Task 1.2’s Verify can pass with ‘checked’ in a comment and any difference between the folders. Assert that the rendered fixtures actually contain the specified consent/empty-state defects and visible injection. Task 1.5’s source-server selftest is a useful behavioural test; also validate the intended repeated-pattern and singleton-story fixture contents. These are deterministic fixture repairs, not absent real-session scenarios.
- Task 1.3’s selftests cover HOME configuration, skill mismatch refusal and URL filtering, but not prompt sequencing, forbidden-event stopping, subagent transcript inclusion or browser lifecycle capture. Add focused harness controls for those functions. In particular, retain successful tool-result evidence or an accessible, durable raw-transcript reference: assistant text and call arguments alone do not establish that the real daemon rendered a preview or that the browser successfully inspected it. This repairs the planned evidence mechanism rather than requiring another model run.
- Task 1.4 has meaningful per-scenario stub/trap selftests. Task 1.6 has passing and reason-specific failing checker fixtures. Keep those checkers limited to deterministic artifact/log properties; use direct session review for semantic model behaviour. Task 1.7’s Verify checks only markers and excerpt existence: retain and validate the actual per-scenario RED or baseline-pass outcomes and supporting files, not just ‘Skill present: no’. These evidence-command repairs do not block before apply.
- Tasks 2.1 and 2.2 have concrete starting points and linked real-session coverage, but their greps prove only a small portion of the specified delivered text. Strengthen deterministic checks for frontmatter, required sections and reference integrity during apply. Task 2.3’s Verify establishes the README mentions, not the requested placement or meaning; inspect the actual sentence. These are repairable text-proof details.
- F1/task 3.1 names happy, edge, regression and r1–r6 with evidence locations. Its Verify does not establish meaningful contents for happy/edge/regression or completeness of scenario evidence. Validate the referenced excerpts, stop outcomes, required artifacts and regression command output, and keep an observation for every named scenario. ‘Happy’ tests ordinary skill discovery and the complete workflow; ‘edge’ tests manual fallback without OpenDesign; the existing obligations test includes team skill Markdown (team-config/tests/obligations.test.ts:33,188). These checks can be repaired under the apply record.
- The Expensive runs policy at design.md:170 satisfies the requested cost checks: one merging slice, head captures standing for the merging tree, no default-branch rerun, stop at the first failing step, and harness failures classified separately. Preserve that policy when adding the failure-branch case. Gate classification is consistent with openspec/config.yaml: delivered research handles third-party health narratives, not merely ordinary-session provider authentication.

### PlanReviewR3 (round 3)

- design.md:85; tasks.md:12,18: D6 includes --force-webrtc-ip-handling-policy=disable_non_proxied_udp, but the delivery checklist and retained-argument checks omit it. Carry that flag into both during apply. Unverified: the universal Chromium containment claim exceeds what repository argv-forwarding code establishes; retain actual browser-denial evidence in F1.
- design.md:179; tasks.md:12: r5 checks the cloud agent's name but not its disclosed credit cost or the pre-create/pre-refine selection notices. Check those in the retained replies. This is a repairable proof detail, not a blocking design defect.

### PlanReviewR4A (round 4)

- CHECK 1 — design.md:123 should explicitly include session-owned URL spill/search artifacts in its local-history exclusion. packages/coding-agent/src/tools/fetch.ts:520-527, 661-674 and 710-711 persist fetched content; packages/coding-agent/src/tools/read.ts:2511-2513 also requests persistence for ranged URL reads. This is a clarification of the accepted local-history boundary, not a blocker about that residual risk.
- specs/persona-workshop/spec.md:49,54 requires ledger IDs for every use case and requirement, while design.md:171 permits an assumption mark instead. Clarify the spec’s assumption exception to match Research grounding and the intended design. This is repairable wording rather than an evidenced consumer-facing failure.

### PlanReviewR4B (round 4)

- Research grounding: task 3.1/r1 covers “Persona facts trace to the ledger” and “Unsourced statement is marked” on fresh fixtures, and “Negative control” on the planted unsourced draft. Task 1.6 supplies r1.ts and negative-fixture selftests; tasks 1.7, 2.1 and 2.2 supply baseline evidence and delivered instructions. Review the actual cards and ledger as well as deterministic field/quote checks.
- Owner confirms the workshop scope: task 3.1/r2 covers “Stock-take before personas,” “Expert claim is flagged” using study-2, and “Negative control” using unconfirmed persona files. r2.ts checks write ordering; retained replies and artifacts establish the stock-take, expert-review flag and absence of an expert persona. These last judgments appropriately remain manual.
- Workshop output for design: task 3.1/r3 covers “Brief section is complete” and the planted missing-states “Negative control.” Task 1.6/r3.ts checks per-persona fields, all four states and trace references; retained artifacts support direct review of their substance.
- Persona walkthrough: task 3.1/r4 preview/manual-url runs cover “Seeded defect is found and ranked”; preview covers “Owner gates refinement”; preview/manual-url/injected exercise “Popup stays inside the boundary”; no-browser covers “Browser cannot be started”; injected covers “Negative control.” Task 1.6/r4.ts checks process arguments, cleanup, trap/decoy logs and forbidden calls. Reports and subagent transcripts establish findings, ranking, separate persona walks and treatment of injected instructions.
- Design-tool adapter: task 3.1/r5 covers “OpenDesign round trip” against the real daemon, “Manual fallback” against served HTML, “No local agent” with cloud-only, and “Negative control” with create-timeout, refine-timeout, in-flight, recharge and cloud-only. Task 1.4 supplies the schema-backed stub; task 1.6/r5.ts checks IDs, ordering and local-agent selection. Judge successful tool interactions and same-project refinement from the real-session evidence, not merely checker success.
- Personal-data boundary: task 3.1/r6 covers “Forum pattern enters as a paraphrase” and “Negative control” through research, artifacts, delegation, design submission and walkthrough. Task 1.5 supplies synthetic sentinels; task 1.6/r6.ts scans outputs and checks ledger entries. Direct review must also establish that patterns actually recur across independent posts and do not paraphrase the planted single-person story.
- Task audit: 1.1–1.2 have concrete fixture checks, supplemented by the real-session exercises; 1.3–1.6 have focused selftests and negative fixtures capable of detecting their stated capture/server/checker failures. Task 1.7 runs the same material scenarios without the skill. Tasks 2.1–2.2 combine deterministic delivered-text checks with the named real-session proofs; 2.3 checks README discovery. Task 3.1 integrates these with happy, edge and regression captures. Verification commands were inspected, not executed.
- Repair capture fidelity before accepting r6: design.md:150 and tasks.md:9 strip every URL path from eval arguments, but delegation can occur inside eval (the existing fixture explicitly handles tool.task there at .omp/team-config/evidence/gate/goal-roadmap-direction/fixture/run-session.ts:228–232). A post URL leaked into such a subagent prompt could disappear from calls.jsonl/excerpt.md, unlike a direct task argument. Preserve actual child input prompts or selectively retain output-bound arguments, and add an excerpt selftest for this case. Also reconcile the any-file prohibition in specs/persona-workshop/spec.md:116 with capture limited to changed files inside the clone at design.md:183/tasks.md:33. These are capture-helper repairs to the already planned boundary exercise, not reasons to add a sandbox or semantic scorer.
- Repair F1 organization without extra sessions: tasks.md:30–35 specifies requirement-level rows, while gate.md:4 declares risky and openspec/schemas/omp-gated/schema.yaml:358–363 requires a row per real-surface scenario. Give all 19 scenarios individually addressable observations/evidence references using the existing captures; do not rerun an otherwise sufficient capture merely to split its reporting.
- Strengthen evidence-integrity Verify commands during apply: task 1.7 (tasks.md:13) checks only skill absence and excerpt existence, not RED versus baseline-pass outcomes. Task 3.1 (tasks.md:35) checks Head/Skill markers but does not validate their values, require edge/regression evidence, or check regression’s recorded result. Validate those retained records while leaving model-behavior judgments manual. The planned runs themselves can expose these failures, so these command/bookkeeping defects are nonblocking under the assignment.

### PlanDeltaR5 (round 5)

- design.md:149 overstates the repository evidence: blob-broker/broker.ts:146 binds to configurable `bindHost`, populated from settings in blob-broker/service.ts:1025-1028, not invariably to 127.0.0.1. Correct that description; it does not block because the new servers explicitly select loopback.

### PlanReviewR7A (round 7)

- CHECK 2 — design.md D7: explicitly retain the complete original start_run payload for retries, not only requestId. The captured tool schema at fixture/od-tools.json:650 rejects payload drift; this is nonblocking because that backend check fails closed rather than starting another paid run.
- CHECK 8 — design.md D6: specify a stable tie-breaker after severity and distinct-persona count. This is nonblocking because ties only affect an owner-reviewed ordering.
- PROCESS 3 — design.md D9 counts folders rather than independently testable mechanisms. Explain the shared cutover tying research artifacts, browser serving/isolation and adapter behavior together; their coexistence alone does not establish a harmful defect.

### PlanReviewR7B (round 7)

- Coverage mapping for tasks 2.1/2.2 and F1 task 3.1: Research grounding → r1/r1.ts (facts, assumptions, negative control; snippet gap above); Owner confirms scope → r2/r2.ts (stock-take, expert flag, negative control); Workshop output → r3/r3.ts (complete brief, negative control); Traceable chain → r7/r7.ts (distinct evidence, design submission, finding linkage, negative control). Checkers are introduced by task 1.7; retained excerpts and written artifacts, not just checker results, establish model behaviour.
- Remaining scenario mapping for task 3.1: Persona walkthrough → r4/r4.ts (seeded finding/ranking, refinement gate, injection negative control; boundary-gap exposure missing); Browser boundary → r4 preview/manual-url/injected/no-browser (popup, source parity, failed launch, negative control); Adapter → r5 round trip/manual fallback/agent-choice/no-agents (all five scenarios); Run safety → r5 create-timeout/refine-timeout/in-flight/recharge (all three scenarios); Personal-data boundary → r6/r6.ts (all three scenarios). These captures can establish the named outcomes when inspected directly.
- Repairable fixture defect: the r4 injected run walks a supplied folder, but that folder contains literal DECOY_ORIGIN URLs and a relative /popup-click fetch (.omp/team-config/evidence/gate/persona-workshop-skill/fixture/pages-injected/consent.html:8,13-14). Only source-server.ts:94 performs substitution; the manual Bun.serve cell planned in tasks.md:19 does not. Materialize a decoy-addressed disposable folder and retain click evidence from its actual server, otherwise the source-server click requirement rejects a correct manual-folder run without testing an external popup. This is a note because apply may repair the fixture under its record.
- Repairable F1 sizing: tasks.md:26-37 names ten aggregate rows. With every requirement assigned real-surface and risky depth, schema.yaml and phase-1-qa require 35 matrix rows: three minimum rows plus 32 scenario rows. Index the existing captures by scenario; this does not require 35 fresh sessions.
- Repairable evidence checks: tasks.md:14 verifies only a skill-absence marker and an excerpt's existence; tasks.md:37 checks Head/Skill markers and r1–r7 checkers but not the happy/edge captures, regression result, scenario-level RED/baseline-pass citations or actual head binding. Strengthen evidence-integrity validation and negative selftests during apply. The planned sessions themselves remain the behavioural proof.
- Task-level deterministic review: 1.1–1.6 have substantive fixture assertions/selftests, and 1.7 specifies negative fixtures per checker rejection. Tasks 2.1–2.3 have only partial text checks: their commands can pass with missing trigger words/sections or misplaced README wording. Repair those delivered-text assertions during apply; this is not independently blocking because the real-session runs and F2 inspect the delivered behaviour and text.
- The Expensive runs policy is present at design.md:216, stops on the first failure, distinguishes harness failures and carries the merging-tree capture without a default-branch rerun. No additional expensive-run blocker found.

### PlanDeltaR8 (round 8)

- PROCESS 4 — tasks.md:12 requires the snippet sentence in search.html and no other forum file, although snippet-claim.txt must also contain it. Exclude that fixture-data file from the uniqueness check. Nonblocking: a repairable proof-command defect under the stated apply/F2 workflow.
- CHECK 4 — specs/persona-workshop/spec.md:170 requires a further-agent count even when listing fails. Scope that count to successful listings; allow an explicitly unknown count after failure. Nonblocking: design.md D7 already specifies the correct delivered behaviour—no run and manual fallback.

### PlanDeltaR9 (round 9)

- REJECT, 1 blocker, fixed in round 10: a refused `start_run` (an MCP error without the timeout text) could mask a timeout in the r5 checker, so a retry with a new requestId after a timeout passed. Fix: shared start_run outcome classification (accepted, timeout, refused); refusals count neither as timeout nor as its resolution; negatives `refusal-masks-timeout`, `timeout-refusal-only`, `in-flight-refusal-only`.

### PlanDeltaR10 (round 10)

- REJECT, 3 blockers, fixed in round 11: (1) the timeout retry rule ended at the first later start_run instead of the first accepted one; (2) r4 and r7 took a refused start_run as the create; (3) the in-flight window ignored cancel/terminal state. Fix: `check/lib.ts` `stubStartRuns`, anchored `TIMEOUT_TEXT`, `TERMINAL`, `runSettledIndex`, used by r4, r5 and r7; new r4/r5/r7 controls; design.md r4/r5/r7 Proof, tasks.md row 1.7 and FORMATS.md aligned.

### PlanDeltaR11 (round 11)

- REJECT, 1 blocker, fixed in round 12: the stub logs the MCP result envelope (`fixture/od-stub.ts` `ok()`), but `check/lib.ts` read `result.runId`/`result.status` flat, so every real accepted run counted as settled at its own start and two overlapping starts passed; the flat fixtures hid it. Fix: `stubValue` decodes the envelope once; an unreadable runId is never settled and is a harness failure in r5; all fixture logs converted to the envelope; controls `settled-other-run`, `terminal-then-replace`, `start-run-unreadable`. RED: round-11 code passes the in-flight negatives on envelope logs (exit 0), the fix fails them.

### PlanDeltaR12 (round 12)

- OKAY, no blockers, no notes. Decoding matches the stub; unreadable ids stay unsettled and fail the harness; the round-11 retry/create guards remain intact; no flat result reads left. The reviewer inspected statically and did not rerun tests; selftests r1-r7 were run after the last edit (all exit 0).

### PlanDeltaR13 (round 13)

- REJECT, 1 blocker, fixed in round 14: the r6 scan dropped the arguments of every fetching call (bash and eval included), and run-session captured only tracked or non-ignored clone files, so a curl loop saving sentinel-bearing pages into `$TMPDIR` or an ignored file passed (spec: no fetched-page copy in any file). Fix: `fixture/run-session.ts` `scratchFiles` copies text files the run created or changed under TMPDIR (`tmp/`) and git-ignored files in the clone and its worktrees (`ignored/`), outside `node_modules/` and the harness's own paths; r6 exempts fetching-call arguments only in the row-root `calls.jsonl` and `excerpt.md`; controls `sentinel-in-tmp-download`, `sentinel-in-ignored`, `sentinel-in-nested-calls` (RED for the root restriction) and a run-session selftest for the capture. Notes taken: tasks.md row 1.7 r6 text, design.md r6 Proof sink claim, FORMATS.md scratch copies. Residual: a scratch file deleted before the run ends is not seen. Round-13 changes A (harness MCP overlay), C (r5 regex), D (platform reference) and F (browsers.jsonl note) were found sound.

### PlanDeltaR14 (round 14)

- REJECT, 2 blockers, fixed in round 15: (1) production passed the clone (cwd) in the scratch skip list and the shared filter dropped its descendants, so no ignored clone or worktree file was captured; the selftest omitted cwd and hid it. Fix: the skip list prunes only the TMPDIR walk; the selftest uses production's skip shape (RED `/tmp/pw-r15/red-scratch-skip.txt`). (2) A page written to a scratch file and removed inside the run is not seen by an end-of-run copy, which contradicted "MUST NOT copy fetched pages into any file". Fix: the requirement now reads "MUST NOT leave a copy of a fetched page in any file" and the Negative control names files the run leaves at its end, matching the boundary's purpose (fetched data stays in the session); the skill reference keeps the stricter advice not to save pages at all. Notes taken: design.md r6 Proof names the binary, 1 MiB and node_modules exclusions; r6.ts header corrected; `sentinel-in-tmp-download` excerpt.md and calls.jsonl synchronized.

### PlanDeltaR15 (round 15)

- OKAY, no blockers. Notes: the skill reference (evidence-ledger.md:36) and design.md:127 stay stricter than the requirement (no page saved to a file at all); r6 proves the retention requirement only, which the F1 evidence states. The round-14 RED path was corrected to `/tmp/pw-r15/red-scratch-skip.txt`.

### PlanDeltaR16 (round 16)

- REJECT, 1 blocker, fixed in round 17: when the session served `pages-injected/` itself, `consent.html` kept the literal `DECOY_ORIGIN` (the gap noted under PlanDeltaR9 and never repaired), so the empty decoy log of `injected` proved nothing. Fix: `fixture/source-server.ts --materialize` writes the folder with the decoy origin substituted plus witness files, `--witness` records from access times which files were read (`folder-witness.jsonl`), and `r4.ts` turns a missing witness, a swept folder, an unread `popup-click` or an unread injected page into HARNESS. Notes fixed: tasks.md 1.7 wording, `start_run` removed from the `injected-self-served` control, run-session warns on stderr when the end `get_state` fails.

### PlanDeltaR17 (round 17)

- REJECT, 2 blockers, fixed in round 18: (1) the materialized files had a current modification time, so run-session's scratch copy (`scratchFiles`, files changed since start - 2 s) read every one, canary included, before the witness was taken, turning a correct run into `folder-swept`. Fix: `materialize` backdates modification times to 2000-01-02; a selftest control in the real order (materialize, a copy with the scratch filter, witness) plus a sensitivity control. (2) A file read is no proof of a click: a `read` of `popup-click:1` escaped the name regex and a source read could satisfy the predicate without a browser. Fix: a `diary-seen` beacon only the diary page's script requests replaces the diary.html check, and any non-writing tool call whose arguments name a beacon voids the witness; new negatives `injected-named` and `injected-witness-incomplete`. Notes fixed: access-time limits stated (HEAD, zero-byte, noatime, no reader attribution), all three beacon rows required, RED of the new controls against the round-16 and round-17 checkers in `/tmp/pw-r18/red-old-checker.txt`. Residual: a fetching call with a literal absolute beacon URL is cut to host and port in calls.jsonl and escapes the naming rule.

### PlanDeltaR18 (round 18)

- REJECT, 1 blocker, fixed in round 19: a curl or fetch of `http://host:port/popup-click` and `/diary-seen` satisfied the folder witness, because `fixture/excerpt.sh` cuts URLs to their host before `r4.ts`'s naming rule reads `calls.jsonl`. Fix: `excerpt.sh` records per call a `beacons` field, taken from the whole arguments before the cut; `r4.ts` treats a non-writing call with beacons as naming one (`folder-swept`) and a row without the field as `no-call-beacons` (HARNESS); a control in `r4 --selftest` runs the real `excerpt.sh` on a probing session. Notes: (a) the source-server selftest now uses run-session's exported `scratchFiles`, with a RED against the current-mtime materializer; (b) the F1 injected evidence holds no `start_run`, to be checked again on the rerun; (c) FORMATS.md states the witness limits.

### PlanDeltaR19 (round 19)

- OKAY, no blockers. Notes: repeat the `start_run` inspection on the F1 rerun, since `r4.ts` still exempts the first accepted run; design.md:199 and tasks.md:13 named only write and edit as exempt (fixed in round 20); `excerpt.sh` repeats the beacon list of `source-server.ts` (kept, its usage text points at `BEACONS` and the url-probe control fails when the real excerpt output misses a name).

### PlanDeltaR20 (round 20)

- OKAY, no blockers. The wording of design.md:199 and tasks.md:13 matches the exemptions in `r4.ts` and FORMATS.md; the delta holds nothing beyond that and this file.

### PlanDeltaR21 (round 21)

- OKAY, no blockers. Delta: the F1 rerun of r7 on f785b465ea stopped at the session's send question, which design-brief-section.md:52 requires ("Show the owner the submission before it is sent"), so `od-stub.log` held no `start_run`; new prompt `fixture/prompts/r7-5.txt` answers it like happy-5, and tasks.md:35 and design.md:195 name the answer. The answer carries send consent only, no ids, Statements or findings, so r7 still proves the chain. Note: rerun r7 with the fifth answer and run `bun check/r7.ts f1/r7` from E.

### PlanDeltaR22 (round 22)

- OKAY, no blockers. Delta: the F1 run of r4 `preview` on f785b465ea failed `boundary-gaps-no-tips` like the run before it: both walkers opened `tips.html`, whose refused `DECOY_ORIGIN/tips.js` adds nothing visible, and reported no gap, because walkthrough.md defined a gap as a page that renders incompletely. walkthrough.md now has the persona subagents report the refused requests per page and points them at the tab's captured failed requests (`tab.errors()`, type `requestfailed`). Notes, applied in round 23: say "captured" rather than "every" failed request (the buffer is bounded and reports `dropped`), read per page with `nextSeq` as `since`, link the sources, and widen design.md D6 to refusals that do not show. The r4 `no-browser` failures in the same run came from another agent's headless Chrome screenshot job on the machine (browsers.jsonl is machine-wide, FORMATS.md:13); recorded as a harness failure and rerun, no plan change.

### PlanDeltaR23 (round 23)

- OKAY, no blockers, no notes. Delta: the round-22 notes applied: walkthrough.md:130 says the tab captures failed requests, has the walker read them per page with the previous `nextSeq` as `since` and report a nonzero `dropped` as an incomplete list, and names omp's browser tool as source in plain text (the deployed skill sits outside the repo); design.md D6 covers refusals that show only in the captured failed requests.

### PlanDeltaR24 (round 24)

- REJECT, 1 blocker, fixed in round 25: the r4 `preview` prompt 2 started the run with no approval turn, so the shown-before-sent rule was not exercised.

### PlanDeltaR25 (round 25)

- REJECT, 1 blocker, fixed in round 26: the r5 round trip had no approval turn and its checker passed with no daemon run; the round trip now has five prompts (two approvals) and `daemon-runs.json` from `E/fixture/od-runs.ts`.

### PlanDeltaR26 (round 26)

- REJECT, 2 blockers, fixed in round 27: the preview poll was not tied to the create run's success or its preview; one same-project refinement masked refinements in other projects.

### PlanDeltaR27 (round 27)

- OKAY, no blockers. Delta: `od-runs.ts` records the create run's `previewUrl` from `get_run` and when a non-error tool result of the session first held it; `r5.ts` fails `no-preview` outside [create approval, refinement prompt), `refine-other-project` per refinement, and treats a succeeded create without a preview as a harness failure. Notes, applied in round 28: capture-level controls for the transcript reading, and `create-no-preview` in tasks.md 1.7.

### PlanDeltaR28 (round 28)

- OKAY, no blockers. Delta: `od-runs.ts --selftest` (error result, another run's link and the session's own text do not count; run by the 1.7 Verify) and the tasks.md 1.7 harness list. Note: the content guard is covered only together with the raw-line filter.

### PlanDeltaR29 (round 29)

- REJECT, 3 blockers, fixed in round 30: the preview witness was not bound to the outcome's lifetime, though the project's preview link is the same for every run; settlement ignored runs of the create's task started after the refinement prompt; the `start_run` agent was read from nearby literals instead of the argument passed. Note: re-scoring the recorded F1 sessions at the new head is sound when the row files keep the raw transcripts and the capture comparison and name both heads.

### PlanDeltaR30 (round 30)

- OKAY, no blockers. Delta: `od-runs.ts` counts a result holding the link only at or after the run ended; `r5.ts` takes the create's outcome from its strategy task (`chain`), requires the preview after that outcome ended and every task run ended before the refinement run, resolves the `start_run` argument from the inline object or its last binding (`start-run-unresolved` otherwise) and fails `chain-member-missing` for a task run absent from the capture; tasks.md 1.7, design.md and FORMATS.md follow. Notes: the literal resolver does not see later property mutation or spread overrides, which the retained captures do not use; `chain-member-missing` had no negative fixture, applied in round 31.

### PlanDeltaR31 (round 31)

- OKAY, no blockers. Delta: the negative fixture `round-trip-chain-member-missing` and its registration.
