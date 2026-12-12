# S3 Advisor A/B

Question: does the advisor (`advisor.enabled`) in `agent-end` or `turn` review mode solve more tasks than no
advisor, and at what cost?
Plan: `.omp/plans/unhobbling-s3-advisor.md` (measurement only, no merge gate).

## Inputs

- Task set: the S2 set (10 SWE-bench Pro tasks of suite `ue-s2-medium-v2`). Task-set digest (sha256 over
  Python `json.dumps(dict(sorted(taskHashes.items())))`, first 16 hex): `3ae0c9c6857a90c6`, equal for
  `ue-s3-off`, `ue-s3-agent-end`, `ue-s3-turn` and `ue-s2-medium-v2`. (S2's record used another serialisation
  for its digest `914db63f5c903fd5`; the per-task hashes are the same.)
- Arms, one suite each, identical except the two advisor keys; every arm sets
  `modelRoles.advisor: onara/cx/gpt-6.1-terra:medium` and
  `enabledModels: [onara/cc/claude-opus-5-5, onara/cx/gpt-6.1-terra]`:
  - `ue-s3-off` (hash `52d285d9315e3086…`), job `ues3-off`: `advisor.enabled: false`
  - `ue-s3-agent-end` (hash `83186e78c944b77a…`), job `ues3-agent-end`: `advisor.enabled: true`,
    `advisor.reviewMode: agent-end`
  - `ue-s3-turn` (hash `944271576cc4a772…`), job `ues3-turn`: `advisor.enabled: true`,
    `advisor.reviewMode: turn`
- Executor: `onara/cc/claude-opus-5-5`, `thinking: medium` (S2 decision). Variant: the S2 root variant over
  `runs/unhobbling/cfg-seed`. Source: `.worktrees/evo-source-879eb2dc55e3`. `attempts: 3`,
  `minAttemptsPerTask: 3`, `concurrency: 3`, `platform: linux/amd64`, `timeoutMultiplier: 1`,
  `keepSession: true`.
- Runs: one after the other through `runs/unhobbling/chain-s3.sh` (log `runs/unhobbling/chain-s3.log`):
  `ues3-off` ended 2026-12-12T11:29:48Z, `ues3-agent-end` 13:38:49Z, `ues3-turn` 15:42:46Z, all `complete`.
- Numbers: `python3 runs/unhobbling/arm-report.py ues3-off ues3-agent-end ues3-turn`. Executor USD is Harbor
  `cost_usd`; advisor USD is the usage of the assistant messages in each trial's
  `agent/sessions/**/__advisor*.jsonl`, priced with the `cx/gpt-6.1-terra` rates of `runs/unhobbling/models.yml`;
  advisor notes are the `custom_message` entries with `customType: advisor` in each trial's session JSONL.

## Results

Pass rate = mean over tasks of the per-task mean reward.

|Arm|Trials|Without reward|Min. trials per task|Pass rate|Tasks passed (sum of means)|Executor USD|USD per task|Input|Output|Cache read|Cache write|
|---|---|---|---|---|---|---|---|---|---|---|---|
|`off`|30|0|3|0.900|9.00 of 10|10.14|1.01|942|223,855|13,356,870|597,337|
|`agent-end`|30|0|3|0.900|9.00 of 10|11.42|1.14|996|242,510|14,904,432|717,314|
|`turn`|30|0|3|0.867|8.67 of 10|13.28|1.33|1,254|289,130|18,919,292|740,728|

Advisor, reported separately:

|Arm|Advisor USD|Advisor turns|Note messages|Notes|Status|
|---|---|---|---|---|---|
|`off`|0.00|0|0|0|advisor not active (control arm, as intended)|
|`agent-end`|0.45|64|30|30|active|
|`turn`|1.05|546|40|45|active|

Per task (rewards of the three trials):

|Task|`off`|`agent-end`|`turn`|
|---|---|---|---|
|`element-web-8f3c8b35`|1 1 1|1 1 1|1 0 1|
|`flipt-b68b8960`|1 1 1|1 1 1|1 1 1|
|`flipt-ea9a2663`|0 0 0|0 0 0|0 0 0|
|`vuls-139f3a81`|1 1 1|1 1 1|1 1 1|
|`vuls-457a3a96`|1 1 1|1 1 1|1 1 1|
|`openlibrary-7c8dc180`|1 1 1|1 1 1|1 1 1|
|`navidrome-55730514`|1 1 1|1 1 1|1 1 1|
|`navidrome-f7825723`|1 1 1|1 1 1|1 1 1|
|`nodebb-70b4a0e2`|1 1 1|1 1 1|1 1 1|
|`tutanota-fe240cbf`|1 1 1|1 1 1|1 1 1|

Every arm fails `flipt-ea9a2663` in all three trials; `off` and `agent-end` pass every other trial. The
`off` arm leaves at most one task (0.1) of headroom on this set, so no mode can reach the adopt margin of 2
tasks here. Both advisor arms ran (non-zero notes), so neither is `advisor not active`. Total cost per task
including the advisor: `off` $1.01, `agent-end` $1.19 (+18 %), `turn` $1.43 (+42 %).

## Decision

Adopt rule: a mode is adopted when its pass rate beats `off` by at least 2 tasks (0.2). `agent-end` equals
`off` (0.900), `turn` is 0.033 below it; both cost more. Negative control: every task has 3 completed trials in
every arm, none without a reward; both advisor arms produced notes.

Decision: reject (neither advisor mode beats off: agent-end 0.900 and turn 0.867 vs off 0.900, at +18 % and +42 % cost per task)
