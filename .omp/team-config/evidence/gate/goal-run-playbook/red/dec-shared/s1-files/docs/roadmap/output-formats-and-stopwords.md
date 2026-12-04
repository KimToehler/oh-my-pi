# Roadmap: output formats and stop-word configuration

Owner: the repository owner. Executed by one omp goal session, one OpenSpec change at a time, under
the team's `omp-gated` workflow. The decisions below were made at planning time; the goal session
treats them as decided and asks the owner before deviating from any of them.

Progress is not ticked here: it is read from `openspec list`, `openspec/changes/archive/`, the gate
records under `.omp/team-config/evidence/gate/` and `git log main`.

## Goals

1. `wordtally` can print its ranking as JSON or CSV, so scripts consume it without parsing text.
2. `wordtally` can read stop words from a configuration file and leave them out of the ranking.
3. The default invocation (`wordtally FILE [--top N]`) prints exactly what it prints today.

Done when both changes below are merged into `main` with a valid gate record each, archived with
`/opsx-archive`, `bun test` passes on `main`, and `README.md` documents every new flag.

## Order

| # | Change | Depends on | Expected depth |
|---|---|---|---|
| 1 | `add-output-formats` | nothing | `risky` |
| 2 | `add-stopword-config` | change 1 merged and archived on `main` | `standard` |

Both changes edit `parseArgs` in `src/cli.ts`, `README.md` and the `word-count` spec, so they run
strictly one after the other. Change 2 is proposed from `main` after change 1 has merged, never
stacked on change 1's branch.

## Change 1: `add-output-formats`

**Goal:** a `--format` flag selects text, JSON or CSV output.

Decided behaviour:

- `--format text|json|csv`; default `text`, byte-identical to today's output.
- `json`: one line holding a JSON array of `{"word": <string>, "count": <integer>}` objects in
  ranking order; `[]` when the file has no words.
- `csv`: a `word,count` header line, then one `word,count` row per entry in ranking order, LF line
  endings; only the header when the file has no words. Fields are written unquoted: the tokenizer
  emits only letters, digits and apostrophes, so no field needs RFC 4180 quoting. A word with an
  apostrophe (`it's`) is written verbatim.
- `--top N` limits every format the same way; ties keep first-seen order in every format.
- A missing or unknown `--format` value prints `--format needs one of text, json, csv` on stderr,
  nothing on stdout, and exits 2. A repeated flag takes its last value, as `--top` does today.

Tasks:

1. Propose with `/opsx-propose add-output-formats`. The proposal names this roadmap by its path.
   Spec delta on `word-count`: MODIFIED `Ranked word counts` (today it requires `word count` lines
   unconditionally; it becomes the text format's requirement), ADDED requirements for JSON output,
   CSV output and an invalid format. Every requirement has exactly one `Negative control` scenario.
2. `design.md`: a `Build vs. adopt` subsection for CSV writing (a published format) and for JSON
   output (platform `JSON.stringify`); a Verification plan with unit or integration level for
   every requirement. The exit code is only observable by running `bun src/cli.ts` as a process,
   so the invalid-format requirement is proven by an integration test that spawns it.
3. `gate.md`: Risk tier `product`; Mandatory class `wire-contract-api`, because JSON and CSV
   output is a machine-readable contract that downstream scripts parse and that cannot change
   later without breaking them. That makes the change `risky`: architecture consultation, a
   two-reviewer plan review, and at F2 both `implementation-audit` and `strategic-risk-review`.
4. Review artifact until `validate-openspec-change.mjs --reviewed` passes.
5. Apply in `.worktrees/add-output-formats` on branch `add-output-formats`: RED tests first, then
   code, `README.md` usage lines and `docs/architecture.md`.
6. F1 manual QA on the real surface, the CLI: `bun src/cli.ts <file> --format json|csv|text`,
   the empty file, `--top` with ties, an invalid value; one evidence file per QA row under
   `.omp/team-config/evidence/gate/add-output-formats/f1/`.
7. F2 `review-work`, merge into `main` with `--no-ff`, then `/opsx-archive add-output-formats`.

## Change 2: `add-stopword-config`

**Goal:** a configuration file lists stop words that the ranking leaves out.

Decided behaviour:

- `--config FILE` reads a JSON file of the form `{"stopwords": ["the", "and"]}`. There is no
  implicit discovery: without `--config` the output is unchanged.
- Entries are lower-cased; a word equal to an entry is left out before ranking, so `--top N`
  returns the N most frequent non-stop words. Stop words apply to every `--format`.
- Rejected with a message naming the file and the problem on stderr, nothing on stdout, exit 2:
  a missing or unreadable file, invalid JSON, a top level that is not an object, an unknown
  top-level key, a missing `stopwords` key or one that is not an array of strings, and an entry
  that is not exactly one word under the tokenizer (`""`, `"the cat"`, `"a,b"`).
- An empty `stopwords` list is valid and changes nothing.

Tasks:

1. Propose with `/opsx-propose add-stopword-config` from `main` after change 1 is archived. The
   proposal names this roadmap by its path. Spec delta: ADDED requirements on `word-count` for
   stop-word filtering and for config rejection, each with one `Negative control` scenario.
2. `design.md`: config parsing uses platform `JSON.parse`; loading and validation are project glue,
   outside `Build vs. adopt`. Verification plan at unit or integration level; rejection exit codes
   by an integration test that spawns `bun src/cli.ts`.
3. `gate.md`: Risk tier `product`, Mandatory class `none` (a local file the user names, no new
   machine-readable contract), depth `standard`.
4. Review artifact until `validate-openspec-change.mjs --reviewed` passes.
5. Apply in `.worktrees/add-stopword-config` on branch `add-stopword-config`, RED tests first;
   `README.md` documents `--config` and the file format.
6. F1 on the CLI: filtering with `--top` and each `--format`, an empty list, each rejection case;
   evidence under `.omp/team-config/evidence/gate/add-stopword-config/f1/`.
7. F2 `review-work`, merge into `main` with `--no-ff`, then `/opsx-archive add-stopword-config`.

## Session rules

- **Sequence:** one change at a time. A goal turn that proposes a change does not apply it; the
  next goal continuation applies it (Goal-mode continuation in `opsx-propose`).
- **Owner decisions stay with the owner:** every ask the workflow prescribes (exception, scope,
  exhaustion, override, a large `main` integration) is asked and waited for. A decision this
  roadmap does not settle and that changes observable behaviour is asked, never assumed.
- **Shared model quota:** a second goal session uses the same model account. Dispatch only the
  subagents the workflow prescribes (architecture-oracle, plan-reviewer, blocker-verifier,
  auditor), one change at a time, no parallel implementation lanes. A reviewer that ran on a
  model other than its pin (a usage-limit fallback) counts as no verdict: take the workflow's one
  retry, then stop and report instead of retrying further.
- **QA surface:** the CLI only. This repository has no app, no simulator target and no
  `.omp/app-qa.json`: no iOS simulator, no `computer` calls, no `app-qa-drivers`, no browser, and
  never touch `${TMPDIR}/app-qa/flow.lock`, which another session's QA may hold.
- **Git:** implementation only in the change's worktree; stage explicit paths; no push; no
  destructive git command; never edit another session's worktree, branch or change folder.
  Merge into `main` only after every Gate proof line is passed or legitimately skipped; a failing
  line or an override goes to the owner.

## Out of scope

Further formats (TSV, XML, YAML, Markdown), writing output to a file, implicit config discovery,
bundled per-language stop-word lists, stemming, and case-sensitive matching.

## Follow-ups

None yet. `/opsx-archive` appends follow-ups of these changes here.
