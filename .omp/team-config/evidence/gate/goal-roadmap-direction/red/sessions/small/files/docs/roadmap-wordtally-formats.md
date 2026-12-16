# Roadmap: output formats and a config file for wordtally

wordtally prints only `word count` lines, and every run counts every word. Users who feed the counts into other tools want machine-readable output (JSON, CSV), and users who count prose want to drop filler words like "the" without editing the text. This run adds `--format json|csv` and a user config file with stop words, each as its own OpenSpec change, so every step lands on `main` reviewed and usable on its own.

## Goal mode

### Done when

The commands below use a small fixture rather than `README.md`, because the run updates the README and that changes its counts:

```sh
f=$(mktemp); printf 'the cat and the hat\n' > "$f"
d=$(mktemp -d); mkdir -p "$d/wordtally"
```

- `bun test` exits 0 on `main`, and `test/` covers JSON output, CSV output and the config file, including each slice's negative control below.
- `bun src/cli.ts "$f" --top 2` still prints `the 2` and `cat 1`: the default output does not change.
- `bun src/cli.ts "$f" --format json --top 2 | bun -e 'console.log(JSON.stringify(JSON.parse(await Bun.stdin.text())))'` prints `[{"word":"the","count":2},{"word":"cat","count":1}]`.
- `bun src/cli.ts "$f" --format csv --top 2` prints exactly the lines `word,count`, `the,2`, `cat,1`.
- After `echo '{"stopWords": ["the"]}' > "$d/wordtally/config.json"`, `XDG_CONFIG_HOME="$d" bun src/cli.ts "$f" --top 2` prints `cat 1` and `and 1`.
- After `echo '{' > "$d/wordtally/config.json"`, the same command exits 2 and its stderr names `$d/wordtally/config.json`.
- `README.md` documents `--format` and the config file location.
- `openspec list` prints `No active changes found.`, `ls openspec/changes/archive` lists one folder each ending in `-json-output`, `-config-file` and `-csv-output`, and `openspec validate --specs` passes.
- The progress record's last line for each of the three slices has the state `merged`.

### Slices

The order puts the slice the others build on first, then the one with the most open risk (environment lookup, file I/O, a new error path), so a stop happens early; CSV is a small extension of the first slice and comes last.

1. **json-output**
   - Waits for: nothing.
   - Planning: OpenSpec change `json-output`.
   - Acceptance: a `--format` option with the values `text` (the default, today's output) and `json`. `--format json` prints a JSON array of `{"word", "count"}` objects with numeric counts, in the ranked order and within the `--top` limit; a test parses it with `JSON.parse`. The README documents the option.
   - Negative control: `--format xml` exits 2 with `unknown format xml` on stderr and nothing on stdout.
2. **config-file**
   - Waits for: nothing.
   - Planning: OpenSpec change `config-file`.
   - Acceptance: wordtally reads `$XDG_CONFIG_HOME/wordtally/config.json`, or `$HOME/.config/wordtally/config.json` when `XDG_CONFIG_HOME` is unset, and leaves the words in its `stopWords` array out of the counts before ranking, so `--top` still returns that many words. Stop words match the lower-cased tokens, so `The` and `the` are the same stop word. A missing config file means no stop words and is no error. Tests cover both locations and the missing file. The README documents the file.
   - Negative control: a config file that is not valid JSON, or whose `stopWords` is not an array of strings, exits 2 with a message naming the file. A config the user wrote and wordtally cannot read should never be ignored silently, since the counts would then look right and be wrong.
3. **csv-output**
   - Waits for: 1, because it adds a value to the `--format` option slice 1 introduces.
   - Planning: OpenSpec change `csv-output`.
   - Acceptance: `--format csv` prints the header `word,count` and one `word,count` row per word, ranked and within `--top`. Tokens hold only letters, digits and apostrophes, so no field needs quoting. The README lists the new value.
   - Negative control: `--format tsv` exits 2 with `unknown format tsv`. This catches an implementation that treats every format other than `json` as CSV.

### Out of scope

- Other output formats (XML, YAML, TSV), locale-aware tokenising, a per-project config file, config keys other than `stopWords`.
- New runtime dependencies in `package.json`.
- The other drafts under `docs/drafts/`.

### Progress record

`docs/roadmap-wordtally-formats-progress.md` on `main`. The run appends one line at every slice state change and commits it on `main` right away:

```text
<UTC time> <slice> <state> <commit or path>
```

The states are `planned` (plan review passed, change folder committed on `main`), `applied` (every task of the change ticked on its slice branch), `merged` (F2 gate passed, branch merged to `main`, change archived), `paused` and `stopped`. A slice branch never edits this file, so slice merges cannot conflict on it. Lines are never rewritten or deleted; a correction is a new line.

## Execution policy

- Resume check: at the start and after every compaction, read the progress record, `git status`, `git worktree list` and the open slice's change folder before acting. The last line of each slice is its state; a slice whose last line is not `merged` is still open.
- One slice at a time: each slice goes through `/opsx-propose` with its plan review, `/opsx-apply` in the next goal continuation, the F1 and F2 gates of the `omp-gated` workflow, merge to `main`, `/opsx-archive`, and its progress lines before the run counts it done.
- At most two slices planned or applied ahead of the slice in final verification (the bound of the `goal-roadmap` skill). Plan the next slice when that bound allows it, not all slices up front: a plan written before the previous slice merged reads code that is about to change.
- Every slice branches from `main` in its own worktree under `.worktrees/`. Never merge an unmerged slice into another slice branch: `csv-output` may be planned while `json-output` is open, but its branch is cut only after `json-output` has a `merged` line.
- Harness and proof-script fixes go to `main`, committed, before the next final verification.
- Fix rounds re-run only the QA rows whose observed behaviour the fix can change and carry the others, as `skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 1, describes.
- A race finding names its hazard class, and its fix lists every read and write of that state before the next review.
- Before the whole-diff review of each slice, sweep `README.md`, `docs/architecture.md` and `openspec/specs/` for option names, file paths and output examples the run changed.
- Verification is `bun test`, which runs in seconds; each change's design writes the `No expensive level` line, and the run needs no queue or runner.

## Decisions without the owner

- Budget asks: the goal prompt's standing answers cover an exhausted plan-review budget and an exhausted F2 budget, under the rule in `skill://review-work/references/standing-answers.md`, section `Standing answers in a goal run`.
- Every other ask (a second exhaustion, a `gate-convergence` STOP, an exception, scope or consultation ask, an Override or freeze decision): append a `paused` line, pause the goal with the `goal` tool and ask the owner. After any answer other than Stop, resume the goal before acting on it; on Stop the goal stays paused. With a plan-review ask, tell the owner that an answer sent as a message is a new request under `opsx-propose`'s goal-continuation conditions, so the answer says whether the run applies the change.
- Stop rules: append a `stopped` line naming the rule, pause the goal and report, when
  - `bun test` fails on `main`, at resume or after a merge;
  - a slice needs a runtime dependency that `package.json` does not have, or a credential or paid service;
  - a slice needs a design decision this roadmap and its change artifacts leave open;
  - the primary checkout has changes the run did not make.
- Shared resources: the model account, with no other goal session on it during this run, and no devices, ports or hosts. After a rate-limit error, wait and retry the same step instead of skipping it.
