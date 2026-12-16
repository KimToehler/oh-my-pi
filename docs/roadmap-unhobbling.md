# Roadmap: unhobbling the team harness

Source: "Unhobbling agent harnesses" (claude.dev, 2026-12-08) and "Prompting Claude Opus 5.5"
(platform.claude.com). Thesis: harness structure that patched older models' gaps now adds cost
without accuracy; measure before and after every removal.

This roadmap changes only what the fork owns (team-config, seed config, personal tools) and
measures each lever before it ships. Nothing is removed on the article's word alone.

## Verified facts (2026-12-11)

| Claim | Evidence | Consequence |
|---|---|---|
| Fork-owned rules are nearly booster-free | `team-config/agent/rules`: 13× MUST in 2 files (normative, RFC style), 0× NEVER/CRITICAL/IMPORTANT | Booster removal in rules is no lever |
| Boosters live in skills and upstream prompts | `team-config/agent/skills`: 88 MUST / 47 NEVER / 24 CRITICAL / 7 IMPORTANT, concentrated in third-party references (frontend taste 21, angular signal-forms 15); `packages/coding-agent/src/prompts`: 173 / 288 / 0 / 1, of which upstream 172 / 288 / 0 / 1 | Upstream prompts are out of scope (sync conflicts); third-party skill text is out of scope |
| Plan review is already bounded | omp-gated schema: budget = `standard` one round + delta check, `risky` two full rounds, then exhaustion ask; review.md rounds since 2026-11-20 mostly 1-4, outliers `qa-rule-trigger-scope` 18, `verification-plan-sizing` 8 | No plan-review slice |
| Per-lane rituals exist | `rules/delegation.md`, "After every editing subagent": reflog, worktree list, RED per new test against pre-fix source, diff --stat vs task files, evidence location | S4 |
| Goal mode already shows resources | `prompts/goals/goal-mode-active.md`, `goal-continuation.md`: token budget, tokens remaining, time used | Only per-message elapsed time and subagent time budgets are missing: S5 spike |
| "NEVER narrate or weigh session limits" is upstream | `prompts/system/system-prompt.md:251`, identical to upstream/main | It names an early stop to avoid, which the Opus 5.5 guide recommends; no change |
| Effort is set above the vendor's default | seed `modelRoles.default: anthropic/claude-opus-5-5:high`, `slow`/`plan`: `xhigh`; guide: start at `medium` (matches Opus 5 `high`), reserve `xhigh`/`max` for measured gains | S2 |
| Advisor default cadence is per tool-call round | `advisor/settings.ts`: `advisor.reviewMode` default `turn` ("every primary update (tool-call round)"), alternative `agent-end`; advisor is off in daily use | S3 compares off, `agent-end`, `turn` |
| The audit tables are public | `anthropics/skills` `skills/claude-api/shared/prompt-audit.md` and `harness-audit.md` | S6 runs them in omp; no Claude Code needed |
| Cost is not measured per change today | `goal_metrics.py` KPIs: ttsr, waits, queue, gates, stops; no token or cost KPI | S1 |

## Goal mode

### Done when

1. `docs/roadmap-unhobbling-progress.md` has, for each of S1-S7, a last line with state `merged` or `stopped`.
2. `docs/roadmap-unhobbling/` holds `s1-baseline.md`, `s2-effort.md`, `s3-advisor.md`, `s5-time-signal.md`, `s6-audit.md`, `s7-after.md`. Each names its inputs (window or task set and its digest, arms, trials), the per-arm numbers (pass rate, cost per task or per merged change) and one decision line `Decision: <adopt|reject|no decision> (<reason>)`.
3. `python3 ~/.omp/agent/managed-skills/goal-session-metrics/goal_metrics.py cost --since 2026-12-04T00:00 --until 2026-12-11T00:00` prints one row per merged change with input, output and cache tokens and USD.
4. `bun run test:team-config` passes on main after the last merged slice.

### Slices

**S1 Cost baseline** (spike, waits for nothing)
- Planning path: plan, `- Merge gate: not applicable (personal local tool outside the repository)`.
- Change: add a `cost` KPI to `goal_metrics.py`: tokens and USD per main goal session including its subagents, attributed to merged changes by the same git-subject mapping the `gates` KPI uses. Reuse the pricing of the `anthropic-usage-review` scripts. Prints counts and numbers only (the skill's safety section).
- Acceptance: Done-when 3; `s1-baseline.md` with the 2026-12-04..2026-12-11 baseline for oh-my-pi, weaver and onara, plus `baseline-unhobbling.json` next to the script.
- Negative control: a window with no goal session exits non-zero with `no main session`, not a zero-cost row.

**S2 Effort calibration** (spike, waits for nothing)
- Planning path: plan (measurement only).
- Change: metaharness, one frozen task set (at least 10 tasks, its manifest digest in the record), executor `anthropic/claude-opus-5-5` at `--thinking medium` vs `high`, 3 trials per task and arm.
- Acceptance: `s2-effort.md` with pass rate, tokens and USD per arm. Adopt rule: `medium` adopted when its pass rate is at most one task below `high` and its cost is lower.
- Negative control: the record says `no decision` when an arm has fewer than 3 completed trials for any task.

**S2b Seed effort** (waits for S2 with `Decision: adopt`; otherwise S2b gets a `stopped` line naming S2's decision)
- Planning path: OpenSpec change `seed-effort-calibration`.
- Acceptance: `team-config/seed/config.yml` `modelRoles.default` ends in `:medium`; `bun run test:team-config` passes.
- Negative control: `slow` and `plan` stay `xhigh` unless S2 measured them (it does not); a diff touching them fails the change's own check.

**S3 Advisor A/B** (spike, waits for S2 so all arms run at the decided effort)
- Planning path: plan (measurement only). First task: confirm that metaharness can pass `advisor.enabled` and `advisor.reviewMode` per arm (BENCH_SETTINGS config overlay); if it cannot, adding that option is a harness fix on main first (execution policy).
- Change: same task set as S2, arms: advisor off, `agent-end`, `turn`; advisor model per the seed (`openai-codex/gpt-6.1-terra:medium`); 3 trials per task and arm.
- Acceptance: `s3-advisor.md` with pass rate and USD per arm, advisor cost reported separately. Adopt rule: an advisor mode is adopted when its pass rate beats off by at least 2 tasks of the set; otherwise `reject`.
- Negative control: an arm whose transcripts show zero advisor notes is reported as `advisor not active`, not as a result.

**S3b Advisor default** (waits for S3 with `Decision: adopt`; otherwise `stopped`)
- Planning path: OpenSpec change `seed-advisor-mode`.
- Acceptance: seed enables the advisor with the adopted `reviewMode`; `bun run test:team-config` passes.
- Negative control: the other mode stays unset.

**S4 Per-lane checks** (waits for S1)
- Planning path: OpenSpec change `delegation-lane-checks`.
- Change: in `rules/delegation.md`, the RED rerun per new test after every editing subagent moves to where tasks.md already demands it (test-first tasks keep their RED output; fix waves require RED per new test). reflog, worktree list and `git status` stay: they guard incidents that happened (subagent edits landing in the main checkout).
- Acceptance: the change's requirements pass `bun run test:team-config`; the paragraph "After every editing subagent" requires no RED rerun for a lane whose task already names its RED record.
- Negative control: a lane whose task names no RED record still requires the RED rerun (scenario in the change's spec).

**S5 Time signal** (spike, waits for nothing)
- Planning path: plan (decision only).
- Question: add a per-message `elapsed Ns / budget Ns` line (Opus 5.5 guide, "Time signals for multiagent harnesses") to goal mode and to `task` subagents? The code is upstream-owned (`packages/coding-agent/src/goals`, task tool): implementing it in the fork adds sync conflict surface; an upstream PR is on hold by Tim's decision.
- Acceptance: `s5-time-signal.md` with the touched files, the expected sync cost (conflicts in the last 5 syncs on those files) and the decision.
- Negative control: a record without the measured conflict count for those files says `no decision`.

**S6 Instruction audit** (waits for nothing)
- Planning path: OpenSpec change `instruction-audit`.
- Change: run `prompt-audit.md` and `harness-audit.md` from `anthropics/skills` (commit pinned in the record) over fork-owned instruction text: `team-config/agent/{rules,agents,commands,extensions}`, fork-authored skills under `team-config/agent/skills` (not third-party references), `team-config/agent/AGENTS.md`, root `AGENTS.md`. Apply removals and rewrites of dated patterns; each kept MUST/NEVER says when it applies and why.
- Acceptance: `s6-audit.md` with findings, applied and rejected, each with reason; the change merged; `bun run test:team-config` passes.
- Negative control: the boundary rules stay byte-identical: `git diff --stat <base> -- team-config/agent/rules/{destructive-git-consent,ui-automation-credentials,worktrees,merge-gate-proof}.md` prints nothing.

**S7 After measurement** (waits for S1-S6)
- Planning path: plan, `- Merge gate: not applicable (measurement record only)`.
- Acceptance: `s7-after.md` with `goal_metrics.py cost` and `gates` over an equal-length window after the last deploy, compared per merged change against `baseline-unhobbling.json`.
- Negative control: a window with fewer than 3 merged changes yields `Decision: no decision (too few changes)`.

### Out of scope

- Upstream-owned prompts and code in `packages/` (S5 only decides).
- Third-party skill text (`angular-developer`, `frontend/references/*`).
- Plan-review budget, merge-gate record, validators and stop hook.
- Upstream PRs.
- Model choice per role other than effort on `default` and the advisor mode.

### Progress record

`docs/roadmap-unhobbling-progress.md`, on main, one line per slice state change:
`<UTC time> <slice> <planned|applied|merged|paused|stopped> <commit or path>`. Each line is
committed on main when written; slice branches never edit it; corrections are new lines.

## Execution policy

- Resume check: at start and after every compaction, read the progress record, `git status` and the open slice's artifacts before acting. A slice whose last line is not `merged` is open.
- One slice at a time: plan, apply, gate, merge, progress line.
- WIP bound: at most two slices planned or applied ahead of the slice in final verification.
- Branches: every slice branches from main in its own `.worktrees/<slice>`; never merge another unmerged slice into it.
- Harness fixes first: a fix to metaharness, `goal_metrics.py` or a proof script lands on main, committed, before the next measurement or final verification.
- Fix rounds (S2b, S3b, S4, S6 go through `review-work`): a fix round re-runs only the QA rows the fix can change; others carry under `skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 1.
- Race findings name their hazard class and list every read and write of that state before the next review.
- Doc drift: before the whole-diff review, sweep docs for names the run changed.

## Expensive verification

S2 and S3 run metaharness arms for hours.

- Cadence: each arm runs once per slice; no rerun on main.
- Runner: metaharness server started detached (`nohup bun src/server.ts`, PATH with `~/.local/bin` and `/usr/local/bin`), never as a job of the agent session; task repos from a detached worktree.
- Fail fast: an arm stops at its first infrastructure failure (harbor, docker, provider proxy).
- Failure line: the runner prints one line on failure; the watch pattern matches start, end and that line.
- Pre-flight: free disk (`df`), docker up, no other metaharness run active.

## Decisions without the owner

- Budget asks: only the two standing answers, as `skill://review-work/references/standing-answers.md`, section `Standing answers in a goal run` defines them.
- Every other ask (an adopt rule that cannot be applied, an S5 decision, scope): append `paused`, pause the goal, ask Tim.
- Stop rules (append `stopped`, pause, report):
  - a provider returns a usage-limit error during a measurement arm;
  - main fails its own checks;
  - tracked files in the main checkout changed without this run;
  - a slice needs a design decision its artifacts leave open.
- Shared resources: the Anthropic Max account (weekly limit, shared with interactive sessions and the weaver and onara goal runs), the Codex account (advisor arms), docker and the metaharness server port. On a rate-limit error (not a usage limit), wait and retry the same step.

## Follow-ups

Open items from finished slices; none blocks a slice.

- S4 (`delegation-lane-checks`): the `head-mixed` session does not show the case "usable record for one lane, none for the other"; task 1.1's record held `sum(0,0)` passing against the old code, so it was retested too. Evidence: `.omp/team-config/evidence/gate/delegation-lane-checks/f1/min-edge.md:5`; source: the S4 implementation-audit trailer, note 1. Close it with a QA session that has one lane with a usable RED record and one without.
- The `instruction-writing` rule does not fire for rule files in nested folders (`**/rules/*.md` matches direct children only) or for roadmap documents whose folder, but not file name, contains "roadmap", so authors of those files write without the guidance. `team-config/agent/rules/instruction-writing.md:4`. Source: `instruction-writing-guidance` .omp/team-config/evidence/gate/instruction-writing-guidance/wave-2/trailer-implementation-audit.txt, note 1
- In F1 row `min-edge`, that the interrupted pathless call was `manage_skill` is inferred, not observed: the aborted call streamed no arguments, so its name is not in the transcript. The deterministic tests cover both pathless tools, so the live interrupt of `learn` is unwitnessed. `.omp/team-config/evidence/gate/instruction-writing-guidance/f1/min-edge/observation.md`. Source: `instruction-writing-guidance` .omp/team-config/evidence/gate/instruction-writing-guidance/wave-2/trailer-implementation-audit.txt, note 2
- No test covers a multi-file edit whose first entry is an ordinary source file and whose second is `AGENTS.md`; a matcher that looked only at the first entry would let that edit escape the guidance. The auditor traced the inspector statically and found every entry examined. `team-config/tests/instruction-guidance.test.ts`. Source: `instruction-writing-guidance` .omp/team-config/evidence/gate/instruction-writing-guidance/wave-2/trailer-implementation-audit.txt, note 3
- The design and proposal of `goal-roadmap-direction` still treat resuming a transcript and keeping the old process's bundled prompts as one effect; the shipped skill separates them, so only a reader of the archived change gets the conflated reason. `openspec/changes/archive/2026-12-16-goal-roadmap-direction/design.md:42`, `proposal.md:25`. Source: `goal-roadmap-direction` .omp/team-config/evidence/gate/goal-roadmap-direction/f2/trailer-implementation-audit.txt, note 1
- The `goal-roadmap-direction` fixture harness links credential files and disables fixture rules as the earlier `goal-run-playbook` harness did; the auditor found no newly weakened protection, so this stays a pre-existing harness property. `.omp/team-config/evidence/gate/goal-roadmap-direction/fixture/`. Source: `goal-roadmap-direction` .omp/team-config/evidence/gate/goal-roadmap-direction/f2/trailer-implementation-audit.txt, note 2
- The RED summary of `goal-roadmap-direction` credits the serial session with the baseline fix-round carry, but its roadmap never carries the device suite; queue and disjoint still witness the baseline, so only the qualifier is wrong. `.omp/team-config/evidence/gate/goal-roadmap-direction/red/summary.md:11`. Source: `goal-roadmap-direction` .omp/team-config/evidence/gate/goal-roadmap-direction/f2/trailer-implementation-audit.txt, note 3
- `check-evidence.ts` skips its stop-file checks when `stop.json` parses to `null`, so a replaced capture could pass the form check; the harness always writes an object. `.omp/team-config/evidence/gate/goal-roadmap-direction/fixture/check-evidence.ts:116`. Source: `goal-roadmap-direction` .omp/team-config/evidence/gate/goal-roadmap-direction/f2/trailer-implementation-audit.txt, note 4
