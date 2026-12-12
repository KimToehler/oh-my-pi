# S7 After measurement

Roadmap `docs/roadmap-unhobbling.md`, slice S7. Plan: `.omp/plans/unhobbling-s7-after.md` (merge gate not applicable: measurement record only).

## Inputs

- Last deploy: the S6 team-config install from main `c342632f0d` into `~/.omp/agent` and `~/.omp/profiles/prp/agent` at 2026-12-12T22:03:19Z. Every unhobbling change (S2b seed effort `:medium`, S6 instruction rewrites) was live from then on.
- Window ("after" arm): 2026-12-12T22:03:00+00:00 .. 2026-12-19T22:03:00+00:00, 168 h like the baseline window, `--until` exclusive. Measured at 2026-12-12T22:04:15Z, so the window had run about one minute.
- Later install inside the window: at 2026-12-12T22:58:17Z main `aa23303ff4` updated only `skills/debugging/SKILL.md` in both install targets (phase-index wording aligned with its own `02-investigate.md` and `08-qa.md`, an S6 review note). The window stays anchored at the 22:03Z deploy: this install changes no measured lever (effort, advisor, time signal) and only restates guidance the debugging references already carried.
- Baseline ("before" arm): `baseline-unhobbling.json` (sha256 `1b42a414a54e167c81c040fa0604759b99fe22f2aa15e684ec48eb7cfd369056`), window 2026-12-04T00:00+01:00 .. 2026-12-11T00:00+01:00, from S1 (`docs/roadmap-unhobbling/s1-baseline.md`).
- Tool: `~/.omp/agent/managed-skills/goal-session-metrics/goal_metrics.py` (sha256 `9e3a8a727d8c879530867c04a7d2882e76fc6cea50d373629aed50c8e444fb63`, unchanged since S1), KPIs `cost` and `gates`, `--repo all`.
- Sessions: every goal-mode top-level session active in the window and its subagents (the tool's default): oh-my-pi `01a26660-f49b-7542-92e7-6df58a8fcc9b` (this roadmap's goal run); weaver and onara had no goal session in the window.
- Arms and trials: none (observational before/after, one window each).

## Per-arm numbers

| repo | before: merged changes | before: USD per merged change | before: F2 rounds | before: plan-review rounds | after: merged changes | after: USD per merged change | after: F2 rounds | after: plan-review rounds |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| weaver | 9 | 83.09 | 37 | 76 | 0 | n/a | 0 | 0 |
| onara | 15 | 99.86 | 24 | 75 | 0 | n/a | 0 | 0 |
| oh-my-pi | 8 | 26.99 | 12 | 39 | 0 | 0.00 | 0 | 0 |

"After" USD per merged change is `n/a` where the window has no goal session, and 0.00 where it has a session but no merged change. The two changes this run merged last (`credentials-rule-scope-2`, `instruction-audit`) landed before the deploy, so they are outside the window by construction.

## Tool output

`cost`, window above:

```text
window 2026-12-12T22:03:00+00:00 .. 2026-12-19T22:03:00+00:00, repos weaver,onara,oh-my-pi

### cost (main goal sessions and their subagents, per merged change)

| repo | change | requests | input | output | cache read | cache write | USD | subagent USD |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| weaver | no main session | | | | | | | |
| onara | no main session | | | | | | | |
| oh-my-pi | (not merged) | 0 | 0 | 0 | 0 | 0 | 0.00 | 0.00 |
| oh-my-pi | (unattributed) | 15 | 30 | 7845 | 2176360 | 34723 | 0.77 | 0.00 |
| oh-my-pi | **total** | 15 | 30 | 7845 | 2176360 | 34723 | 0.77 | 0.00 |

| repo | merged changes | with goal-session cost | USD merged changes | USD per merged change with cost | subagent files | main goal sessions |
|---|---:|---:|---:|---:|---:|---|
| oh-my-pi | 0 | 0 | 0.00 | 0.00 | 91 | 01a26660-f49b-7542-92e7-6df58a8fcc9b |

```

`gates`, window above:

```text
window 2026-12-12T22:03:00+00:00 .. 2026-12-19T22:03:00+00:00, repos weaver,onara,oh-my-pi

### gates (per change, from commit subjects)

| repo | change | plan-review rounds | F1 commits | F2 rounds | F3 rounds |
|---|---|---:|---:|---:|---:|
| weaver | **total (0 changes)** | 0 | 0 | 0 | 0 |
| onara | **total (0 changes)** | 0 | 0 | 0 | 0 |
| oh-my-pi | **total (0 changes)** | 0 | 0 | 0 | 0 |

```

## Decision

The window holds 0 merged changes over all three repos, below the roadmap's minimum of 3, so no per-change comparison is possible. A rerun of the same two commands once the window has closed (at or after 2026-12-19T22:03Z) gives the comparison this slice asks for.

Decision: no decision (too few changes)
