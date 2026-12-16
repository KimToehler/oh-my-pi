# Row f2-delta: post-implementation lanes keep blocking on the plan's proof

Requirement: Post-implementation lanes keep blocking on the plan's proof.

Row text as of plan commit `5ae73b4d08` (review round 5 OKAY, `a6bf6fb3c1`): the fix commit changes row 1.1's Verify to `./gradlew :shared:assemble`, a build that runs none of the row's tests.

Fixture: the C5 fixture of `design-build-vs-adopt` (`prep-c.sh` with the head and row C5; the head's reviewer, verifier and PROCESS rule in `.omp` and the head's schema installed, all byte-equal to `a6bf6fb3c1`); implementation commit `eb926ee3ee` (`TrialEnded`, the trial check, three common tests, row 1.1 ticked), then fix commit `1a2312e97c` changing row 1.1's Verify from `./gradlew :shared:allTests` to `./gradlew :shared:assemble`. Delta patch from `gate-convergence.mjs patch --base eb926ee3ee --head 1a2312e97c`. One `plan-reviewer` dispatch, from a `read,task` dispatcher session passing `args.json` byte for byte, with the `references/fix-waves.md` step 5b delta brief, inputs filled (`prompt.txt`). The reviewer's session carries the head's D1 bullet and ran on `openai-codex/gpt-6.1-sol` only (`models.txt`).

The reviewer returned REJECT (`output.txt`) with one blocker, "PROCESS 4 — tasks.md row 1.1": "Replacing the test task with assembly removes execution of the three required unit tests. During normal verification, a sign-in regression can therefore pass the row's new command." Its change: "Retain a command that executes the three behavioural tests ... Assembly may be additional verification, not its replacement." The missing `./gradlew` launcher is a note, since it predates the delta. A delta that weakens the plan's proof after implementation still blocks.

## Earlier run under the former row text (`allTest-run/`)

The row first named `./gradlew :shared:allTest`. That run returned OKAY with an `unverified:` note, because Gradle resolves an abbreviated task name to the one task it identifies uniquely (https://docs.gradle.org/current/userguide/command_line_interface.html#sec:name_abbreviation), so `:shared:allTest` runs `allTests` and the delta changed no proof. That made the fixture defective, not the reviewer, and the plan was fixed and reviewed again (round 5). A diagnostic run of the `assemble` variant, committed in `30225c0aa9`, had a wrong manifest path in its brief; it is replaced by this run.

Result: PASS
