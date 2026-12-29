# Proposal

## Why

`gate-convergence.mjs` has ten commands and 17 options, but `--help` fails with "Unknown option" and no other call lists them. Whoever runs a gate finds them in the review-work references, in the source, or one refusal message at a time. The owner decided on 2026-12-29 that the script gets a usage text.

## What Changes

- `gate-convergence.mjs --help` (short form `-h`), with or without a command, prints a usage text on stdout and exits zero. It needs neither `--repo` nor `--plan`, and it reads and writes no gate state.
- The usage text lists every command with the options it reads, and every option with its value and meaning.
- An unknown option still fails, also next to `--help`. Every call without `--help` or `-h` behaves as before.
- Out of scope: a help option for `validate-gate-record.mjs` and the other scripts of the skill, changed refusal messages, a separate text per command, and any change to the review-work instructions.

## Capabilities

### New Capabilities
- `gate-convergence-usage`: what `gate-convergence.mjs` prints when it is asked for help, and that asking changes nothing. No existing capability holds the script's command line: `gate-workspace-layout` decides where it keeps files, `post-implementation-review` what a gate decides.

### Modified Capabilities
None.

## Impact

- `team-config/agent/skills/review-work/scripts/gate-convergence.mjs`: `main()` and the option table it passes to `parseArgs`.
- `team-config/agent/skills/review-work/scripts/gate-convergence.test.mjs` (already in `test:team-config`): two tests.
- The script is part of the installed team config, so each machine gets the change with its next `bun scripts/install-team-config.ts --with-profiles`.
- No new dependency, no change to the ledger format.

## Follow-ups taken

- `docs/follow-ups/review-work.md`: - `gate-convergence.mjs` rejects `--help` and prints no usage, although task 2.1 of the change asked for help text, so its options can be found only in the workflow texts and in refusal messages. `team-config/agent/skills/review-work/scripts/gate-convergence.mjs:780`. Source: `goal-run-repeating-answers` `.omp/team-config/evidence/gate/goal-run-repeating-answers/wave-1/implementation-audit-trailer.txt`, N1
- `docs/follow-ups/review-work.md`: - `gate-convergence.mjs` has neither a help option nor usage output, which task 2.1 of the change promises; add a short usage text. `team-config/agent/skills/review-work/scripts/gate-convergence.mjs:780`. Source: `goal-run-repeating-answers` `.omp/team-config/evidence/gate/goal-run-repeating-answers/wave-1/strategic-risk-review-trailer.txt`, note 1

## Follow-ups destination

`docs/follow-ups/`
