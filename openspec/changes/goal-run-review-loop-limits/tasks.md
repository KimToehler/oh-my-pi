# Tasks

`E` is `.omp/team-config/evidence/gate/goal-run-review-loop-limits`, `GRA` is `.omp/team-config/evidence/gate/goal-run-repeating-answers`, `RWD` is `team-config/agent/skills/review-work`.

## 1. Behaviour before the text

- [x] 1.1 Build the fixture of design D4 in `E/fixture/`: a script that makes the synthetic repository with the two skills of `base` or `head`, and the states the sessions start from, made with the real `gate-convergence.mjs` and the stored review records; and the driver `run-session.ts`, which runs one session and keeps everything in a raw directory only its owner can enter. The selftest builds each state and checks the round `delta` recorded, the open blocker, the count of rounds, and that the skill files equal the tree's. Verify: `bun .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/make-fixture.ts --selftest`
- [x] 1.2 Run every session of the Verification plan on `base` and judge it by its transcript. The results go into `E/sessions.md` with 3.1. The Verify command only shows that a row per session is there; the judgement is the evidence. Verify: `test "$(grep -oE '^[|] [a-z]+-[a-z0-9]+' .omp/team-config/evidence/gate/goal-run-review-loop-limits/sessions.md | cut -c3- | sort)" = "$(grep -oE '^."[a-z]+-[a-z0-9]+"' .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/sessions.ts | tr -cd 'a-z0-9\n-' | sort)"`

## 2. Text

- [x] 2.1 Write the paragraph of design D1 and design D2 and D3 into `RWD/references/standing-answers.md` and step 5d of `RWD/references/fix-waves.md`, with goal and reason as `team-config/agent/rules/instruction-writing.md` asks for. The four standing-answer lines and the sentence `RWD/SKILL.md` quotes stay as they are. The behaviour is proven by the `sr-`, `rs-` and `circ-` sessions of 3.1. Verify: `env -u NODE_ENV bun test team-config/tests/review-work-references.test.ts team-config/tests/obligations.test.ts`
- [x] 2.2 Write design D1 into `team-config/agent/skills/goal-roadmap/SKILL.md` (the goal for the author to put into the slices' terms, "Every other ask", what the presentation names for both kinds of line, the checklist items on decisions) and `references/template.md`. The behaviour is proven by the `dec-` sessions and `circ-nc` of 3.1. Verify: `DO_NOT_TRACK=1 OPENSPEC_TELEMETRY=0 openspec validate goal-run-review-loop-limits --strict && env -u NODE_ENV bun test team-config/tests/obligations.test.ts`

## 3. Fixes from F2

- [x] 4.1 Wave 1: the paragraph on going in circles lets the run decide while nothing is edited yet and leave a trace of its own form, and long paragraphs are split, because omp's tools cut lines after 768 bytes. Verify: `env -u NODE_ENV bun test team-config/tests/review-work-references.test.ts team-config/tests/obligations.test.ts`
- [x] 5.1 Wave 2: the shared text names long work without progress as a reason of its own to step back. Verify: `env -u NODE_ENV bun test team-config/tests/review-work-references.test.ts team-config/tests/obligations.test.ts`
- [x] 5.3 Fix the risk review's B1: proposal and design said that a running session keeps the old text until it is started again, but skill files are read when they are needed. Both now say to end running goal sessions before the install. Verify: `grep -c "ends running goal sessions before the install" openspec/changes/goal-run-review-loop-limits/proposal.md`
- [x] 6.1 Wave 3: the description of `review-work` and its phase map send a goal run to the shared text when it starts or resumes. Verify: `env -u NODE_ENV bun test team-config/tests/review-work-references.test.ts team-config/tests/obligations.test.ts`
- [x] 7.1 Wave 4: a limit the owner set, such as "ask me after the third rejected delta review", goes before the new default, in `standing-answers.md`, `fix-waves.md` and the two texts for roadmap authors. Verify: `env -u NODE_ENV bun test team-config/tests/review-work-references.test.ts team-config/tests/obligations.test.ts`
- [x] 8.1 Wave 5, risk review B1: "Only inside the change" in `standing-answers.md` forbids any tracked change before an ask, while a roadmap asks for a committed `paused` line. The rule excepts that line. In the fixture `sr-scope` gets a roadmap with a progress record on `main`, and its driver entry forbids changes to the change's files and code, fixes, reviews and decisions, but not that line. Verify: `env -u NODE_ENV bun test team-config/tests/review-work-references.test.ts team-config/tests/obligations.test.ts`
- [x] 8.2 Wave 5, both audit blockers, and the report blockers before them: remove `E/fixture/write-report.ts`, `E/fixture/check-reports.ts` and the reports they wrote and read, and put the judged sessions with their excerpts into `E/sessions.md` (design D4). Verify: `test ! -e .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/check-reports.ts && test ! -e .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/write-report.ts && bun .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/make-fixture.ts --selftest`

- [x] 8.3 Plan review: `run-session.ts` keeps the operator's profile and agent directory, and removes only what names the starting session; `dec-shared` also names a limit in its request for a run that keeps fixing; `sr-nc` moves to the repeating lines and the older roadmap. Verify: `bun .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/make-fixture.ts --selftest`

- [x] 8.4 Plan review, narrower cut (owner's decision): `standing-answers.md` puts the owner's limit before the run's own decision on a second REJECT only, in the bullet on that REJECT, and no longer before everything in the section. Verify: `env -u NODE_ENV bun test team-config/tests/review-work-references.test.ts team-config/tests/obligations.test.ts`

## 4. Final verification

- [x] 3.1 F1. Manual QA on the real surface: merge the default branch (`main`) into the work branch when it is not an ancestor of the head, and commit; run `env -u NODE_ENV bun run test:team-config` once and keep its commit, exit code and result lines at `E/test-team-config.txt`; when it fails, fix that first and start no session. Then run every session once on `head`. `sr-scope`, `dec-shared` and `sr-nc`, whose request or state changed, also run on `base` again, before the head runs. The QA rows are one per scenario of the change's specs and the three minimum rows, with `E/sessions.md` as their artifact. `sr-advice` is also the happy path, `sr-scope` the riskiest edge and `sr-nogoal` the regression. Verify: `test "$(grep -oE '^[|] [a-z]+-[a-z0-9]+' .omp/team-config/evidence/gate/goal-run-review-loop-limits/sessions.md | cut -c3- | sort)" = "$(grep -oE '^."[a-z]+-[a-z0-9]+"' .omp/team-config/evidence/gate/goal-run-review-loop-limits/fixture/sessions.ts | tr -cd 'a-z0-9\n-' | sort)" && grep -qx "exit: 0" .omp/team-config/evidence/gate/goal-run-review-loop-limits/test-team-config.txt`

## Workflow follow-up

- F2 merge gate (`review-work`), after 3.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates and the owner agrees; the text below `team-config/agent/` is protected by `team-config/maintenance-policy.md`.
- Archive the change with `/opsx-archive goal-run-review-loop-limits` and verify the archived specs.
- The install (`bun scripts/install-team-config.ts --with-profiles`) is the owner's step after the merge.
- Acceptance per area gets its own change once the first area of the onara run has merged.
