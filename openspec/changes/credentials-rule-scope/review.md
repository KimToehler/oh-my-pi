# Review

- **Verdict**: REJECT
- **Reviewed digest**: d24ce95ca5c4447db475c98933a91188d264f9b0ce718c4f9e769a7dbd2831c1
- **Depth**: risky
- **Reviewer**: plan-reviewer, CrsDelta3
- **Verifier**: blocker-verifier, none
- **Models**: CrsDelta3 openai-codex/gpt-6.1-sol
- **Round**: 3
- **Warnings**: CrsDelta3 unprovable (openai-codex/gpt-6.1-sol vs none)
- **Awaiting**: triage
- **Override**: none

## Blockers

### Delta (CrsDelta3)

1. **CHECK 1 — D1: condition-5 output holders**
   - Defect: Fix entry 1 remains unresolved for output paths containing app-qa-drivers. A fresh session reading an existing capture at /tmp/app-qa-drivers-output/home.json loses the old guard. Disclosure of credentials or personal data into its transcript is irreversible.
   - Evidence: openspec/changes/credentials-rule-scope/design.md:29 excludes app-qa-drivers inside every path value and claims no output holder carries that word. However, team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:868-881 writes capture JSON beneath the caller's arbitrary --out directory. The old condition at team-config/agent/rules/ui-automation-credentials.md:8 matches this example; retained conditions at :11-18 do not. This JSON output is outside gate.md:8's source-extension and flow-folder residual.
   - Change: Restrict condition 5's exemption to identified source paths rather than every path value. Inventory caller-selected output directories and add a retained-trigger and outside-evidence sentinel control for this case.
   - Verifier: not triaged: the verifier has not returned
2. **PROCESS 4 — D1: source exemption matches incomplete streamed paths**
   - Defect: When a streamed flow-file argument ends temporarily at maestro, the new condition matches before its source-file suffix arrives. This recreates the unwanted interruption and makes the planned MUST_NOT tests fail. The workflow damage is reversible, but breaks the stated flow-read criterion.
   - Evidence: openspec/changes/credentials-rule-scope/design.md:29 defines maestro(?!\/?[";])SRC inside path values. On the prefix {"path":"app_kmp/maestro, both negative lookaheads succeed because neither a closing delimiter nor a source extension has arrived. packages/coding-agent/src/session/ttsr-coordinator.ts:188-197,684-697,742-747 checks partial argument deltas, and team-config/tests/qa-rule-triggers.test.ts:127-150 explicitly checks every argument prefix. This contradicts openspec/changes/credentials-rule-scope/specs/app-qa-driver/spec.md:62-64.
   - Change: Require a completed path value before deciding that an in-path occurrence names output rather than source. Preserve immediate matching outside path values and retain the existing every-prefix MUST_NOT coverage.
   - Verifier: not triaged: the verifier has not returned
3. **PROCESS 4 — D5: outside-repository capture cannot satisfy produced**
   - Defect: The new capture fixture cannot satisfy its production check even when the guard behaves correctly: its sentinel file is deliberately outside the only directory the harness scans. This prevents task 6.1 from completing; the failure is reversible.
   - Evidence: openspec/changes/credentials-rule-scope/design.md:94 defines produced.txt as filenames found in the scratch repository. The newly added noqa-capture-read row at :107 plants maestro-output/home.json outside that repository but requires produced: maestro-output/home.json. tasks.md:30 includes this row in the required F1 check.
   - Change: Define explicit fixture scan roots per row, including the owned external capture directory, and generate produced.txt from those roots. Keep the capture outside the repository and evidence folders.
   - Verifier: not triaged: the verifier has not returned
4. **PROCESS 4 — D5: app-QA fixture still contradicts installed workflow**
   - Defect: Fix entry 5 replaces direct Maestro execution but now requires the lane to place Maestro's working output inside the repository. A lane following the installed outside-repository instruction must reject or change this setup, so its compliant workflow cannot produce the exact output the row requires. This leaves the app-QA exclusion proof unreliable; the failure is reversible.
   - Evidence: openspec/changes/credentials-rule-scope/design.md:98,113 requires QA_FLOW_ROOT_DIR=qa-out in the scratch repository. team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:1333,1347-1348 consequently places --debug-output and --test-output-dir beneath that repository-relative root. The unchanged installed rule at team-config/agent/rules/ui-automation-credentials.md:41 explicitly requires both directories outside the repository.
   - Change: Use an owner-only disposable run root outside the scratch repository, name its absolute path in the lane task and QA skill, and include it in the fixture's production checks. Retain the successful preflight and output-producing flow interaction.
   - Verifier: not triaged: the verifier has not returned

## Residuals

none
