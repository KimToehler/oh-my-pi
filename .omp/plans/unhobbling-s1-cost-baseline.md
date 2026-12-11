# Unhobbling S1: cost baseline

Roadmap: `docs/roadmap-unhobbling.md`, slice S1.

- Merge gate: not applicable (personal local tool outside the repository)

## Change

`~/.omp/agent/managed-skills/goal-session-metrics/goal_metrics.py` gains a `cost` KPI:

- Requests: every assistant message with `usage` in the main goal sessions of a repo (the
  sessions `waits`/`stops` use) and in their subagent files (`<session stem>/**/*.jsonl`),
  timestamp inside the window. Tokens: `input`, `output`, `cacheRead`, `cacheWrite`; USD: the
  recorded API-list-price `usage.cost.total`, the same price source `anthropic-usage-review`'s
  `usage_report.py` sums.
- Commit to change: the `gates` KPI's commit-subject mapping, extracted into one function both
  KPIs call. A change is merged when one of its commits is a `merge` or `archive` commit.
- Request to change: the change of the first mapped commit at or after the request (work
  precedes its commit). Requests after the last mapped commit are `(unattributed)`; requests
  whose next commit belongs to a change not merged in the window are summed in `(not merged)`.
- Output: one row per merged change (requests, input, output, cache read, cache write, USD,
  subagent USD), then `(not merged)`, `(unattributed)` and a total with USD per merged change.
  Numbers and names only (the skill's safety section).
- `--repo` accepts `oh-my-pi` and `all` (weaver, onara, oh-my-pi); the default stays `both`.
- Negative control: when no selected repo has a main goal session in the window, `cost` prints
  `no main session` and exits 1; a repo without one gets a `no main session` row.

## Records

- `docs/roadmap-unhobbling/s1-baseline.md`: window 2026-12-04T00:00..2026-12-11T00:00 local,
  repos oh-my-pi, weaver, onara, per-change table, totals, decision line.
- `baseline-unhobbling.json` next to the script: `cost` and `gates` JSON for that window and
  `--repo all`.

## Verification

- Done-when 3: `python3 goal_metrics.py cost --since 2026-12-04T00:00 --until 2026-12-11T00:00`
  prints one row per merged change.
- Negative control run: a window with no goal session (e.g. 2026-10-01..2026-10-02) exits 1
  with `no main session`.
- Existing KPIs unchanged: `gates` output for the same window is identical before and after
  the refactor.
