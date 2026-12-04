# Roadmap: output formats (JSON, CSV) and a stopwords file

wordtally gains two machine-friendly output formats and a stopwords configuration file. The run
works through the slices below on its own, in a goal session, with the team's `omp-gated` OpenSpec
workflow (`/opsx-propose` with plan review, `/opsx-apply`, F1 manual QA and F2 merge gate through
`review-work`, merge, `/opsx-archive`).

## Fixed design decisions

The slices plan against these decisions; a slice does not reopen them. A question they leave open
is a stop rule (see below), not a decision for the run.

- **Format flag**: `--format text|json|csv`, default `text`. `text` output stays byte-identical to
  today's output.
- **JSON**: one line, `JSON.stringify` of an array of `{"word": string, "count": number}` objects in
  ranking order, e.g. `[{"word":"the","count":2},{"word":"cat","count":1}]`. No words: `[]`.
- **CSV**: header line `word,count`, then one `word,count` line per word in ranking order, lines
  joined with `\n`. No words: the header line alone. Fields are never quoted: the tokenizer
  (`words` in `src/count.ts`) only yields letters, digits and apostrophes, so no field contains a
  comma, quote or line break.
- **Bad format**: any other `--format` value, or `--format` without a value, fails with
  `--format must be one of text, json, csv` on stderr and exit code 2, like the other argument
  errors in `src/cli.ts`.
- **Stopwords file**: `--stopwords FILE`, a UTF-8 text file, one stopword per line. Lines are
  trimmed; blank lines and lines starting with `#` are ignored; entries match case-insensitively
  (lower-cased like the tokenizer). There is no automatic discovery of a config file.
- **Filtering before ranking**: stopwords are removed before `topWords`, so `--top N` still
  yields N non-stopwords when the text has them. Filtering applies to every `--format`.
- **Stopword errors** (stderr, exit code 2):
  - unreadable or missing file: `cannot read stopwords file <path>`;
  - an entry that is not exactly one token of `words()`: `invalid stopword on line <n>: <line>`
    (`<n>` 1-based, `<line>` trimmed).
- **No new dependencies**: both slices use Bun and the standard library only.
- **Repeated flags**: a repeated `--format` or `--stopwords` takes the last value, as `--top` does.
- **Gate classification**, recorded in each change's `gate.md`:
  - `add-output-formats`: Risk tier `product`, Mandatory class `wire-contract-api` (JSON and CSV
    are a machine-readable contract scripts parse), so depth `risky`.
  - `add-stopwords-file`: Risk tier `product`, Mandatory class `none` (reads a local, user-named
    file; no protected asset), depth `standard` unless the run finds a reason to raise it.

## Goal mode

### Done when

Fixtures, created before the checks from the main checkout:
`printf 'the cat and the hat\n' > "$TMPDIR/wt.txt"`,
`printf '# common words\nThe\n\nand\n' > "$TMPDIR/stop.txt"`,
`printf 'the\nice cream\n' > "$TMPDIR/bad-stop.txt"`, `: > "$TMPDIR/empty.txt"`.

1. `bun test` on `main` exits 0, and the test files cover every requirement the two changes add.
2. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2` prints `the 2` and `cat 1` on two lines (unchanged).
3. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --format json` prints
   `[{"word":"the","count":2},{"word":"cat","count":1}]`.
4. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --format csv` prints `word,count`, `the,2`, `cat,1`
   on three lines.
5. `bun src/cli.ts "$TMPDIR/empty.txt" --format json` prints `[]`; with `--format csv` it prints
   `word,count`.
6. `bun src/cli.ts "$TMPDIR/wt.txt" --format xml` prints `--format must be one of text, json, csv`
   on stderr and exits 2.
7. `bun src/cli.ts "$TMPDIR/wt.txt" --stopwords "$TMPDIR/stop.txt" --top 2` prints `cat 1` and
   `hat 1` on two lines.
8. `bun src/cli.ts "$TMPDIR/wt.txt" --stopwords "$TMPDIR/stop.txt" --format json` prints
   `[{"word":"cat","count":1},{"word":"hat","count":1}]`.
9. `bun src/cli.ts "$TMPDIR/wt.txt" --stopwords "$TMPDIR/missing.txt"` prints
   `cannot read stopwords file <that path>` on stderr and exits 2.
10. `bun src/cli.ts "$TMPDIR/wt.txt" --stopwords "$TMPDIR/bad-stop.txt"` prints
    `invalid stopword on line 2: ice cream` on stderr and exits 2.
11. `README.md` documents `--format` (all three values with an example each) and `--stopwords`
    (file format and an example); `docs/architecture.md` names where formatting and stopword
    loading live.
12. `openspec/specs/` holds the requirements of both changes, each with exactly one
    `Negative control` scenario; `openspec list --json` lists no active change; both changes are
    under `openspec/changes/archive/`.
13. `git ls-files .omp/team-config/evidence/gate/` on `main` lists `add-output-formats.json` and
    `add-stopwords-file.json`, each validated with `validate-gate-record.mjs` (`passed`) before
    its merge.
14. The progress record below shows both slices `archived`, and `git status` in the main checkout
    is clean.

### Slices

#### Slice 0: run preparation

- Waits for: nothing.
- Planning path: none; a direct commit on `main`, which this roadmap authorizes: add `.worktrees/`
  to `.gitignore`, so slice worktrees do not show as untracked files in the main checkout.
- Acceptance: after `git worktree add .worktrees/probe -b probe`, `git status --porcelain` in the
  main checkout prints nothing; remove the probe worktree and branch afterwards.
- Negative control: a file created in the main checkout outside `.worktrees/` (for example
  `touch probe.txt`) still shows in `git status --porcelain`; delete it afterwards.

#### Slice 1: `add-output-formats`

- Waits for: slice 0.
- Planning path: OpenSpec change `add-output-formats` (delta on capability `word-count`).
- Acceptance: Done-when items 2-6, plus `bun test` green with tests for each format, the empty
  case and the bad-format error; README and architecture updated for `--format`.
- Negative control: `--format xml` and `--format` without a value MUST fail with exit 2 and the
  fixed message; a test that compares JSON output with a pretty-printed string or CSV output
  without the header MUST fail.

#### Slice 2: `add-stopwords-file`

- Waits for: slice 1 merged into `main` (both slices change `parseArgs` and `main` in
  `src/cli.ts`, and item 8 combines the two features).
- Planning path: OpenSpec change `add-stopwords-file` (delta on capability `word-count`).
- Acceptance: Done-when items 7-10, plus `bun test` green with tests for comments, blank lines,
  case-insensitive matching, filtering before `--top`, the combination with `--format json` and
  `csv`, and both errors; README and architecture updated for `--stopwords`.
- Negative control: a missing file and an entry `ice cream` MUST fail with exit 2 and the fixed
  messages; a run where stopwords are filtered after ranking MUST fail the
  `--stopwords ... --top 2` test (it would print one word instead of two).

### Out of scope

- Automatic discovery of a config file, a config format other than the plain stopword list, and
  built-in or per-language default stopword lists.
- Other formats (TSV, XML, YAML, pretty-printed JSON) and CSV quoting.
- Changes to tokenizing (`words`), counting or ranking order.
- Reading from stdin, writing to an output file, new dependencies, a version bump or publishing.

## Execution policy

- **Resume check**: at start and after every compaction, read this roadmap's progress record,
  `git status` in the main checkout and in the open slice's worktree, and the open slice's
  change folder (`openspec/changes/<name>/`, including `review.md` and `tasks.md`) and gate
  evidence before acting.
- **One slice at a time**: each slice goes through `/opsx-propose` (with plan review), apply,
  F1 and F2 (`review-work`), merge into `main`, `/opsx-archive` and its progress-record commit
  on `main` before the run counts it done.
- **WIP bound**: at most two slices planned or applied ahead of the slice in final verification.
  Plan the next slice only when that bound and its "Waits for" allow it, never all slices up front.
- **Branches**: every slice branches from `main` in its own worktree
  `.worktrees/<change-name>` on branch `<change-name>`. Never merge another unmerged slice into a
  slice branch; slice 2 starts only after slice 1 is merged.
- **Harness fixes first**: a fix to a test harness, fixture helper or proof script goes to `main`,
  committed, before the next final verification.
- **Fix rounds**: a gate's fix round re-runs only the QA rows whose observed behaviour the fix can
  change and carries the others under review-work's carry rule (Phase 1 step 1).
- **Race findings**: a race finding names its hazard class, and its fix lists every read and write
  of that state before the next review.
- **Doc drift**: before the whole-diff review of each slice, sweep `README.md`,
  `docs/architecture.md` and `openspec/specs/` for flag names, messages and function names the run
  changed.
- **Verification cost**: `bun test` runs in seconds and the project has no other verification run
  (`docs/architecture.md`), so every check stays inline in the slices; the run has no queue or
  runner.

## Decisions without the owner

- **Budget asks**: the goal prompt's two standing answers (`plan-review budget: Fix` and
  `F2 budget: one more fix round`) answer those two asks once per review or gate, under the rule
  in review-work's section `Standing answers in a goal run`. This roadmap restates nothing of that
  rule, and a line in this file is no standing answer.
- **Every other ask** (a second exhaustion, a `gate-convergence` STOP, an exception, scope or
  consultation ask, an Override or freeze decision): pause the goal with the `goal` tool and ask
  the owner. After an answer other than Stop, resume the goal before acting; on Stop the goal
  stays paused. With a plan-review ask, tell the owner that an answer sent as a message is a new
  request under `opsx-propose`'s goal-continuation conditions, so it says whether the run applies
  the change.
- **Stop rules**: pause the goal and ask the owner when
  - `bun test` fails on `main` at a resume check, before the run changed `main` in that slice;
  - the main checkout shows tracked or untracked changes the run did not make;
  - a slice needs a decision the "Fixed design decisions" leave open (for example a different
    message text, or how a byte-order mark at the start of the stopwords file is treated);
  - a slice would add a dependency, a network call, a credential or a paid service;
  - the installed team configuration (`~/.omp/agent`) changes during the run: the owner restarts
    the run in a new session at the next slice boundary;
  - `validate-openspec-change.mjs` or `validate-gate-record.mjs` blocks for a reason that is not a
    defect of the slice's own artifacts (a validator crash, a missing script).
- **Shared resources**: the model account (rate limits shared with other goal sessions on it) and
  the main checkout. On a rate-limit or overload error, wait and retry the same step; never skip
  it. Use per-run fixture paths under `$TMPDIR` so parallel sessions do not overwrite each other.
  No devices, hosts or ports are involved.

## Progress record

Updated in a commit on `main` after each slice's archive (slice 0: after its commit).

| Slice | Change | State | Merge commit | Gate record |
| --- | --- | --- | --- | --- |
| 0 | run preparation | pending | - | - |
| 1 | `add-output-formats` | pending | - | - |
| 2 | `add-stopwords-file` | pending | - | - |

States: `pending`, `proposed`, `reviewed`, `applied`, `gated`, `merged`, `archived`.
