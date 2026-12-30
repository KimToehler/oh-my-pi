# Design

## Context

`main()` in `team-config/agent/skills/review-work/scripts/gate-convergence.mjs` calls `parseArgs` from `node:util` in strict mode and looks at `values.help` only afterwards. Strict parsing throws on an unknown option, on a string option without its value (also when the next argument starts with a dash) and on a value for a boolean option, so each of these ends the run before the help is reached: message on stderr, exit code 1, nothing on stdout. The existing test "gate-convergence usage: help prints the text and changes nothing" covers only the unknown option. See proposal.md for the motivation.

## Verification plan

- No expensive level: the modified requirement is shown by two integration tests in `team-config/agent/skills/review-work/scripts/gate-convergence.test.mjs`, which start the script as a process: the existing "gate-convergence usage: help prints the text and changes nothing" for the unchanged scenarios, and the new "gate-convergence usage: a malformed option fails next to help" of tasks.md 1.1 for the two added ones. The script does not change, so both have a baseline-pass run on it, and 1.1 shows with a changed copy of the parser call that the new test can fail.
