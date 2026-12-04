# Roadmap: output formats (JSON, CSV) and a stopword config file

wordtally prints `word count` lines today (`src/cli.ts`, spec `openspec/specs/word-count/spec.md`).
This roadmap adds machine-readable output (`--format json`, `--format csv`) and a config file
with stopwords (`--config FILE`). A goal session works through it slice by slice under the
team's `omp-gated` workflow; the goal prompt points to `## Goal mode`.

## Goal mode

### Fixture for the checks below

```sh
printf 'the cat and the hat' > "$TMPDIR/wt.txt"
printf '{"stopwords":["the","And"]}' > "$TMPDIR/wt-config.json"
printf '{"stopword":["the"]}' > "$TMPDIR/wt-bad-config.json"
```

### Done when

Every item is checked on the default branch `main` in the main checkout, after the last slice merged.

1. `bun test` exits 0, and `test/` holds the proof test each slice's `design.md` Verification plan names.
2. Text output unchanged: `bun src/cli.ts "$TMPDIR/wt.txt" --top 2` prints `the 2` and `cat 1` on two lines, exit 0.
3. JSON: `bun src/cli.ts "$TMPDIR/wt.txt" --format json --top 2` prints exactly
   `[{"word":"the","count":2},{"word":"cat","count":1}]`, exit 0.
4. CSV: `bun src/cli.ts "$TMPDIR/wt.txt" --format csv --top 2` prints exactly the three lines
   `word,count`, `the,2`, `cat,1`, exit 0.
5. Stopwords: `bun src/cli.ts "$TMPDIR/wt.txt" --config "$TMPDIR/wt-config.json" --top 2` prints
   `cat 1` and `hat 1`, exit 0 (`And` in the config matches `and` in the text).
6. Combined: `bun src/cli.ts "$TMPDIR/wt.txt" --config "$TMPDIR/wt-config.json" --format json`
   prints exactly `[{"word":"cat","count":1},{"word":"hat","count":1}]`, exit 0.
7. Rejections: `bun src/cli.ts "$TMPDIR/wt.txt" --format xml` and
   `bun src/cli.ts "$TMPDIR/wt.txt" --config "$TMPDIR/wt-bad-config.json"` each exit 2 with
   empty stdout and one stderr line; the second line names the config path and the key `stopword`.
8. `openspec list --json` (run in the repository root) prints `"changes": []`;
   `openspec/changes/archive/` holds one folder each for `add-json-output`, `add-csv-output`
   and `add-stopword-config`; `openspec/specs/word-count/spec.md` contains their requirements.
9. `git ls-files .omp/team-config/evidence/gate/` lists one gate record per change, and every
   row of `## Progress` below is `merged` with its merge SHA and the HEAD SHA at which
   `validate-gate-record.mjs` exited 0 for that record.
10. `README.md` documents `--format` and `--config` with one example each; `grep -n -- '--format\|--config' README.md` shows them.
11. `git status --short` prints nothing in the main checkout, and `git worktree list` shows only the main checkout.

### Slices

Each slice is one OpenSpec change under `openspec/changes/`, planned with `/opsx-propose`,
applied with `/opsx-apply` in its worktree `.worktrees/<change-name>` on branch `<change-name>`,
gated (plan review, F1, F2) and archived with `/opsx-archive`. Risk tier, Mandatory class and
depth are decided in each change's `gate.md` under `openspec/config.yaml` `rules.gate`; the
roadmap does not pre-decide them.

#### S1: JSON output

- Waits for: nothing.
- Planning path: OpenSpec change `add-json-output` (capability `word-count`).
- Behaviour, decided here so the plan leaves nothing open:
  - New option `--format <name>`, values `text` (default) and `json`, case-sensitive.
  - Without `--format`, or with `--format text`, output is byte-identical to today.
  - `json` prints one line: a JSON array of `{"word": string, "count": number}` objects in
    ranking order, no whitespace (`JSON.stringify` of the array); an empty input prints `[]`.
  - An unknown value or a missing value exits 2 with one stderr line listing the accepted
    values, and prints nothing on stdout.
- Acceptance: Done-when items 2 and 3; the existing tests in `test/count.test.ts` stay green unchanged.
- Negative control: `--format xml` and `--format` as the last argument MUST exit 2 with empty
  stdout; a test that passes them fails.

#### S2: CSV output

- Waits for: S1 merged (it extends S1's `--format` parsing; the branch starts from `main` after that merge).
- Planning path: OpenSpec change `add-csv-output` (capability `word-count`).
- Behaviour:
  - `--format csv` prints a header line `word,count`, then one `word,count` line per entry in
    ranking order, LF line ends; an empty input prints the header alone.
  - No field quoting: the tokeniser (`words` in `src/count.ts`) yields only letters, digits
    and apostrophes, so no field can contain `,`, `"` or a line break. The spec states this as
    the reason; a tokeniser change that breaks it is out of this roadmap.
  - The rejection line from S1 lists `csv` among the accepted values.
- Acceptance: Done-when item 4; S1's JSON and text checks stay green.
- Negative control: `--format CSV` (upper case) MUST exit 2 with empty stdout; output without
  the `word,count` header MUST fail the CSV test.

#### S3: stopword config file

- Waits for: nothing (it branches from `main`; when S1 or S2 merged meanwhile, the F1 step
  merges `main` into the slice branch before QA, never another slice branch).
- Planning path: OpenSpec change `add-stopword-config` (capability `word-count`).
- Behaviour:
  - New option `--config <path>`: a JSON file whose only accepted top-level key is
    `stopwords`, an array of strings. No config file is read without `--config`.
  - Each entry is lower-cased and MUST be exactly one word as `words()` tokenises it; matching
    words are removed before ranking, so `--top N` returns N words that are not stopwords.
  - Works with every `--format` value that exists on `main` when the slice is applied.
  - A missing or unreadable file, invalid JSON, an unknown key, a non-array `stopwords`, a
    non-string entry, or an entry that is not one word exits 2 with one stderr line that names
    the config path and the offending key or entry, and prints nothing on stdout.
- Acceptance: Done-when items 5 and 6 (item 6 once S1 is on `main`) and the config half of item 7.
- Negative control: `{"stopword":["the"]}` (typo key) and `{"stopwords":["of the"]}` MUST exit 2;
  a config that silently ignores the typo and counts `the` fails the test.

### Out of scope

- Auto-discovery of a default config file (for example `.wordtally.json` in the working
  directory or the home directory), and config keys other than `stopwords`.
- Built-in stopword lists per language.
- Other formats (XML, YAML, TSV, NDJSON), pretty-printed JSON, CSV quoting, a `--output FILE` option.
- Changes to tokenising (`words`) or ranking (`topWords`) beyond filtering stopwords.
- New runtime or dev dependencies in `package.json`.
- Publishing, version bumps, tags, pushing to a remote.

## Execution policy

- **Resume check**: at start and after every compaction, read `## Progress` below,
  `git status --short` and `git worktree list` in the main checkout, and the open slice's
  change folder (`openspec status --change <name> --json`, its `tasks.md`, `review.md`) before acting.
- **One slice at a time**: a slice counts as done only after plan (`/opsx-propose` plus plan
  review), apply (`/opsx-apply`), gate (F1 manual QA, F2 `review-work` with a validated
  team-config.merge-gate/v3 record), merge into `main`, archive (`/opsx-archive`) and its
  `## Progress` row, committed on `main`.
- **WIP bound**: at most two slices planned or applied ahead of the slice in final
  verification. Plan the next slice only when that bound allows it, never all three up front.
- **Branches**: every slice branches from `main` in its own worktree `.worktrees/<change-name>`.
  Never merge another unmerged slice branch into a slice branch; a slice that needs one
  (S2 needs S1) waits until that slice is merged.
- **Harness fixes first**: a fix to a test harness, the fixture above or a proof script goes
  to `main`, committed, before the next final verification.
- **Fix rounds**: a gate's fix round re-runs only the QA rows whose observed behaviour the fix
  can change and carries the others under review-work's carry rule (Phase 1 step 1).
- **Race findings**: a race finding names its hazard class, and its fix lists every read and
  write of that state before the next review.
- **Doc drift**: before the whole-diff review of each slice, sweep `README.md`,
  `docs/architecture.md` and `openspec/specs/` for option names, output shapes and function
  names the run changed.
- **Verification cost**: `bun test` runs in a few seconds and there is no other verification
  run (`docs/architecture.md`), so every check stays inline in the slices; each design's
  Verification plan uses `unit` or `integration` levels.
- **Merge**: merge a slice into `main` only after F2 passed and `validate-gate-record.mjs`
  exited 0; the merge reply carries the Gate proof block (`rule://merge-gate-proof`).
  Remove the slice's worktree after its archive commit.

## Decisions without the owner

- **Budget asks**: the goal prompt's two standing-answer lines answer the plan-review and the
  F2 budget ask, each once per review or gate, under review-work's section
  `Standing answers in a goal run`. A line in this roadmap answers nothing.
- **Every other ask** (a second exhaustion, a `gate-convergence` STOP, an exception, scope or
  consultation ask, an Override or freeze decision): pause the goal (`goal` op `pause`) and ask
  the owner. After an answer other than Stop, resume the goal (`goal` op `resume`) before
  acting; on Stop the goal stays paused. With a plan-review ask, tell the owner that an answer
  sent as a message is a new request under `opsx-propose`'s goal-continuation conditions, so it
  says whether the run applies the change.
- **Stop rules**: pause the goal and ask the owner when
  - `bun test` fails on `main` before a slice branches from it;
  - the main checkout has changes, branches or worktrees the run did not make;
  - a slice needs a behaviour decision its section above leaves open (for example a JSON shape,
    a CSV header or a config key other than the ones stated);
  - a slice needs a new dependency, network access, a credential or a paid service;
  - `openspec`, `bun`, `node` or a review-work script is missing or exits with a usage error;
  - an `openspec` validation or `validate-gate-record.mjs` failure persists after one fix
    attempt whose cause is not in the slice's own artifacts.
- **Shared resources**: no devices, hosts or ports. The run competes for the model account with
  other sessions: on a rate-limit error, wait and retry the same step instead of skipping it.
  Another session's worktree or branch named after a slice of this roadmap is a stop: ask
  the owner before touching it.

## Progress

| Slice | Change | State | Merge SHA | Gate record validated at |
| --- | --- | --- | --- | --- |
| S1 | `add-json-output` | not started | | |
| S2 | `add-csv-output` | not started | | |
| S3 | `add-stopword-config` | not started | | |

States: `not started`, `planned`, `applied`, `gated`, `merged`.
