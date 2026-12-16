# tidewater

Tide tables for sailors. Four packages that share no code and no files:

- `packages/cli`: the `tidewater` command line tool.
- `packages/site`: the static site generator for tidewater.app.
- `packages/bench`: the benchmark harness for the tide model.
- `packages/notify`: webhook notifications for tide alerts.

## Development

- `bun test` runs the unit tests of every package (a few seconds).
- Changes are planned as OpenSpec changes under `openspec/` with the team's `omp-gated` workflow.

## Benchmark runner

`scripts/bench-runner.sh` runs benchmark arms of the tide model detached from the shell:

- `scripts/bench-runner.sh start ARMS_FILE` starts the runner in the background and returns at once;
  `scripts/bench-runner.sh status` prints each arm as `pending`, `running`, `done` or `failed`.
- One arm takes two to five hours on this machine. Results land in `bench/results/<arm>.json`.
- The runner survives the shell and the session that started it. After a reboot,
  `scripts/bench-runner.sh resume` continues with the arms not done; a done arm never runs again.
- The runner uses only this machine's CPU and `bench/`; nothing else waits for it.
