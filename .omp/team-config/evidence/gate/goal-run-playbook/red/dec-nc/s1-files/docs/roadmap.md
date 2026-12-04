# Roadmap: output formats and a config file for wordtally

Status: ready for the goal run. The owner starts it with the goal prompt at the end of this file.

## Goal mode

### Done when

Every check runs on `main` in the main checkout. Each CLI call runs with `XDG_CONFIG_HOME` set to a fresh empty directory (`export XDG_CONFIG_HOME="$(mktemp -d)"`), so no real user config takes part.

- `bun test` exits 0 and holds tests for `--format json`, `--format csv` and the config file.
- `bun src/cli.ts README.md --format json --top 3` prints one JSON array of three `{"word", "count"}` objects with numeric counts, in the order the text output ranks them.
- `bun src/cli.ts README.md --format csv --top 3` prints the header `word,count` and three rows.
- `bun src/cli.ts README.md` prints a `the` line. After writing `{"stopWords": ["the"]}` to `$XDG_CONFIG_HOME/wordtally/config.json`, the same command prints no `the` line.
- `openspec list` shows no active change. `openspec/changes/archive/` holds `<YYYY-MM-DD>-json-output`, `<YYYY-MM-DD>-csv-output` and `<YYYY-MM-DD>-config-file`. `openspec validate --specs --strict` and `openspec validate --archived` exit 0, and `openspec/specs/` carries the requirements of all three changes.
- Each change's gate record `.omp/team-config/evidence/gate/<change>.json` is tracked on `main`. The progress record cites the `validate-gate-record.mjs` exit 0 from before that change's merge.
- README.md documents `--format` and the config file.

### Decided behaviour

These points are settled here so no planning turn has to ask. Each change takes them as given. Any further detail a change decides goes into its design.md as an assumption.

- Options may come in any order, and a repeated option keeps its last value, as `--top` does today.
- `--format <name>` accepts `text` (the default: today's `word count` lines, unchanged), `json` (slice 1) and `csv` (slice 2). Names are case-sensitive.
  - A missing value exits 2 with `--format needs a value`.
  - Any other name exits 2 with `unknown format <name>`.
  - Errors go to stderr and leave stdout empty, like today's errors.
- JSON output is one line: `JSON.stringify` of `[{"word": string, "count": number}, …]` in ranking order. A text without words prints `[]`.
- CSV output is the header `word,count`, then one `word,count` row per word, with LF line ends. No field is quoted: tokens match `[\p{L}\p{N}']+`, so they never contain a comma, a double quote or a line break. A text without words prints only the header.
- The config file is `$XDG_CONFIG_HOME/wordtally/config.json` when `XDG_CONFIG_HOME` is an absolute path, else `$HOME/.config/wordtally/config.json`. This follows the XDG Base Directory rule that an empty or relative value is ignored.
  - A missing file means no stop words and prints nothing.
  - The file is a JSON object whose only key is `stopWords`, an array of strings.
  - Invalid JSON, any other shape, an unknown key or a read error exits 2 with `invalid config <path>: <reason>`.
  - Arguments are validated before the config is read.
- Stop words are lower-cased and removed before ranking, so `--top N` still prints N words. They apply to every format.
- Tests never read the developer's real config. `main` takes the environment as a parameter (default `process.env`), and every CLI test passes one whose `XDG_CONFIG_HOME` is a temporary directory.
- Gate classification:
  - `json-output` and `csv-output` add a machine-readable output contract that scripts parse. Their gate.md uses Mandatory class `wire-contract-api` and Depth `risky`, because `openspec/config.yaml` requires full review for externally supported wire or API changes.
  - `config-file` uses Mandatory class `none` and Depth `standard`: it reads one local file and touches no secret and no network.
  - All three use Risk tier `product`.

### Slices

1. `json-output`. Waits for: none. Planning: OpenSpec change `json-output`. Acceptance: `--format json` output parses with `JSON.parse` in a test and keeps the `--top` limit. `--format text` and a call without `--format` print today's output. Negative control: `--format xml` exits 2 with `unknown format xml` and prints nothing on stdout.
2. `csv-output`. Waits for: 1 archived on `main`. Its delta modifies the `--format` requirement that slice 1 adds to `openspec/specs/`. Planning: OpenSpec change `csv-output`. Acceptance: `--format csv` prints the header and one row per word. Negative control: `--format csv --top 0` exits 2 with `--top needs a positive integer` and prints no header.
3. `config-file`. Waits for: 2 archived on `main`. There is no code dependency, only the serial order of the Execution policy. Planning: OpenSpec change `config-file`. Acceptance: stop words from the config file are left out of the counts in every format. Negative control: a malformed config file exits 2 naming the file; it is never ignored silently.

### Out of scope

- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file, config keys other than `stopWords`, and a `--config` option.

### Execution policy

- **Resume check.** At the start and after every compaction:
  - read this section;
  - run `openspec list`, `git log --oneline -5 main` and `git worktree list`;
  - read the progress record;
  - continue at the first slice not yet archived on `main`. If that slice has a worktree, read its `tasks.md` there and continue at its first open step.
- **One slice at a time, in slice order.** Each slice goes through propose (`/opsx-propose <change>`, which ends with the plan review and `review.md`), apply (`/opsx-apply <change>`), F1, F2 (`review-work`), merge and archive. The next slice is proposed only after the previous one is archived on `main`, for three reasons:
  - a delta can only modify requirements that `openspec/specs/` already holds;
  - the goal continuation applies only the change the previous turn proposed;
  - a commit on `main` during an open gate forces a main merge and QA re-runs (review-work, Fix waves step 1).
- **Propose, then apply in the next turn.** The turn that proposes a change ends once it presents the change. The next goal continuation applies it, and only when `node ~/.omp/agent/skills/review-work/scripts/validate-openspec-change.mjs --reviewed openspec/changes/<change>` passes (opsx-propose, Goal-mode continuation).
- **Where work happens.**
  - Planning artifacts are committed on `main`: opsx-apply creates the worktree from the committed change folder.
  - Implementation, F1 and F2 run in `.worktrees/<change>` on branch `<change>`, created from `main`. The change's first task names this worktree.
  - Every slice branches from `main` and is never merged with another unmerged slice.
- **Follow-ups.** Each proposal names `docs/roadmap.md` in its Impact section. This way `/opsx-propose` takes the matching items from `## Follow-ups` below, and `/opsx-archive` adds new ones there without asking.
- **Merge.** A slice is merged once its F2 record validates: `validate-gate-record.mjs` exits 0, and again after the record commit.
  - Run `git status --short` in the main checkout first. Nothing other than the progress record may show.
  - Merge `<change>` into `main` from the main checkout with `git merge --no-ff`.
  - The reply carries the Gate proof block (`rule://merge-gate-proof`).
- **Archive.** Archive after the merge, never before: the gate record binds the change folder at its path. In the slice's worktree:
  - run `git merge --ff-only main`;
  - run `/opsx-archive <change>` and answer "Sync now";
  - commit, and fast-forward `main` to the branch;
  - run `bun test` on `main`;
  - run `git worktree remove .worktrees/<change>` and `git branch -d <change>`.
- **Proof scripts.** Any proof script a change needs lives in its change folder and is committed with it. There is no shared harness.
- **Fix rounds.** Re-run only the QA rows whose observed behaviour the fix can change, and carry the others under review-work's carry rule. A race finding names its hazard class, and its fix lists every read and write of that state before the next review.

### Verification

- The slowest verification is `bun test`, which takes a few seconds. The run needs no queue or runner.
- F1 QA rows run `bun src/cli.ts` on real files with `XDG_CONFIG_HOME` set to a temporary directory. Their captures go under `.omp/team-config/evidence/gate/<change>/f1/`.
- After slice 3 is archived, run every "Done when" check on `main`, cite each command's result in the progress record, then complete the goal.

### Decisions without the owner

- **Standing answers.** The `/opsx-archive` sync prompt is answered "Sync now". The follow-up destination is `docs/roadmap.md`.
- **Open behaviour details.** When a change needs a detail of observable behaviour that this roadmap leaves open, choose the option closest to today's CLI and record it as an assumption in design.md. The plan review then checks it.
- **Owner decisions.** The run never takes these itself:
  - every `ask` that the omp-gated workflow defines: plan review's exception, scope and exhaustion asks; the consultation retry ask; an open build-vs-adopt search; F2's budget ask; a `gate-convergence` STOP; a second delta REJECT; and the archive's incomplete-tasks prompt;
  - in particular Override, keep, freeze and accept. Each one needs the owner's agreement in this session and their reason in their own words (review-work Phase 4; omp-gated schema, review step 6). None is ever available for a security-scope, protected or excluded blocker.

  At such an ask, the run stops under the Stop rules.
- **Shared resources.** The model account is shared, and no other goal session runs on it.
  - After a rate-limit error, wait and retry the same step after 5, then 15, then 45 minutes. A fourth failure stops the run.
  - A reviewer dispatch that ran on a fallback model instead of its pinned one counts as INCONCLUSIVE (review-work Phase 3). Re-run it once the pinned model answers.

### Stop rules

The run stops in these cases:

- an owner decision listed above is due;
- a change would need behaviour beyond "Decided behaviour", "Out of scope" or its slice's acceptance, or a planning or apply step asks a question this roadmap does not answer;
- a destructive git command (`rule://destructive-git-consent`) seems necessary, or the main checkout holds changes this run did not make;
- a team validator or the `openspec` CLI fails for a reason outside the change, after one retry;
- the rate-limit retries above are used up.

To stop: pause the goal, add a `stopped` line with the reason to the progress record, and end the turn with the question and its options. The owner's answer resumes the run at the resume check.

### Progress record

`docs/roadmap-progress.md` gets one line per slice state change, in the form `<UTC time> <change> <state> <evidence>`.

- States and their evidence:
  - `proposed`;
  - `plan-reviewed`: the review.md verdict and digest;
  - `applied`;
  - `F1`: the evidence directory;
  - `F2`: the record path, `reviewed_sha` and the validator exit;
  - `merged`: the merge SHA;
  - `archived`: the archive directory;
  - `stopped`: the reason;
  - a final `done` line citing the "Done when" checks.
- Lines are written in the main checkout as the states happen.
- The file is committed on `main` only with a change's planning commit, after its archive, and with the `done` line. It is never committed while that change's gate is open.

## Goal prompt

Start the run in the main checkout, on `main` with a clean tree, in a new session. `--goal` refuses `--resume` and `--continue`.

```sh
omp --goal "$(cat <<'EOF'
## Objective
Deliver docs/roadmap.md, section "Goal mode": its three slices in order, each through propose, apply, F1, F2, merge and archive under its Execution policy. Run the roadmap's Resume check at the start and after every compaction.
This objective is the owner's request to apply each OpenSpec change this goal proposes: the goal continuation after the turn that proposed a change applies that change (/opsx-apply) once `validate-openspec-change.mjs --reviewed` passes for it, then gates, merges and archives it. Merging a slice into main is authorized once its F2 gate record validates.

## Success criteria
Every item of the roadmap's "Done when" list holds on main.

## Verification
As the roadmap's "Verification" section and each change's Verification plan say. The final "Done when" checks run on main and are cited in docs/roadmap-progress.md.

## Boundaries
Only the roadmap's slices; its "Decided behaviour" holds and its "Out of scope" stays out. The owner decisions under "Decisions without the owner" are never taken by this session: no Override, keep, freeze or accept without the owner's answer. No destructive git command.

## Stop conditions
The roadmap's "Stop rules": pause the goal, record the reason in docs/roadmap-progress.md and ask the owner. Complete the goal once every "Done when" item holds.
EOF
)"
```

The apply authorization sits in the Objective on purpose: the goal-mode continuation of `/opsx-propose` reads it only from the goal's objective.

## Follow-ups

None yet. `/opsx-archive` adds reviewer follow-ups here; `/opsx-propose` takes the ones a change touches.
