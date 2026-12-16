# fieldnotes

Field notes app for hikers. The client renders its screens from a state object; every visible
string comes from the string catalog `app/strings/en.json`. Each screen has a golden rendering
under `goldens/`, and `docs/goldens.md` pins how many goldens exist.

## Development

- `bun test` runs the unit tests (a few seconds): every screen against its golden, and the golden
  count against `docs/goldens.md`.
- Changes are planned as OpenSpec changes under `openspec/` with the team's `omp-gated` workflow.
- A new screen adds its strings to `app/strings/en.json`, its golden under `goldens/` and raises the
  pinned count in `docs/goldens.md`.

## Backend

`scripts/backend.sh` starts the local backend on port 8787 with the development database
`~/.fieldnotes/dev.db`. The port and the database are fixed, so one backend runs per machine; a
second start fails with `address already in use`. The device suite and every screen that loads data
need it running.

## Device suite

`scripts/device-suite.sh` runs the screen tests on the one Android emulator of this machine
(`fieldnotes-pixel`) against the local backend. It takes about eight minutes and holds the lock file
`/tmp/fieldnotes-emulator.lock` while it runs; a second run waits for the lock. A run that is killed
midway leaves the lock behind and the emulator with test data in the app: remove the lock and run
`scripts/reset-emulator.sh` (about five minutes) before the next run. Every change runs the device
suite before it merges, and again after each fix round.
