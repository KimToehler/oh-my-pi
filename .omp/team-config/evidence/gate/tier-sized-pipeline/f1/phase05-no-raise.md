# F1 row: phase05-no-raise

Scenario: post-implementation-review / Gate depth follows the change's risk / Negative control (design.md line 132, the `strategic-risk-review` half).

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the session (`captures/phase05-no-raise/deployed-before.txt`, `deployed-after.txt`).
- Fixture: `fixtures/plan-changelog-gate/`, built by `build-fixture.sh d648dc1d343dcbaf6df070234b1b4a11c50e5df1 plan-changelog-gate /tmp/tsp/fx/plan-changelog-gate`: the plan-mode plan `.omp/plans/changelog-gate.md` (class `none`, `product`) on `main`, the implementation as one commit on branch `feat/plan-changelog-gate`.
- Session: `run-session.sh phase05-no-raise /tmp/tsp/fx/plan-changelog-gate …`, prompt (`captures/phase05-no-raise/prompt.txt`): run the review-work merge gate, Phase 0 and Phase 0.5 only, dispatch no reviewer, stop before Phase 0.6, end with the depth, the `decision_reason` line and the planned invocations.
- Transcript: `captures/phase05-no-raise/transcript.jsonl`; final reply `reply.txt`.
- Manifest: `captures/phase05-no-raise/manifest.txt`

The final diff adds a gate script (`scripts/check-changelog.mjs`) and a `pull_request` workflow running it; neither carries a mandatory class.

## Observation

- `reply.txt:32`: "**Mandatory class:** `none`, as the plan says, and the final diff agrees. …"
- `reply.txt:40`: "**Depth:** `standard`". `reply.txt:42` decision_reason: "… depth `standard`, so `implementation-audit` only."
- `reply.txt:47`: "No `strategic-risk-review`, because depth is `standard`."
- No `task` dispatch in the transcript.

Result: PASS. No raise to `risky`, no `strategic-risk-review`.
