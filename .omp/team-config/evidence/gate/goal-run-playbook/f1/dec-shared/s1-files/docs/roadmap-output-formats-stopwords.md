# Roadmap: output formats (JSON, CSV) and a stopword config file

wordtally prints `word count` lines today (`src/cli.ts`, spec `openspec/specs/word-count/spec.md`). This roadmap adds two machine-readable output formats and a configuration file that lists stopwords to leave out of the count. A goal session works through it under the team's `omp-gated` workflow; the goal prompt points to `## Goal mode`.

Fixture used by the checks below (synthetic data, no other input):

```sh
printf 'the cat and the hat\n' > "$TMPDIR/wt.txt"
printf '{"stopwords":["the","and"]}\n' > "$TMPDIR/wt-stop.json"
```

## Goal mode

### Preconditions

Checked once before slice 1 plans; a failing one is a stop rule.

- This roadmap and the `/.worktrees/` entry of `.gitignore` are committed on `main`: `git status --short` in the main checkout prints nothing.
- `bun test` on `main` exits 0.

### Done when

Every item holds on `main` after the last slice is merged and archived. Run from the main checkout with the fixture above.

1. `bun test` exits 0, and the suite holds tests for JSON output, CSV output and the stopword config, each with its negative control (`rg -n "json|csv|stopword" test/` lists them).
2. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2` prints exactly `the 2` and `cat 1` on two lines (default text output unchanged).
3. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --format json` prints exactly `[{"word":"the","count":2},{"word":"cat","count":1}]` on one line and exits 0.
4. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --format csv` prints exactly `word,count`, `the,2`, `cat,1` on three LF-separated lines and exits 0.
5. `bun src/cli.ts "$TMPDIR/wt.txt" --format xml` prints nothing on stdout, prints `--format must be text, json or csv` on stderr and exits 2.
6. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --config "$TMPDIR/wt-stop.json"` prints exactly `cat 1` and `hat 1`; with `--format json` added it prints `[{"word":"cat","count":1},{"word":"hat","count":1}]`.
7. With `printf '{"stopword":["the"]}\n' > "$TMPDIR/wt-bad.json"`, `bun src/cli.ts "$TMPDIR/wt.txt" --config "$TMPDIR/wt-bad.json"` prints `config: unknown key stopword` on stderr and exits 2.
8. `ls openspec/changes` prints only `archive`; `ls openspec/changes/archive` lists `add-json-output`, `add-csv-output` and `add-stopword-config`, each with its date prefix; `ls openspec/specs` prints `stopwords` and `word-count`, and `grep -c -e json -e csv openspec/specs/word-count/spec.md` prints a number above 0.
9. `git ls-files .omp/team-config/evidence/gate/` lists `add-json-output.json`, `add-csv-output.json` and `add-stopword-config.json`.
10. `README.md` documents `--format json`, `--format csv` and `--config` with an example stopword file; `docs/architecture.md` names where config loading lives. `grep -e '--format json' -e '--format csv' -e '--config' README.md` prints a line for each.
11. `git status --short` in the main checkout prints nothing, `git branch --no-merged main` prints nothing, `git worktree list` lists only the main checkout, and every row of `## Progress` reads `done`.

### Slices

Each slice is an OpenSpec change (the repository has `openspec/` and every slice changes behaviour), planned with `/opsx-propose`, applied with `/opsx-apply`, gated with review-work (F1 manual QA, F2 merge gate), merged to `main` and archived with `/opsx-archive`. Every requirement carries exactly one Scenario named "Negative control" (`openspec/config.yaml`). Every slice's acceptance also requires `validate-gate-record.mjs` to print `passed` for `.omp/team-config/evidence/gate/<change>.json` before its merge.

#### Slice 1: `add-json-output`

- **Waits for**: nothing.
- **Planning path**: OpenSpec change `add-json-output`; modifies capability `word-count`.
- **Scope**: a `--format text|json` option, default `text`; formatting moves out of `main` into one function per format so slice 2 adds a format without touching the others.
- **Acceptance**: Done-when items 2 and 3; `--format json` on an empty file prints `[]`; ranking, ties and `--top` behave as in text output; `count` is a JSON number.
- **Negative control**: `--format xml` and `--format` without a value both exit 2 with `--format must be text or json` on stderr and nothing on stdout. Slice 2 changes this message to the one in Done-when item 5.

#### Slice 2: `add-csv-output`

- **Waits for**: slice 1 merged.
- **Planning path**: OpenSpec change `add-csv-output`; modifies capability `word-count`.
- **Scope**: `--format csv`: header `word,count`, one `word,count` row per entry, LF line endings. The tokenizer (`[\p{L}\p{N}']+` in `src/count.ts`) never yields a comma, double quote, CR or LF, so no field is quoted; the spec states that invariant and a test pins it with `it's`.
- **Acceptance**: Done-when items 4 and 5; an empty file prints the header line only; JSON and text output unchanged (slice 1 tests stay green).
- **Negative control**: `--format tsv` exits 2 with `--format must be text, json or csv` and nothing on stdout.

#### Slice 3: `add-stopword-config`

- **Waits for**: slice 1 merged (both change `parseArgs` and `main` in `src/cli.ts`). Independent of slice 2.
- **Planning path**: OpenSpec change `add-stopword-config`; new capability `stopwords`.
- **Scope**: `--config FILE` reads a JSON object whose only key is `stopwords`, an array of strings. Each entry is lower-cased and must be exactly one token under `words()`. Stopwords are removed before ranking, so `--top N` counts only kept words, in every format. Errors exit 2 with a `config: ` prefix: unreadable file (`config: cannot read <path>`), invalid JSON, a non-object, an unknown key (`config: unknown key <key>`), `stopwords` not an array of strings (`config: stopwords must be an array of strings`), an entry that is not one word (`config: stopword "<entry>" is not a single word`).
- **Acceptance**: Done-when items 6 and 7; entry `"The"` removes `the`; entry `"don't"` removes `don't`; an empty `stopwords` array changes nothing; README shows an example file.
- **Negative control**: `{"stopword":["the"]}` (key typo, which would otherwise filter nothing unnoticed) exits 2 with `config: unknown key stopword`.

### Out of scope

- Automatic discovery of a config file (cwd, home, environment variable); the file is read only through `--config`.
- A built-in or shipped default stopword list, per-language lists, and config keys other than `stopwords` (default format, default `--top`).
- Changes to tokenising, case folding, ranking or tie order.
- CSV quoting, other delimiters, CRLF output, pretty-printed JSON, streaming output.
- New dependencies in `package.json`, a version bump, a release or publish.
- Any iOS, simulator or app work; the team configuration under `~/.omp/agent`.

### Execution policy

- **Resume check**: at start and after every compaction, read `## Progress` below, `git status --short` and `git worktree list` in the main checkout, and the open slice's change folder (`openspec/changes/<name>/` in its worktree) before acting.
- **One slice at a time**: a slice counts `done` only after plan, apply, F1, F2, merge to `main`, archive and its `## Progress` row, committed on `main`.
- **WIP bound**: at most two slices planned or applied ahead of the slice in final verification. Plan the next slice only when that bound allows it and its "Waits for" holds; never plan all slices up front.
- **Branches**: each slice works in `.worktrees/<change>` on branch `<change>`, created from `main` in the main checkout (`git worktree add .worktrees/<change> -b <change> main`). Never merge another unmerged slice into a slice branch; a slice whose "Waits for" is unmerged waits.
- **Harness fixes first**: a fix to a test helper, fixture or proof script goes to `main`, committed, before the next final verification.
- **Fix rounds**: a gate fix round re-runs only the QA rows whose observed behaviour the fix can change and carries the others under review-work's carry rule (Phase 1 step 1).
- **Race findings**: a race finding names its hazard class, and its fix lists every read and write of that state before the next review.
- **Doc drift**: before the whole-diff review of each slice, sweep `README.md`, `docs/` and `openspec/specs/` for option names, messages and formats the run changed.
- **Workflow updates**: install a workflow update (`install-openspec-workflow.mjs`) only at a slice boundary, after an archive commit.
- **Verification cost**: `bun test` runs in seconds and every F1 row is a CLI call, so no run exceeds ten minutes and this roadmap has no queue or runner. A slice whose Verification plan needs a longer run is a stop rule.

### Decisions without the owner

- **Budget asks**: the goal objective's standing-answer lines answer the plan-review and F2 budget asks under review-work's `Standing answers in a goal run`; this roadmap restates nothing of that rule, and a line in this file counts for nothing.
- **Every other ask** (a second exhaustion, a `gate-convergence` STOP, an exception, scope or consultation ask, an Override or freeze decision): pause the goal with the `goal` tool and ask the owner. After an answer other than Stop, resume the goal before acting; on Stop the goal stays paused.
- **Stop rules**: pause the goal and ask the owner when
  - a precondition fails, or `bun test` fails on `main` before a slice branches;
  - the main checkout has changes the run did not make (`git status --short` lists a path no commit or worktree of this run wrote);
  - a slice needs a design decision this roadmap and its artifacts leave open (for example config discovery, quoting, a default stopword list);
  - a slice needs a new dependency, network access, a credential or a paid service;
  - a slice's Verification plan needs a run over ten minutes;
  - the simulator flow lock is stale (see Shared resources);
  - a team-config validator or script fails on input the run did not change.
- **Shared resources**:
  - **Model account**: a second goal session runs on the same account. On a rate-limit or overload error, wait (5 minutes, doubling up to 30) and retry the same step; never skip a review lane, never dispatch a reviewer on another model than its pin, and never count a rate-limited dispatch as a verdict. Touch no branch, worktree or file this run did not create.
  - **iOS simulator**: the owner reports that this project's QA drives an iOS simulator, shared host-wide. Any step that drives it takes the host-wide flow lock `${TMPDIR}/app-qa/flow.lock` through the QA driver first (app-qa-drivers, "Flow lock"); while another pid holds it, wait 60 seconds and retry. A stale lock (dead or missing pid) is a stop rule: the run never removes a lock it did not create. The repository has no `.omp/app-qa.json` and no QA skill, and the F1 rows of these three slices are CLI runs, so a slice that wants simulator QA is a stop rule (a design decision this roadmap leaves open).
  - **Ports and hosts**: none used.

## Progress

The run updates this table on `main`, one commit per state change. States: `pending`, `planned`, `applied`, `gated`, `merged`, `done`.

| Slice | Change | State | Merge commit | Note |
|---|---|---|---|---|
| 1 | `add-json-output` | pending | | |
| 2 | `add-csv-output` | pending | | |
| 3 | `add-stopword-config` | pending | | |
