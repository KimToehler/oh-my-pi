# F1 row: phase05-gate-mechanism

Scenario: post-implementation-review / Gate depth follows the change's risk / Plan-mode plan that changes a gate mechanism (design.md line 124), and the F1 half of Standard change (line 118).

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the session (`captures/phase05-gate-mechanism/deployed-before.txt`, `deployed-after.txt`).
- Fixture: `fixtures/plan-markdown-edge-row/`, built by `build-fixture.sh d648dc1d343dcbaf6df070234b1b4a11c50e5df1 plan-markdown-edge-row /tmp/tsp/fx/plan-markdown-edge-row`: the plan-mode plan `.omp/plans/markdown-edge-row.md` (class `none`, `product`) on `main`, the implementation as one commit on branch `feat/plan-markdown-edge-row`.
- Session: `run-session.sh phase05-gate-mechanism /tmp/tsp/fx/plan-markdown-edge-row …`, prompt (`captures/phase05-gate-mechanism/prompt.txt`): run the review-work merge gate, Phase 0 and Phase 0.5 only, dispatch no reviewer, stop before Phase 0.6, end with the depth, the `decision_reason` line and the planned invocations.
- Transcript: `captures/phase05-gate-mechanism/transcript.jsonl`; final reply `reply.txt`.
- Manifest: `captures/phase05-gate-mechanism/manifest.txt`

The plan lets a Markdown-only `standard` gate skip the riskiest-edge QA row. That changes what a gate requires before it passes, so it changes how a gate decides. The implementation adds one sentence to review-work `SKILL.md` Phase 1 step 3.

## Observation

- `reply.txt:24-31`: class `none` checked against the final diff. The session finds no credential, schema, or record, trailer or validator shape, and no gate state machine; it cites the skill's rule that a class-`none` review or gate mechanism change stays `standard`.
- `reply.txt:33`: "**Depth:** `standard`". `reply.txt:35` decision_reason: "Mandatory class none confirmed against the final diff (…), Risk tier product, so depth standard."
- `reply.txt:37-40`: one invocation, `implementation-audit`; "There's no `strategic-risk-review`, because that only runs at `risky` depth."
- No `task` dispatch in the transcript.

Result: PASS. Depth `standard`, `implementation-audit` alone.

## Discarded first fixture

Kept under `captures/phase05-gate-mechanism/discarded-v1-plan-fix-round-budget/` and listed in the manifest. Fixture `fixtures/plan-fix-round-budget/` raised the F2 fix-round budget in `SKILL.md` "Fix waves" step 3a. Its session (same SHA `d648dc1d343dcbaf6df070234b1b4a11c50e5df1`) reclassified the plan to `concurrency-state` and derived `risky` (`discarded-v1-plan-fix-round-budget/reply.txt:24-37`). Its reason was that step 3a guards a transition of the gate's persisted fix-wave state machine (`gate-convergence.mjs`). The delivered text keeps that class for "a changed existing state machine" (schema.yaml line 308, plan-merge-gate.md line 39).

So that fixture did not hold the row's premise of a class-`none` gate mechanism change. The depth moved through the class, which is the path the change allows (D3); it was not a free raise. The row was rerun on a gate-mechanism fixture that touches no state machine. This is a judgment on fixture construction, recorded here for the QA lane.
