# Proposal

## Why

`scripts/install-team-config.ts` looks only for `--with-profiles` in its arguments and ignores everything else. A call with `--help`, `--dry-run` or a misspelt flag therefore installs into the active agent directory at once. On 2026-12-24 a maintenance run called it with `--help` and changed the owner's installation that way.

## What Changes

- The installer accepts no argument, `--with-profiles`, and `--help` (short form `-h`). Any other option, a value given to a flag, or a positional argument stops it with a non-zero exit before it reads or writes an agent directory; stderr names the argument and prints the usage text.
- `--help` prints the usage text on stdout and exits zero without installing, also together with `--with-profiles`.
- **BREAKING** for a caller that passes an argument the installer ignored until now. The repository has none: `scripts/deploy-local.sh` passes `--with-profiles`, and `team-config/README.md` documents the call without arguments.
- Out of scope: a dry run, new options, and the arguments of `scripts/deploy-local.sh`.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `team-config-install`: adds "Unknown arguments stop the install before any change" and "Help prints the usage and installs nothing".

## Impact

- `scripts/install-team-config.ts`: the command-line block at the end of the file and the usage line in its header comment.
- `scripts/install-team-config.test.ts` (already in `test:team-config`): tests that start the script as a process.
- `team-config/README.md`: one sentence beside the documented call.
- No new dependency; `scripts/deploy-local.sh` is unchanged.

## Follow-ups taken

- `docs/follow-ups/install.md`: - `install-team-config.ts` ignores flags it does not know, so a call with `--help` installs into the active agent directory; on 2026-12-24 a maintenance run changed the owner's installation that way. It should refuse them before any write. `scripts/install-team-config.ts:776`. Source: maintenance run of 2026-12-24, note 1

## Follow-ups destination

`docs/follow-ups/`
