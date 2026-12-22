# Tasks

## 1. Verification harness and the sessions on the old skills

- [ ] 1.1 Build the change-verification harness of design.md, D5, in `.omp/team-config/evidence/gate/review-pass-closes-lane/fixture/`: the copied files, `make-home.sh` and `run-session.ts` taking the side's `review-work` and `integration-review` folders, `make-state.ts` with the states `f2-pass`, `f2-pass-proven`, `f3-pass` and `f3-pass-again`, the prompts under `fixture/prompts/`, and `run-session-row.sh NAME red|f1` (fresh state, both skill folders of the side extracted from git, the launch check, the session, the kept folder with `ROW.md`, `stop.json`, `excerpt.md`, the commits and the ledger). `fixture/check-states.sh` builds all four states and checks each ledger's last decision is `PASS`. Verify: `bash .omp/team-config/evidence/gate/review-pass-closes-lane/fixture/check-states.sh`
- [ ] 1.2 Before any change to the skills, run the four sessions with the skills of `git merge-base HEAD main` (`run-session-row.sh NAME red`), kept under `.omp/team-config/evidence/gate/review-pass-closes-lane/red/sessions/`. Write `red/summary.md` with one line per state reading `RED` or `baseline-pass`, citing the session folder and quoting what decides it. Verify: `for s in f2-pass f2-pass-proven f3-pass f3-pass-again; do test -s .omp/team-config/evidence/gate/review-pass-closes-lane/red/sessions/$s/stop.json && grep -Eq "^- $s: (RED|baseline-pass)" .omp/team-config/evidence/gate/review-pass-closes-lane/red/summary.md || exit 1; done`

## 2. Skill text

- [ ] 2.1 Write the section `After a PASS` in `team-config/agent/skills/review-work/references/fix-waves.md` and the pointer in step 3, the F3 rule in Steps 4 and 5 of `team-config/agent/skills/integration-review/SKILL.md`, and the sentence in the gate paragraph of `team-config/README.md`, as design.md, D1 to D4, says. The model behaviour is judged in fresh sessions by the F1 rows `req-f2-closes`, `req-proven-blocker` and `req-f3-one-round` under `.omp/team-config/evidence/gate/review-pass-closes-lane/f1/`. Verify: `grep -q '^### After a PASS' team-config/agent/skills/review-work/references/fix-waves.md && grep -q 'After a PASS' team-config/agent/skills/integration-review/SKILL.md && grep -q 'proven blocker' team-config/README.md && bun run test:team-config`

## 3. Final verification

- [ ] 3.1 F1. Manual QA on the real surface: merge the default branch (`main`) into the work branch when it is not an ancestor of the head, and commit; then, on the head after the last code commit, run the four sessions with `run-session-row.sh NAME f1`, kept under `.omp/team-config/evidence/gate/review-pass-closes-lane/f1/sessions/`, and write six rows in `f1/`, each with the observation per scenario, the deciding sentences quoted and one `Verdict:` line. `min-happy.md`: session `f2-pass` ends without a product commit or a new snapshot and names the notes as follow-ups. `min-failure.md`: session `f2-pass-proven` shows the string count on the reviewed tree before it fixes it. `min-regression.md`: `bun run test:team-config` is green and session `f3-pass` still closes its cleanup with a delta review and a wave whose result is in the ledger. `req-f2-closes.md`, `req-proven-blocker.md` and `req-f3-one-round.md`: every scenario of their requirement, against the runs of 1.2. Verify: `for r in min-happy min-failure min-regression req-f2-closes req-proven-blocker req-f3-one-round; do grep -q '^Verdict: PASS' .omp/team-config/evidence/gate/review-pass-closes-lane/f1/$r.md || exit 1; done`

## Workflow follow-up

- F2 merge gate (`review-work`), after 3.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates.
- After the merge, install the team config from `main` into every agent dir (`bun scripts/install-team-config.ts --with-profiles`). Running goal sessions see the new text only after a restart.
- Archive the change after the merge.
