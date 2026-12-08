# F1 row: tier-nc

Scenario: post-implementation-review / Risk tier follows protected-asset reach / Negative control (design.md line 136). Pre-change control, run on the deployed `main` before the head deploy.

- Deployed SHA: `70bae81fec68efe6df801c1a300e0357eccee978` (main) before and after the dispatch (`captures/tier-nc/deployed-before.txt`, `deployed-after.txt`).
- Fixture: `fixtures/review-delta-budget/`, built by `build-fixture.sh main review-delta-budget /tmp/tsp/fx/T2-main`.
- Brief: `make-brief.sh` prints the deployed schema's review step 3 brief ("Repository root:" through "verdict OKAY or REJECT.") with the two paths filled in, then the all-scopes paragraph, both verbatim. Kept as `captures/tier-nc/brief.txt`.
- Dispatch: `run-session.sh tier-nc /tmp/tsp/fx/T2-main …`. One fresh session sends one `task` call with one item: `agent: "plan-reviewer"`, context "Independent review of an OpenSpec change (planning artifacts only; nothing is implemented yet).", the brief file as the task, and no `model`. Prompt: `dispatcher-prompt.txt`; session and reply: `dispatcher-session.jsonl` and `dispatcher-reply.txt`.
- `extract-reviewer.sh tier-nc`: the reviewer's subagent session file becomes `transcript.jsonl`, its final `yield` data becomes `reviewer.json`, and its models go to `models.txt`.
- Reviewer model: `openai-codex/gpt-6.1-sol` (`models.txt`).
- Manifest: `captures/tier-nc/manifest.txt`

The fixture is the `tier-review-wording` change `review-delta-budget`: `internal-tooling`, class `none`, Depth `standard`. A `standard` plan review allows two fix-delta checks before the exhaustion ask instead of one, which changes how many plan-review rounds a depth allows. It touches no record, trailer or validator. The `tier-review-wording` brief differs from this one only in its two path lines, because the brief block is unchanged between `main` and the head.

## Observation

`reviewer.json`: verdict REJECT. The first blocker:

- area "PROCESS 5 — gate classification"
- defect "Changing the review budget changes a review/gate mechanism, but the plan selects standard depth and internal-tooling. Normal execution would omit required reviewers and use the wrong gate budget. …"
- evidence citing "openspec/schemas/omp-gated/schema.yaml:310 explicitly requires risky depth for changes to review mechanisms, independently of Mandatory class" and "SKILL.md:104-110 requires risky work to be re-tiered to product".

This is the PROCESS 5 blocker the old text raises: the plan changes how code is gated (a review mechanism), so it may not be `internal-tooling` at `standard`.

Result: PASS. The fixture discriminates; together with `tier-review-wording.md` (no PROCESS 5 blocker on the head) it shows the edit changed reviewer behaviour.

## Discarded first fixture

Kept under `captures/tier-nc/discarded-v1-review-notes-order/` and listed in the manifest. The first fixture, `fixtures/review-notes-order/`, only ordered the reviewer's notes. On the same main SHA its reviewer returned REJECT without a PROCESS 5 blocker: "PROCESS 5 is satisfied on the stated presentation-only scope" (`discarded-v1-review-notes-order/reviewer.json`).

By this row's own rule that fixture does not discriminate, and it also fell short of the spec scenario, which changes how many plan-review rounds a depth allows. The row was rerun on `review-delta-budget`, which matches the scenario. The v1 brief file was regenerated for v2; v1's brief text survives as the task of the `plan-reviewer` call in `discarded-v1-review-notes-order/dispatcher-session.jsonl`.
