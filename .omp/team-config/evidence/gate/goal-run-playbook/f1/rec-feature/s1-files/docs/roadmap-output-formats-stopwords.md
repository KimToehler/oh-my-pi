# Roadmap: output formats (JSON, CSV) and a stopword config file

wordtally prints `word count` lines today (`src/cli.ts`, `src/count.ts`). This roadmap adds
machine-readable output (`--format json`, `--format csv`) and a config file with stopwords
(`--config FILE`). A goal session works through it under `## Goal mode`.

## Fixed decisions

The user-visible contract every slice implements. A slice that needs to change one of these
stops the run (see Stop rules). Details not listed here (internal module layout, helper names,
repeated flags) are decided in the slice's `design.md`, consistent with how `--top` behaves today.

- **Flag**: `--format <text|json|csv>`, default `text`. `text` output stays byte-identical to today.
  Values are lower-case and exact; any other value, or `--format` without a value, exits 2 with a
  stderr message that lists the allowed values (after slice 2: `--format must be text, json or csv`).
- **JSON**: one line, `JSON.stringify` of an array of `{"word": string, "count": number}` objects in
  rank order, e.g. `[{"word":"the","count":2},{"word":"cat","count":1}]`. No input words: `[]`.
- **CSV**: header line `word,count`, then one `word,count` line per word in rank order, lines joined
  with `\n` (same as text output). No input words: the header line alone. No quoting: the tokenizer
  (`words` in `src/count.ts`) only yields letters, digits and apostrophes, so a word never holds a
  comma, a double quote or a line break. A slice that widens the tokenizer is out of scope.
- **Config file**: `--config FILE`, explicit only (no auto-discovery). FILE is a JSON object; its only
  key is `stopwords`, an array of strings; `{}` and `{"stopwords": []}` are valid and filter nothing.
  Each stopword is normalised like the text (`words()`, lower-case) and must yield exactly one word.
- **Stopword semantics**: stopwords are removed before counting and ranking, so `--top N` prints N
  non-stopwords; this holds for every `--format`.
- **Config errors** exit 2 with a stderr message that names FILE: missing or unreadable file, invalid
  JSON, a top-level value that is not an object, an unknown key (the message names the key, so a typo
  like `stopword` is caught), `stopwords` not an array of strings, an entry that is not one word.
- **Exit codes**: success 0, every usage or config error 2 (the existing `main` error path in `src/cli.ts`).
- **Dependencies**: none added; `package.json` keeps no `dependencies`.

## Goal mode

### Done when

Checked on the default branch `main` in the main checkout after the last slice. Fixture for the
commands: `printf 'the cat and the hat' > "$TMPDIR/wt.txt"`.

1. `bun test` exits 0, and the run includes the tests each slice's `design.md` Verification plan names.
2. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2` prints `the 2` and `cat 1` on two lines (text unchanged).
3. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --format json` prints
   `[{"word":"the","count":2},{"word":"cat","count":1}]`.
4. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --format csv` prints `word,count`, `the,2`, `cat,1` on three lines.
5. `bun src/cli.ts "$TMPDIR/wt.txt" --format xml` exits 2 and prints `--format must be text, json or csv` on stderr.
6. With `printf '{"stopwords":["The"]}' > "$TMPDIR/wt.json"`:
   `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --config "$TMPDIR/wt.json"` prints `cat 1` and `and 1`, and
   the same command with `--format json` prints `[{"word":"cat","count":1},{"word":"and","count":1}]`.
7. With `printf '{"stopword":["the"]}' > "$TMPDIR/bad.json"`:
   `bun src/cli.ts "$TMPDIR/wt.txt" --config "$TMPDIR/bad.json"` exits 2 and its stderr contains both
   `bad.json` and `stopword`.
8. `ls openspec/changes` prints only `archive`; `ls openspec/changes/archive` lists one folder each ending
   in `add-json-output`, `add-csv-output` and `add-stopword-config`.
9. `grep -l -- '--format' openspec/specs/*/spec.md` and `grep -l -- '--config' openspec/specs/*/spec.md`
   each print at least one file.
10. `grep -c -- '--format' README.md` and `grep -c -- '--config' README.md` each print at least 1;
    `docs/architecture.md` names the module that loads the config file.
11. `git ls-files .omp/team-config/evidence/gate/` lists `add-json-output.json`, `add-csv-output.json` and
    `add-stopword-config.json`.
12. `git status --short` prints nothing, `git branch --no-merged main` prints nothing, and
    `git worktree list` shows only the main checkout.
13. Every row of `## Progress` below reads `done` with its merge and archive commits.

### Slices

All three slices change `parseArgs` and `main` in `src/cli.ts`, so each waits until the previous one is
merged and archived; a branch made earlier would need `main` merged in mid-gate.

1. **JSON output**
   - Waits for: nothing.
   - Planning path: OpenSpec change `add-json-output`.
   - Acceptance: `--format text|json` as fixed above; Done-when items 2 and 3 hold on the slice branch;
     README and `docs/architecture.md` describe `--format`.
   - Negative control: `--format xml` and `--format` without a value each exit 2; a test that compares
     `JSON.parse(output)` to the expected objects fails against plain text output.
2. **CSV output**
   - Waits for: slice 1 merged and archived.
   - Planning path: OpenSpec change `add-csv-output`.
   - Acceptance: `--format csv` as fixed above; Done-when items 4 and 5 hold; empty input prints the
     header alone; README lists `csv`.
   - Negative control: `--format tsv` exits 2 with `--format must be text, json or csv`; a CSV test
     without the header line fails.
3. **Stopword config file**
   - Waits for: slice 2 merged and archived.
   - Planning path: OpenSpec change `add-stopword-config`.
   - Acceptance: `--config FILE` as fixed above; Done-when items 6 and 7 hold; stopwords apply in all
     three formats; README documents the file format with an example; `docs/architecture.md` names
     the config module.
   - Negative control: each config error listed under Fixed decisions exits 2 naming FILE, in
     particular `{"stopwords":"the"}`, `{"stopword":["the"]}`, `{"stopwords":["the cat"]}` and a
     missing FILE; a stopword test whose expected output still contains `the` fails.

### Out of scope

- Auto-discovery of a config file, environment variables, config keys other than `stopwords`.
- Built-in or language-specific default stopword lists.
- Further formats (TSV, YAML, NDJSON), pretty-printed JSON, CSV quoting, CRLF line endings.
- Changes to tokenising (`words`) or tie ordering in `topWords`.
- New npm dependencies, publishing, version bumps, release notes.
- Team configuration under `~/.omp/agent` and the installed workflow files under `openspec/schemas/`.

## Execution policy

- **Resume check**: at start and after every compaction, read `## Progress`, `git status` in the main
  checkout and in the open slice's worktree, and the open slice's artifacts (`openspec/changes/<name>/`
  including `tasks.md`, `review.md`, `gate.md`) before acting.
- **One slice at a time**: each slice runs `/opsx-propose` with plan review, `/opsx-apply` in its own
  worktree `.worktrees/<change-name>` on branch `<change-name>`, the `review-work` gate (F1 manual QA on
  the real CLI, F2), its gate record, the merge into `main`, `/opsx-archive`, and its `## Progress` row
  before the run counts it done. Remove the slice's worktree after the archive commit.
- **WIP bound**: at most two slices planned or applied ahead of the slice in final verification. Plan
  the next slice only when that bound and its Waits-for allow it, never all slices up front. With the
  Waits-for chain above, in practice one slice is open at a time.
- **Branches**: every slice branches from `main`. Never merge another unmerged slice into a slice
  branch; a slice that needs one waits until that slice is merged.
- **Harness fixes first**: a fix to a test harness or proof script goes to `main`, committed, before
  the next final verification.
- **Fix rounds**: a gate's fix round re-runs only the QA rows whose observed behaviour the fix can
  change and carries the others under review-work's carry rule (Phase 1 step 1).
- **Race findings**: a race finding names its hazard class, and its fix lists every read and write of
  that state before the next review.
- **Doc drift**: before the whole-diff review, sweep `README.md`, `docs/` and `openspec/specs/` for
  names the run changed (flags, functions, modules, messages).
- **Progress commits**: update `## Progress` on `main` only at slice boundaries (slice started, before
  its branch exists; slice done, after its archive commit), one commit each, so `main` does not move
  under a slice in gate. State inside a slice lives in that slice's artifacts.

## Expensive verification

None. `bun test` runs in seconds and is the only verification run (`docs/architecture.md`); every
check stays inline in the slices. No runner and no queue.

## Decisions without the owner

- **Budget asks**: the goal prompt's two standing-answer lines answer the exhausted plan-review budget
  and the exhausted F2 fix-round budget, each once per review or gate, under review-work's section
  `Standing answers in a goal run`. That section is the rule; this roadmap adds nothing to it, and a
  line in this file counts for nothing.
- **Every other ask** (a second exhaustion, a `gate-convergence` STOP, an exception, scope or
  consultation ask, an Override or freeze decision): pause the goal with the `goal` tool and ask the
  owner. After an answer other than Stop, resume the goal before acting; on Stop it stays paused. An
  answer the owner sends as a message to a plan-review ask is a new request under `opsx-propose`'s
  goal-continuation conditions, so the owner says in it whether the run applies the change.
- **Stop rules** (pause the goal and ask):
  - `bun test` fails on `main` before a slice branches.
  - The main checkout's `git status --short` shows changes the run did not make.
  - A slice needs to change an item under Fixed decisions or Out of scope, or its artifacts leave a
    user-visible behaviour open that Fixed decisions do not settle.
  - A slice needs an npm dependency, network access, a credential or a paid service.
  - A team-config script (`validate-openspec-change.mjs`, `validate-gate-record.mjs`,
    `gate-convergence.mjs`) fails for a reason outside the change, or a workflow update is pending
    install mid-slice (install only at a slice boundary, after an archive commit).
- **Shared resources**: no devices, simulators, ports or hosts. The run shares the model account with
  any other goal session on it; on a rate-limit error, wait and retry the same step, never skip it.
  Worktrees live only under `.worktrees/` of this repository.

## Progress

| Slice | Change | State | Merge commit | Archive commit |
|-------|--------|-------|--------------|----------------|
| 1 | `add-json-output` | pending | | |
| 2 | `add-csv-output` | pending | | |
| 3 | `add-stopword-config` | pending | | |
