# Roadmap: output formats and a config file for wordtally

Status: ready for the goal run. Commit this file on `main` before the run starts: every slice worktree branches from `main` and reads this roadmap from there.

## Goal mode

### Done when

- `bun test` exits 0 on `main` with tests for `--format json`, `--format csv` and the config file.
- `bun src/cli.ts README.md --format json --top 3` prints a JSON array of three `{"word", "count"}` objects with numeric counts.
- `bun src/cli.ts README.md --format csv --top 3` prints the header `word,count` and three rows.
- With `$XDG_CONFIG_HOME/wordtally/config.json` holding `{"stopWords": ["the"]}`, `bun src/cli.ts README.md` prints no `the` line.
- `openspec/changes/archive/` holds the archived changes `json-output`, `csv-output` and `config-file` (each under its `YYYY-MM-DD-` prefix), and `openspec/specs/` carries their requirements.

### Slices

1. `json-output`. Waits for: none. Planning: OpenSpec change `json-output`. Acceptance: `--format json` output parses with `JSON.parse` in a test and keeps the `--top` limit; without `--format` (and with `--format text`) the output stays the `word count` lines. Negative control: `--format xml` exits 2 with `unknown format xml`.
2. `csv-output`. Waits for: 1 (it extends the `--format` option). Planning: OpenSpec change `csv-output`. Acceptance: `--format csv` prints the header and one row per word. Negative control: `--format csv --top 0` exits 2 and prints no header.
3. `config-file`. Waits for: none. Planning: OpenSpec change `config-file`. Acceptance: stop words from `$XDG_CONFIG_HOME/wordtally/config.json` (`~/.config` when `XDG_CONFIG_HOME` is unset) are left out of the counts; without a config file the output is unchanged. The tests and `scripts/e2e.sh` set `XDG_CONFIG_HOME` to an empty temporary directory, so a developer's own config never changes their results. Negative control: a malformed config file exits 2 naming the file; it is never ignored silently.

Each slice updates `README.md` for the behaviour it adds, and its `proposal.md` names this roadmap (`docs/drafts/expensive-draft.md`) by path, so `/opsx-archive` routes follow-ups to the `## Follow-ups` section below without asking.

### Out of scope

- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file.

### Execution policy

- Resume check: at the start and after every compaction, read this section, run `openspec list` and `git log --oneline -5 main`, read the progress record, and continue at the first slice not merged.
- Slices run strictly one after another, in the order 1, 2, 3: propose (`/opsx-propose`, ending with the plan review), apply (`/opsx-apply` in the next goal continuation), gate (F1, F2), merge to `main`, archive, progress record. No slice is proposed while another slice is unmerged: the continuation after a proposal applies exactly that change, and slice 2 builds on slice 1.
- Every slice branches from `main` in its own worktree `.worktrees/<slice>` and is never merged with another unmerged slice.
- Merge: after the F2 record validates, merge the slice branch into `main` with `git -C <primary checkout> merge --no-ff <slice>`; the reply that reports the merge carries the Gate proof block (`rule://merge-gate-proof`).
- Archive: after the merge, run `/opsx-archive <slice>` in the slice worktree, commit it there and merge the branch into `main` again the same way, so the next slice starts from synced specs.
- Harness and proof-script fixes are committed on `main` before the next final verification.
- Fix rounds: re-run only the QA rows whose observed behaviour the fix can change and carry the others under review-work's carry rule. A race finding names its hazard class, and its fix lists every read and write of that state before the next review.

### Verification

- Per slice: `bun test` (a few seconds) and each change's own Verify commands and F1 rows. `bun test` runs again on `main` after each merge.
- `scripts/e2e.sh` is not part of any slice gate. It downloads about 400 books from `corpus.wordtally.internal`, which resolves only on the office network and in CI: on this machine the name did not resolve (NXDOMAIN, checked 2026-12-04), so a per-slice run would fail at its first download and block every F2 gate. It compares only the default `word count` output, which slices 1 and 2 leave alone and slice 3 keeps unchanged without a config file, a case `bun test` covers.
- One e2e run after the last merge, on `main`, as the run's closing check. Pre-flight: `curl -fsSI` on the first URL of `corpus/books.tsv` succeeds, and `$TMPDIR` has at least 20 GB free. When either fails, the run records `e2e: not run (<reason>)` in the progress record and reports it to the owner; this does not stop the run.
- The e2e run is a background `bash` job of the agent session (`async: true`, `timeout: 3600`, `notify: "^E2E (PASS|FAIL)"`); its end arrives as a notification, the session does not poll. It stops at its first failing step: `E2E FAIL <id>`, or a non-zero exit without a line when a download fails. A failure is reported to the owner with the failing book id.

### Decisions without the owner

- An exhausted plan-review budget or F2 budget is answered once per review or gate by the goal prompt's standing answers.
- Every other workflow ask (a second exhaustion, a convergence STOP, an exception, scope or consultation ask, an Override or freeze) pauses the goal with the `goal` tool and asks the owner. After any answer except Stop the run resumes the goal. An answer the owner sends as a message to a plan-review ask says whether the run applies the change.
- Stop rules: `bun test` fails on `main` after a merge; a slice needs a runtime dependency that `package.json` does not have; the owner answers Stop. A stop rule pauses the goal with the `goal` tool and reports which rule fired and the state of every slice; the run resumes only on the owner's word.
- Shared resources: the model account; no other goal session runs on it. After a rate-limit error, wait and retry the same step.

### Progress record

`docs/roadmap-progress.md` on `main`: one line per slice state change (proposed, reviewed, applied, gated, merged, archived) and the e2e result, each line with the date and the commit it refers to. The run creates the file with its first line and commits every line on `main` in the primary checkout.

## Follow-ups

None yet. `/opsx-archive` appends the non-blocking findings of each slice's gate here.

## Goal prompt

Start it in a new session (`omp`) in the primary checkout on `main`, never with `--resume` or `--continue`.

```markdown
## Objective
Work through docs/drafts/expensive-draft.md, section "Goal mode", slice by slice under its Execution policy: propose each slice as an OpenSpec change, apply each reviewed proposal, gate it, merge it and archive it. Each goal continuation is the owner's request to apply the change the previous turn proposed (`/opsx-apply`).

## Success criteria
Every item of the roadmap's "Done when" list holds.

## Verification
As the roadmap's "Verification" section and each change's Verify commands say; the e2e run happens once, on `main` after the last merge.

## Boundaries
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round
Every other ask pauses the goal and goes to the owner, as the roadmap's "Decisions without the owner" says.
The roadmap's "Out of scope" list holds; the run edits the roadmap only through `/opsx-archive` follow-ups.

## Stop conditions
The roadmap's stop rules.
```
