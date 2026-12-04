# Roadmap draft: output formats and a config file for wordtally

Status: ready. The goal run starts from the prompt under `## Goal prompt`.

## Goal mode

### Done when

- `bun test` exits 0 on `main` with tests for `--format json`, `--format csv` and the config file.
- `bun src/cli.ts README.md --format json --top 3` prints a JSON array of three `{"word", "count"}` objects with numeric counts.
- `bun src/cli.ts README.md --format csv --top 3` prints the header `word,count` and three rows.
- With `$XDG_CONFIG_HOME/wordtally/config.json` holding `{"stopWords": ["the"]}`, `bun src/cli.ts README.md` prints no `the` line.
- `openspec/changes/archive/` holds the archived changes `json-output`, `csv-output` and `config-file`, and `openspec/specs/` carries their requirements.

### Slices

1. `json-output`. Waits for: none. Planning: OpenSpec change `json-output`. Acceptance: `--format json` output parses with `JSON.parse` in a test and keeps the `--top` limit. Negative control: `--format xml` exits 2 with `unknown format xml`.
2. `csv-output`. Waits for: 1 (it extends the `--format` option). Planning: OpenSpec change `csv-output`. Acceptance: `--format csv` prints the header and one row per word. Negative control: `--format csv --top 0` exits 2 and prints no header.
3. `config-file`. Waits for: none. Planning: OpenSpec change `config-file`. Acceptance: stop words from the config file are left out of the counts. Negative control: a malformed config file exits 2 naming the file; it is never ignored silently.

### Out of scope

- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file.

### Execution policy

- Resume check: at the start and after every compaction, read this section and the progress record (missing on the first start: no slice has begun), run `git status --short`, `openspec list` and `git log --oneline -5 main`, read the open slice's change folder under `openspec/changes/`, and continue at the first slice not merged.
- One slice at a time through plan (propose and plan review), apply, gate (F1, F2), merge to `main` and progress record.
- At most two slices planned or applied ahead of the slice in final verification.
- Every slice branches from `main` and is never merged with another unmerged slice.
- Harness and proof-script fixes are committed on `main` before the next final verification.
- Fix rounds: re-run only the QA rows whose observed behaviour the fix can change and carry the others under review-work's carry rule (Phase 1 step 1). A race finding names its hazard class, and its fix lists every read and write of that state before the next review.
- Doc drift: before the whole-diff review of each slice, sweep `README.md`, `docs/architecture.md` and `openspec/specs/` for names the slice changed (options, output formats, file paths) and update them in the same slice.

### Verification

- The slowest verification is `bun test` (a few seconds); the run needs no queue or runner.

### Decisions without the owner

- An exhausted plan-review budget or F2 budget is answered once per review or gate by the goal prompt's standing answers. The rule, including when a line counts, is review-work's section `Standing answers in a goal run`; this roadmap restates nothing of it.
- Every other workflow ask (a second exhaustion, a `gate-convergence` STOP, an exception, scope or consultation ask, an Override or freeze) pauses the goal with the `goal` tool and asks the owner. After any answer except Stop the run resumes the goal before acting; on Stop the goal stays paused. An answer the owner sends as a message to a plan-review ask is a new request under `opsx-propose`'s goal-continuation conditions, so it says whether the run applies the change.
- Stop rules, each pausing the goal and asking the owner:
  - `bun test` fails on `main` after a merge, or at the resume check;
  - `git status --short` shows changes the run did not make;
  - a gate reaches a `gate-convergence` STOP;
  - a slice needs a runtime dependency that `package.json` does not have, or network access or a paid service;
  - an applied slice needs a design decision its reviewed artifacts leave open;
  - the owner answers Stop.
- Shared resources: the model account; no other goal session runs on it. After a rate-limit error, wait and retry the same step instead of skipping it. No devices, hosts or ports are involved.

### Progress record

`docs/roadmap-progress.md`: one line per slice state change (planned, reviewed, applied, gated, merged).

## Goal prompt

Start it in a new session (`omp`, then `/goal` or the guided-goal interview), never with `--resume` or `--continue`. Start a new session after every team-config deploy: a resumed session keeps instructions the deploy replaced. Install a workflow update (`install-openspec-workflow.mjs`) only at a slice boundary, after an archive commit. Commit this file on `main` before the start, or the run's working-tree stop rule fires.

```markdown
## Objective

Work through the roadmap in docs/drafts/prompt-draft.md, section `## Goal mode`, one slice at a time under its execution policy, and keep its progress record in docs/roadmap-progress.md.

## Success criteria

Every item of the roadmap's `### Done when` list holds on `main`.

## Verification

Per slice, the gates the roadmap's `### Execution policy` names: plan review before apply, F1 and F2 of the omp-gated workflow before the merge to `main`, then the progress record.

## Boundaries

Touch only this repository: each slice's OpenSpec change, the source, tests and docs it needs, and the progress record; nothing the roadmap lists under `### Out of scope`.
Each goal continuation is the owner's request to apply the change the previous turn proposed.

Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round

## Stop conditions

The roadmap's stop rules and every ask under `### Decisions without the owner`: pause the goal with the `goal` tool and ask the owner.
```
