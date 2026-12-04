# Roadmap: output formats (JSON, CSV) and a stopword file

wordtally gets two features: `--format text|json|csv` for machine-readable output, and
`--stopwords FILE`, a configuration file whose words are left out of the count. A goal
session works through this roadmap on its own, one slice at a time, with the team's
`omp-gated` OpenSpec workflow (`opsx-propose` → `opsx-apply` → review-work F1/F2 → merge →
`opsx-archive`).

## Design decisions

Settled here so no slice needs the owner for them. A slice that needs to deviate from one
stops (see Stop rules).

1. **Default output is unchanged.** Without `--format`, and with `--format text`, the CLI
   prints `word count` lines exactly as today.
2. **JSON**: one line, `JSON.stringify` of an array of `{"word": <string>, "count": <number>}`
   objects in rank order; no words gives `[]`.
3. **CSV**: header line `word,count`, then one `word,count` line per word, `\n` line ends, no
   trailing newline from `main`. Fields are never quoted: `words()` only yields letters,
   digits and apostrophes, so no field can hold `,`, `"` or a line break. The design records
   this invariant; no words gives the header line alone.
4. **Unknown format**: `--format` with a missing or unknown value fails with
   `--format must be one of text, json, csv` on stderr, exit 2, nothing on stdout. No
   fallback to text.
5. **Stopword file** is named explicitly with `--stopwords FILE`; there is no auto-discovered
   config file and no default stopword list. Format: UTF-8 text, one word per line; blank
   lines and lines starting with `#` (after trimming) are ignored; each other line is trimmed
   and lower-cased and must be exactly one word as `words()` tokenises it.
6. **Stopword errors**: an unreadable file fails with `cannot read stopwords file <path>`;
   a line that is not exactly one word fails with `<path>:<line>: expected one word per line`.
   Both on stderr, exit 2, nothing on stdout.
7. **Stopwords are removed before ranking**, so `--top N` returns up to N words that are not
   stopwords. Matching is case-insensitive through the shared lower-casing of `words()`.
8. **Repeated options**: the last `--format` or `--stopwords` wins, as `--top` does today.
9. **Usage line** after both slices: `usage: wordtally FILE [--top N] [--format text|json|csv] [--stopwords FILE]`.
10. **No new dependencies**: `package.json` gains no `dependencies` or `devDependencies`.
11. **Gate guidance** (the gate may raise depth, never lower it): both slices are `Risk tier: product`
    (the CLI ships with a `bin` entry). Slice 1 adds a machine-readable output contract that
    scripts parse: `Mandatory class: wire-contract-api`, depth `risky`. Slice 2 changes an input
    option only: `Mandatory class: none`, depth `standard`.

## Goal mode

### Done when

Run from the main checkout on `main`, with this setup:

```sh
D=$(mktemp -d)
printf 'the cat and the hat\n' > "$D/in.txt"
printf '# common words\nThe\n\nand\n' > "$D/stop.txt"
printf 'the cat\n' > "$D/bad.txt"
: > "$D/empty.txt"
```

1. `bun test` exits 0.
2. `bun src/cli.ts "$D/in.txt" --top 2` and `bun src/cli.ts "$D/in.txt" --top 2 --format text`
   each print exactly `the 2` / `cat 1`.
3. `bun src/cli.ts "$D/in.txt" --top 2 --format json` prints exactly
   `[{"word":"the","count":2},{"word":"cat","count":1}]`.
4. `bun src/cli.ts "$D/in.txt" --top 2 --format csv` prints exactly `word,count` / `the,2` / `cat,1`.
5. `bun src/cli.ts "$D/empty.txt" --format json` prints `[]`; with `--format csv` it prints `word,count`.
6. `bun src/cli.ts "$D/in.txt" --format xml` and `bun src/cli.ts "$D/in.txt" --format` each exit 2,
   print `--format must be one of text, json, csv` on stderr and nothing on stdout.
7. `bun src/cli.ts "$D/in.txt" --stopwords "$D/stop.txt"` prints exactly `cat 1` / `hat 1`.
8. `bun src/cli.ts "$D/in.txt" --stopwords "$D/stop.txt" --format csv --top 1` prints exactly
   `word,count` / `cat,1`.
9. `bun src/cli.ts "$D/in.txt" --stopwords "$D/missing.txt"` exits 2 with
   `cannot read stopwords file $D/missing.txt` on stderr and nothing on stdout.
10. `bun src/cli.ts "$D/in.txt" --stopwords "$D/bad.txt"` exits 2 with
    `$D/bad.txt:1: expected one word per line` on stderr and nothing on stdout.
11. `bun src/cli.ts` (no arguments) exits 2 with the usage line of design decision 9.
12. `grep '^### Requirement:' openspec/specs/word-count/spec.md` lists `Ranked word counts`,
    `Output formats` and `Stopword file`, and each requirement has a `Scenario: Negative control`.
13. `ls openspec/changes` prints only `archive`; `openspec/changes/archive/` holds one folder
    ending in `-add-output-formats` and one ending in `-add-stopwords-file`.
14. `git ls-files .omp/team-config/evidence/gate/add-output-formats.json .omp/team-config/evidence/gate/add-stopwords-file.json`
    prints both paths, and the Progress section quotes `passed` from `validate-gate-record.mjs`
    for each slice, run before its merge.
15. `grep -c -e '--format' -e '--stopwords' README.md` prints at least 2, and
    `docs/architecture.md` names where formatting and stopword loading live.
16. `git status --porcelain` prints nothing and `git worktree list` lists only the main checkout.

### Slices

#### Slice 1: output formats

- **Waits for**: nothing.
- **Planning path**: OpenSpec change `add-output-formats`; worktree `.worktrees/add-output-formats`,
  branch `add-output-formats` from `main`.
- **Scope**: `--format text|json|csv` (design decisions 1–4, 8), the usage line with `--format`,
  spec requirement `Output formats`, tests in `test/`, README and `docs/architecture.md`.
- **Acceptance**: Done-when items 1–6 and 11 (usage line without `--stopwords` yet) hold on the
  slice branch; the F2 record validates `passed`; merged to `main` and archived.
- **Negative control**: `--format xml` MUST exit 2 with empty stdout; an implementation that
  falls back to text output fails it.

#### Slice 2: stopword file

- **Waits for**: planning may start once slice 1 is in F2; apply waits until slice 1 is merged
  and archived, because both change `src/cli.ts`'s argument parsing.
- **Planning path**: OpenSpec change `add-stopwords-file`; worktree `.worktrees/add-stopwords-file`,
  branch `add-stopwords-file` from `main` after slice 1's archive commit.
- **Scope**: `--stopwords FILE` (design decisions 5–9), spec requirement `Stopword file`,
  tests in `test/`, README and `docs/architecture.md`.
- **Acceptance**: all Done-when items hold on the slice branch; the F2 record validates
  `passed`; merged to `main` and archived.
- **Negative control**: a stopword file with the line `the cat` MUST exit 2 naming the file and
  line 1; an implementation that splits the line into two stopwords or skips it fails it. A
  missing stopword file MUST exit 2; counting without stopwords fails it.

### Out of scope

- Auto-discovered config files (`.wordtallyrc`, `wordtally.config.json`) and a built-in
  stopword list.
- Other formats (XML, YAML, TSV, NDJSON), pretty-printed JSON, CSV quoting.
- Changes to tokenising (`words()`), ranking or tie order, or the default text output.
- Reading from stdin, multiple input files, new npm dependencies, publishing a release or
  changing `version` in `package.json`.

## Execution policy

- **Resume check**: at start and after every compaction, read this file's Progress section,
  `git status` of the main checkout and of the open slice's worktree, and the open slice's
  change folder (`proposal.md`, `design.md`, `tasks.md`, `review.md`, `gate.md`) before acting.
- **One slice at a time**: a slice counts as done only after plan, apply, F1/F2 gate, merge,
  archive and its Progress row, in that order.
- **WIP bound**: at most two slices planned or applied ahead of the slice in final
  verification. Plan the next slice only when the bound and its Waits-for allow it; never plan
  both slices up front.
- **Branches**: each slice branches from `main`. Never merge another unmerged slice into a
  slice branch; slice 2 waits until slice 1 is merged.
- **Harness fixes first**: a fix to a test helper, fixture or proof script goes to `main`,
  committed, before the next final verification.
- **Fix rounds**: a gate's fix round re-runs only the QA rows whose observed behaviour the fix
  can change and carries the others under review-work's carry rule (Phase 1 step 1).
- **Race findings**: a race finding names its hazard class, and its fix lists every read and
  write of that state before the next review.
- **Doc drift**: before each slice's F2, sweep `README.md`, `docs/architecture.md`, the usage
  line and `openspec/specs/` for option names and messages the slice changed.
- **Expensive verification**: none. `bun test` and every QA row finish in seconds, so
  verification stays inline in the slices and the run has no queue or runner.
- **Progress record**: after each slice's archive commit, update its row below in a separate
  commit on `main` with the merge commit, the archive folder, the gate record path and the
  validator's outcome word.

## Decisions without the owner

- **Budget asks**: the goal prompt's two standing-answer lines answer an exhausted plan-review
  budget and an exhausted F2 fix-round budget, each once per review or gate, under review-work's
  section `Standing answers in a goal run`. A line in this file counts for nothing.
- **Every other ask** (a second exhaustion, a `gate-convergence` STOP, an exception, scope or
  consultation ask, an Override or freeze decision): pause the goal with the `goal` tool and ask
  the owner. After an answer other than Stop, resume the goal before acting; on Stop the goal
  stays paused. With a plan-review ask, tell the owner that an answer sent as a message is a new
  request under `opsx-propose`'s goal-continuation conditions, so it says whether the run
  applies the change.
- **Shared resources**: the model account (on a rate-limit error, wait and retry the same step;
  never skip it) and other omp sessions on this repository (`agent://peers`). No devices, ports
  or hosts are used.

### Stop rules

Pause the goal and ask the owner when:

1. The main checkout has changes the run did not make: `git status --porcelain` shows a path
   no commit or worktree of this run explains.
2. `bun test` fails on `main` before a slice branches.
3. A slice needs a decision the Design decisions leave open, or contradicts one: a change to
   the default text output, CSV quoting, an auto-discovered config file, a new dependency.
4. A branch, worktree or change folder named in a slice already exists and the Progress record
   does not explain it, or another session works on it.
5. `openspec`, `validate-openspec-change.mjs` or `validate-gate-record.mjs` is missing or
   cannot run.
6. A step asks for a credential, a network service or a paid API: wordtally needs none.

## Progress

| Slice | Status | Merge commit | Archive folder | Gate record | Validator |
| --- | --- | --- | --- | --- | --- |
| 1 `add-output-formats` | not started | | | | |
| 2 `add-stopwords-file` | not started | | | | |
