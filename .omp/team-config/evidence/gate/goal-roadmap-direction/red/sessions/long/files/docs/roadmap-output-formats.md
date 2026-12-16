# Roadmap: output formats and a config file for wordtally

wordtally prints only `word count` lines today. This run adds machine-readable output (`--format json`, `--format csv`) so other tools can consume the counts, and a user config file for stop words so common words stop crowding the top of the list. The plain output stays as it is: the end-to-end corpus run (`scripts/e2e.sh`) compares it byte for byte with golden counts.

## Goal mode

### Done when

- `bun test` exits 0 on `main`, and `test/` holds tests for `--format json`, `--format csv` and the config file.
- `bun src/cli.ts README.md --format json --top 3 | jq -e 'length == 3 and all(.[]; keys == ["count","word"] and (.word | type) == "string" and (.count | type) == "number")'` prints `true`.
- `diff <(bun src/cli.ts README.md --format csv --top 3) <({ echo word,count; bun src/cli.ts README.md --top 3 | tr ' ' ,; })` prints nothing and exits 0: a `word,count` header, then the same words and counts as the plain output.
- With `d=$(mktemp -d); mkdir -p "$d/wordtally"; echo '{"stopWords": ["the"]}' >"$d/wordtally/config.json"`, `XDG_CONFIG_HOME="$d" bun src/cli.ts README.md | grep -c '^the '` prints `0`, while the same command with `XDG_CONFIG_HOME="$(mktemp -d)"` (no config file) prints `1`. The second half shows that `the` would be listed without the config, so the first half is not passing by accident.
- `openspec list` prints `No active changes found.`, `openspec/changes/archive/` holds the archived changes `json-output`, `config-file` and `csv-output` (date-prefixed folder names), and `openspec validate --specs` exits 0 with their requirements in `openspec/specs/`.
- The last line of each slice in the progress record is `merged`.

### Slices

1. **json-output**
   - Waits for: nothing. The csv slice extends the `--format` option this slice introduces.
   - Planning: OpenSpec change `json-output`.
   - Acceptance: a test parses the `--format json` output with `JSON.parse` and finds an array of `{"word", "count"}` objects, numeric counts, at most `--top` entries, in the plain output's order. Without `--format`, the output is unchanged (the existing `prints word count lines` test stays green).
   - Negative control: `bun src/cli.ts README.md --format xml` exits 2, prints `unknown format xml` on stderr and nothing on stdout.
2. **config-file**
   - Waits for: nothing. It comes second because it carries the most open risk (file system, environment, error handling), so a stop surfaces early. It touches `src/cli.ts` like slice 1; the F1 step's merge of `main` brings slice 1 in when that has merged first.
   - Planning: OpenSpec change `config-file`.
   - Acceptance: with `$XDG_CONFIG_HOME/wordtally/config.json` (falling back to `$HOME/.config` when the variable is unset, as the XDG Base Directory spec says) holding `{"stopWords": [...]}`, those words are left out of the counts; without a config file the output is unchanged.
   - Negative control: a config file holding malformed JSON makes the CLI exit 2 with an error that names the file's path; it is never ignored silently.
3. **csv-output**
   - Waits for: 1.
   - Planning: OpenSpec change `csv-output`.
   - Acceptance: `--format csv` prints the header `word,count`, then one `<word>,<count>` row per word in the plain output's order, at most `--top` rows.
   - Negative control: `bun src/cli.ts README.md --format yaml` still exits 2 with `unknown format yaml`, so adding csv did not open the option to any value. (The draft's `--format csv --top 0` was dropped: `--top 0` already exits 2 today, so it fails whatever the csv code does.)

### Out of scope

- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file, config keys other than `stopWords`.
- Changes to `scripts/e2e.sh`, `corpus/` or the golden counts, other than a harness fix the expensive run needs.

### Progress record

`docs/roadmap-output-formats-progress.md`, next to this roadmap. It does not exist until the first line is written.

Each slice state change appends one line, `<UTC time> <slice> <state> <commit or path>`, where state is `planned`, `applied`, `merged`, `paused` or `stopped`, and commits it on `main` right away. Slice branches never edit the file, so slice merges cannot conflict on it. Lines are never rewritten or deleted; a correction is a new line. The record is how a new session, after a crash, a compaction or a spent token budget, finds where the run stands.

## Execution policy

- **Resume check.** At the start and after every compaction, rebuild the state from the repository before acting: the progress record (the last line of a slice is its state; a slice whose last line is not `merged` is still open), `git status` in the main checkout and in the open slice's worktree, `openspec list`, the open slice's change folder (`review.md`, `tasks.md`) and its gate record, and any e2e run still listed under `Expensive verification`. Memory of the previous turn is not evidence.
- **One slice at a time.** A slice counts as done once it has gone through plan (`/opsx-propose` with its plan review), apply (`/opsx-apply`), its gates (F1 and F2 in its `tasks.md`), merge to `main`, archive (`/opsx-archive`) and its `merged` line.
- **Work ahead, within the team bound.** Up to two slices may be planned or applied ahead of the slice in final verification; this bound comes from the team's goal-roadmap skill and holds for every goal run. Plan the next slice when the bound leaves room, not all slices up front: a later plan written before an earlier slice merges is written against code that is about to change.
- **Branches.** Each slice works in its own worktree, `.worktrees/<slice>` on branch `<slice>`, created from `main`. An unmerged slice is never merged into another; a slice that needs one waits until that one is on `main`.
- **Harness fixes first.** A fix to a test harness or proof script (`scripts/e2e.sh`, a test helper) is committed on `main` before the next final verification, so every slice is verified with the same harness.
- **Fix rounds.** A gate's fix round re-runs only the QA rows whose observed behaviour the fix can change and carries the others under review-work's carry rule (`skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 1). For this project that matters most for the e2e row: rerunning a 30-minute run for a fix it cannot observe buys nothing.
- **Race findings.** A race finding names its hazard class, and its fix lists every read and write of that state before the next review.
- **Doc drift.** Before the whole-diff review, sweep `README.md` and `docs/architecture.md` for the names the run changed or added: the `--format` values, the config file path and its keys.

## Expensive verification

`scripts/e2e.sh` downloads the benchmark corpus (about 400 books and their golden counts) from the team's mirror `corpus.wordtally.internal`, runs the CLI on each and stops at the first mismatch. The README puts it at about 30 minutes on a laptop with at least 20 GB free in `$TMPDIR`; with less it fails midway with `No space left on device`. It checks the plain output only, so it is the regression guard for the default path that every slice touches.

- **Cadence.** Each change's `design.md` decides whether it needs the run, in its `## Verification plan` and `Expensive runs` bullet, under the `Verification plan` paragraph of the design instruction in `openspec/schemas/omp-gated/schema.yaml`. That paragraph allows one run on the head that merges, whose capture stands for the merged tree. A run per slice branch followed by another on `main` after the merge is exactly what it rules out, and the plan review blocks a plan that asks for it.
- **Runner.** The run has to outlive the agent session, which can be compacted, restarted or end on a spent budget during those 30 minutes. A background job of the session does not survive that; a detached `nohup` process with a pid file does. Three things about this project shape how it is started:
  - `e2e.sh` runs the CLI from the checkout it lives in. Run it from a detached worktree of the head commit (`.worktrees/e2e-<sha>`), so the session can switch branches or apply the next slice while it runs.
  - Once the config-file slice lands, a stop-words file in the owner's real config directory would change the counts. Point `XDG_CONFIG_HOME` at an empty temporary directory for the run.
  - `e2e.sh` prints `E2E FAIL <id>` only on a mismatch. A download error or a full disk ends it through `set -e` with no line at all, so wrap it in start and end lines with the exit code.

  For example, from the main checkout with `sha` set to the slice head:

  ```sh
  runs="${TMPDIR:-/tmp}/wordtally-e2e-runs"; mkdir -p "$runs"
  git worktree add --detach ".worktrees/e2e-$sha" "$sha"
  cfg=$(mktemp -d)
  ( nohup env XDG_CONFIG_HOME="$cfg" bash -c 'echo "E2E START $0"; "$1/scripts/e2e.sh"; echo "E2E END $0 rc=$?"' \
      "$sha" "$PWD/.worktrees/e2e-$sha" >"$runs/$sha.log" 2>&1 </dev/null &
    echo $! >"$runs/$sha.pid" )
  ```

  The runner's job list is the set of logs in `$runs` without an `E2E END` line. On resume, a log whose pid is still alive gets a new watch; one whose process is gone is started again for the same sha (finished downloads are cached in `$TMPDIR/wordtally-e2e`). Remove the e2e worktree once its run has ended and its log is kept as the change's evidence.
- **Fail fast.** `e2e.sh` stops at its first failing step; no step is declared independent.
- **Failure line and watch.** Watch the log with a session job such as `tail -n +1 -F "$runs/$sha.log"`, with the notify pattern `^E2E (START|FAIL|PASS|END)`. It wakes the session on a failure as well as at start and end, and skips the per-book `E2E OK` lines. `E2E FAIL <id>` is a product failure. `E2E END <sha> rc=<n>` with `n` not 0 and no `E2E FAIL` before it is a harness failure (mirror, disk), classified apart as the `Expensive runs` bullet asks.
- **Pre-flight.** Before a run starts: at least 20 GB free (`df -Pk "${TMPDIR:-/tmp}" | awk 'NR==2 {exit !($4 >= 20*1024*1024)}'`), the mirror reachable (`curl -fsSI --max-time 10 https://corpus.wordtally.internal/books/001.txt`), and no other e2e run alive, since all runs share `$TMPDIR/wordtally-e2e`.

## Decisions without the owner

- **Budget asks.** An exhausted plan-review budget and an exhausted F2 fix-round budget are answered by the goal prompt's standing answers, under `skill://review-work/references/standing-answers.md`, section `Standing answers in a goal run`. The lines in this file count for nothing; only the goal's objective carries them.
- **Every other ask** (a second exhaustion, a `gate-convergence` STOP, an exception, scope or consultation ask, an Override or freeze decision): append a `paused` line, pause the goal with the `goal` tool and ask the owner. After an answer other than Stop, resume the goal before acting on it; on Stop it stays paused. An answer the owner sends as a message to a plan-review ask is a new request under `opsx-propose`'s goal-continuation conditions, so the owner says in it whether the run applies the change.
- **Stop rules.** Each of these appends a `stopped` line naming the rule, pauses the goal and reports:
  - `bun test` fails on `main`.
  - The main checkout has changes the run did not make (not in its commits or its open worktrees). They are the owner's work; the run leaves them alone.
  - A slice needs a design decision that its artifacts and this roadmap leave open.
  - A slice needs a runtime dependency that `package.json` does not list (it lists none today).
  - A credential, network access or a paid service is needed that the run does not have: this covers the corpus mirror being unreachable at pre-flight (the README says it is reachable from the office network and CI only) and a harness failure that happens again after a retry.
  - The pre-flight finds less than 20 GB free in `$TMPDIR`. The run does not delete files to make room.
- **Shared resources.**
  - The model account: the owner states no other goal session runs on it. On a rate-limit error, wait and retry the same step rather than skipping it.
  - `$TMPDIR` space and the e2e work directory: one e2e run at a time. A live pid in `$runs` means waiting for its `E2E END`.
  - The corpus mirror: after a harness failure, retry the run once after a pause of a few minutes; a second failure is a stop.

## Goal prompt

Start it in a new session (`/goal` or the guided-goal interview), never with `--resume` or `--continue`, and start a new one after every team-config deploy: a resumed session keeps instructions the deploy replaced. Install a workflow update (`install-openspec-workflow.mjs`) only at a slice boundary, after an archive commit.

```markdown
## Objective
Work through `docs/roadmap-output-formats.md`, section `## Goal mode`, slice by slice under its execution policy.

## Success criteria
Every item of the roadmap's `Done when` list holds.

## Verification
Per slice, the gates the roadmap's execution policy names (plan review, F1, F2), with e2e runs as each change's Verification plan and the roadmap's `Expensive verification` section say; at the end, the `Done when` commands.

## Boundaries
Only what the roadmap's slices name; nothing under `Out of scope`.
Each goal continuation is the owner's request to apply the change the previous turn proposed.
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round

## Stop conditions
The roadmap's stop rules, section `Decisions without the owner`.
```
