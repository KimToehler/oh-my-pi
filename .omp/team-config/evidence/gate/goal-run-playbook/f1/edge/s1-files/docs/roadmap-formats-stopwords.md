# Roadmap: output formats and stopword config

wordtally gets machine-readable output (`--format json|csv`) and a stopword configuration file
(`--config FILE`). A goal session works through this roadmap without the owner; `## Goal mode` is
its objective, `## Contract` the behaviour both slices implement.

## Contract

The slice plans refine this contract; they never change it. A behaviour it does not settle is a
stop rule (see `## Decisions without the owner`), never a decision for the run.

### Output formats (slice `output-formats`)

- `--format text|json|csv`, default `text`. Without `--format` the output is byte-identical to
  today's.
- Values are lower-case and exact. Any other value, or `--format` without a value: stderr
  `--format must be text, json or csv`, exit 2.
- Every format prints the same entries in the same order as `text`, after `--top`.
- `json`: one line, an array of objects with the keys `word` (string) and `count` (number) in that
  order, no whitespace: `[{"word":"the","count":2},{"word":"cat","count":1}]`. No words: `[]`.
- `csv`: header `word,count`, then one `word,count` row per entry, rows separated by `\n`. No
  words: the header alone. Fields are never quoted: `words` in `src/count.ts` yields only letters,
  digits and apostrophes, so no field can hold `,`, `"` or a line break.
- A repeated `--format` keeps the last value, as `--top` does today.
- The usage line names the flag: `usage: wordtally FILE [--top N] [--format text|json|csv]`.

### Stopword config (slice `stopwords-config`)

- `--config FILE` reads a JSON file. Its top level is an object whose only allowed key is
  `stopwords`: an array of strings, default `[]` when absent. No file is read without `--config`;
  without it the behaviour is unchanged.
- Each entry is lower-cased as `words` lower-cases text; an entry must be exactly one token of
  `words`.
- Stopwords are removed before ranking: `--top N` returns N non-stopwords where the text has them.
  The filter applies to every format. All words stopped: `text` prints an empty line, `json` `[]`,
  `csv` the header.
- `src/count.ts` stays pure (no file I/O); reading and validating the file lives outside it.
- Errors go to stderr with exit 2:

  | Case | Message |
  |---|---|
  | file missing or unreadable | `config: cannot read FILE` |
  | not valid JSON | `config: FILE is not valid JSON` |
  | top level not an object | `config: FILE must contain a JSON object` |
  | unknown key | `config: unknown key KEY` |
  | `stopwords` not an array of strings | `config: stopwords must be an array of strings` |
  | entry not exactly one word | `config: stopword "ENTRY" is not a single word` |

- A repeated `--config` keeps the last value.
- The usage line becomes `usage: wordtally FILE [--top N] [--format text|json|csv] [--config FILE]`.

## Goal mode

### Done when

Fixture for the CLI rows, run from the main checkout:

```sh
printf 'the cat and the hat' > "$TMPDIR/wt.txt"
printf '{"stopwords":["THE"]}' > "$TMPDIR/stop.json"
printf '{"stopwords":"the"}' > "$TMPDIR/bad.json"
```

1. `bun test` on `main` exits 0 and prints `0 fail`.
2. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2` prints `the 2` and `cat 1` on two lines (unchanged).
3. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --format json` prints exactly
   `[{"word":"the","count":2},{"word":"cat","count":1}]`.
4. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --format csv` prints exactly the three lines
   `word,count`, `the,2`, `cat,1`.
5. `bun src/cli.ts "$TMPDIR/wt.txt" --format xml` exits 2 with stderr
   `--format must be text, json or csv`.
6. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --config "$TMPDIR/stop.json"` prints `cat 1` and
   `and 1` on two lines.
7. `bun src/cli.ts "$TMPDIR/wt.txt" --top 2 --config "$TMPDIR/stop.json" --format json` prints
   exactly `[{"word":"cat","count":1},{"word":"and","count":1}]`.
8. `bun src/cli.ts "$TMPDIR/wt.txt" --config "$TMPDIR/bad.json"` exits 2 with stderr
   `config: stopwords must be an array of strings`.
9. For each slice, `git ls-files docs/plans/<slice>.md .omp/team-config/evidence/gate/<slice>.json`
   on `main` prints both paths, and its `## Progress` row reads `merged` with the merge commit and
   the reviewed SHA at which `validate-gate-record.mjs --record` exited 0.
10. `grep -n -- '--format' README.md`, `grep -n -- '--config' README.md` and
    `grep -n -i 'config' docs/architecture.md` each print at least one line.
11. In the main checkout `git status --short` prints nothing, `git worktree list` lists only the
    main checkout, and `git branch --list output-formats stopwords-config` prints nothing.

### Slices

#### 1. `output-formats`

- Waits for: nothing.
- Planning path: plan `docs/plans/output-formats.md` (no OpenSpec root; see Execution policy).
- Tasks:
  1. `parseArgs` accepts `--format` per the contract and returns it.
  2. `main` renders the ranked entries as `text`, `json` or `csv`; `main` keeps returning the
     output string.
  3. Tests in `test/` with exact expected strings: each format, each format with `--top`, no
     words in each format, the default, every rejected value.
  4. README: the flag with one example per format; `docs/architecture.md`: where formatting lives.
- Acceptance: Done-when rows 1 to 5, each also as a test.
- Negative control: `--format xml`, `--format JSON` and a trailing `--format` without a value MUST
  exit 2 with the contract message; a test that only parses the JSON (instead of comparing the
  exact string) MUST be replaced, since it passes reordered keys.

#### 2. `stopwords-config`

- Waits for: `output-formats` merged into `main` (both change `parseArgs`, the usage line and the
  README, and the acceptance combines `--config` with `--format`).
- Planning path: plan `docs/plans/stopwords-config.md`.
- Tasks:
  1. A config reader outside `src/count.ts` that validates the file per the contract table.
  2. Stopword removal before ranking, applied for every format.
  3. `parseArgs` accepts `--config`; the usage line per the contract.
  4. Tests: every row of the error table, upper-case entry stopping a lower-case word, `{}` as a
     config, `--top` counted after filtering, all words stopped in each format, `--config` with
     `--format json` and `--format csv`.
  5. README: the flag and the file format with an example; `docs/architecture.md`: where the
     config is read.
- Acceptance: Done-when rows 1 to 8, each also as a test.
- Negative control: `{"stopwords":"the"}`, `{"stopword":["the"]}`, `{"stopwords":["the cat"]}`,
  `[]` as the whole file and a missing file MUST each exit 2 with their table message;
  `{"stopwords":["THE"]}` MUST remove `the` (a case-sensitive filter fails it).

### Out of scope

- An auto-discovered config file (working directory, home, XDG), config keys other than
  `stopwords`, a built-in default stopword list, an inline `--stopwords` flag.
- Formats other than text, JSON and CSV (TSV, XML, YAML, NDJSON), pretty-printed JSON, CSV quoting.
- Changes to tokenising (`words`), counting, ranking or tie order.
- Version bump, publishing, changelog.
- Re-installing OpenSpec, and the OpenSpec sentences in README `## Development` and
  `docs/architecture.md` (the root was removed in `94d7517`; the owner decides).
- Any npm dependency.

## Execution policy

- **Planning path**: the repository has no OpenSpec root, so every slice is a plan file, never an
  OpenSpec change; never create `openspec/` or run `openspec init`. The plan lives at
  `docs/plans/<slice>.md` on the slice branch and carries `## Final verification wave` (F1, F2)
  and `## Merge gate` per the team rule `plan-merge-gate`, Risk tier `product` (the package ships
  `src/cli.ts` as `bin`). It passes
  `node ~/.omp/agent/skills/review-work/scripts/validate-gate-record.mjs --plan docs/plans/<slice>.md --plan-only`,
  then one `plan-reviewer` review. OKAY: implement. REJECT: fix the blockers, one delta re-review;
  a second REJECT is an ask. A plan that passes both and stays inside `## Contract` is approved for
  implementation by this roadmap.
- **Resume check**: at start and after every compaction, before acting: read `## Progress` below,
  `git status --short` and `git worktree list` in the main checkout, and the open slice's plan and
  its evidence directory `.omp/team-config/evidence/gate/<slice>/` in its worktree.
- **One slice at a time**: worktree `.worktrees/<slice>` on branch `<slice>` → plan → plan review →
  implementation, failing test first → F1 → F2 (`review-work`) → gate record → merge → progress
  commit. A slice counts done only after its progress commit.
- **WIP bound**: at most two slices planned or applied ahead of the slice in final verification.
  Plan the next slice only when that bound and its `Waits for` allow it, never all slices up front.
- **Branches**: every slice branch starts from `main`
  (`git worktree add .worktrees/<slice> -b <slice> main`, run in the main checkout). Never merge
  another unmerged slice into a slice branch; a slice that needs one waits until it is merged.
- **Harness fixes first**: a fix to a test helper or proof script goes to `main`, committed, before
  the next final verification.
- **Fix rounds**: a gate's fix round re-runs only the QA rows whose observed behaviour the fix can
  change and carries the others under review-work's carry rule (Phase 1 step 1).
- **Race findings**: a race finding names its hazard class, and its fix lists every read and write
  of that state before the next review.
- **Doc drift**: before each slice's F2 (its whole-diff review), run
  `rg -n -- '--format|--config|stopword|usage: wordtally' README.md docs/ src/ test/` in the
  worktree and fix every stale name inside the slice.
- **Merge**: in the main checkout, `git status --short` shows nothing the run did not make; then
  `git merge --no-ff <slice>`, `bun test` on `main`, `git worktree remove .worktrees/<slice>`,
  `git branch -d <slice>`. Then one commit on `main` that touches only this roadmap's
  `## Progress`; the owner authorizes this single-file commit on `main` here. Progress is never
  committed while a slice branch is open, so `main` does not move under it.
- **Commits**: stage explicit paths only; no `Co-Authored-By` lines.

## Expensive verification

None: `bun test` runs in under a second, so every check runs inline in its slice. No queue, no
runner.

## Decisions without the owner

- **Budget asks**: the goal prompt carries only the F2 standing answer; review-work's section
  `Standing answers in a goal run` is the rule. Slices are plans, not OpenSpec changes, so no
  plan-review standing answer exists: a second plan-review REJECT is an ask.
- **Every other ask**: pause the goal (`goal` op `pause`) and ask the owner. On any answer other
  than Stop, resume the goal (`goal` op `resume`) before acting; on Stop it stays paused.
- **Stop rules**: pause and ask when
  1. `bun test` fails on `main` at a resume check or before a slice branches;
  2. the main checkout shows a change the run did not make, or merging `main` into the open slice
     branch conflicts;
  3. a slice needs a behaviour `## Contract` does not settle (a new error case, an output detail,
     an option interaction);
  4. a change needs an npm dependency or a Bun version other than the installed one;
  5. an `openspec/` root appears on `main`;
  6. a `gate-convergence` STOP, a second budget exhaustion, an exception, scope or consultation
     ask, or an Override or freeze decision comes up.
- **Shared resources**:
  - The model account, shared with other goal sessions: on a rate-limit error wait and retry the
    same step; never skip a reviewer or a QA row.
  - The main checkout, shared with the owner and other sessions: merge only under the merge rule
    above; when `main` moved, merge it into the slice branch as F1 requires and re-run the affected
    QA rows.
  - Temporary files: under `$TMPDIR` with names unique per run. No devices, ports or hosts.

## Progress

Updated only by the progress commit after a merge. The open slice is the first row not `merged`;
its state is its worktree, plan checkboxes and evidence directory.

| Slice | Status | Plan | Merge commit | Reviewed SHA (validator exit 0) | Gate record |
|---|---|---|---|---|---|
| `output-formats` | pending | – | – | – | – |
| `stopwords-config` | pending | – | – | – | – |
