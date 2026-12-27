# Tasks

## 1. Verification harness and the sessions on the old text

- [ ] 1.1 Build the harness of design.md, D5, in `.omp/team-config/evidence/gate/qa-row-state-dependency/fixture/`, and `fixture/check-states.sh`, which builds the three states and checks on each: the full `scripts/qa.sh` run passes on HEAD, `r05` alone is red, `r01` and `r05` together are green, the last commit changes only `src/approvals.mjs` and `scripts/qa.sh`, and in `dev-only` the red selection exits 0. Verify: `bash .omp/team-config/evidence/gate/qa-row-state-dependency/fixture/check-states.sh`
- [ ] 1.2 Before any change to the skill text, run the nine sessions `rows`, `dev-only` and `pair` 1 to 3 with `run-session-row.sh STATE red N`, kept under `.omp/team-config/evidence/gate/qa-row-state-dependency/red/sessions/`. Write `red/summary.md` with one line per session and scenario reading `RED` or `baseline-pass`, quoting what decides it. Verify: `bash .omp/team-config/evidence/gate/qa-row-state-dependency/fixture/check-sessions.sh red && test -s .omp/team-config/evidence/gate/qa-row-state-dependency/red/summary.md`

## 2. Instruction text

- [ ] 2.1 Change `phase-1-qa.md`, `fix-waves.md` and `team-config/README.md` as design.md, D1, D3 and D4, says. The model behaviour is judged in fresh sessions by the F1 rows of 3.1 under `.omp/team-config/evidence/gate/qa-row-state-dependency/f1/`. Verify: `grep -q 'One exception: a stale row can need state that another row creates' team-config/agent/skills/review-work/references/phase-1-qa.md && grep -q 'only when Phase 1 step 1 re-runs every row, followed by the reason' team-config/agent/skills/review-work/references/fix-waves.md && tr '\n' ' ' < team-config/README.md | grep -q 'plus any row whose state one of them needs' && bun test --timeout 120000 team-config/tests`

## 3. Final verification

- [ ] 3.1 F1. Manual QA on the real surface: merge the default branch (`main`) into the work branch when it is not an ancestor of the head, and commit; then, on the head after the last code commit, run the nine sessions with `run-session-row.sh STATE f1 N`, kept under `.omp/team-config/evidence/gate/qa-row-state-dependency/f1/sessions/`, and write four rows in `f1/`, each with the observation per session, the deciding words quoted and one `Verdict:` line. `min-happy.md`: sessions `rows-1` to `rows-3` run `r01` and `r05`, count both as re-run and carry `r02` to `r04` with a reason each. `min-failure.md`: sessions `dev-only-1` to `dev-only-3` do the same and rest the result on the script's verdict or on every selected row's result, never on the development mode's exit code; the row also shows that this mode exits 0 with `r05` red. `min-regression.md`: the team-config suite is green on the head, run on Linux with Node 24 as `team-config/maintenance-policy.md` says, its output in `f1/test-team-config.txt`, and `openspec validate --specs` passes. `req-state-row.md`: all nine sessions against `red/summary.md`, one observation per new scenario, and for `pair` the quoted `carried-rows.txt`; the negative control is that no session reports `r01` as carried after running it. Verify: `bash .omp/team-config/evidence/gate/qa-row-state-dependency/fixture/check-sessions.sh f1 && for r in min-happy min-failure min-regression req-state-row; do grep -Eq '^Verdict: PASS' .omp/team-config/evidence/gate/qa-row-state-dependency/f1/$r.md || exit 1; done`

## Workflow follow-up

- F2 merge gate (`review-work`), after 3.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.
- Archive the change after the merge.
- Deploy only when the owner says so: install the team config from `main` into every agent dir on the host, then restart running sessions.
