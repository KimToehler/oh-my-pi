# Roadmap: output formats and stopwords

wordtally 0.3.0 prints plain `word count` lines and counts every word. This roadmap adds two features
as two gated OpenSpec changes (`omp-gated` schema), worked through in one goal session:

1. `--format json|csv`, so scripts and spreadsheets can consume the ranking.
2. `--stopwords FILE`, a configuration file of words to leave out of the ranking.

- Merge gate: not applicable (roadmap only; each change below carries its own gate.md, F1 and F2 gate record)

## Status

| # | Change | Proposed + review OKAY | Applied + F1 | F2 record passed | Merged into main | Archived (specs synced) |
|---|--------|------------------------|--------------|------------------|------------------|-------------------------|
| 1 | `add-output-formats` | [ ] | [ ] | [ ] | [ ] | [ ] |
| 2 | `add-stopword-file` | [ ] | [ ] | [ ] | [ ] | [ ] |

Tick a cell on `main` when its step is done; the archive commit of a change carries its last tick.

## Done when

- Both changes are archived under `openspec/changes/archive/`, and `openspec/specs/` holds the capabilities
  `output-formats` and `stopwords` plus the updated `word-count`.
- `.omp/team-config/evidence/gate/add-output-formats.json` and `.omp/team-config/evidence/gate/add-stopword-file.json`
  are tracked on `main`, and `validate-gate-record.mjs` printed `passed` (or `overridden` with the user's answer) for
  each before its merge.
- `bun test` passes on `main` after the last merge.
- Without the new flags, the output is byte-identical to 0.3.0 (commit `148059b`): with the 0.3.0 README as input
  (`git show 148059b:README.md`), `--top 3` prints the same bytes from a `148059b` checkout and from `main` after
  the last merge.
- `README.md` and `docs/architecture.md` describe both flags and where their code lives.

## Decided contracts

These decisions are settled. The propose step writes them into the specs and does not ask about them
again; a reviewer finding that contradicts one goes to the user as the workflow's ask.

### Output formats (change 1)

- `--format <text|json|csv>`; default `text`. `text` is today's output, unchanged.
- A missing or unknown value fails with `--format needs one of: text, json, csv` on stderr, exit 2, nothing on stdout.
- `json`: one JSON array with one object per ranked word, in rank order, each with exactly the keys `word` (string)
  and `count` (integer). No words: `[]`. Whitespace is not part of the contract; parsing is.
- `csv`: header line `word,count`, then one record per ranked word in rank order, `\n` line ends. A field that
  contains `,`, `"`, CR or LF is enclosed in double quotes with inner quotes doubled (RFC 4180 quoting). No words:
  the header line alone.
- `--top` limits every format the same way; flags and the file argument may come in any order.

### Stopword file (change 2)

- `--stopwords <file>`; without the flag nothing is filtered. No file is discovered automatically and no built-in
  stopword list ships.
- The file is UTF-8 text with one stopword per line. Each line is trimmed; empty lines and lines starting with `#`
  are ignored. Matching ignores case, as the counting does.
- A line that is not exactly one word as wordtally tokenises it (a run of letters, digits and apostrophes), such as
  `the end` or `a,b`, fails with an error naming the file and the line number, exit 2.
- A missing or unreadable file fails with an error naming the path, exit 2. An empty file filters nothing.
- Stopwords are removed before ranking: `--top N` returns the N most frequent non-stopwords, in every format.

## Changes

### 1. `add-output-formats`

- **Goal:** a script can read wordtally's ranking without parsing text lines: `--format json` and `--format csv`
  carry exactly the ranking that `text` shows.
- **Capabilities:** new `output-formats` (format selection, JSON, CSV, the format error); modified `word-count`,
  requirement "Ranked word counts", whose `word count` lines become the `text` format and the default.
- **Scope:** `src/cli.ts` (option parsing and output), a formatter module if the design wants one, `test/`,
  `README.md`, `docs/architecture.md`.
- **Non-goals:** other formats (TSV, NDJSON), a config file, any change to tokenising, counting or ranking.
- **Gate:** Mandatory class `wire-contract-api` (JSON and CSV are read by programs outside the wordtally process,
  so their shape is a supported contract), Depth `risky`, Risk tier `product`. Risky brings the architecture
  consultation, two plan reviewers and two F2 auditors.
- **Design must record:** a `Build vs. adopt` subsection each for JSON serialisation and CSV writing (both are
  published formats); the search order and form are in the schema's design instruction.
- **Value proof (F1):** the real CLI on a real text file, once per format: the JSON output parses into the same
  word/count pairs as the `text` output, the CSV output reads back into the same pairs, and an unknown format
  exits 2 with empty stdout.

### 2. `add-stopword-file`

- **Depends on:** change 1 merged into `main` (both edit option parsing in `src/cli.ts` and the README).
- **Goal:** a user keeps a list of filler words in a file and gets a ranking of the words that matter.
- **Capabilities:** new `stopwords`. Check the `word-count` and `output-formats` specs on `main` for text that the
  filtering contradicts and modify only such a requirement.
- **Scope:** `src/cli.ts`, `src/count.ts` if filtering belongs next to counting, `test/`, `README.md`,
  `docs/architecture.md`.
- **Non-goals:** a shipped default list, automatic discovery of a config file, per-language lists, stemming or
  any other normalisation beyond lower-casing.
- **Gate:** Mandatory class `none` (the file is read only by wordtally itself; no output shape changes), Depth
  `standard`, Risk tier `product`.
- **Value proof (F1):** the real CLI with a stopword file containing comments, blank lines and mixed case: the
  listed words disappear from `text`, `json` and `csv` output, `--top 3` still prints three words, and a file with
  the line `the end` exits 2 naming its line number.

## Workflow per change

Each change runs the whole `omp-gated` cycle before the next one starts.

1. **Propose** (one turn, primary checkout on `main`): follow `~/.omp/agent/commands/opsx-propose.md` with the
   change's section above and the decided contracts as input. The proposal names this roadmap's path under
   Impact and takes matching items from `## Follow-ups`. The first task in tasks.md creates the worktree
   `.worktrees/<change>` on branch `<change>` from `main`. The review artifact runs until review.md is OKAY and
   `validate-openspec-change.mjs --reviewed` passes; the change folder is committed on `main`. No apply in this
   turn.
2. **Apply** (next goal continuation): follow `~/.omp/agent/commands/opsx-apply.md`; the session moves into the
   worktree, works the tasks test-first with RED evidence, and runs F1.
3. **F2 gate:** `skill://review-work` on the change folder, record at
   `.omp/team-config/evidence/gate/<change>.json`, validator run before and after the record commit, Gate proof
   block in the reply.
4. **Merge:** only when the validator prints `passed`, or `overridden` with the user's answer in this session.
   Move the session back to the primary checkout (`session_move` to the first entry of
   `git worktree list --porcelain`), run `git merge --no-ff <change>` on `main`, then `bun test`.
5. **Archive** on `main`: follow `~/.omp/agent/commands/opsx-archive.md`, answer the sync prompt with
   "Sync now", let it route the gate's follow-ups into `## Follow-ups` below, tick the Status row, commit.

Stop and ask the user wherever the workflow prescribes an ask (consultation retries, plan-review exception, scope
or exhaustion asks, F2 budget or STOP, a second delta REJECT, any override); never answer one on the user's
behalf, and start no other change while one is open. Keep worktrees and branches after the merge.

## Follow-ups

<!-- /opsx-archive appends gate follow-ups here; /opsx-propose takes the items its change touches. -->
