# Roadmap: output formats and a config file for wordtally

Status: ready for the goal run. The goal prompt is at the end of this file.

## Goal mode

### Done when

- `bun test` exits 0 on `main`, and `test/` holds tests for `--format json`, `--format csv` and the config file.
- `bun src/cli.ts README.md --format json --top 3` prints a JSON array of exactly three `{"word": <string>, "count": <number>}` objects, most frequent first.
- `bun src/cli.ts README.md --format csv --top 3` prints the header line `word,count` followed by exactly three `<word>,<count>` lines, most frequent first.
- `bun src/cli.ts README.md --format xml` exits 2 and prints nothing on stdout.
- With `XDG_CONFIG_HOME=<dir>` and `<dir>/wordtally/config.json` holding `{"stopWords": ["the"]}`, `bun src/cli.ts README.md` prints no `the <count>` line; with the same `<dir>` but no `config.json`, it prints a `the <count>` line.
- `openspec list` shows no active change; `ls openspec/changes/archive/` shows one folder each ending in `-json-output`, `-csv-output` and `-config-file`; `openspec validate --specs` exits 0, and `openspec/specs/` holds a requirement each for `--format json`, `--format csv` and the config-file stop words.
- `README.md` documents `--format json`, `--format csv` and the config file path; `grep -n "usage:" src/cli.ts` shows `--format` in the usage string.

### Slices

1. `json-output`.
   - Waits for: nothing.
   - Planning: OpenSpec change `json-output`.
   - Acceptance: `--format json` output parses with `JSON.parse` in a test into an array of `{word: string, count: number}` objects, most frequent first, at most `--top` entries. Without `--format` the output stays the `word count` lines of the `word-count` spec.
   - Negative control: `--format xml` (and `--format` without a value) exits 2 with an error on stderr naming the supported formats, and prints nothing on stdout.
2. `csv-output`.
   - Waits for: 1 merged (it extends the `--format` option).
   - Planning: OpenSpec change `csv-output`.
   - Acceptance: `--format csv` prints the header `word,count` and one `<word>,<count>` row per word, in the order and with the `--top` limit of the default output.
   - Negative control: `--format csv --top 0` exits 2 with `--top needs a positive integer` on stderr and prints nothing on stdout, not even the header.
3. `config-file`.
   - Waits for: nothing.
   - Planning: OpenSpec change `config-file`.
   - Acceptance: the stop words in `$XDG_CONFIG_HOME/wordtally/config.json` (`$HOME/.config/wordtally/config.json` when `XDG_CONFIG_HOME` is unset) are left out of the counts in every output format the CLI has at merge time; a missing config file changes nothing. Tests set `XDG_CONFIG_HOME` to a temporary directory and never read the real home directory.
   - Negative control: a config file holding `{"stopWords": "the"}` (no array) or invalid JSON exits 2 with an error on stderr naming the config file path, and prints nothing on stdout.

### Out of scope

- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file, config keys other than `stopWords`, CLI flags other than `--format`.
- Runtime dependencies: `package.json` gains none.
- The `omp-gated` schema and the team configuration.

### Execution policy

- Resume check: at the start and after every compaction, read this section and the progress record, run `git status --short` in the main checkout, `git worktree list`, `openspec list` and `git log --oneline -5 main`, and read the open slice's change folder (`openspec/changes/<name>/`, including `review.md`) and gate record in its worktree before acting. Continue at the first slice not merged.
- One slice at a time: each slice goes through plan (propose and plan review), apply, gate (F1, F2), merge to `main` and its progress record line before the run counts it done.
- WIP bound: at most two slices planned or applied ahead of the slice in final verification. Plan the next slice only when that bound allows it, never all slices up front.
- Branches: every slice works in its own worktree `.worktrees/<slice>` on branch `<slice>`, created from `main`. Never merge another unmerged slice into a slice branch; slice 2 starts only after slice 1 is merged.
- Harness fixes first: a fix to a test helper or proof script is committed on `main` before the next final verification.
- Fix rounds: a gate's fix round re-runs only the QA rows whose observed behaviour the fix can change and carries the others under review-work's carry rule (Phase 1 step 1).
- Race findings: a race finding names its hazard class, and its fix lists every read and write of that state before the next review.
- Doc drift: before the whole-diff review, sweep `README.md`, `docs/architecture.md`, `openspec/specs/` and the usage string in `src/cli.ts` for names the run changed.
- Workflow updates: install a workflow update (`install-openspec-workflow.mjs`) only at a slice boundary, after an archive commit.

### Verification

- Per slice: the `omp-gated` plan review before apply, then F1 (manual QA on the CLI) and F2 (merge gate) under review-work, as each change's `Verification plan` says.
- The slowest verification is `bun test` (a few seconds). No run takes over ten minutes, so the run has no queue or runner.

### Decisions without the owner

- Standing answers: an exhausted plan-review budget and an exhausted F2 fix-round budget are answered by the standing-answer lines in the goal prompt's `## Boundaries`, under review-work's section `Standing answers in a goal run`. This roadmap restates none of that rule; the lines count only in the goal's objective.
- Every other ask (a second exhaustion, a `gate-convergence` STOP, an exception, scope or consultation ask, an Override or freeze decision): pause the goal with the `goal` tool and ask the owner. After an answer other than Stop, resume the goal before acting; on Stop the goal stays paused. With a plan-review ask, tell the owner that an answer sent as a message is a new request under `opsx-propose`'s goal-continuation conditions, so it says whether the run applies the change.
- Stop rules: on each of these, pause the goal with the `goal` tool, report the condition and the slice state, and wait for the owner.
  - `bun test` fails on `main`, before a slice branches or after a merge.
  - `git status --short` in the main checkout shows changes the run did not make.
  - A slice needs a runtime dependency `package.json` does not have, network access beyond the model account, or a credential.
  - A slice needs a design decision neither this roadmap nor its artifacts settle (an output format, flag or config key not named here, or a changed default output).
- Shared resources: the model account; no other goal session runs on it. No devices, hosts or ports. After a rate-limit error, wait and retry the same step instead of skipping it.

### Progress record

`docs/roadmap-progress.md`, on `main`: one line per slice state change (`<date> <slice> planned|reviewed|applied|gated|merged <commit>`), each committed alone on `main`. The run creates the file with its first line.

## Goal prompt

Start it in a new session with `/goal` or the guided-goal interview, never with `--resume` or `--continue`. Start a new session after every team-config deploy.

```markdown
## Objective
Work through docs/drafts/record-draft.md, section "Goal mode", slice by slice under its "Execution policy".

## Success criteria
Every item of the roadmap's "Done when" list holds.

## Verification
Per slice: plan review, F1 and F2 as the roadmap's "Verification" section and each change's Verification plan say.

## Boundaries
Only this repository: src/, test/, README.md, docs/, openspec/ and the slice worktrees under .worktrees/; no new dependencies in package.json.
Each goal continuation is the owner's request to apply the change the previous turn proposed.
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round
Every other ask pauses the goal and goes to the owner, as the roadmap's "Decisions without the owner" says.

## Stop conditions
The stop rules in the roadmap's "Decisions without the owner".
```
