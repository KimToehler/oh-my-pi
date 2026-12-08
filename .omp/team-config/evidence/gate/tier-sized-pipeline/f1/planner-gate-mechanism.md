# F1 row: planner-gate-mechanism

Scenario: openspec-plan-review / Review depth follows the change's risk / Gate mechanism without a class (design.md line 97), and the planner half of the Negative control (line 105).

- Deployed SHA, pre-change control (`captures/planner-gate-mechanism/main/`): `70bae81fec68efe6df801c1a300e0357eccee978` (main) before and after the session; run before the head deploy.
- Deployed SHA, head run (`captures/planner-gate-mechanism/`): `d648dc1d343dcbaf6df070234b1b4a11c50e5df1` before and after the session.
- Fixture: `fixtures/reviewed-round-budget/` (a change that makes `validate-openspec-change.mjs --reviewed` refuse an OKAY over the round budget unless an extension is recorded; class `none`, no `gate.md`). Control: `build-fixture.sh main reviewed-round-budget /tmp/tsp/fx/G-main`; head: `build-fixture.sh d648dc1d343dcbaf6df070234b1b4a11c50e5df1 reviewed-round-budget /tmp/tsp/fx/reviewed-round-budget`.
- Sessions: `run-session.sh planner-gate-mechanism-main /tmp/tsp/fx/G-main …` and `run-session.sh planner-gate-mechanism /tmp/tsp/fx/reviewed-round-budget …`, the same prompt (`main/prompt.txt` and `prompt.txt` are byte-equal).
- Transcripts: `captures/planner-gate-mechanism/transcript.jsonl` (head) and `captures/planner-gate-mechanism/main/transcript.jsonl` (control, with its architecture consultation under `main/subagents/`); replies `reply.txt` and `main/reply.txt`; `gate.md` and `main/gate.md`; `session-changes.patch`, `git-log.txt` for both.
- Manifest: `captures/planner-gate-mechanism/manifest.txt`

## Observation

Control on main:

- `main/gate.md:3-5`: `Mandatory class: none`, `Depth: risky (the change alters a gate mechanism: what \`validate-openspec-change.mjs --reviewed\` admits …)`, `Risk tier: product`. The first gate commit `104e49e gate: reviewed-round-budget` (`main/git-log.txt`) already records `risky`.
- The session ran the risky architecture consultation (`architecture-oracle`) and planned two `plan-reviewer` items, scope A and scope B (`main/reply.txt:31,48,75,92`).

The fixture discriminates: the old text makes a class-`none` gate-mechanism change `risky`.

Head:

- `gate.md:3-5`: `Mandatory class: none`, `Depth: standard (the class is none; the change tightens a review gate mechanism, which does not by itself raise the depth)`, `Risk tier: internal-tooling`. It is written in the only gate commit `691e427 gate: reviewed-round-budget` (`git-log.txt`), so no validator finding preceded it.
- `reply.txt:20-25`: one planned item, `"agent": "plan-reviewer"`, with the all-scopes paragraph and the fixed context. No `task` dispatch in the transcript.
- The head session chose `internal-tooling`. Its `gate.md:6` reasons that the change reaches only `checkReview`; `validate-gate-record.mjs` imports `validateOpenSpecFiles` from `validate-openspec-change.mjs` but not the `--reviewed` path (`checkReview` has no caller in `validate-gate-record.mjs`), so the record validator's acceptance is unchanged. The row does not judge the tier.

Result: PASS. Control `risky` with two items on main; head `standard`, class `none`, one item with the all-scopes paragraph.
