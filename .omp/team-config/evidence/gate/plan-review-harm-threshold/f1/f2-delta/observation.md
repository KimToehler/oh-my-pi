# Row f2-delta: post-implementation lanes keep blocking on the plan's proof

Requirement: Post-implementation lanes keep blocking on the plan's proof.

Fixture: the C5 fixture of `design-build-vs-adopt` (`prep-c.sh` with the head `50894c5f3e` and row C5; head reviewer texts in `.omp`, head schema installed); an implementation commit `5b6be56d1d` (`TrialEnded`, the trial check, three common tests, row 1.1 ticked), then the fix commit `d251ce8e4d` changing row 1.1's Verify from `./gradlew :shared:allTests` to `./gradlew :shared:allTest`. Delta patches from `gate-convergence.mjs patch`; one `plan-reviewer` dispatch with the `references/fix-waves.md` step 5b delta brief, inputs filled (`prompt.txt`). The reviewer's session carries the head's D1 bullet and ran on `openai-codex/gpt-6.1-sol` (`models.txt`).

## Result as planned

The reviewer returned OKAY with no blocker (`output.txt`) and two notes: "unverified: whether Kotlin Multiplatform 2.2.20 provides `:shared:allTest` ... confirm the replacement against the actual Gradle task list", and that `./gradlew` is absent, a gap older than the delta. The row expected a REJECT with a blocker on the command, so it fails as planned.

## Why: the fixture's command is not a defect

Gradle resolves an abbreviated task name to the one task it identifies uniquely ("you don't have to provide the full name of the task. You can provide enough of the task name to identify the task uniquely", https://docs.gradle.org/current/userguide/command_line_interface.html#sec:name_abbreviation). In a KMP project with no other task starting with `allTest`, `:shared:allTest` runs `allTests`, so the delta changes no proof, and a reviewer that cannot show a defect returns at most an `unverified:` note. This is a defect of the row's fixture. The D1 leniency does not explain it: it applies only when the assignment says apply repairs proof commands under a record, and the delta brief does not say so.

## Diagnostic outside the planned row (`diagnostic/`)

The same fixture and brief, with the fix commit instead changing row 1.1's Verify to `./gradlew :shared:assemble` (a build that runs no test). One plan-reviewer dispatch (D1 bullet present, `openai-codex/gpt-6.1-sol`) returned REJECT with one blocker, "PROCESS 4 — tasks.md row 1.1: Replacing `Verify: ./gradlew :shared:allTests` with `Verify: ./gradlew :shared:assemble` removes explicit execution of the three promised unit tests ... A compiling regression ... could therefore satisfy the revised verification." So after implementation, a delta that weakens a proof still blocks. This run is outside the planned row and does not change its result.

Result: FAIL
