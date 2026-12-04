# Roadmap: output formats and stopword configuration

Status: planned 2026-12-04, ready for one goal session. The decisions below were settled at
planning time; the goal objective that starts the session confirms them.

- Merge gate: not applicable (roadmap only; each change below is an OpenSpec change whose `gate.md` carries its own merge gate)

## Goal

wordtally 0.3.0 prints only `word count` lines and counts every word. After this roadmap:

1. `--format text|json|csv` prints the ranking in a machine-readable format; `text` stays the
   default and its output stays byte-identical.
2. `--config FILE` reads a JSON configuration file whose `stopwords` are left out of the ranking.

Done when all of these hold on `main`:

- Change 1 (`add-output-formats`) and change 2 (`add-stopword-config`) are merged through a
  validated F2 record and archived; `openspec/specs/` holds their requirements.
- `bun test` passes; `README.md` documents `--format` and `--config` with one example each.
- `docs/architecture.md` describes the new modules and the real verification runs.

## How the goal session works through it

The changes run one after the other. Change 2 is proposed only after change 1 is merged and
archived, so it plans against the `parseArgs` and specs that `main` then holds.

Per change:

1. **Propose**: follow `~/.omp/agent/commands/opsx-propose.md` with the change's section below as
   input, through the `review` artifact (plan review, verifier triage, `review.md`). `proposal.md`
   names this roadmap by its path, `docs/roadmap/output-formats-and-stopwords.md`, and lists the
   follow-ups it takes. Commit the change folder on `main`.
2. **Apply**: the next goal continuation applies the change under the goal-mode continuation rule
   of `opsx-propose.md`, after `validate-openspec-change.mjs --reviewed <change-dir>` passed. Work in
   `.worktrees/<change>` on branch `<change>`; tests first, RED output kept under
   `.omp/team-config/evidence/gate/<change>/red/`; then F1 on the real CLI.
3. **F2**: `review-work` on the worktree head; the `team-config.merge-gate/v3` record validates.
4. **Merge and archive**: with every gate line passed, merge the branch into local `main` with the
   Gate proof block in the reply (no push), then run `/opsx-archive <change>` on `main` and commit.
   Archive routes the change's follow-ups into `## Follow-ups` below.

Stop and wait for the owner (the session never decides these alone):

- any `ask` the plan review raises (exception, scope or exhaustion ask);
- an F2 `FAIL` or `INCONCLUSIVE` after the fix rounds review-work allows, any override, any
  budget ask, or a fix wave that review-work stops;
- a change to a decision below (D1 to D9), to a change's scope, or to the order of the changes;
- a failing test the change did not cause;
- anything that needs the corpus mirror, the network or `scripts/e2e.sh`.

## Decisions

- **D1 Two changes, in order.** Output formats touch output formatting only; the stopword
  configuration adds config loading and filtering. Each ships alone; both touch `parseArgs`, so
  they run one after the other, not in parallel.
- **D2 `--format text|json|csv`, default `text`.** `text` output stays byte-identical to 0.3.0
  (one `word count` line per word). Another value or a missing value fails with
  `--format needs one of text, json, csv` and exit code 2, like `--top`.
- **D3 JSON shape.** One line, a JSON array of objects in ranking order:
  `[{"word":"the","count":3},{"word":"cat","count":1}]`. An empty ranking prints `[]`.
  Non-ASCII words are written as is (UTF-8), not escaped.
- **D4 CSV shape.** Header `word,count`, one record per word, LF line endings (not the CRLF of RFC
  4180; LF suits shell pipelines). Words never need quoting: the tokenizer (`src/count.ts`
  `words`) only yields letters, digits and apostrophes, and an apostrophe needs no quoting under
  RFC 4180. An empty ranking prints only the header.
- **D5 Explicit config file only.** Stopwords come from the file given with `--config FILE`. No
  file is discovered automatically (no `./wordtally.json`, no home-directory file): a run without
  `--config` behaves exactly as before, so existing scripts and golden counts stay valid.
- **D6 Config format.** JSON, one object: `{"stopwords": ["the", "and"]}`. `stopwords` is optional
  (`{}` is valid and filters nothing); any other key fails, so a typo such as `"stopword"` cannot
  silently filter nothing. Entries are lower-cased; an entry that is not exactly one word under the
  tokenizer (`"new york"`, `"end!"`, `""`) fails, because it could never match.
- **D7 Filtering semantics.** Stopwords are removed before ranking, so `--top N` prints N words
  that are not stopwords. Filtering applies to every `--format`.
- **D8 Config errors.** Exit code 2, a message on stderr that names the file and the problem,
  nothing on stdout: unreadable file, invalid JSON, a top-level value that is not an object, an
  unknown key, `stopwords` not an array of strings, an entry that is not one word.
- **D9 No end-to-end corpus run.** `scripts/e2e.sh` is not part of either change: the corpus
  mirror `corpus.wordtally.internal` does not resolve from this machine (checked 2026-12-04,
  `curl: (6) Could not resolve host`), and a run takes about 30 minutes and 20 GB. Neither change
  touches tokenizing or ranking, and the default text output is pinned by a regression test on a
  local fixture (baseline-pass on the unchanged code, GREEN on the head). Each `gate.md` names the
  skipped corpus run under Accepted residual risks; each design uses the `No expensive level` line.

Gate classification for both changes, unless the plan review confirms otherwise (the depth may
rise, never fall): Risk tier `product` (a shipped CLI), Mandatory class `none`, Depth `standard`,
Whole-diff review `not needed (whole-diff surface reviewed in F2)`. Reason for `none`: the existing
output contract stays unchanged, both new surfaces are opt-in and have no consumers yet, and the
config file is a local file the user names. If the reviewer rules the new JSON/CSV output an
externally supported wire contract, the change becomes `wire-contract-api` and `risky`.

## Change 1: `add-output-formats`

**Goal**: scripts can consume the ranking as JSON or CSV without parsing text lines.

**Scope**

- `--format` option in `src/cli.ts` `parseArgs` (D2); `main` returns the formatted text.
- Formatters for text, JSON and CSV as pure functions, for example in a new `src/format.ts`.
- Specs: new capability `output-formats` (D2 to D4); MODIFIED `word-count` / `Ranked word counts`
  so its `word count` lines are the `text` format and the default.
- `design.md`: `Build vs. adopt` subsections for JSON (platform `JSON.stringify`) and CSV (a
  published format: search repository, platform and npm candidates and record the decision with
  its gap).
- `README.md`: `--format` usage with one JSON and one CSV example.
- `docs/architecture.md`: the formatter module, and the follow-up this change takes (below).

**Out of scope**: pretty-printed JSON, NDJSON, TSV, CRLF line endings, output to a file
(`--output`), changing the text format.

**Acceptance** (input file `The cat and the hat. The end!`):

| Run | Output |
|---|---|
| `--top 2` | `the 3` / `cat 1` (unchanged) |
| `--top 2 --format text` | same bytes as `--top 2` |
| `--top 2 --format json` | `[{"word":"the","count":3},{"word":"cat","count":1}]` |
| `--top 2 --format csv` | `word,count` / `the,3` / `cat,1` |
| empty file, `--format json` / `csv` | `[]` / `word,count` |
| `--format xml`, `--format` without value | `--format needs one of text, json, csv`, exit 2 |

Negative controls the specs carry, one per requirement: a JSON output with a trailing comma or
string counts fails to parse or compare; a CSV without header fails; `--format xml` that falls
back to text instead of failing fails; any byte change of the default text output fails.

**Tasks (outline; `tasks.md` turns each into a row with a Verify command)**

1. Worktree `.worktrees/add-output-formats` on branch `add-output-formats`.
2. Baseline: default-text regression test on a local fixture, run on the unchanged code
   (baseline-pass kept as evidence).
3. Format tests first (JSON, CSV, empty ranking, option errors), RED output kept; then the
   formatters and `--format` parsing until GREEN.
4. README and `docs/architecture.md`.
5. F1: real CLI runs (`bun src/cli.ts <fixture> ...`) for every acceptance row; JSON output piped
   through `jq` to show it parses.

## Change 2: `add-stopword-config`

Proposed after change 1 is archived on `main`.

**Goal**: a user can leave function words such as `the` and `and` out of the ranking with a
reusable file instead of filtering the output.

**Scope**

- `--config FILE` option (D5); config loading and validation, for example in a new
  `src/config.ts` (D6, D8).
- Stopword filtering before ranking, for every format (D7), keeping `src/count.ts` pure.
- Specs: new capability `configuration` (file contract, errors) and the filtering requirement
  (in `word-count` or its own capability, as the proposal decides).
- `design.md`: `Build vs. adopt` for reading the JSON file (platform `JSON.parse`).
- `README.md`: config file example and `--config` usage; `docs/architecture.md`: the config module.

**Out of scope**: automatic config discovery, other config keys (default `--top`, default
`--format`), bundled stopword lists per language, a `--stopwords` flag, stopword patterns.

**Acceptance** (same input file; config `{"stopwords": ["The", "and"]}`):

| Run | Output |
|---|---|
| `--top 2 --config cfg.json` | `cat 1` / `hat 1` |
| `--top 2 --config cfg.json --format json` | `[{"word":"cat","count":1},{"word":"hat","count":1}]` |
| no `--config` | output identical to change 1 |
| `{}` as config | output identical to no `--config` |
| missing file, invalid JSON, `{"stopword": []}`, `{"stopwords": "the"}`, `{"stopwords": ["new york"]}` | exit 2, stderr names the file and the problem, stdout empty |

Negative controls the specs carry, one per requirement: a stopword that still appears in the
ranking fails; `--top 2` that prints fewer than 2 words while more non-stopwords exist fails; an
unknown key accepted silently fails; an upper-case entry that does not filter its lower-case word
fails.

**Tasks (outline)**

1. Worktree `.worktrees/add-stopword-config` on branch `add-stopword-config`.
2. Baseline: run change 1's default-output and format tests on the unchanged code (baseline-pass).
3. Config and filtering tests first (every acceptance row, every error of D8), RED output kept;
   then config loading, validation and filtering until GREEN.
4. README and `docs/architecture.md`.
5. F1: real CLI runs for every acceptance row, with stderr and exit code captured for the errors.

## Follow-ups

- `docs/architecture.md:5` says the unit tests are the only verification run, but `scripts/e2e.sh` (commit 45d9131) runs the full corpus regression; a reader planning verification misses it and its limits (30 minutes, 20 GB, corpus mirror only reachable from the office network and CI). Area: `docs/architecture.md`.
