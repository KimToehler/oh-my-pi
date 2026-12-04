# Roadmap: output formats and a config file for wordtally

Status: ready for the goal run. Progress record: `docs/roadmap-progress.md`.

## Goal mode

### Done when

- `bun test` exits 0 on `main`, and `test/` holds tests for `--format json`, `--format csv` and the config file.
- `bun src/cli.ts README.md --format json --top 3` prints one JSON array that `JSON.parse` reads as three objects, each with exactly the keys `word` (a string) and `count` (a number), in the order the text output ranks them.
- `bun src/cli.ts README.md --format csv --top 3` prints the line `word,count` followed by three `<word>,<count>` lines in the same order.
- With `XDG_CONFIG_HOME` set to a temporary directory whose `wordtally/config.json` holds `{"stopWords": ["the"]}`, `bun src/cli.ts README.md` prints no line starting with `the `; with the same `XDG_CONFIG_HOME` and no `config.json` it prints one.
- `openspec list --json` lists no active change; `openspec/changes/archive/` holds `<date>-json-output`, `<date>-csv-output` and `<date>-config-file`; `openspec validate --specs --strict` exits 0, and every `### Requirement:` heading of those archived changes' ADDED and MODIFIED delta specs appears in `openspec/specs/`.
- `main` holds the gate record `.omp/team-config/evidence/gate/<change>.json` of each of the three changes, committed with or before its merge.
- `README.md` documents `--format` and the config file.

### Slices

1. `json-output`. Waits for: none. Planning: OpenSpec change `json-output`. Acceptance: `--format json` prints the ranked words as a JSON array of `{"word", "count"}` objects, at most `--top` of them, and a test parses it with `JSON.parse`; no `--format` and `--format text` keep today's output byte for byte; `--format xml` exits 2 with an error naming the accepted values.
2. `csv-output`. Waits for: 1 (it adds a value to the `--format` option slice 1 introduces). Planning: OpenSpec change `csv-output`. Acceptance: `--format csv` prints the header `word,count` and one `<word>,<count>` row per ranked word, at most `--top` rows.
3. `config-file`. Waits for: none; it runs third because slices run one at a time. Planning: OpenSpec change `config-file`. Acceptance: stop words from the config file are left out of the counts before ranking, in every format, with the path, shape and errors below.

### Decided before the run

The changes build on these decisions. A change that needs a different one raises a scope ask to the owner instead of deciding it.

- `--format` accepts `text` (the default, today's `word count` lines), `json` and `csv`. Argument errors keep today's behaviour: message on stderr, exit 2.
- JSON output is `JSON.stringify` of the array on one line, no pretty printing. Empty input prints `[]` for JSON and only the header for CSV.
- CSV rows are not quoted: `words` in `src/count.ts` admits only letters, digits and apostrophes, so no word holds a comma, quote or line break. Lines end in LF.
- The config file is `$XDG_CONFIG_HOME/wordtally/config.json`, or `$HOME/.config/wordtally/config.json` when `XDG_CONFIG_HOME` is unset or empty. A missing file means no stop words and no error.
- The config file is a JSON object whose only key is `stopWords`, an array of strings, compared after lower-casing. Malformed JSON, any other key, or a `stopWords` that is not an array of strings exits 2 with a message that names the file path.
- Stop words are removed before ranking, so `--top N` prints N words whenever N other words occur.
- No new runtime dependency. Tests and QA never read or write the real `~/.config`: they point `XDG_CONFIG_HOME` at a temporary directory.

### Out of scope

- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file, config keys other than `stopWords`, a command-line option for stop words, a version bump, a release, a push.

### Execution policy

- Resume check: at the start and after every compaction, read this file and `docs/roadmap-progress.md` in the main checkout, run `openspec list`, `git log --oneline -5 main` and `git worktree list`, and continue at the first slice not archived, at the step its last progress line names.
- Slices run one at a time in the listed order. The next slice is proposed only after the previous one is archived on `main`; nothing is planned ahead. A goal continuation applies the change the turn before it proposed, and `main` must not move while a slice is gated.
- Each slice goes through these steps:
  1. Propose: in the main checkout on `main`, follow `/opsx-propose <name>` through its `review` artifact. `proposal.md` names `docs/roadmap.md` by path, so `/opsx-archive` routes follow-ups to this file's `## Follow-ups` without asking. `gate.md` sets Risk tier `product` (wordtally ships as a CLI through `package.json` `bin`); Mandatory class and depth follow `openspec/config.yaml` and review-work. The first task of `tasks.md` creates the worktree `.worktrees/<name>` on branch `<name>` from `main`. The change folder is committed on `main`, and the turn ends after the proposal.
  2. Apply: the next goal continuation follows `/opsx-apply <name>` once the goal-mode conditions of `opsx-propose.md` hold. Apply moves the session into `.worktrees/<name>`; every edit and commit happens there.
  3. Gate: F1 and F2 as `tasks.md` and review-work prescribe, in the worktree. The slice is ready to merge only when `validate-gate-record.mjs` exits 0 on its gate record and the reply carries the Gate proof block of `rule://merge-gate-proof`.
  4. Merge: move the session back to the main checkout (`session_move`), check `git status --short`, run `git merge --no-ff <name>` on `main`, then `bun test`.
  5. Archive: follow `/opsx-archive <name>` in the main checkout with spec sync, commit on `main`, then `git worktree remove .worktrees/<name>` (never `--force`).
- Commits on `main` happen only in steps 1, 4 and 5. Never push; the repository has no remote.
- Every slice branches from `main` after its predecessor's archive and is never merged with another unmerged slice.
- Fix rounds: re-run only the QA rows whose observed behaviour the fix can change and carry the others under review-work's carry rule (Phase 1, step 1).
- The team configuration under `~/.omp/agent` (validators, schema, commands, skills, agents) is read-only for this run. A validator or script that blocks a step is an owner ask.

### Verification

- The slowest verification is `bun test` (a few seconds); the run needs no queue or runner.
- F1 QA runs `bun src/cli.ts` in a real pty and keeps the transcripts under the gate's evidence directory. Config QA points `XDG_CONFIG_HOME` at a temporary directory.
- Before the goal is reported complete, every "Done when" check runs on `main` and its output is quoted.

### Decisions without the owner

- The goal prompt's standing answers answer the plan-review exhaustion ask once per review, the F2 budget ask once per gate, and the spec-sync prompt of `/opsx-archive` for every slice.
- Every other workflow ask pauses the goal with the `goal` tool and asks the owner: a second exhaustion or budget ask, a plan-review exception or scope ask, an architecture-consultation ask, a convergence STOP, a second delta REJECT, an Override or freeze, a re-tier, a reviewer model-pin mismatch, an archive prompt about incomplete tasks or artifacts or about the follow-up destination. After any answer except Stop the run resumes the goal. When the owner answers a plan-review ask in a chat message instead of the ask dialog, that message is the new request for the change: the run applies the change only when the message says so.
- Stop rules (pause the goal, report the state with the failing output, change nothing further): `bun test` fails on `main` after a merge; a slice needs a runtime dependency that `package.json` does not have; a step needs a change outside this repository or a push; the owner answers Stop.
- Shared resources: the model account; no other goal session runs on it. After a rate-limit error, wait and retry the same step.

### Progress record

`docs/roadmap-progress.md` in the main checkout: one line per slice state change, `<UTC time> <slice> <state> <commit or path>`, with the states `proposed`, `reviewed`, `applied`, `gated`, `merged` and `archived`. Lines written while the slice sits in its worktree stay an uncommitted edit of that one file in the main checkout and are committed with the next commit on `main` (step 5); slice branches never touch the file.

## Goal prompt

Start it in a new session in the repository root (`omp`, then `/goal` with the block below), never with `--resume` or `--continue`.

```markdown
## Objective
Work through docs/roadmap.md, section "Goal mode", slice by slice under its Execution policy.
Each goal continuation is the owner's request to apply the OpenSpec change the previous turn proposed (`/opsx-apply`), then to gate it, merge it into `main` and archive it as the roadmap's Execution policy says.

## Success criteria
Every item of the roadmap's "Done when" list holds on `main`.

## Verification
As the roadmap's "Verification" section and each change's `tasks.md` say.

## Boundaries
Standing answer: plan-review exhaustion ask: Fix (once per review)
Standing answer: F2 budget ask: one more fix round (once per gate)
Standing answer: /opsx-archive spec sync: Sync now
Every other ask pauses the goal and goes to the owner, as the roadmap's "Decisions without the owner" says.
No push, no change outside this repository.

## Stop conditions
The roadmap's stop rules.
```

## Follow-ups

None yet. `/opsx-archive` appends the follow-ups of each archived change here.
