# Design

## Context

The command-line block of `scripts/install-team-config.ts` (`if (import.meta.main)`) reads its one flag with `process.argv.includes("--with-profiles")` and then calls `runInstall`. Everything before `runInstall` only resolves paths and reads directories. See proposal.md for the motivation.

## Goals / Non-Goals

**Goals:** the command line is decided completely before the target directories are resolved.

**Non-Goals:** a change to `runInstall`, `installTeamConfig` or `teamConfigTargets`; callers that import them are unaffected.

## Decisions

**D1: `parseArgs` from `node:util` in strict mode, without positionals.** Options `with-profiles` (boolean) and `help` (boolean, short `h`). It refuses unknown options, values for boolean flags and positional arguments, and its message names the argument. A hand-written comparison of `process.argv` against a list would need its own rules for `--flag=value` and `--`.

**D2: errors go to stderr with the usage text and exit code 2.** The block catches only the error of `parseArgs`, prints its message and the usage text, and exits. `scripts/deploy-local.sh` treats every non-zero exit alike. An unknown argument wins over `--help`, because strict parsing fails first; both ways nothing is written.

**D3: the usage text is one constant** in the script, printed by both paths. The header comment keeps its explanation and names the same call.

### Build vs. adopt: command-line parsing
- Repository: `scripts/codesign.ts:777` and `scripts/inline-functions.ts:986` already use `parseArgs` from `node:util`
- Platform: not searched, covered above
- Candidates: not searched, covered above
- Decision: adopt `parseArgs` from `node:util`

## Verification plan

- No expensive level: both requirements are shown by integration tests in `scripts/install-team-config.test.ts`, describe "installer command line", named in tasks.md 1.1; they start the script as a process with a temporary home directory.

## Risks / Trade-offs

- [A private wrapper passes an argument that was ignored until now] → it stops with a message that names the argument, and nothing is changed.
- [The wording of the `parseArgs` message changes with Bun] → the tests look for the argument in stderr, not for the sentence.
