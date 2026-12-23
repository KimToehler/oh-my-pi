## 1. Architecture and seams

The approach fits the existing lease state machine. The important seams are coherent:

- Build startup → lease persistence: the stdin gate prevents execution before ownership is recorded.
- Build completion → artifact staging: shared `endBuild` handles normal exit, signals and orphan recovery.
- Lease recovery → clone deletion: teardown retains the slot when termination cannot be established.
- Lume startup → diagnostics: fresh log offsets distinguish this attempt from previous failures.
- CLI → skill documentation: the `--config` refusal is consistently documented.

No blocking architectural defect found.

## 2. Consistency and simplification

The shared process snapshot, termination helper and stream reader avoid competing implementations. Strict matching for owned clones versus broader matching for diagnostic VM listings is justified.

**Note N1 — unnecessary whole-log allocation:** `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:2028–2032` reads the entire accumulated log before selecting newly appended bytes. Read only the suffix, retaining the truncation fallback. Nonblocking: this adds avoidable memory/I/O, but no demonstrated goal failure.

## 3. Highest-consequence failure

Signalling an unrelated process or allowing an old build to overwrite a replacement artifact would hurt most. Boot identity, normalized leader start times, live-holder protection and fail-closed slot retention address those risks. Tests meaningfully exercise leaderless descendants, escalation, interrupted recovery and independently varied identities.

**Note N2 — accepted artifact-quiescence limitation:** `openspec/changes/vm-up-guards/design.md:123` acknowledges that a cancellation-resistant Gradle daemon task can continue writing after its client disappears. Process-group emptiness therefore does not universally establish artifact stability. Nonblocking: detached daemons and this residual are explicitly excluded/accepted; retain that qualification when describing the guarantee.

The accepted leaderless, reused-process-group ambiguity also remains; it is not eliminated by the identity checks.

## 4. What line-level review misses

The value depends on operational facts beyond JavaScript correctness: lume’s detached logging behavior, actual terminal signals, Gradle cancellation and process-group inheritance. The supplied real-surface matrix usefully covers these seams rather than relying solely on fakes.

The evidence checker binds reports to the implementation blob and checks required observations; it does not independently reproduce those observations. I reviewed the supplied diff, plan, QA matrix and relevant local caller/cleanup code. No commands or independent verification were run.

No blockers found.

REVIEW-TRAILER-v1
invocation: strategic-risk-review
sections_covered: 1,2,3,4
model_id: openai-codex/gpt-6.1-sol
security_delta: no
verdict: PASS
blockers: none
adversarial_criteria:
- invariant: Recovery entry points must agree about whether an orphan's ownership can safely be relinquished.
  positive_witness: up, down and status terminate an identifiable orphan before releasing its slot, and retain ownership when termination is unproven.
  negative_control: One entry point frees the same unresolved orphan that another correctly retains.
  observable: CLI exit status, surviving process-group members and persisted lease state.
  boundary: CLI recovery through shared teardown and lease persistence.
END-REVIEW-TRAILER
