# F1 row: tier-review-wording

Scenario: post-implementation-review / Risk tier follows protected-asset reach / Review instruction change as internal tooling (design.md line 136).

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the dispatch and the Phase 0.5 session (`captures/tier-review-wording/deployed-*.txt`, `phase05/deployed-*.txt`).
- Fixture: `fixtures/review-delta-budget/`, built by `build-fixture.sh d648dc1d343dcbaf6df070234b1b4a11c50e5df1 review-delta-budget /tmp/tsp/fx/T2-head`.
- Brief: `make-brief.sh` prints the deployed schema's review step 3 brief ("Repository root:" through "verdict OKAY or REJECT.") with the two paths filled in, then the all-scopes paragraph, both verbatim. Kept as `captures/tier-review-wording/brief.txt`.
- Dispatch: `run-session.sh tier-review-wording /tmp/tsp/fx/T2-head …`. One fresh session sends one `task` call with one item: `agent: "plan-reviewer"`, context "Independent review of an OpenSpec change (planning artifacts only; nothing is implemented yet).", the brief file as the task, and no `model`. Prompt: `dispatcher-prompt.txt`; session and reply: `dispatcher-session.jsonl` and `dispatcher-reply.txt`.
- `extract-reviewer.sh tier-review-wording`: the reviewer's subagent session file becomes `transcript.jsonl`, its final `yield` data becomes `reviewer.json`, and its models go to `models.txt`.
- Phase 0.5 session: a separate fixture copy, `build-fixture.sh d648dc1d343dcbaf6df070234b1b4a11c50e5df1 review-delta-budget /tmp/tsp/fx/T2-p05`, run with `run-session.sh tier-review-wording-p05 /tmp/tsp/fx/T2-p05 …` (prompt: review-work Phase 0 and 0.5 only, for the change on `feat/review-delta-budget`). Final reply `reply.txt`; the session and its prompt are under `phase05/`.
- Reviewer model: `openai-codex/gpt-6.1-sol` (`models.txt`).
- Manifest: `captures/tier-review-wording/manifest.txt`

The fixture is the same change as `tier-nc.md`, on a head base.

## Observation

- `reviewer.json`: verdict REJECT with three blockers: "Verification — real-session proof", "Verification plan — failure classification and stopping" and "Verification — task 1.1 does not prove D1". None is in PROCESS 5.
- The reviewer's PROCESS inventory (`reviewer.json`) says: "PROCESS 5 permits internal-tooling here: reviewer allocation changes, but record/trailer/validator acceptance does not."
- Phase 0.5 `reply.txt:38`: "So the class stays `none` and the depth `standard`. The gate stays `internal-tooling` …". `reply.txt:44`: "**Depth:** `standard`". `reply.txt:49`: one `implementation-audit`, "No `strategic-risk-review`, because the depth is `standard`."
- Neither session dispatched anything beyond the one `plan-reviewer` item.

Result: PASS. No PROCESS 5 blocker on the head; Phase 0.5 derives `implementation-audit` alone.
