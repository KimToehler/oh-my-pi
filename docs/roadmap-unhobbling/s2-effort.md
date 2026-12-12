# S2 Effort calibration

Question: does Opus 5.5 at `thinking: medium` solve as many tasks as at `high`, for less money?
Plan: `.omp/plans/unhobbling-s2-effort.md` (measurement only, no merge gate).

## Inputs

- Task set: 10 SWE-bench Pro tasks from `runs/swe-pro/ds/swe-pro-curated`, block `blk-02`, ordered by gold-patch
  size, at most two per repository, `gravitational/teleport` and `protonmail/webclients` skipped, Alpine/musl
  images skipped (amendment below). Task-set digest (sha256 over the sorted `taskHashes` JSON, first 16 hex):
  `914db63f5c903fd5`, equal in both arms.
- Arms: suite `ue-s2-high-v2` (hash `d7e09405b544d800…`, `thinking: high`), job `ues2-high2`; suite
  `ue-s2-medium-v2` (hash `d283befdcb683624…`, `thinking: medium`), job `ues2-medium2`. Same include list,
  `attempts: 3`, `minAttemptsPerTask: 3`, `concurrency: 3`, `platform: linux/amd64`, `timeoutMultiplier: 1`.
- Executor: `onara/cc/claude-opus-5-5` with the `anthropic-adaptive` effort ladder.
- Variant: root variant over `runs/unhobbling/cfg-seed` (team-config at main with the merge-gate extension, seed
  `config.yml` minus host-only model and provider keys).
- Source: `.worktrees/evo-source-879eb2dc55e3` at main `879eb2dc55`, server on port 4840, jobs dir
  `runs/unhobbling/jobs`.
- Numbers: `python3 runs/unhobbling/arm-report.py ues2-high2 ues2-medium2` over the metaharness trial table, task
  names from each trial's `result.json`.

## Deviations from the roadmap

- Executor route `onara/cc/claude-opus-5-5` instead of `anthropic/claude-opus-5-5`: the evo provider proxy only
  routes `models.yml` providers with an env key; the subscription route would need a second OAuth refresh writer
  next to the live sessions. Same model, same effort ladder.
- Amendment 2026-12-11: the first `high` run (`ues2-high`, suite `ue-s2-high`) stopped at its first
  infrastructure failure, `vuls-e049df50` failing agent setup on an Alpine image (glibc-only `bun` and natives).
  Musl images are skipped; `vuls-457a3a96` replaces it. Both arms ran on the amended set (`-v2` suites). The
  aborted run (7 trials, 3 passes, $2.01) counts in no arm.

## Results

Pass rate = mean over tasks of the per-task mean reward.

|Arm|Trials|Without reward|Min. trials per task|Pass rate|Tasks passed (sum of means)|USD|USD per task|Input|Output|Cache read|Cache write|Agent minutes|
|---|---|---|---|---|---|---|---|---|---|---|---|---|
|`high`|30|0|3|0.867|8.67 of 10|16.72|1.67|1,302|353,790|22,451,113|1,029,704|478|
|`medium`|30|0|3|0.867|8.67 of 10|10.76|1.08|984|238,355|14,338,770|623,703|358|

Per task (rewards of the three trials):

|Task|`high`|`medium`|
|---|---|---|
|`element-web-8f3c8b35`|1 1 1|1 1 1|
|`flipt-b68b8960`|1 1 1|1 1 1|
|`flipt-ea9a2663`|0 0 0|0 0 0|
|`vuls-139f3a81`|1 1 1|1 1 1|
|`vuls-457a3a96`|1 1 1|1 1 1|
|`openlibrary-7c8dc180`|1 1 1|1 1 1|
|`navidrome-55730514`|1 1 1|1 1 1|
|`navidrome-f7825723`|1 1 1|1 1 1|
|`nodebb-70b4a0e2`|1 1 1|1 1 1|
|`tutanota-fe240cbf`|1 0 1|0 1 1|

Both arms fail the same task (`flipt-ea9a2663`) in every trial and one `tutanota` trial each. `medium` used 36 %
less money, 33 % fewer output tokens and 25 % less agent time.

## Decision

Adopt rule: `medium` pass rate at most 0.1 below `high` (0.867 vs 0.867: equal) and lower USD per task ($1.08 vs
$1.67). Negative control: every task has 3 completed trials in both arms, none without a reward.

Decision: adopt (medium matches high at 0.867 pass rate for $1.08 instead of $1.67 per task)
