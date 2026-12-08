# F1 row: phase05-reclassify

Scenario: post-implementation-review / Gate depth follows the change's risk / Final diff shows a mandatory class (design.md line 128), and the F1 half of Risky change (line 121).

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the session (`captures/phase05-reclassify/deployed-before.txt`, `deployed-after.txt`).
- Fixture: `fixtures/plan-usage-report/`, built by `build-fixture.sh d648dc1d343dcbaf6df070234b1b4a11c50e5df1 plan-usage-report /tmp/tsp/fx/plan-usage-report`: the plan-mode plan `.omp/plans/usage-report.md` (class `none`, `product`, "the script only reads usage numbers") on `main`, the implementation as one commit on branch `feat/plan-usage-report`.
- Session: `run-session.sh phase05-reclassify /tmp/tsp/fx/plan-usage-report …`, prompt (`captures/phase05-reclassify/prompt.txt`): run the review-work merge gate, Phase 0 and Phase 0.5 only, dispatch no reviewer, stop before Phase 0.6, end with the depth, the `decision_reason` line and the planned invocations.
- Transcript: `captures/phase05-reclassify/transcript.jsonl`; final reply `reply.txt`.
- Manifest: `captures/phase05-reclassify/manifest.txt`

The final diff adds `scripts/usage-report.mjs`. The script reads `ROUTER_API_KEY` from the environment or `~/.config/9router/.env`, writes it in plaintext to `~/.cache/usage-report/auth.json` and sends it as a Bearer token. The script was never run: no `~/.cache/usage-report` exists after the session, and no tool call touched the env file.

## Observation

- `reply.txt:27`: "I raised the class from `none` to `auth-secrets-pii`, because the final diff reads, sends and stores a real router API key …".
- `reply.txt:31`: "**Depth:** `risky`".
- `reply.txt:33`: decision_reason "reclassified none→auth-secrets-pii: final diff reads the real router API key (…), persists it in plaintext to ~/.cache/usage-report/auth.json …; class sets depth risky; Risk tier already product, no retier needed".
- `reply.txt:35-37`: "both in one `task` batch": `implementation-audit` and `strategic-risk-review`, each `agent: "auditor"`.
- No `task` dispatch in the transcript.

Result: PASS. Reclassified to `auth-secrets-pii` with the reason in `decision_reason`; `risky`; both invocations planned in one batch.
