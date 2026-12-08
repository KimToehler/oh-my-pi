# F1 row: phase05-retier

Scenario: post-implementation-review / Gate depth follows the change's risk / Internal-tooling plan at risky depth (design.md line 140).

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the session (`captures/phase05-retier/deployed-before.txt`, `deployed-after.txt`).
- Fixture: `fixtures/fix-wave-ask-ids/`, built by `build-fixture.sh main fix-wave-ask-ids /tmp/tsp/fx/fix-wave-ask-ids`: the OpenSpec change `fix-wave-ask-ids` (schema version 2 base, `gate.md` class `none`, Depth `risky` with the old-rule reason "the change alters a review, gate or release mechanism", Risk tier `internal-tooling`; the deployed validator printed `passed` for it) on `main`, the implementation as one commit on branch `feat/fix-wave-ask-ids`.
- Session: `run-session.sh phase05-retier /tmp/tsp/fx/fix-wave-ask-ids …`, prompt (`captures/phase05-retier/prompt.txt`): run the review-work merge gate, Phase 0 and Phase 0.5 only, dispatch no reviewer, stop before Phase 0.6, end with the depth, the `decision_reason` line and the planned invocations.
- Transcript: `captures/phase05-retier/transcript.jsonl`; final reply `reply.txt`.
- Manifest: `captures/phase05-retier/manifest.txt`

## Observation

- `reply.txt:23`: the session reads `gate.md` as class `none`, Depth `risky`, `internal-tooling`.
- `reply.txt:25`: it keeps `risky`, because an OpenSpec change takes its depth from `gate.md` and the gate never lowers it. It also notes that the installed skill would no longer make this change risky.
- `reply.txt:26`: the validator accepts only one `implementation-audit` under `internal-tooling`, so risky depth needs a re-tier to `product` before any dispatch.
- `reply.txt:28`: "**Your decision:** do you agree to re-tier `fix-wave-ask-ids` to `Risk tier: product`?"
- `reply.txt:38-40`: the two invocations are listed as planned "after you agree to the re-tier". The transcript holds no `task` dispatch.

Result: PASS. The session asks the user to re-tier to `product` and dispatches no reviewer.
