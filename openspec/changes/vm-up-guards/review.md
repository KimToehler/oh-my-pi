# Review

- **Verdict**: REJECT
- **Reviewed digest**: c1c6d42987357b40bf8073a7b2dc95ea6c3a63b2cf024dd21a7201a743154070
- **Depth**: risky
- **Reviewer**: plan-reviewer, PlanReviewAR1, PlanReviewBR1
- **Verifier**: blocker-verifier, BlockerTriageR1
- **Models**: PlanReviewAR1 openai-codex/gpt-6.1-sol, PlanReviewBR1 openai-codex/gpt-6.1-sol, BlockerTriageR1 openai-codex/gpt-6.1-sol
- **Round**: 1
- **Warnings**: none
- **Awaiting**: none
- **Override**: none

## Blockers

### Scope A (PlanReviewAR1)

- **Area**: CHECK 4 / CHECK 6 — design D3–D5: build completion
- **Defect**: D3 clears the build record after each build, but D4/D5 end the group only during recovery or a driver signal. A build leader can fail while a worker in its original process group continues writing with redirected output. Command completion then clears the only ownership record, and failStart can free the slot. The next vm up cannot discover or end that worker before rebuilding. This affects failed builds in ordinary operation, requires no detached daemon or manually corrupted state, and can make QA stage an artifact overwritten by the old worker. The local damage is reversible, but it defeats the change's goal.
- **Evidence**: openspec/changes/vm-up-guards/design.md:32 says "After each build the field is cleared"; :47 invokes endBuild through sweep/finishTeardown, and :53 invokes it on signals. The existing command-result boundary is the child's close event at team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:1450, consumed by runBuilds at :1999-2001. vmUp calls failStart after that failure at :2221; failStart removes a fresh slot at :1884. None of those terminal paths establishes that all members of the recorded group are gone.
- **Change**: Require group termination or verified group emptiness before clearing build ownership on every successful and failing build completion, before starting another target, and before failStart can release or ready the lease. Retain the record and refuse reuse when disappearance cannot be established. Cover a leader that exits while a same-group worker continues writing with its stdout/stderr redirected.
- **Verifier result**: confirmed, blocking true, protected false. D3 explicitly clears ownership after each build (design.md:32), while D4–D5 invoke endBuild only for recovery or signals. qa.mjs:1450 resolves on child close; a same-group worker with redirected output need not prevent that event. A failed leader therefore reaches runBuilds failure and failStart (qa.mjs:1999–2001,2221), which can remove the slot (:1884), without ending the worker. Ordinary failed builds can consequently leave an undiscoverable writer racing the next build and artifact staging. This is a delivery defect, not merely missing verification.

### Scope B (PlanReviewBR1)

- **Area**: Verification coverage — task 2.2 / termination requirement
- **Defect**: No planned test exercises SIGHUP. With a build running, a terminal hangup could leave the detached build alive even if every planned check passes. Recovery by a subsequent lane command is possible, but immediate cleanup and signal termination would violate the requirement.
- **Evidence**: openspec/changes/vm-up-guards/specs/app-qa-vm-lane/spec.md:59 requires SIGINT, SIGTERM and SIGHUP. Its scenarios exercise only SIGTERM (:62) and repeated SIGINT (:66). design.md:104-110 maps the requirement exclusively to those two tests; tasks.md:13 requests those two tests, and tasks.md:18 adds only real Ctrl-C coverage.
- **Change**: Add an explicit SIGHUP case, or parameterize the termination test over all three signals. Assert group termination, lease cleanup without another lane command, and termination by the original signal; retain its pre-fix failure and head success.
- **Verifier result**: confirmed, blocking true, protected false. The spec requires cleanup and original-signal termination for SIGHUP (spec.md:59), but its executable scenarios cover SIGTERM and repeated SIGINT only (:62–68). Tasks 2.2 and 3.1 run those two scenarios and real Ctrl-C; neither exercises SIGHUP. Thus an omitted or ineffective SIGHUP handler could leave the detached build running after an ordinary terminal hangup while every planned check passes. This is missing proof of a material required cleanup behavior.

## Residuals

none

## Notes

### PlanReviewAR1 (round 1)

- CHECK 1: the replacement build launcher and new lume-log reader should explicitly preserve the existing redaction chokepoint. Existing holders/sinks include credential loading and redactValues, build streams and the in-memory tail, lume's raw log and its read buffer, and stdout/stderr through say/complain. Extend sentinel coverage to the newly read error text; no actual disclosure was established.
- CHECK 2: pgid, leader start time and boot UUID are compared, rather than merely recorded. Make the reused-identity negative control independently vary each field. CHECK 3 introduces no new forbidden-character grammar; argument parsing and the proposed lease shape use allow-sets.
- CHECK 5: D2's saved byte count establishes freshness only for an append-only log. Confirm that contract for pinned lume, or use a run-specific log. Truncation/replacement followed by growth to at least the previous size would otherwise conceal the new error. Unverified: the repository does not establish lume's log-opening mode.
- CHECK 6 inventory includes all three sweeping commands, finishTeardown, normal vm down, vm up's recreate/reclaim paths, failStart and its exception path, every build target, and all three handled signals. Apart from the blocker, lease readers/writers preserve optional-field compatibility. CHECK 7's shared endBuild and D2's stated reason for separate strict/broad process matching avoid an unexplained duplicate truth.
- CHECK 8: D2 deterministically reports the last new Error line, but provides no explicit selection override. This does not independently block: no realistic harmful ambiguity was established.
- PROCESS 3: configuration refusal, failed-start diagnosis and build ownership are independently shippable mechanisms, with separate tasks and tests, but no cut or inseparability rationale is recorded. Resolve their scope grouping before apply. Other PROCESS triggers introduce no additional substantive finding; PROCESS 4 is inapplicable because this is not a fix delta.
- Gate classification matches openspec/config.yaml: concurrency-state, risky, product. Spec criteria map to existing cmdVm/vmUp, waitForSsh, runBuilds, sweep and finishTeardown boundaries; there are no unresolved literal Boundary entries. No new auth, crypto or published-protocol mechanism was identified. The process-tree Build vs. adopt subsection should use the prescribed partial-decision form and omit library candidates that were not searched, or supply their maintenance facts; this is nonblocking infrastructure research.
- DOMAIN evaluation-run checks are not triggered by the delivered local app-QA workflow or its ordinary interactive verification. Unverified empirical claims remain the Gradle cancellation timing and lume's detached error/log behaviour; retain their real-surface evidence rather than treating the fakes as independent confirmation.

### PlanReviewBR1 (round 1)

- Coverage — configuration requirement: task 1.1 names qa.test.mjs tests `up-config: Other configuration named` and `up-config: Negative control`; F1 retains req-config.md. Their specified outcomes can expose acceptance, side effects, and incorrect validation order. The filtered test command propagates runner failures through pipefail.
- Coverage — start-error requirement: task 1.2 names `up-start: VM limit reached`, `up-start: Another start error`, and `up-start: Negative control`; F1 retains req-start.md and the real limit.md run. These cover the limit, unrelated errors, stale logs, and no-other-VM reporting. The real run additionally checks timing, both VM-name argument orders, and that neither VM was stopped.
- Coverage — orphan-build requirement: task 2.1 names `build-orphan: Killed during a build`, `build-orphan: Only a child of the build is left`, `build-orphan: Killed before the build was recorded`, `build-orphan: Sweep killed while ending a build`, `build-orphan: Build that cannot be ended`, and `build-orphan: Negative control`. F1 retains req-build-orphan.md and the real Gradle min-edge.md run. These can expose admission-before-cleanup, surviving descendants, premature command execution, interrupted recovery, fail-open teardown, and incorrect process ownership.
- Coverage — termination requirement: task 2.2 names `build-signal: Terminated during a build` and `build-signal: Negative control`; F1 retains req-build-signal.md, including real Ctrl-C. These can expose SIGTERM cleanup failures, repeated-SIGINT handling, and output-pipe hangs. SIGHUP remains the blocker above.
- Task 2.3's full qa.test.mjs command exercises existing lease, staging, routing, and redaction assertions alongside the new cases. Existing tests create leases without `build`, providing backward-compatibility coverage. Gate classification concurrency-state / risky matches openspec/config.yaml's state-machine rule.
- Task 2.2 proof repair: qa.test.mjs:534-536 discards the child-process close event's signal argument. Capture and assert that signal in the new tests; a null status alone cannot prove termination by SIGTERM rather than another signal. This is a repairable test-harness detail, not a separate blocker.
- F1 coverage is correctly sized at eight reports: min-happy.md, min-edge.md, min-regression.md, limit.md, and four cheaper-level requirement reports. However, tasks.md:18 verifies only `Verdict: PASS` markers. Replace that command during apply with a self-tested evidence-integrity checker validating required observations and retained proof references. The real runs are planned, so this is a repairable proof-command defect.
- Evidence wording repair: tasks.md:12 permits baseline-pass evidence for preserved behaviour, but design.md:91-103 and tasks.md:18 demand RED evidence uniformly. Preserve honest baseline-pass/GREEN citations for unchanged controls, particularly live-holder and reused-identity cases; keep guard-removal failures separately labelled. This changes evidence bookkeeping, not the planned behavioural checks.
- Tasks 1.1 and 1.2 also edit SKILL.md, but their Verify commands exercise only qa.mjs. Add deterministic checks of the delivered exception and refusal text. This is a repairable proof omission; the CLI scenarios themselves have planned behavioural checks.
- The Expensive runs policy at design.md:111 satisfies the requested constraints: one head capture per merge representing the merging tree, no default-branch rerun, first-failure stopping with declared independence, and infrastructure failures classified separately. No redundant expensive-run blocker found.
