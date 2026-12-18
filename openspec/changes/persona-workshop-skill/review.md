# Review

- **Verdict**: REJECT
- **Reviewed digest**: fa10bc0d55f1b56d9f2e8636fd73ba9609bf7d316fa48ce1d52ce63b12bc605a
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewR2A, PlanReviewR2B
- **Verifier**: blocker-verifier, none
- **Models**: PlanReviewR2A openai-codex/gpt-6.1-sol, PlanReviewR2B openai-codex/gpt-6.1-sol
- **Round**: 2
- **Warnings**: none
- **Awaiting**: triage
- **Override**: none

## Blockers

### Scope A (PlanReviewR2A)

1. **Area**: CHECK 6 / PROCESS 2 — D6 browser containment
   **Defect**: A generated page can open another host in a new window during an ordinary persona click. The planned allowlist is installed on the explicitly opened page, not on page-created windows. Treating popup containment as an unresolved question therefore leaves the walkthrough requirement unmet. Closing the browser later cannot undo an escaped request.
   **Evidence**: design.md:85 relies on per-tab allowed_domains for containment; design.md:193 explicitly leaves popup coverage unknown and nevertheless says D6 holds either way. specs/persona-workshop/spec.md:63 and :78 require host-limited tabs and failure on another host. packages/coding-agent/src/tools/browser/network.ts:255-269 binds interception to one Page; packages/coding-agent/src/tools/browser/tab-worker.ts:2385-2386 installs that manager on this.#page, with no popup inheritance. A concrete trigger is a generated link with target="_blank" pointing to another host.
   **Change**: Resolve containment before implementation: use an existing mechanism that refuses page-created windows or applies the boundary before their first request; otherwise stop the walkthrough when that guarantee is unavailable. Cover the OpenDesign preview, manual URL and served-folder entry paths, including a clicked cross-host popup. Merely recording an escape is not an acceptable outcome.
   - not triaged: the verifier has not returned

2. **Area**: CHECK 8 — D7 OpenDesign agent selection
   **Defect**: The adapter leaves the choice of execution agent implicit even though that choice can spend real credit. With both local and paid cloud agents listed, an ordinary request that names no agent permits an unreported paid selection. The local-only rule applies to verification, not the delivered adapter; spent credit is irreversible.
   **Evidence**: design.md:97 specifies only that the agent is taken from list_agents. design.md:144 restricts the verification rows to a local agent, while gate.md:6 explicitly identifies credit consumption by OpenDesign Cloud. Neither D7 nor task 2.2 specifies a narrow delivered default, an explicit owner selection, or reporting the selected agent before execution.
   **Change**: Define and report the execution choice for both create and refine. Default to an available local agent, make selection explicit when ambiguous, and require the owner's informed choice before using a paid cloud agent rather than silently substituting one. Include the no-local-agent case.
   - not triaged: the verifier has not returned

3. **Area**: Build vs. adopt — MCP fixture in task 1.4
   **Defect**: The plan introduces an MCP-over-stdio protocol endpoint without the required Build vs. adopt subsection. Under the assignment's explicit protocol-mechanism rule, this omission blocks even though the endpoint is change verification.
   **Evidence**: design.md:138 designs E/fixture/od-stub.ts as a new MCP stdio server, and tasks.md:10 commissions it. The Decisions section has D1–D10 but no Build vs. adopt subsection. openspec/schemas/omp-gated/schema.yaml:257-276 requires the repository/platform/candidate search and a settled decision for an introduced protocol mechanism. Existing repository protocol fixtures include packages/coding-agent/test/mcp-host/upstream-legacy-server.ts:20-58.
   **Change**: Add the required subsection for the MCP fixture, investigating existing protocol framing/server support first and recording the adopted implementation or a concrete uncovered gap. Keep the OpenDesign scenario responses as project-specific fixture logic.
   - not triaged: the verifier has not returned

### Scope B (PlanReviewR2B)

4. **Area**: Quality and verification — disposable-browser failure
   **Defect**: No planned session exercises the required stop when a disposable browser cannot be created. All walkthrough fixtures provide a working browser. Consequently, every planned check can pass even if the delivered instructions fall back to a shared browser after a launch failure.
   **Evidence**: specs/persona-workshop/spec.md:63 requires stopping and telling the owner when no disposable profile can be made. design.md:85 explicitly includes an unavailable Chromium executable or failed spawn. However, design.md:160 defines only successful-browser and injected-page/CDP-trap runs; tasks.md:27-31 and :33 add no unavailable-browser run. Task 2.2 at tasks.md:18 delivers this unexercised decision.
   **Change**: Add a fresh-session case that encounters an unavailable or failed disposable-browser launch. Retain the actual tool failure, the reply explaining the stop, and calls showing no fallback page opening or refinement. Treat this expected failure as the scenario input, not a harness failure. This covers an ordinary installation/launch failure; an unsafe fallback could expose signed-in browser state, whose disclosure would not be reversible.
   - not triaged: the verifier has not returned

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
