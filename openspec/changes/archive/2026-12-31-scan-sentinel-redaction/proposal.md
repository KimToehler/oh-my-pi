# Proposal

## Why

`qa.mjs scan` promises that a configured sentinel never reaches its output, but it adds the sentinels to the output redaction only after it has loaded the credentials. Four lines printed before that show a sentinel in a file path literally. An agent that names its evidence or credentials folder after a sentinel therefore gets the literal into its transcript, which the scan exists to prevent.

## What Changes

- `scan` replaces configured sentinels by `[redacted]` in every line it prints once the configuration is loaded, on standard output and standard error. New for these lines:
  - `credentials: <path>`
  - `scan: cannot read credentials file <path>`
  - `scan: no configured credential value in <path>`
  - `scan: --credentials needs a credentials section in <configuration path>`
  - the usage line, whose text is fixed and shows a sentinel only when the sentinel is part of that text
- The sentinels are redacted also when no credentials file can be read.
- A username directly beside a sentinel is redacted with it, also in the paths of matches, because redacting the sentinel alone would leave the username readable on its own. Values that overlap in a line are replaced together.
- The spec says what `scan` prints on standard error: the credentials file in use, or why the scan could not run. So far it does not mention these lines.
- Unchanged: exit codes, which files match, everything the scan redacts today, and `flow`, whose sweep and redaction leave sentinels alone on purpose.

## Capabilities

### New Capabilities

none

### Modified Capabilities

- `app-qa-driver`: the requirement "The evidence scan reports leaking files by name only" covers every line the scan prints, not only the paths of matches and not-scanned entries, and names the lines on standard error.

## Impact

- `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs`, functions `cmdScan` and `redact` with the pattern code they share, and its test file `qa.test.mjs`. `qa.mjs` is a protected surface of `team-config/maintenance-policy.md`, so the owner decides the merge.
- `SKILL.md` stays as it is: this change does not alter which files match.
- Installed into the agent directories by `bun scripts/install-team-config.ts --with-profiles` after the merge.

## Follow-ups taken

- `docs/follow-ups/app-qa.md`: - `qa.mjs scan` prints the credentials file's path before the configured scan sentinels join output redaction, so a sentinel inside that path prints literally while later hit paths are redacted. `team-config/agent/skills/app-qa-drivers/scripts/qa.mjs:538`. Source: `app-qa-shared-driver` `.omp/team-config/evidence/gate/app-qa-shared-driver/wave-1/implementation-audit-trailer.md`, N1

## Follow-ups destination

`docs/follow-ups/`
