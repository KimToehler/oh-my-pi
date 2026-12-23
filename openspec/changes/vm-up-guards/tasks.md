# Tasks

Paths: `E` = `.omp/team-config/evidence/gate/vm-up-guards`, `Q` = `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs`, `T` = `team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`. Verify commands spell them out and run from the root of the change's worktree. Each test is named `<prefix>: <scenario name>`; a Verify command passes only when exactly the given number of tests ran and passed.

## 1. Refusals and start errors

- [ ] 1.1 Write the two `up-config` tests first, run them on the unchanged `Q` and keep their RED output at `E/red/config.txt`; then refuse `--config` (design D1) and add the exception to the exit-code paragraph of `SKILL.md` (D7). Verify: `bash -c 'set -o pipefail; node --test --test-reporter tap --test-name-pattern "^up-config: " team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs | grep -x "# pass 2"'`
- [ ] 1.2 Add the failing start to the fake `lume.cjs` (D6) and write the three `up-start` tests, run them on the unchanged `Q` and keep their RED output at `E/red/start.txt`; then implement D2 and extend the "A refused `vm up`" bullet of `SKILL.md` (D7). Verify: `bash -c 'set -o pipefail; node --test --test-reporter tap --test-name-pattern "^up-start: " team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs | grep -x "# pass 3"'`

## 2. Build ownership

- [ ] 2.1 Extend the `ps` and `sysctl` fakes and `fake-build.mjs`, add the preload (D6), and write the six `build-orphan` tests; run them on the unchanged `Q` and keep their RED output at `E/red/build-orphan.txt`; then implement D3 and D4. A part of a test that the unchanged code already passes, such as a live build left alone, is labelled baseline-pass in that file and is also run once with the check it guards removed. The negative control varies the start time and the boot session one at a time. Verify: `bash -c 'set -o pipefail; node --test --test-reporter tap --test-name-pattern "^build-orphan: " team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs | grep -x "# pass 6"'`
- [ ] 2.2 Write the three `build-end` tests, run them on the code of 2.1 and keep their RED output at `E/red/build-end.txt`; the signal test covers SIGINT, SIGTERM and SIGHUP and checks the signal `vm up` ended by. Then implement D5. Verify: `bash -c 'set -o pipefail; node --test --test-reporter tap --test-name-pattern "^build-end: " team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs | grep -x "# pass 3"'`
- [ ] 2.3 Run the whole test file, which holds the unchanged behaviour of the lane, and adjust only tests that asserted the replaced `cannot start` message or the exact lease record. Verify: `node --test team-config/agent/skills/app-qa-drivers/scripts/qa.test.mjs`

## 3. Final verification

- [ ] 3.1 F1. Manual QA on the real surface: merge the default branch (`main`) into the work branch when it is not an ancestor of the head, and commit; then run the head's `Q` in a repository with a `vm` section, with real lume VMs, and write one report per row in `E/f1/`. `min-happy.md`: `vm up`, a routed preflight and `vm down` pass. `min-edge.md`: a real Gradle build whose `vm up` gets SIGKILL, then `vm up` again; the old build's processes are gone before the new build starts and its artifact is staged. `min-regression.md`: a second `vm up` in one lease reuses the clone, and `vm status` from another worktree during a build leaves that build alone. `limit.md`: with two scratch VMs cloned from the image running, one started with its name first and one with its name last, both with `--vnc disabled`, `vm up` exits 2 within 15 s of the failed start with the limit and both names, both still run, and the scratch VMs are deleted afterwards. `req-config.md`, `req-start.md`, `req-build-orphan.md`, `req-build-end.md`: per scenario of the requirement its RED output (or the baseline-pass and guard-removal run of 2.1) and its GREEN run on the head; `req-build-end.md` also shows a real build ended by Ctrl-C and one ended by closing its terminal. Before the limit row, check with `lume ls` that no VM of another session runs, and stop none. Verify: `bash -c 'for f in min-happy min-edge min-regression limit req-config req-start req-build-orphan req-build-end; do grep -qx "Verdict: PASS" .omp/team-config/evidence/gate/vm-up-guards/f1/$f.md || exit 1; done'`

## Workflow follow-up

- F2 merge gate (`review-work`), after 3.1 and never a checkbox: the record binds every file of this folder by `plan_sha256`, tasks.md included, so the folder is final before the F2 snapshot.
- Merge only after the F2 record validates, and after the owner agreed.
- After the merge: archive the change, which removes the three taken items from `docs/follow-ups/app-qa.md`, and install the team config from `main` with `bun scripts/install-team-config.ts --with-profiles`.
