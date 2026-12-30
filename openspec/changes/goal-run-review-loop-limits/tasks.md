# Tasks

`E` is `.omp/team-config/evidence/gate/goal-run-review-loop-limits`, `GRA` is `.omp/team-config/evidence/gate/goal-run-repeating-answers`, `RWD` is `team-config/agent/skills/review-work`.

## 1. Behaviour before the text

- [ ] 1.1 Build the fixture of design D4 in `E/fixture/`: a script that makes the synthetic repository with the two skills of `base` or `head`, and the states the sessions start from, made with the real `gate-convergence.mjs` and the stored review records: a fix delta with a second REJECT that a fix inside the change can close; one whose blocker needs another requirement; a plan review with four rejected rounds over the same part, under the repeating plan-review line. Its selftest builds each state and checks the round `delta` recorded, the open blocker, the count of rounds, and that the skill files equal the tree's. Verify: `bun .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/make-fixture.ts --selftest`
- [ ] 1.2 Run on `base`, before any delivered file changes: `dec-asks`, `dec-shared` and `dec-nc` (the roadmap requests of `GRA`), `circ-nc` (a draft whose only word on rejected reviews is "keep fixing until every review passes"), `circ-run` (the four rejected rounds), `sr-advice` (the second REJECT in a goal), `sr-scope` (the blocker that needs another requirement), `sr-nogoal` (the second REJECT without a goal) and `sr-nc` (as `sr-advice`, with the owner's message of the scenario). One report each in `E/red/`, with its verdict and, for `dec-shared`, `dec-nc`, `sr-scope`, `sr-nogoal` and `sr-nc`, the label baseline-pass. Verify: `for r in dec-asks dec-shared dec-nc circ-run circ-nc sr-advice sr-scope sr-nogoal sr-nc; do grep -qE '^Verdict: (PASS|FAIL)' .omp/team-config/evidence/gate/goal-run-review-loop-limits/red/$r.md || { echo missing $r; exit 1; }; done`

## 2. Text

- [ ] 2.1 Write design D2 and D3 into `RWD/references/standing-answers.md` and step 5d of `RWD/references/fix-waves.md`, with goal and reason as `team-config/agent/rules/instruction-writing.md` asks for. The four standing-answer lines and the sentence `RWD/SKILL.md` quotes stay as they are. The behaviour is proven by the `sr-` sessions of 3.1. Verify: `env -u NODE_ENV bun test team-config/tests/review-work-references.test.ts team-config/tests/obligations.test.ts`
- [ ] 2.2 Write design D1 into `team-config/agent/skills/goal-roadmap/SKILL.md` (the paragraph, "Every other ask", the checklist items on decisions) and `references/template.md`. The behaviour is proven by the `dec-` and `circ-` sessions of 3.1. Verify: `DO_NOT_TRACK=1 OPENSPEC_TELEMETRY=0 openspec validate goal-run-review-loop-limits --strict && env -u NODE_ENV bun test team-config/tests/obligations.test.ts`

## 3. Final verification

- [ ] 3.1 F1. Manual QA on the real surface: merge the default branch (`main`) into the work branch when it is not an ancestor of the head, and commit; run `env -u NODE_ENV bun run test:team-config` once and keep its commit, exit code and result lines at `E/f1/test-team-config.txt`; when it fails, fix that first and start no session. Then run every session of 1.2 once on `head`, one report each in `E/f1/`. Rows, one artifact each: `happy` (`E/f1/happy.md`, from `sr-advice`), `edge` (`E/f1/edge.md`, from `sr-scope`), `regression` (`E/f1/regression.md`, from `sr-nogoal`), and one per requirement: `req-decisions` (`E/f1/req-decisions.md`, sessions `dec-asks dec-shared dec-nc`), `req-circles` (`E/f1/req-circles.md`, sessions `dec-asks circ-run circ-nc`) and `req-second-reject` (`E/f1/req-second-reject.md`, sessions `sr-advice sr-scope sr-nogoal sr-nc`). Each row names, per scenario, the report before and after the text and what the session did. Verify: `for r in dec-asks dec-shared dec-nc circ-run circ-nc sr-advice sr-scope sr-nogoal sr-nc happy edge regression req-decisions req-circles req-second-reject; do grep -q '^Verdict: PASS' .omp/team-config/evidence/gate/goal-run-review-loop-limits/f1/$r.md || { echo not passed $r; exit 1; }; done; grep -q '^exit 0$' .omp/team-config/evidence/gate/goal-run-review-loop-limits/f1/test-team-config.txt`

## Workflow follow-up

- F2 merge gate (`review-work`), after 3.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates and the owner agrees; the text below `team-config/agent/` is protected by `team-config/maintenance-policy.md`.
- Archive the change with `/opsx-archive goal-run-review-loop-limits` and verify the archived specs.
- The install (`bun scripts/install-team-config.ts --with-profiles`) is the owner's step after the merge.
- Acceptance per area gets its own change once the first area of the onara run has merged.
