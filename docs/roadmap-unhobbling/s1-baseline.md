# S1 cost baseline

Roadmap `docs/roadmap-unhobbling.md`, slice S1. Plan: `.omp/plans/unhobbling-s1-cost-baseline.md`.

## Inputs

- Window: 2026-12-04T00:00+01:00 .. 2026-12-11T00:00+01:00 (168 h, `--until` exclusive).
- Repos: weaver, onara, oh-my-pi (`--repo all`).
- Sessions: every goal-mode top-level session active in the window (listed below) plus all
  subagent transcripts below each one; only requests timestamped inside the window count.
- Tool: `~/.omp/agent/managed-skills/goal-session-metrics/goal_metrics.py` (sha256
  `9e3a8a727d8c879530867c04a7d2882e76fc6cea50d373629aed50c8e444fb63`), KPI `cost`.
- Stored baseline: `baseline-unhobbling.json` next to the script (sha256
  `1b42a414a54e167c81c040fa0604759b99fe22f2aa15e684ec48eb7cfd369056`), output of
  `python3 goal_metrics.py all --repo all --since 2026-12-04T00:00 --until 2026-12-11T00:00 --json`
  (all KPIs, cost and gates included).
- Arms and trials: none (observational baseline).

## Method

- USD: the API-list-price `usage.cost.total` omp records per request, the price source
  `anthropic-usage-review`'s `usage_report.py` sums. All providers count (anthropic, openai-codex,
  router).
- Change mapping: the `gates` KPI's commit-subject mapping (now the shared `change_commits`); a
  change is merged when one of its commits in the window is a merge or archive commit.
- A request belongs to the change of the first mapped commit at or after it. `(not merged)` sums
  requests whose next commit belongs to a change not merged in the window; `(unattributed)` sums
  requests after the last mapped commit.
- Limitation: parallel changes in one run interleave their commits, so the per-change split is
  approximate; the per-repo total and USD per merged change are exact sums.
- oh-my-pi: only one goal session (`01a23fc8…`) ran in the window; five of its eight merged
  changes were built by interactive sessions and show zero goal-session cost. USD per merged
  change divides by the merged changes with goal-session cost.

## Per change

| repo | change | requests | input | output | cache read | cache write | USD | subagent USD |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| weaver | m4a-access-review | 985 | 1301527 | 419562 | 120745838 | 1343724 | 37.73 | 6.74 |
| weaver | m4a-audit-export | 2145 | 3993672 | 879287 | 257247282 | 3393794 | 85.99 | 15.75 |
| weaver | m4a-backups | 2640 | 6068277 | 1316889 | 323241029 | 4238219 | 105.42 | 30.70 |
| weaver | m4a-deletes | 2029 | 4519151 | 823098 | 260823535 | 3677942 | 82.28 | 18.46 |
| weaver | m4a-encryption | 2927 | 4681776 | 1192209 | 383744396 | 3712799 | 122.54 | 14.50 |
| weaver | m4a-erasure | 3332 | 9380938 | 1532842 | 434307249 | 5468875 | 139.77 | 42.87 |
| weaver | m4a-openbao-lock-loss | 371 | 645102 | 175738 | 44794745 | 603046 | 14.84 | 3.23 |
| weaver | m4a-retention | 1608 | 2658038 | 698482 | 206895595 | 2839904 | 63.54 | 16.07 |
| weaver | m4a-siem-export | 2440 | 2500908 | 1061290 | 302134883 | 4254813 | 95.71 | 17.08 |
| weaver | (not merged) | 767 | 942873 | 313978 | 103110252 | 1433747 | 31.94 | 5.90 |
| weaver | (unattributed) | 17 | 36 | 3459 | 2145699 | 10235 | 0.55 | 0.00 |
| weaver | **total** | 19261 | 36692298 | 8416834 | 2439190503 | 30977098 | 780.31 | 171.30 |
| onara | kmp-cooking | 3343 | 8400589 | 1812199 | 386606944 | 9465680 | 144.91 | 54.78 |
| onara | kmp-mealplan-create | 2410 | 4929010 | 1460367 | 295200925 | 5821601 | 96.83 | 45.39 |
| onara | kmp-mealplan-edit | 2374 | 5662616 | 1616420 | 283639591 | 5133244 | 96.78 | 45.77 |
| onara | kmp-mealplan-generate | 2336 | 4291285 | 1368005 | 281596507 | 5194210 | 91.21 | 37.60 |
| onara | kmp-mealplan-read | 3428 | 7167324 | 2068934 | 412732998 | 7456988 | 128.30 | 64.77 |
| onara | kmp-plan-update | 2935 | 5588469 | 1483499 | 369790427 | 6218490 | 130.38 | 26.29 |
| onara | kmp-recipe-actions | 1783 | 3849820 | 1128150 | 216043033 | 5172598 | 73.12 | 42.74 |
| onara | kmp-recipe-browse | 2289 | 4296262 | 1402804 | 287837764 | 5982281 | 94.88 | 43.20 |
| onara | kmp-recipe-form | 2464 | 3362616 | 1438108 | 320113788 | 5961096 | 99.15 | 41.21 |
| onara | kmp-recipe-image | 2525 | 4465133 | 1548557 | 315018766 | 6644678 | 106.05 | 49.83 |
| onara | kmp-recipe-import | 4562 | 10617228 | 2422796 | 551784150 | 11492931 | 190.47 | 77.25 |
| onara | kmp-recipe-picker | 1606 | 2901750 | 893390 | 208357993 | 3347975 | 73.92 | 15.62 |
| onara | kmp-training-import | 1923 | 3293465 | 1072812 | 238423059 | 4739900 | 84.33 | 24.73 |
| onara | recipe-image-server | 1506 | 4250555 | 889098 | 186831918 | 3261541 | 61.25 | 28.47 |
| onara | scripted-media-transports | 504 | 720246 | 327083 | 68067222 | 1157459 | 26.28 | 2.54 |
| onara | (not merged) | 692 | 712357 | 603006 | 90705569 | 2740301 | 41.08 | 10.62 |
| onara | (unattributed) | 26 | 56 | 13895 | 2309105 | 133328 | 0.85 | 0.56 |
| onara | **total** | 36706 | 74508781 | 21549123 | 4515059759 | 89924301 | 1539.79 | 611.37 |
| oh-my-pi | fix-delta-model-check | 0 | 0 | 0 | 0 | 0 | 0.00 | 0.00 |
| oh-my-pi | goal-run-playbook | 12 | 26 | 8430 | 1935540 | 17245 | 0.64 | 0.00 |
| oh-my-pi | install-model-checks | 0 | 0 | 0 | 0 | 0 | 0.00 | 0.00 |
| oh-my-pi | lesson-pipeline | 0 | 0 | 0 | 0 | 0 | 0.00 | 0.00 |
| oh-my-pi | member-reviewer-models | 0 | 0 | 0 | 0 | 0 | 0.00 | 0.00 |
| oh-my-pi | qa-rule-trigger-scope | 949 | 920414 | 564169 | 123790897 | 2200853 | 42.20 | 8.53 |
| oh-my-pi | tier-sized-pipeline | 0 | 0 | 0 | 0 | 0 | 0.00 | 0.00 |
| oh-my-pi | verification-plan-sizing | 979 | 2601260 | 691005 | 88552387 | 1310056 | 38.12 | 10.36 |
| oh-my-pi | (not merged) | 0 | 0 | 0 | 0 | 0 | 0.00 | 0.00 |
| oh-my-pi | (unattributed) | 0 | 0 | 0 | 0 | 0 | 0.00 | 0.00 |
| oh-my-pi | **total** | 1940 | 3521700 | 1263604 | 214278824 | 3528154 | 80.96 | 18.89 |

| repo | merged changes | with goal-session cost | USD merged changes | USD per merged change with cost | subagent files | main goal sessions |
|---|---:|---:|---:|---:|---:|---|
| weaver | 9 | 9 | 747.82 | 83.09 | 1007 | 01a21cb3-a62c-7627-9808-6573a3e5d0ed, 01a24102-5e5b-7431-b6e5-f0b7503c2751 |
| onara | 15 | 15 | 1497.86 | 99.86 | 891 | 01a2372d-a998-7344-8e93-90c1edeb251c, 01a24100-058d-73d7-854f-ef64c31c6369 |
| oh-my-pi | 8 | 3 | 80.96 | 26.99 | 63 | 01a23fc8-6913-7581-be9d-66a0529b107a |

## Per repo

| repo | merged changes with cost | USD per merged change | USD all goal requests | not merged USD | unattributed USD |
|---|---:|---:|---:|---:|---:|
| weaver | 9 | 83.09 | 780.31 | 31.94 | 0.55 |
| onara | 15 | 99.86 | 1539.79 | 41.08 | 0.85 |
| oh-my-pi | 3 | 26.99 | 80.96 | 0.00 | 0.00 |

## Checks

- Done-when 3: `python3 goal_metrics.py cost --since 2026-12-04T00:00 --until 2026-12-11T00:00`
  prints one row per merged change (weaver 9, onara 15), exit 0.
- Negative control: `python3 goal_metrics.py cost --since 2026-10-01T00:00 --until 2026-10-02T00:00`
  prints `no main session` rows, `cost: no main session in weaver,onara for this window` on
  stderr and exits 1.
- `gates` JSON for the same window is byte-identical before and after extracting
  `change_commits` (`cmp` of both outputs).

Decision: adopt (cost KPI and baseline-unhobbling.json are in place for S7's comparison)
