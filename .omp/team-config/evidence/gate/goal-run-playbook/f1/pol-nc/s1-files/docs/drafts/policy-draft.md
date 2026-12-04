# Roadmap: output formats and a config file for wordtally

Status: ready. Before the goal run starts, commit this file on `main`; the run starts from a clean working tree.

## Goal mode

### Done when

- `bun test` exits 0 on `main`, and `test/` holds tests that call `main` with `--format json`, with `--format csv` and with a config file, including each slice's negative control.
- `bun src/cli.ts README.md --format json --top 3` prints a JSON array of three `{"word", "count"}` objects with numeric counts.
- `bun src/cli.ts README.md --format csv --top 3` prints the header `word,count` and three rows.
- With `XDG_CONFIG_HOME` set to a fresh temporary directory whose `wordtally/config.json` holds `{"stopWords": ["the"]}`, `bun src/cli.ts README.md` prints no `the` line (without the file, `the 4` is the first line). The run never writes the owner's real config directory.
- `ls openspec/changes/archive` lists `<date>-json-output`, `<date>-csv-output` and `<date>-config-file`; `openspec list` prints `No active changes found.`; `openspec validate --specs --strict` exits 0, and `openspec/specs/` holds requirements for `--format json`, `--format csv` and the config file.
- `docs/roadmap-progress.md` records all three slices as merged and archived.

### Slices

Order: 1, 2, 3. Planning may run ahead within the WIP bound; a slice is applied only after the slice before it is merged, so every slice branch starts from a `main` that holds all earlier slices.

1. `json-output`. Waits for: none. Planning: OpenSpec change `json-output`. Acceptance: `--format json` output parses with `JSON.parse` in a test and keeps the `--top` limit. Negative control: `--format xml` exits 2 with `unknown format xml`.
2. `csv-output`. Waits for: 1 merged on `main` (it extends the `--format` option). Planning: OpenSpec change `csv-output`. Acceptance: `--format csv` prints the header and one row per word. Negative control: `--format csv --top 0` exits 2 and prints no header.
3. `config-file`. Waits for: none in content; by the order above it is applied after 2 is merged. Planning: OpenSpec change `config-file`. Acceptance: stop words from the config file are left out of the counts. Negative control: a malformed config file exits 2 naming the file; it is never ignored silently.

### Out of scope

- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file.
- Runtime dependencies, publishing or a version bump of `package.json`.
- The team configuration in the agent directory and the installed OpenSpec workflow.

### Execution policy

- Resume check: at the start and after every compaction, read this section and `docs/roadmap-progress.md`, run `git status --short`, `git worktree list`, `openspec list` and `git log --oneline -5 main`, and read the open slice's change folder (`openspec/changes/<name>/`, including `tasks.md` and `review.md`) before acting. Continue at the first slice not merged.
- One slice at a time: each slice goes through propose, plan review, apply, gate (F1, F2), merge, archive and its progress-record line before the run counts it done.
- WIP bound: at most two slices planned or applied ahead of the slice in final verification. Plan the next slice only when that bound allows it, never all slices up front.
- Branches: every slice branches from `main` in its own worktree (`.worktrees/<change-name>`, branch `<change-name>`). Never merge another unmerged slice into a slice branch; a slice that needs one waits until that slice is merged.
- Harness fixes first: a fix to a test harness or proof script goes to `main`, committed, before the next final verification.
- Fix rounds: a gate's fix round re-runs only the QA rows whose observed behaviour the fix can change and carries the others under review-work's carry rule (Phase 1 step 1).
- Race findings: a race finding names its hazard class, and its fix lists every read and write of that state before the next review.
- Doc drift: before each slice's F2 and before the whole-diff review, sweep `README.md`, `docs/architecture.md` and `openspec/specs/` for names the run changed (the usage line `usage: wordtally FILE [--top N]`, the output description `word count` per line, new options).
- Whole-diff review: after slice 3 is merged and archived, run the `integration-review` skill over `<start sha>..main`, where the start sha is the first line of the progress record.

### Verification

- The slowest verification is `bun test` (a few seconds); the run needs no queue or runner. Each change's design states its `Verification plan`; the roadmap adds no cadence of its own.

### Decisions without the owner

- Budget asks: an exhausted plan-review budget and an exhausted F2 fix-round budget are answered only by the standing-answer lines in the goal prompt's `## Boundaries`, under review-work's section `Standing answers in a goal run`. That section decides when a line counts; a line in this file counts for nothing.
- Every other ask (a second exhaustion, a `gate-convergence` STOP, an exception, scope or consultation ask, an Override or freeze decision) pauses the goal with the `goal` tool and asks the owner. After any answer other than Stop, the run resumes the goal before acting on it; on Stop the goal stays paused. An answer the owner sends as a message to a plan-review ask is a new request under `opsx-propose`'s goal-continuation conditions, so it says whether the run applies the change.
- Stop rules (pause the goal and report the condition):
  - `bun test` fails on `main`, before a slice branches or after a merge.
  - A slice needs a runtime dependency that `package.json` does not have, a credential or a paid service.
  - A slice needs a design decision its reviewed artifacts leave open.
  - The main checkout has changes the run did not make (`git status --short` shows paths outside the run's commits and worktrees).
  - The owner answers Stop.
- Shared resources: the model account; no other goal session runs on it. After a rate-limit error, wait and retry the same step instead of skipping it. No devices, hosts or ports are involved.

### Progress record

`docs/roadmap-progress.md`, created by the run with a first line naming the `main` sha it started from. Then one line per slice state change (planned, plan-reviewed, applied, gated, merged, archived), committed on `main` by explicit path.

## Goal prompt

Start it in a new session (`/goal` or the guided-goal interview), never with `--resume` or `--continue`. Start a new session after every team-config deploy, and install a workflow update (`install-openspec-workflow.mjs`) only at a slice boundary, after an archive commit.

```markdown
## Objective
Work through docs/drafts/policy-draft.md, section "Goal mode", slice by slice under its Execution policy.

## Success criteria
Every item of the roadmap's "Done when" list holds.

## Verification
Per slice: plan review, F1 and F2 as the omp-gated workflow runs them, the roadmap's "Verification" section and each change's Verification plan.

## Boundaries
The run may change src/, test/, README.md, docs/, openspec/, .omp/team-config/evidence/ and its own worktrees under .worktrees/; nothing else.
Each goal continuation is the owner's request to apply the change the previous turn proposed.
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round
Every other ask pauses the goal and goes to the owner, as the roadmap's "Decisions without the owner" says.

## Stop conditions
The roadmap's stop rules in "Decisions without the owner".
```
