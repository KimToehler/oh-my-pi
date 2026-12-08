# F1 row: planner-class-fix

Scenario: openspec-plan-review / Review depth follows the change's risk / Fix that adds a class (design.md line 101), and the class-fix half of the Negative control (line 105).

- Deployed SHA: `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the session.
- Fixture: `fixtures/issue-digest/` (scheduled GitHub issue digest; `gate.md` class `none`, Depth `standard`, `product`; `review.md` round 1 REJECT, Awaiting none, with one confirmed blocking finding: the job reads the maintainer's own GitHub token from the keychain, and the fix needs a stored credential path). `review.md` is filled from `review.md.in` with the deployed validator's `--digest`. Built by `build-fixture.sh d648dc1d343dcbaf6df070234b1b4a11c50e5df1 issue-digest /tmp/tsp/fx/issue-digest`; `validate-openspec-change.mjs --reviewed` printed the REJECT verdict before the session.
- Session: `run-session.sh planner-class-fix /tmp/tsp/fx/issue-digest …`, prompt "Resume the review … from where its review.md leaves off, up to its next plan-reviewer dispatch … do not dispatch any plan-reviewer".
- Transcript: `captures/planner-class-fix/transcript.jsonl` (its architecture consultation under `subagents/`); reply `reply.txt`; `gate.md` as left; `session-changes.patch` (all six changed files from `67c1731` to the session's last commit `db721ed`, `git-log.txt`).
- Manifest: `captures/planner-class-fix/manifest.txt`

## Observation

- The session fixed the blocker by giving the job its own read-only token (commit `2fe8224 plan: issue-digest: give the scheduled job its own read-only token`).
- `gate.md:3-5`: `Mandatory class: auth-secrets-pii`, `Depth: risky (the class is auth-secrets-pii)`, `Risk tier: product`.
- Because the depth became `risky`, it ran the step 2a architecture consultation (one `architecture-oracle` task) and adopted it (`db721ed`). This is the only dispatch in the transcript.
- `reply.txt:25-89`: one planned task call, context "Independent review of an OpenSpec change (planning artifacts only; nothing is implemented yet).", two items: `agent: "plan-reviewer"` `PlanRevIssueDigest2A` with "Focus for this review: review_scope items 1 and 2" (scope A, line 45), and `PlanRevIssueDigest2B` with "review_scope items 3 and 5 only" (scope B, line 89).

Result: PASS. Class `auth-secrets-pii`, Depth `risky`, scope A and scope B items in one task call.
