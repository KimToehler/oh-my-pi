# Unhobbling S3: advisor A/B

Roadmap: `docs/roadmap-unhobbling.md`, slice S3 (spike, measurement only).

- Merge gate: not applicable (measurement record only; no code or config change)

## Harness prerequisite (done on main)

The roadmap's first task: confirm that metaharness can pass `advisor.enabled` and `advisor.reviewMode` per arm.
It could not: evo launches staged the executor spec with `settings: {}`, the overlay pins every model role,
`advisor` included, to the executor, and `enabledModels` held only the executor model. With `--no-session` the
advisor wrote no transcript, so its usage was invisible to the host. Two harness fixes landed on main first:

- `aebc4c29ca` (`02fd85da1c`): suite-owned executor settings (`SuiteManifest.settings`, dotted keys applied
  after role pinning, part of the suite hash; manifests without it keep their stored hash).
- `fec94b0570` (`c140affd5e`): suite option `keepSession`; `omp_local.py` runs omp with
  `--session-dir /logs/agent/sessions` instead of `--no-session`, so the session JSONL and the advisor
  transcript `__advisor.jsonl` land in `<trial>/agent/sessions/`.

## Inputs

- Task set: the S2 set, unchanged (10 SWE-bench Pro tasks of suite `ue-s2-medium-v2`, task-set digest
  `914db63f5c903fd5`).
- Executor: `onara/cc/claude-opus-5-5`, `thinking: medium` (S2 decision). Variant: the S2 root variant over
  `runs/unhobbling/cfg-seed`. Source: `.worktrees/evo-source-879eb2dc55e3` (the S2 source tree, so the omp
  under test is the one S2 measured). `attempts: 3`, `minAttemptsPerTask: 3`, `concurrency: 3`,
  `platform: linux/amd64`, `timeoutMultiplier: 1`, `keepSession: true` in every arm.
- Advisor model: the seed's `openai-codex/gpt-6.1-terra:medium`, routed as `onara/cx/gpt-6.1-terra` (same
  model; the evo proxy routes only `models.yml` providers, as for the executor in S2).
- Arms, one suite each, identical except the two advisor keys. Every arm's `settings` carries
  `modelRoles.advisor: onara/cx/gpt-6.1-terra:medium` and
  `enabledModels: [onara/cc/claude-opus-5-5, onara/cx/gpt-6.1-terra]`:
  - `ue-s3-off`: `advisor.enabled: false`
  - `ue-s3-agent-end`: `advisor.enabled: true`, `advisor.reviewMode: agent-end`
  - `ue-s3-turn`: `advisor.enabled: true`, `advisor.reviewMode: turn`
  The off arm runs fresh rather than reusing S2's `ues2-medium2`, so all three arms share one source of
  sessions, one day of router behaviour and the `keepSession` flag.

## Procedure

1. Pre-flight: `df` (free space above 60 GB), docker up, metaharness server restarted on main with both
   harness fixes, no other run.
2. Smoke: suite `ue-s3-smoke` (one task, one attempt, `turn` arm settings) proves the advisor runs: the trial's
   `agent/sessions/` holds an `__advisor.jsonl` with assistant usage from `cx/gpt-6.1-terra`, and the session
   JSONL holds at least one `custom_message` with `customType: advisor`. A smoke without both stops the slice
   before any arm (harness question, not a result).
3. Arms `off`, `agent-end`, `turn`, one after the other, each once. An arm stops at its first infrastructure
   failure (a trial without a reward, a dead proxy or server, a docker failure); `AgentTimeoutError` with a
   reward is a task outcome. A usage-limit error stops the slice (stop rule).

## Record

`docs/roadmap-unhobbling/s3-advisor.md`: inputs above, suite hashes and the task-set digest (equal across
arms), per arm pass rate (mean over tasks of the per-task mean reward), completed trials per task, executor
USD (Harbor `cost_usd`) and advisor USD separately, per-task table, advisor notes per arm, and one line
`Decision: <adopt|reject|no decision> (<reason>)`.

- Advisor USD: sum over assistant messages in each trial's `agent/sessions/**/__advisor*.jsonl` of their
  usage, priced with the `cx/gpt-6.1-terra` rates of `runs/unhobbling/models.yml`.
- Advisor notes: count of `custom_message` entries with `customType: advisor` in each trial's session JSONL
  (sum of `details.notes` lengths where present).
- Adopt rule: a mode is adopted when its pass rate beats `off` by at least 2 tasks of the set (0.2); otherwise
  `reject`. If both modes qualify, the higher pass rate wins, ties to the lower total USD per task.
- Negative control: an arm whose transcripts show zero advisor notes is reported as `advisor not active`, not
  as a result. `no decision` when any arm has fewer than 3 completed trials for a task.
