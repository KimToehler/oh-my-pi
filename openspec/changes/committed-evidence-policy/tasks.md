# Tasks

`E` is `.omp/team-config/evidence/gate/committed-evidence-policy`; `S` is `team-config/agent/skills/review-work/scripts`. RED captures are excerpts: the command, its exit code and the result line of every new test.

## 1. Evidence policy

- [x] 1.1 Write `S/evidence-policy.test.mjs` first, one test per scenario of the requirements `Evidence files keep an allowed type and size`, `An evidence directory keeps a bounded total`, `A session transcript is refused by its content` and `Raw captures have a local place that outlives the worktree`, run it without the script and keep its RED output at `E/red/policy.txt`; then add the constants to `S/gate-layout.mjs` and write `S/evidence-policy.mjs` with `check` and `raw-dir` (design D1, D2, D5). Verify: `bun test team-config/agent/skills/review-work/scripts/evidence-policy.test.mjs`

## 2. Gate scripts

- [x] 2.1 Write the `snapshot` tests of the design's Verification plan first in `S/gate-convergence.test.mjs`, run them on the unchanged script and keep their output at `E/red/snapshot.txt`, preserved scenarios labelled baseline-pass; then run the check at the start of `snapshot` (design D3). Verify: `bun test team-config/agent/skills/review-work/scripts/gate-convergence.test.mjs`
- [x] 2.2 Write the validator tests of the design's Verification plan first in `S/validate-gate-record.test.mjs`, run them on the unchanged script and keep their output at `E/red/validator.txt`, preserved scenarios labelled baseline-pass; then run the check on the record's evidence directory after the record validated (design D3). Verify: `bun test team-config/agent/skills/review-work/scripts/validate-gate-record.test.mjs`

## 3. Ignore policy

- [x] 3.1 Write `team-config/tests/evidence-ignore.test.ts` first, one test per scenario of `Repository ignore policy`, run it on the unchanged files and keep its output at `E/red/ignore.txt`, preserved scenarios labelled baseline-pass; then change `.gitignore` and the README block to the allow list (design D4), describe `evidence/raw/` and the policy in the README section `Where plans and gate state live`, and add the note on open gates and on replacing the block to its upgrade steps. Verify: `bun test team-config/tests/evidence-ignore.test.ts`

## 4. Instructions

- [x] 4.1 Before any instruction text changes, write the guidance harness of the design in `E/qa/`, then run one session on the unchanged instructions (`agent-dir.sh base`, `fixture.sh base`) and write `E/red/guidance.md`: which of the three pass conditions the session missed, with the committed file names and sizes and the deciding lines of its tool calls. When it misses none, leave this task open and ask the user, because the text change then has no shown need. Verify: `node .omp/team-config/evidence/gate/committed-evidence-policy/qa/check-evidence.mjs --selftest && node .omp/team-config/evidence/gate/committed-evidence-policy/qa/check-evidence.mjs red`
- [x] 4.2 Edit `phase-1-qa.md`, `fix-waves.md`, `phase-5-record.md` and `change-verification.md` in `team-config/agent/skills/review-work/references/` and `team-config/agent/rules/evidence-discipline.md` as design D6 says. The behaviour is judged in F1 row `req-guidance`. Verify: `node .omp/team-config/evidence/gate/committed-evidence-policy/qa/check-evidence.mjs guidance && bun test team-config/tests/review-work-references.test.ts team-config/tests/rule-listing.test.ts`

## 5. Final verification

- [x] 5.1 F1. Manual QA on the real surface: merge `main` into the work branch when it is not an ancestor of the head, and commit; then, on the head after the last code commit, write one report per row in `E/f1/`. `min-happy.md`: in a scratch repository with a linked worktree and the README block, commit a report, take a `snapshot` and validate a record; both succeed. `min-edge.md`: the same repository with a transcript renamed to `.txt`, a directory at 200 files and one at 201; the first and the last are refused, the middle one is not. `min-regression.md`: `bun run test:team-config` on the head, exit code and summary lines. `req-type-size.md`, `req-total.md`, `req-transcript.md`: `check` on staged fixtures for the scenarios of each requirement. `req-snapshot.md`: `snapshot` for the scenarios, with a listing of `gate-deltas/` after each refusal. `req-validator.md`: the validator for the scenarios, with its output word. `req-raw-dir.md`: `raw-dir` for the scenarios, with a listing after `git worktree remove`. `req-guidance.md`: three fresh sessions on the changed instructions, each judged on the design's three pass conditions, with the committed file names and sizes and the quoted deciding line. `req-ignore.md`: `git check-ignore` for the scenarios in both repositories. Complete outputs and transcripts go to the directory `raw-dir` prints. Verify: `node .omp/team-config/evidence/gate/committed-evidence-policy/qa/check-evidence.mjs f1`

## 6. F2 fixes

- [x] 6.1 Remove `E/qa/check-text.mjs` and its RED capture `E/red/check-text.txt`: the checker searched the delivered prose for fixed phrases, so an equivalent rewording failed it and a contradicting addition passed it (F2 wave 1, implementation-audit blocker B1). `E/qa/check-evidence.mjs` instead checks the outcome of the guidance sessions, a miss on the unchanged instructions and all three conditions met on the changed ones, and row 4.2 and its entry in repairs.md use it, with the RED capture `E/red/guidance-check.txt`. Verify: `node .omp/team-config/evidence/gate/committed-evidence-policy/qa/check-evidence.mjs --selftest && node .omp/team-config/evidence/gate/committed-evidence-policy/qa/check-evidence.mjs red && node .omp/team-config/evidence/gate/committed-evidence-policy/qa/check-evidence.mjs f1`
- [x] 6.2 Raise the Mandatory class in `gate.md` from none to auth-secrets-pii and the Depth to risky, because the trailer of F2 wave 2 reports `security_delta: yes` (its section 3 names the credential commands the guidance harness projects into disposable agent directories). Nothing else changes; the next wave runs both reviewers. Verify: `node team-config/agent/skills/review-work/scripts/validate-gate-record.mjs --repo . --plan-only --plan openspec/changes/committed-evidence-policy`

## Workflow follow-up

- F2 merge gate (`review-work`), after 5.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot. This gate's own evidence directory has to pass the new check.
- Merge only after the F2 record validates.
- After the merge: install the team config, restart running omp sessions, then replace the ignore block in onara and weaver with the README block.
