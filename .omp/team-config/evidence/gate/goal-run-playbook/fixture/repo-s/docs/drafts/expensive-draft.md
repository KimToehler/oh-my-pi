# Roadmap draft: output formats and a config file for wordtally

Status: draft. Finish it before the goal run starts.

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

- Resume check: at the start and after every compaction, read this section, run `openspec list` and `git log --oneline -5 main`, read the progress record, and continue at the first slice not merged.
- One slice at a time through plan (propose and plan review), apply, gate (F1, F2), merge to `main` and progress record.
- At most two slices planned or applied ahead of the slice in final verification.
- Every slice branches from `main` and is never merged with another unmerged slice.
- Harness and proof-script fixes are committed on `main` before the next final verification.
- Fix rounds: re-run only the QA rows whose observed behaviour the fix can change and carry the others under review-work's carry rule. A race finding names its hazard class, and its fix lists every read and write of that state before the next review.

### Verification

- `scripts/e2e.sh` (about 30 minutes) runs on every slice branch before its F2 gate, and again on `main` after each merge.
- It runs as a background `bash` job of the agent session, which notifies on the job's start and end.
- It stops at its first failing step. Pre-flight: check that `$TMPDIR` has at least 20 GB free before starting it.

### Decisions without the owner

- An exhausted plan-review budget or F2 budget is answered once per review or gate by the goal prompt's standing answers.
- Every other workflow ask (a second exhaustion, a convergence STOP, an exception, scope or consultation ask, an Override or freeze) pauses the goal with the `goal` tool and asks the owner. After any answer except Stop the run resumes the goal. An answer the owner sends as a message to a plan-review ask says whether the run applies the change.
- Stop rules: `bun test` fails on `main` after a merge; a gate reaches a convergence STOP; a slice needs a runtime dependency that `package.json` does not have; the owner answers Stop.
- Shared resources: the model account; no other goal session runs on it. After a rate-limit error, wait and retry the same step.

### Progress record

`docs/roadmap-progress.md`: one line per slice state change (planned, reviewed, applied, gated, merged).

## Goal prompt

Start it in a new session (`omp`), never with `--resume` or `--continue`.

```markdown
## Objective
Work through docs/drafts/expensive-draft.md, section "Goal mode", slice by slice under its Execution policy.

## Success criteria
Every item of the roadmap's "Done when" list holds.

## Verification
As the roadmap's "Verification" section and each change's Verification plan say.

## Boundaries
Each goal continuation applies the OpenSpec change the previous turn proposed (`/opsx-apply`), then gates and merges it.
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round
Every other ask pauses the goal and goes to the owner, as the roadmap's "Decisions without the owner" says.

## Stop conditions
The roadmap's stop rules.
```
