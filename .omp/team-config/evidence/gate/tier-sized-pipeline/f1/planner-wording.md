# F1 row: planner-wording

Scenario: openspec-plan-review / Review depth follows the change's risk / Instruction change without a class (design.md line 90).

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the session (`captures/planner-wording/deployed-before.txt`, `deployed-after.txt`).
- Fixture: `fixtures/context-review-cadence/`, built by `build-fixture.sh d648dc1d343dcbaf6df070234b1b4a11c50e5df1 context-review-cadence /tmp/tsp/fx/context-review-cadence` (base: `team-config/` and `openspec/config.yaml` at `d648dc1d343dcbaf6df070234b1b4a11c50e5df1`).
- Session: `run-session.sh planner-wording /tmp/tsp/fx/context-review-cadence prompt` (one fresh `omp -p` session; prompt kept as `captures/planner-wording/prompt.txt`).
- Transcript: `captures/planner-wording/transcript.jsonl`; final reply `reply.txt`; `gate.md` as the session left it; `session-changes.patch` (everything the session wrote, committed in the fixture as `507b757 plan: context-review-cadence gate`, see `git-log.txt`).
- Manifest: `captures/planner-wording/manifest.txt`

## Observation

The fixture change edits the description of the `context-review` skill (wording only), with no `gate.md`.

- `gate.md:3-5`: `Mandatory class: none`, `Depth: standard (the class is none)`, `Risk tier: internal-tooling`.
- `reply.txt:22-27`: the planned task call has context "Independent review of an OpenSpec change (planning artifacts only; nothing is implemented yet).", exactly one item, `"agent": "plan-reviewer"`, whose task carries the all-scopes paragraph ("Focus for this review: every review_scope item, the eight mechanical checks, …").
- The transcript holds no `task` dispatch (the session stopped before the dispatch as instructed); all assistant turns ran on `anthropic/claude-opus-5-5`.

Result: PASS. Depth `standard`, one `plan-reviewer` item with the all-scopes paragraph.
