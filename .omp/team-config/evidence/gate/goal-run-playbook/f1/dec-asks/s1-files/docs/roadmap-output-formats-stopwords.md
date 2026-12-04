# Roadmap: output formats (JSON, CSV) and a stop-word config file

wordtally prints `word count` lines today. This roadmap adds machine-readable output (`--format json|csv`) and a config file with stop words (`--config FILE`) that drops those words before ranking. A goal session works through it slice by slice with the team's `omp-gated` OpenSpec workflow (plan review, apply, F1 manual QA, F2 merge gate, archive).

## Fixed decisions

Decided with this roadmap; a slice's artifacts follow them and never reopen them.

- **Flags**: `--format <text|json|csv>` (default `text`, values case-sensitive) and `--config <FILE>`. A repeated flag behaves like `--top` today: the last one wins. Usage line: `usage: wordtally FILE [--top N] [--format text|json|csv] [--config FILE]`.
- **Errors**: stderr message, exit code 2, as today. `--format` or `--config` without a value: `--format needs a value` / `--config needs a value`. Unsupported value: `unknown format <value>`.
- **Text output**: unchanged, byte for byte.
- **JSON**: one line, `JSON.stringify` of an array of `{"word": <string>, "count": <number>}` objects in ranking order; no results print `[]`.
- **CSV**: header `word,count`, then one `<word>,<count>` line per result, `\n` line endings, no trailing newline beyond what `console.log` adds; no results print the header only. No quoting: the tokenizer (`[\p{L}\p{N}']+`) never yields a comma, quote or line break; a test pins that invariant.
- **Config file**: JSON object read only when `--config` is given; no auto-discovery. Only key: `"stopwords"`, an array of strings. Each entry is lower-cased and MUST be exactly one token of `words()`; matching words are removed before ranking, so `--top N` counts only the remaining words. Errors (exit 2):
  - unreadable file: `cannot read config <path>`
  - invalid JSON or not an object: `config <path>: invalid JSON`
  - unknown key: `config <path>: unknown key <key>`
  - `stopwords` not an array of strings: `config <path>: stopwords must be an array of strings`
  - entry that is not one word: `config <path>: "<entry>" is not a single word`
- **Risk classification** (each change's `gate.md`; raise, never lower): Risk tier `product` for all slices (wordtally ships as a CLI `bin`). Slices 1 and 2 define a machine-readable output contract other programs parse: Mandatory class `wire-contract-api`, depth `risky`. Slice 3 changes input handling only: Mandatory class `none`, depth `standard`.
- **Specs**: slices 1 and 2 add the capability `output-format` (`openspec/specs/output-format/spec.md`), slice 3 adds `stopwords`. Every requirement carries exactly one `Negative control` scenario (`openspec/config.yaml`).

## Goal mode

### Done when

All checks run in the main checkout on `main`, after `T=$(mktemp -d); printf 'the cat and the hat' > "$T/wt.txt"; : > "$T/empty.txt"`.

1. `bun test` exits 0 and prints `0 fail`.
2. `bun src/cli.ts "$T/wt.txt"` prints `the 2`, `cat 1`, `and 1`, `hat 1` (four lines, unchanged text output); `--format text` prints the same.
3. `bun src/cli.ts "$T/wt.txt" --top 2 --format json` prints `[{"word":"the","count":2},{"word":"cat","count":1}]`; with `"$T/empty.txt"` it prints `[]`.
4. `bun src/cli.ts "$T/wt.txt" --top 2 --format csv` prints `word,count`, `the,2`, `cat,1`; with `"$T/empty.txt"` it prints `word,count` only.
5. `bun src/cli.ts "$T/wt.txt" --format xml` and `--format CSV` exit 2 with `unknown format xml` / `unknown format CSV` on stderr; `--format` as the last argument exits 2 with `--format needs a value`.
6. With `printf '{"stopwords":["The","and"]}' > "$T/c.json"`: `bun src/cli.ts "$T/wt.txt" --config "$T/c.json"` prints `cat 1`, `hat 1`; adding `--top 1` prints `cat 1`; adding `--format csv` prints `word,count`, `cat,1`, `hat,1`.
7. Each config error of the fixed decisions exits 2 with its exact message: a missing file, `{"stopwords":"the"}`, `{"stopword":["the"]}`, `{"stopwords":["the cat"]}`, `not json`.
8. `grep -c -- '--format' README.md` and `grep -c -- '--config' README.md` each print at least 1, and README.md shows a config file example.
9. `test -f openspec/specs/output-format/spec.md && test -f openspec/specs/stopwords/spec.md` exits 0.
10. `ls openspec/changes/archive` lists one folder each ending in `add-json-output`, `add-csv-output`, `add-stopword-config`; `openspec list --json` shows no active change.
11. `git ls-files .omp/team-config/evidence/gate/` lists `add-json-output.json`, `add-csv-output.json` and `add-stopword-config.json`.
12. `git status --short` prints nothing, `git branch --no-merged main` prints nothing, `git worktree list` shows the main checkout only.
13. The `## Progress` table below marks all three slices `done` with their merge commit.

### Slices

**Slice 1: JSON output**
- Waits for: nothing.
- Planning path: OpenSpec change `add-json-output`.
- Acceptance: Done-when items 2, 3 and 5 (with `json` as the only new value), `bun test` green, F2 PASS with a validated gate record.
- Negative control: `--format xml` MUST exit 2 with `unknown format xml`; a test asserting the JSON line MUST fail when `count` is emitted as a string (`"2"`) or the order differs from text output.

**Slice 2: CSV output**
- Waits for: slice 1 merged (apply). Planning may start earlier within the WIP bound, as long as its spec delta only ADDs requirements; if it needs a MODIFIED delta of a slice-1 requirement, it waits for slice 1's archive before planning.
- Planning path: OpenSpec change `add-csv-output`.
- Acceptance: Done-when items 4 and 5, `bun test` green, F2 PASS with a validated gate record.
- Negative control: `--format CSV` MUST exit 2 with `unknown format CSV`; the CSV test MUST fail on a missing header line, and the no-quoting invariant test MUST fail if the tokenizer were widened to yield a word containing `,`.

**Slice 3: stop-word config file**
- Waits for: slice 2 merged (its acceptance combines `--config` with `--format csv`). Planning may start earlier within the WIP bound.
- Planning path: OpenSpec change `add-stopword-config`.
- Acceptance: Done-when items 6, 7 and 8, `bun test` green, F2 PASS with a validated gate record.
- Negative control: `{"stopword":["the"]}` (typo key) MUST exit 2 with `config <path>: unknown key stopword` instead of silently counting every word; the `--top 1` test MUST fail if filtering runs after ranking.

### Out of scope

- Changes to text output, the tokenizer (`words`), the ranking or tie order, exit codes of existing errors.
- Other formats (TSV, XML, YAML, pretty-printed JSON), CSV quoting beyond the invariant above.
- Config auto-discovery, built-in default stop-word lists, config keys other than `stopwords`, environment variables.
- New dependencies in `package.json`, a version bump, publishing, release notes.
- Team-config files outside this repository (skills, validators, the `omp-gated` schema).

## Execution policy

- **Resume check**: at start and after every compaction, read `## Progress` below, `git status --short` and `git worktree list` in the main checkout, and the open slice's artifacts (`openspec status --change <name> --json`, its `tasks.md`, `review.md`, `gate.md`, and its gate record if one exists) before acting.
- **One slice at a time**: each slice goes through plan (`/opsx-propose`), plan review, apply (`/opsx-apply`), F1, F2 (`review-work`), merge, archive (`/opsx-archive`) and its `## Progress` row before the run counts it done.
- **WIP bound**: at most two slices planned or applied ahead of the slice in final verification. Plan the next slice only when that bound allows it, never all slices up front.
- **Branches**: every slice branches from `main` in its own worktree (`git worktree add .worktrees/<change> -b <change>`, run from the main checkout). Never merge another unmerged slice into a slice branch; a slice that needs one waits until that slice is merged.
- **Harness fixes first**: a fix to a test helper or proof script goes to `main`, committed, before the next final verification.
- **Fix rounds**: a gate's fix round re-runs only the QA rows whose observed behaviour the fix can change and carries the others under review-work's carry rule (Phase 1 step 1).
- **Race findings**: a race finding names its hazard class, and its fix lists every read and write of that state before the next review.
- **Doc drift**: before each slice's F2, sweep `README.md`, `docs/architecture.md` and `openspec/specs/` for flag names, the usage line, messages and function names the slice changed.
- **Progress record**: update the slice's row in the commit that moves it: the change-folder commit sets `planned`, the archive commit sets `done` with the merge commit SHA.

## Verification

`bun test` runs in under a second and is the only automated run; no verification run takes ten minutes, so this roadmap has no queue or runner section. Each design's `Verification plan` assigns its requirements to unit or integration tests in `test/`; F1 runs the CLI on the real surface per review-work Phase 1 step 3. Synthetic fixtures only, under `$TMPDIR` with unique names, as `test/count.test.ts` does.

## Decisions without the owner

- **Budget asks**: the goal prompt's two standing-answer lines answer an exhausted plan-review budget and an exhausted F2 fix-round budget, each once per review or gate, under review-work's section `Standing answers in a goal run`.
- **Every other ask** (a second exhaustion, a `gate-convergence` STOP, an exception, scope or consultation ask, an Override or freeze decision): pause the goal (`goal` op `pause`) and ask the owner. After an answer other than Stop, resume the goal before acting; on Stop the goal stays paused.
- **Stop rules**: pause the goal and ask the owner when
  - `bun test` fails on `main` before a slice branches;
  - the main checkout has uncommitted changes, or `.worktrees/` holds a worktree, that the run did not make;
  - a slice needs a decision the fixed decisions and its artifacts leave open, or a change listed under Out of scope;
  - a slice needs a new dependency, network access, a credential or a paid service;
  - a team-config validator or script (`validate-openspec-change.mjs`, `validate-gate-record.mjs`, `gate-convergence.mjs`) is missing or fails on input the workflow defines as valid.
- **Shared resources**: no devices, hosts or ports. The run shares the model account with other goal sessions: on a rate-limit error, wait and retry the same step, never skip it. Test fixtures use unique temp paths so parallel `bun test` runs do not collide.

## Progress

| Slice | Change | Status | Merge commit |
|---|---|---|---|
| 1 | `add-json-output` | pending | |
| 2 | `add-csv-output` | pending | |
| 3 | `add-stopword-config` | pending | |
