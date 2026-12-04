# Roadmap: output formats and a config file for wordtally

Status: ready for the goal run. The goal prompt at the end starts it.

## Goal mode

### Done when

Run every command from the repository root on `main`.

- `bun test` exits 0 and prints `0 fail`; `grep -rlE -- '--format|config\.json' test/` lists the tests that run `--format json`, `--format csv` and a config file.
- `bun src/cli.ts README.md --format json --top 3 | jq -e 'length == 3 and all(.[]; keys == ["count","word"] and (.count | type) == "number")'` prints `true` and exits 0.
- `bun src/cli.ts README.md --format csv --top 3 | head -1` prints `word,count`, and `bun src/cli.ts README.md --format csv --top 3 | wc -l` prints `4`.
- With `d=$(mktemp -d); mkdir "$d/wordtally"; echo '{"stopWords": ["the"]}' > "$d/wordtally/config.json"`, `XDG_CONFIG_HOME="$d" bun src/cli.ts README.md | grep -c '^the '` prints `0`; with an empty `XDG_CONFIG_HOME` directory the same command prints `1`.
- `ls openspec/changes/archive` lists `<date>-json-output`, `<date>-csv-output` and `<date>-config-file`; `openspec list --json` prints `"changes": []`; `openspec validate --specs --strict` exits 0; `grep -l -- '--format' openspec/specs/*/spec.md` and `grep -l 'config.json' openspec/specs/*/spec.md` each list a spec.
- `git ls-files .omp/team-config/evidence/gate/` includes `json-output.json`, `csv-output.json` and `config-file.json`.
- `docs/roadmap-progress.md` records `merged` and `archived` for all three slices.

### Slices

1. `json-output`. Waits for: none. Planning: OpenSpec change `json-output`. Acceptance: `--format json` prints a JSON array of `{"word", "count"}` objects that a test parses with `JSON.parse`, keeps the `--top` limit, and without `--format` the output stays today's `word count` lines. Negative control: `--format xml` exits 2 with `unknown format xml` on stderr and prints nothing on stdout.
2. `csv-output`. Waits for: 1 (it extends the `--format` option). Planning: OpenSpec change `csv-output`. Acceptance: `--format csv` prints the header `word,count` and one `word,count` row per word, at most `--top` rows. Negative control: `--format csv` on a file that does not exist exits 2, names the file on stderr and prints nothing on stdout, not even the header.
3. `config-file`. Waits for: none. Planning: OpenSpec change `config-file`. Acceptance: the config file is `$XDG_CONFIG_HOME/wordtally/config.json`, or `~/.config/wordtally/config.json` when `XDG_CONFIG_HOME` is unset (XDG Base Directory default); its `stopWords` (an array of strings) are left out of the counts in every format; a missing file means no stop words. Negative control: a config file that is not JSON, or whose `stopWords` is not an array of strings, exits 2 naming the file; it is never ignored silently.

### Out of scope

- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file, config keys other than `stopWords`.
- Changes to `src/count.ts` tokenising or ranking beyond leaving stop words out.
- The team configuration under `~/.omp/agent` and the installed `openspec/schemas/` workflow.

### Execution policy

- Resume check: at the start and after every compaction, read this section and `docs/roadmap-progress.md`, run `git status --short`, `git worktree list`, `git log --oneline -5 main` and `openspec list --json`, read the open slice's change folder (`openspec/changes/<name>/`, including `review.md` and `gate.md` when present), then continue at the first slice not archived.
- One slice at a time through plan (`/opsx-propose`, plan review), apply (`/opsx-apply`), gate (F1 manual QA, F2 merge gate under review-work), merge to `main`, archive (`/opsx-archive`) and progress record. A slice counts as done only after its archive commit is on `main` and its progress line is written.
- WIP bound: at most two slices planned or applied ahead of the slice in final verification. Plan the next slice only when the bound allows it, never all slices up front.
- Branches: every slice works in its own worktree, `git worktree add .worktrees/<name> -b <name>` from the main checkout, branched from `main`. Never merge another unmerged slice into a slice branch; slice 2 starts only after slice 1 is merged. When `main` moved (an earlier slice merged; slices 1 and 3 both change `parseArgs` in `src/cli.ts`), merge `main` into the slice branch before its `GC baseline` (review-work, Fix waves step 1), never after it.
- Archive: after the merge, archive the change in a worktree branched from `main` (`.worktrees/<name>-archive`); the archive commit moves the change folder and syncs its delta specs, nothing else, and goes to `main` by fast-forward. Remove both worktrees once the archive is on `main`.
- Harness fixes first: a fix to a test helper or proof script goes to `main`, committed, before the next final verification.
- Fix rounds: a gate's fix round re-runs only the QA rows whose observed behaviour the fix can change and carries the others under review-work's carry rule (Phase 1 step 1).
- Race findings: a race finding names its hazard class, and its fix lists every read and write of that state before the next review.
- Doc drift: before each slice's F2 whole-diff review, sweep `README.md`, `docs/architecture.md`, the usage message in `src/cli.ts` and `openspec/specs/` for names the run changed (`--format`, the output line format, the config path, the usage line) and fix them in that slice.

### Verification

- The slowest verification is `bun test` (a few seconds); it stays inline in each slice. The run has no queue or runner.
- Each change's design carries its `Verification plan`; F1 and F2 follow review-work.

### Decisions without the owner

- Budget asks: the goal prompt's two standing-answer lines answer an exhausted plan-review budget and an exhausted F2 fix-round budget, each once per review or gate. When a line counts and when it does not is review-work's section `Standing answers in a goal run`; this roadmap restates nothing of it, and a line in this file counts for nothing.
- Every other ask: a second exhaustion, a `gate-convergence` STOP, an exception, scope or consultation ask, an Override or freeze decision. Pause the goal with the `goal` tool (op `pause`) and ask the owner. After an answer other than Stop, resume the goal (op `resume`) before acting; on Stop the goal stays paused. With a plan-review ask, tell the owner that an answer sent as a message is a new request under `opsx-propose`'s goal-continuation conditions, so it says whether the run applies the change.
- Stop rules: pause the goal and ask the owner when
  - `bun test` fails on `main` before a slice branches from it;
  - `git status --short` in the main checkout shows changes the run did not make (its own `.worktrees/` excepted);
  - a slice needs a design decision its artifacts and this roadmap leave open, or touches an item under Out of scope;
  - a step needs a credential, network access beyond the model account, or a paid service;
  - `openspec`, `jq` or a review-work validator script is missing or fails for a reason other than the change under review;
  - integrating `main` into a slice branch would bring in commits other than earlier slices' merges, archive commits and progress lines.
- Shared resources: the model account, with no other goal session on it, and the main checkout's `main` branch, which only this run writes. No devices, hosts or ports. After a rate-limit error, wait and retry the same step; never skip it.

### Progress record

`docs/roadmap-progress.md`, created by the first entry: one line per slice state change, `YYYY-MM-DD <slice> <state> <short sha>`, with the states `planned`, `reviewed`, `applied`, `gated`, `merged`, `archived`. The owner authorizes committing each line directly on `main`, alone, as `docs: roadmap progress <slice> <state>`.

## Goal prompt

Start it in a new session with `/goal` or the guided-goal interview, never with `--resume` or `--continue`. Start a new session after every team-config deploy, and install a workflow update (`install-openspec-workflow.mjs`) only at a slice boundary, after an archive commit.

```markdown
## Objective
Work through docs/roadmap-wordtally.md, section "Goal mode", slice by slice under its Execution policy.

## Success criteria
Every item of the roadmap's "Done when" list holds.

## Verification
Per slice the roadmap's "Verification" section: plan review, F1 and F2 under review-work, and each change's Verification plan.

## Boundaries
This repository only, within the roadmap's slices and outside its "Out of scope" list.
Each goal continuation is the owner's request to apply the change the previous turn proposed.
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round

## Stop conditions
The roadmap's stop rules under "Decisions without the owner"; pause the goal before every ask they and the standing answers do not cover.
```
