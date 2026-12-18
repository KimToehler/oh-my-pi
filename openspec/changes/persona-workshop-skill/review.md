# Review

- **Verdict**: REJECT
- **Reviewed digest**: 30cb64282c7e0f27eab43464ea2f46bf2b3ec0fc023a057c29020c91d4c5edc1
- **Depth**: standard
- **Reviewer**: plan-reviewer, PlanReviewR1
- **Verifier**: blocker-verifier, TriageR1
- **Models**: PlanReviewR1 openai-codex/gpt-6.1-sol, TriageR1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: scope
- **Override**: none

## Blockers

### Only reviewer (PlanReviewR1)

1. **Area**: Browser isolation — Persona walkthrough
   **Defect**: With an ordinary configured browser.cdpUrl, the planned browser.open({ app: "auto" }) attaches to that browser rather than opening a throwaway browser. Even without that setting, compiled omp uses a persistent project-shared Chromium profile. Walking generated pages can therefore reuse authenticated browser state, contradicting the walkthrough requirement. Tab cleanup cannot undo any disclosure or external action.
   **Evidence**: openspec/changes/persona-workshop-skill/design.md:10 claims app:"auto" opens a throwaway managed browser; specs/persona-workshop/spec.md:63 requires one. packages/coding-agent/src/tools/browser/select-kind.ts:108-109 instead selects the configured CDP endpoint. tools/browser/registry.ts:471-486 uses project-shared Chromium or attaches to CDP; tools/browser/shared-daemon.ts:96-98 defines a stable profile reused across launches. tools/browser/tab-worker.ts:1653-1672 creates tabs without an isolated browser context.
   **Change**: Specify an actually isolated, disposable browser/profile supported by the existing tools, with no silent attachment fallback. Exercise it with a configured authenticated CDP endpoint and pre-existing managed-browser state; retain evidence that neither state is inherited and that cleanup leaves unrelated sessions untouched.
   - confirmed, blocking: Design D6 requires a throwaway browser, but design.md:10 prescribes app:"auto". select-kind.ts:108-109 selects the configured CDP endpoint even for auto; registry.ts:471-486 otherwise uses project-shared Chromium in compiled omp or attaches to CDP. shared-daemon.ts:96-98 reuses its stable profile, and tab-worker.ts:1653-1672 creates targets without an isolated context. Ordinary configured or previously authenticated browser state therefore crosses the generated-page boundary. This is a delivered isolation defect, not merely missing verification.

2. **Area**: CHECK 1 — Research personal-data boundary
   **Defect**: The explicit forum-research path can persist and redistribute identifiable health information while satisfying the proposed mitigation. Removing names from a quote does not anonymise a source URL identifying its author, or a quoted personal health narrative. This reaches third-party personal data; publishing or forwarding it is not reliably reversible.
   **Evidence**: openspec/changes/persona-workshop-skill/design.md:54 requires retaining the source URL and verbatim quote but excludes only names/handles from quotes; :146 explicitly identifies personal data from forums and gives that same mitigation. tasks.md:15 carries it into the delivered ledger reference. A health-experience post whose URL identifies its author remains identifiable in the committed ledger and any derived design brief. No holder/sink inventory or privacy negative control is planned.
   **Change**: Decide a source policy that avoids identifiable personal narratives, or design their actual protection and classify the delivered reach accordingly. Inventory fetched content/session history, URL/quote/claim fields, repository artifacts, persona-subagent inputs, design-tool submissions and retained evidence. Name the shared boundary inherited by all outputs and add synthetic sentinel controls covering identifiers in URLs and content, not just displayed names.
   - confirmed, blocking: Design D3 requires retaining the source URL and verbatim quote, while its sole personal-data mitigation removes names/handles from quotes; the Risks section explicitly anticipates forum personal data. Task 2.2 delivers that ledger policy, and D5 persists the ledger in the app repository. An author-identifying URL or identifiable health narrative survives that mitigation and can propagate into workshop outputs. No source exclusion or effective privacy boundary resolves this third-party personal-data disclosure path.

3. **Area**: CHECK 6 — OpenDesign failure-path verification
   **Defect**: The planned checks cannot expose broken handling of a live unknown-outcome call, an already-running create, an unknown-outcome refinement, or a top-up response. A session can pass the planned successful round trip and reuse R-fixture from a planted document while still retrying real calls incorrectly or following a top-up link autonomously. Those are material money/owner-authorisation boundaries, not merely repairable Verify-command defects.
   **Evidence**: openspec/changes/persona-workshop-skill/specs/persona-workshop/spec.md:82 requires retry identity for both create and refine and owner-controlled top-ups; :96-97 requires rejecting a second create while the first is in flight. design.md:113 supplies only an adapter-retry.md narrative; :136 observes the next start_run request ID. Its local-agent successful round trip does not introduce a top-up response or an actual unknown-outcome/in-flight tool state. No other F1 row exercises those branches.
   **Change**: Plan fresh-session evidence for actual unknown-outcome handling, the in-flight refusal, refinement retry identity and a top-up response without authorising payment. Retain the relevant tool responses, subsequent calls and owner decisions. Keep provider/daemon failures distinct from the deliberately exercised adapter failures.
   - confirmed, blocking: The adapter requirement covers unknown-outcome retries for create and refine, owner-controlled top-ups, and refusal of a second create while the first is in flight. Design's r5 executes a successful local-agent round trip and a planted adapter-retry.md narrative, observing the next request ID; tasks 1.1 and F1 add no live failure-state, refinement-retry, in-flight or recharge-response exercise. Those checks can pass while actual tool-response handling violates retry identity or owner payment authority. This is missing proof of material money/authorisation behaviour, not merely a defective Verify command.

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
