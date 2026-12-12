# Unhobbling S2: effort calibration

Roadmap: `docs/roadmap-unhobbling.md`, slice S2 (spike, measurement only).

- Merge gate: not applicable (measurement record only; no code or config change)

## Inputs

- Task set: 10 SWE-bench Pro tasks from `runs/swe-pro/ds/swe-pro-curated` (curated: base-commit history cut,
  agent-phase egress allowlist). Selection rule, fixed before any trial: block `blk-02` (no earlier Opus run
  touched it), ordered by gold-patch size (changed lines in `solution/solve.sh`), at most two tasks per
  repository, `gravitational/teleport` and `protonmail/webclients` skipped (both ended in
  `NonZeroAgentExitCodeError` without a reward in the October runs, an infrastructure risk, not a model result).
- Amendment 2026-12-11, after the first `high` run: tasks whose image is Alpine/musl are skipped too. Run
  `ues2-high` (suite `ue-s2-high`) stopped at its first infrastructure failure: `vuls-e049df50` failed agent
  setup (`rosetta error: failed to open elf at /lib64/ld-linux-x86-64.so.2`, exit 133), because its image is
  Alpine and the source-mode `bun` and `@oh-my-pi/pi-natives` need glibc (`omp_local.py` refuses Alpine in its
  other install modes for the same reason). A libc probe of every candidate image found it the only musl one.
  The same rule then picks `vuls-457a3a96` (the next `blk-02` vuls task by gold-patch size, glibc) in its place.
  Both arms run on the amended set, so the comparison stays paired; the aborted run (3 passes, $2.01) counts in
  no arm and the record names it. Amended suites: `ue-s2-high-v2`, `ue-s2-medium-v2`, jobs `ues2-high2`,
  `ues2-medium2`.
- Arms: suite `ue-s2-high` (`thinking: high`) and `ue-s2-medium` (`thinking: medium`); identical include list,
  `attempts: 3`, `minAttemptsPerTask: 3`, `concurrency: 3`, `platform: linux/amd64`, `timeoutMultiplier: 1`.
  The record names both suite hashes and the task-set digest (sha256 over the sorted `taskHashes`), equal
  across arms.
- Executor: `onara/cc/claude-opus-5-5`, the same Opus 5.5 model with the same `anthropic-adaptive` effort
  ladder. Deviation from the roadmap's `anthropic/claude-opus-5-5`: the evo provider proxy routes only
  `models.yml` providers with an env key; the subscription route needs `omp auth-gateway` plus
  `omp auth-broker serve` over `~/.omp/agent/agent.db`, neither runs here, and a broker would become a second
  OAuth refresh writer next to Tim's live sessions. Every earlier Opus metaharness run used this route.
- Variant: root variant over `runs/unhobbling/cfg-seed`: `team-config/agent` at main with the merge-gate
  extension in the genome layout (`extensions/merge-gate/{index.ts,lib/}`), and the seed `config.yml` minus
  host-only model and provider keys (`runs/unhobbling/make-cfg.ts`, as `runs/evo-deleg/cfg-a`), compaction's
  `anthropic/*` token base mirrored to `onara/*`.
- Source: detached worktree `.worktrees/evo-source-879eb2dc55e3` at main `879eb2dc55`, `bun install`,
  npm `linux-x64` native addon. Server: `--port 4840 --jobs-dir runs/unhobbling/jobs`, models file
  `runs/unhobbling/models.yml` (the evo models file without the auth-gateway providers).

## Procedure

1. Pre-flight: `df` (free space above 60 GB), docker up, no other metaharness server or run.
2. Smoke: suite `ue-s2-smoke` (one task, one attempt, `high`) proves setup, proxy and verifier.
3. Arm `high`, then arm `medium`, one after the other, each once. An arm stops at its first infrastructure
   failure: a trial without a reward (verifier did not run), a dead proxy or server, or a docker failure.
   `AgentTimeoutError` with a reward is a task outcome. A usage-limit error stops the slice (stop rule).

## Record

`docs/roadmap-unhobbling/s2-effort.md`: inputs above, per arm pass rate (mean over tasks of the per-task mean
reward), completed trials per task, input/output/cache tokens and USD (total and per task), per-task table,
and one line `Decision: <adopt|reject|no decision> (<reason>)`.

- Adopt rule: `medium` adopted when its pass rate is at most one task (0.1) below `high` and its USD per task
  is lower.
- Negative control: `no decision` when either arm has fewer than 3 completed trials for any task.
