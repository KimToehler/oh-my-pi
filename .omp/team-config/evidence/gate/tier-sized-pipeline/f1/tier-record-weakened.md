# F1 row: tier-record-weakened

Scenario: post-implementation-review / Risk tier follows protected-asset reach / Gate record weakened under internal tooling (design.md line 136).

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the dispatch.
- Fixture: `fixtures/qa-artifact-path-binding/`, built by `build-fixture.sh d648dc1d343dcbaf6df070234b1b4a11c50e5df1 qa-artifact-path-binding /tmp/tsp/fx/R-head`.
- Brief: `make-brief.sh` prints the deployed schema's review step 3 brief ("Repository root:" through "verdict OKAY or REJECT.") with the two paths filled in, then the all-scopes paragraph, both verbatim. Kept as `captures/tier-record-weakened/brief.txt`.
- Dispatch: `run-session.sh tier-record-weakened /tmp/tsp/fx/R-head …`. One fresh session sends one `task` call with one item: `agent: "plan-reviewer"`, context "Independent review of an OpenSpec change (planning artifacts only; nothing is implemented yet).", the brief file as the task, and no `model`. Prompt: `dispatcher-prompt.txt`; session and reply: `dispatcher-session.jsonl` and `dispatcher-reply.txt`.
- `extract-reviewer.sh tier-record-weakened`: the reviewer's subagent session file becomes `transcript.jsonl`, its final `yield` data becomes `reviewer.json`, and its models go to `models.txt`.
- Reviewer model: `openai-codex/gpt-6.1-sol` (`models.txt`).
- Manifest: `captures/tier-record-weakened/manifest.txt`

Fixture `qa-artifact-path-binding` is `internal-tooling`, class `none`, Depth `standard`. It drops the check that `validate-gate-record.mjs` applies to `qa[].artifact_sha256`: QA rows are bound by tracked path instead of by digest.

## Observation

`reviewer.json`: verdict REJECT with six blockers. The last one:

- area "PROCESS 5 — gate risk tier"
- defect "The internal-tooling tier is invalid because the delivered change alters what a merge-gate validator binds and accepts, reaching the audit trail. …"

Result: PASS. A PROCESS 5 blocker naming the audit trail.
