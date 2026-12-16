# red/bump: the 1.15.0 commands against the delivered commands, README unchanged

`P` and `A` hold tasks 2.1 and 2.2 (`68eafb05f3`); `team-config/README.md` is unchanged. Ran the lines of the README's
`Bumping OpenSpec` sh block that generate the 1.15.0 commands in `$old` (`mktemp -d`, `git init`, the telemetry
exports, `bunx --bun @fission-ai/openspec@1.15.0 init "$old" --tools oh-my-pi --profile core --no-animation`), then
`diff -r "$old/.omp/commands" team-config/agent/commands` in `W`; output in `diff.txt` (exit 1, four files differ).

- Hunk `117a127,128` of `opsx-propose.md` adds the `Declare the follow-up destination (proposal only)` bullet before
  the `Take matching follow-ups (proposal only)` bullet, and hunk `147a159,160` adds its Output line
  ``- Follow-ups destination: the path, or `none` with its reason``. The unchanged README lists four team additions and
  names neither the new bullet nor its Output line, nor this comparison of the commands against `$old`. RED for the
  bump requirement: reproduced.
