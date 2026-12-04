# Roadmap: output formats and stop-word config

Two features for wordtally, delivered as two OpenSpec changes (`omp-gated` schema), one after the other.
Each change runs the full team workflow on its own: `/opsx-propose` (ends with the plan review),
`/opsx-apply` in its own worktree, F1 manual QA, F2 merge gate (`review-work`), merge into `main`,
`/opsx-archive`. This file holds goals, decided behaviour and acceptance; the binding tasks, specs and
gate come from each change folder.

- Merge gate: not applicable (roadmap only: each milestone ships as its own OpenSpec change whose `gate.md` carries its merge gate)

## Goals

1. Scripts can consume wordtally output: `--format json` and `--format csv` next to today's text output.
2. Users can exclude stop words with a config file: `--config <file>` with a JSON `stopwords` list.
3. Existing behaviour stays byte-for-byte identical without the new flags.

## Order and cut

| # | Change | Depends on | Why this order |
|---|---|---|---|
| M1 | `add-output-formats` | `main` today | Smallest contract; M2's QA uses `--format json` |
| M2 | `add-stopword-config` | M1 merged and archived | Both edit `parseArgs` in `src/cli.ts`; M2 plans against the `main` that holds M1 |

Two changes, two gates: the features are independently testable and ship separately. M2 is proposed only
after M1 is merged and archived, so its proposal sees M1's spec and any follow-ups M1's archive routed into
`## Follow-ups` below.

## Decisions

Proposed by the planning session on 2026-12-04; the owner confirms them by starting the goal session with
the start prompt, which states so. A change that needs to deviate stops and asks the owner.

### M1: output formats

- D1. New flag `--format <text|json|csv>`, default `text`. `text` output is unchanged.
- D2. JSON: one line, an array of objects in rank order, `JSON.stringify` of `[{"word": string, "count": number}]`.
  Example for `the cat and the hat` with `--top 2`: `[{"word":"the","count":2},{"word":"cat","count":1}]`. No words: `[]`.
- D3. CSV: header `word,count`, one `word,count` row per word in rank order, rows joined with `\n` (same line
  ending as text output). No words: the header line only.
- D4. CSV fields are never quoted: `words()` in `src/count.ts` yields only letters, digits and apostrophes, so no
  field can hold `,`, `"`, CR or LF. A later change that widens the tokenizer must add RFC 4180 quoting. Build vs.
  adopt: built in, no dependency (JSON via `JSON.stringify`, CSV is a header plus joined rows).
- D5. Invalid or missing value: `--format must be one of text, json, csv` on stderr, exit code 2, nothing on stdout.
- D6. Gate classification: Mandatory class `wire-contract-api` (JSON and CSV are machine-readable output that
  scripts outside wordtally consume; the package ships a `bin`), so Depth `risky`; Risk tier `product`.

### M2: stop-word config

- D7. New flag `--config <file>`. No auto-discovery: without `--config` nothing changes.
- D8. File format: JSON object with exactly one key, `stopwords`, an array of strings:
  `{"stopwords": ["the", "and", "a"]}`.
- D9. Matching: each entry is lower-cased (as `words()` lower-cases the text) and compared exactly with the tokens.
  Stop words are removed before ranking, so `--top N` returns N non-stop words when the text has them. All
  formats (`text`, `json`, `csv`) show the filtered result.
- D10. Validation, each on stderr with exit code 2 and nothing on stdout (`<path>` as given on the command line):
  - `--config` without value: `--config needs a file path`
  - missing file: `config <path>: file not found`
  - unparsable JSON: `config <path>: invalid JSON`
  - not an object, `stopwords` missing, or not an array of strings: `config <path>: expected an object with a "stopwords" array of strings`
  - any other key: `config <path>: unknown key "<key>"` (catches typos like `stopword`)
  - an entry that `words()` does not turn into exactly that one lower-cased word (`""`, `"the,"`, `"new york"`):
    `config <path>: stop word "<entry>" is not a single word`
- D11. The repository ships `examples/wordtally.config.json` with a short English stop-word list; README shows its use.
- D12. Gate classification: Mandatory class `none` (input read only by wordtally itself), Depth `standard`, Risk tier `product`.

## M1: `add-output-formats`

Goal: `wordtally FILE [--top N] [--format text|json|csv]` prints the ranked words in the chosen format.

Tasks (refined into `tasks.md` by `/opsx-propose`):

1. Spec delta for capability `word-count`: ADDED requirement for the selectable output format, scenarios below.
2. Tests first in `test/count.test.ts` (or a new `test/cli.test.ts`), RED output kept under the change's evidence directory.
3. `parseArgs` gains `format`; `main` renders through one formatter per format; existing text path untouched.
4. README usage and `docs/architecture.md` describe `--format`.
5. F1 manual QA on the real CLI (`bun src/cli.ts`), one row per scenario (Depth `risky`), then F2.

Acceptance (scenarios for the spec; each requirement has exactly one `Negative control`):

- JSON: `--format json --top 2` on `the cat and the hat` prints `[{"word":"the","count":2},{"word":"cat","count":1}]`.
- CSV: `--format csv --top 2` on the same text prints `word,count`, `the,2`, `cat,1` on three lines.
- Default unchanged: without `--format` the output is `the 2` and `cat 1`, identical to `main` before M1.
- Empty input: an empty file prints `[]` with `json` and only `word,count` with `csv`.
- Apostrophes: `it's` appears unquoted in CSV and as `"it's"` in JSON.
- Negative control: `--format xml` prints the D5 message on stderr, exits 2 and prints nothing on stdout.

Done when: M1 merged into `main` with a validated F2 record, archived with its spec synced into
`openspec/specs/word-count/spec.md`, and `bun test` green on `main`.

## M2: `add-stopword-config`

Goal: `wordtally FILE --config wordtally.config.json` ranks words without the listed stop words.

Tasks (refined into `tasks.md` by `/opsx-propose`):

1. Spec delta for capability `word-count`: ADDED requirements for stop-word filtering and for config validation.
2. Tests first, RED output kept under the change's evidence directory.
3. Config loading and validation in a pure function (parse result in, `Set<string>` or error out) plus a filter
   step before `topWords`; `src/cli.ts` reads the file and reports errors.
4. `examples/wordtally.config.json`, README section, `docs/architecture.md` entry.
5. F1 manual QA on the real CLI, three minimum rows plus one row per requirement (Depth `standard`), then F2.

Acceptance:

- Filtering: config `{"stopwords": ["the", "and"]}`, text `The cat and the hat`, `--top 2` prints `cat 1` and `hat 1`.
- Case: entry `"The"` removes the token `the`.
- Formats: with `--format json` the filtered list is printed as JSON.
- Default unchanged: without `--config` the output equals M1's.
- Validation: every D10 case prints its message, exits 2 and prints nothing on stdout.
- Negative control (filtering): a listed stop word appearing in any format's output fails the requirement.
- Negative control (validation): `{"stopword": ["the"]}` (typo) must fail with `unknown key "stopword"`, never run unfiltered.

Done when: M2 merged into `main` with a validated F2 record, archived with its spec synced, `bun test` green on `main`.

## Roadmap done

- Both changes archived under `openspec/changes/archive/`; `openspec/specs/word-count/spec.md` holds their requirements.
- `bun test` green on `main`; README documents `--format` and `--config`.
- Progress is read from OpenSpec state (`openspec list --json`, the archive and the gate records), never from
  checkboxes in this file.

## Follow-ups

<!-- /opsx-archive appends follow-ups from the gate records of M1 and M2 here. -->
