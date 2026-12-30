# Proposal

## Why

The spec `gate-convergence-usage` promises the usage text for every call with `--help` and no unknown option. The script keeps that promise only when the other options are complete: `--help --repo`, with the path forgotten, ends with "argument missing" and exit code 1, and so does `--help=x`, because `--help` takes no value. The owner decided on 2026-12-30 that the spec changes and the script stays as it is, because the error message already names the option.

## What Changes

- The requirement "Help prints the usage and changes no gate state" names two more cases that still fail next to `--help`: an option without its value, and a value for an option that takes none.
- Two scenarios and one test hold these cases.
- `gate-convergence.mjs` does not change, and no call behaves differently.
- Out of scope: printing the usage text for a malformed call, other error messages, and an empty value such as `--repo=`, which counts as a value.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `gate-convergence-usage`: the requirement "Help prints the usage and changes no gate state" limits the help guarantee to calls whose options are complete.

## Impact

- `openspec/specs/gate-convergence-usage/spec.md`, through the archive of this change.
- `team-config/agent/skills/review-work/scripts/gate-convergence.test.mjs` (already in `test:team-config`): one new test.
- No change to the script, to the ledger format or to a dependency.

## Follow-ups taken

- `docs/follow-ups/general.md`: - The first requirement of the spec promises the usage text for every call with `--help` and no unknown option, but a known option without its value, such as `--help --repo`, is still refused, so the spec claims more than the script does. `openspec/specs/gate-convergence-usage/spec.md:9`. Source: `gate-convergence-help` `.omp/team-config/evidence/gate/gate-convergence-help/wave-1/trailer-implementation-audit.txt`, N1

## Follow-ups destination

`docs/follow-ups/`
