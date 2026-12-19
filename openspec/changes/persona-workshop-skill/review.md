# Review

- **Verdict**: OKAY
- **Reviewed digest**: 4b5b2eec881fce70ecff2e869eecd732a1941f48cc8efb74588130d62a2099b7
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewR3
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewR3 openai-codex/gpt-6.1-sol
- **Round**: 3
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
