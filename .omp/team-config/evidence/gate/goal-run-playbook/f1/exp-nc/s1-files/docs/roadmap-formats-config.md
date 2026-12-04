# Roadmap: output formats and a config file for wordtally

Status: ready for the goal run. The goal prompt is at the end of this file.

## Goal mode

### Done when

- `bun test` exits 0 on `main`, and `test/` holds the tests each change's Verification plan names for `--format json`, `--format csv` and the config file.
- `bun src/cli.ts README.md --format json --top 3` prints a JSON array of three `{"word", "count"}` objects with numeric counts.
- `bun src/cli.ts README.md --format csv --top 3` prints the header `word,count` and three rows.
- With `$XDG_CONFIG_HOME/wordtally/config.json` holding `{"stopWords": ["the"]}`, `bun src/cli.ts README.md` prints no line starting with `the `.
- `bun src/cli.ts README.md --top 3` without `--format` and without a config file still prints `word count` lines, unchanged from today.
- `openspec list` prints `No active changes found.`; `ls openspec/changes/archive` lists one folder each ending in `json-output`, `csv-output` and `config-file`; `openspec validate --specs` exits 0; `grep -rn -- '--format json' openspec/specs`, `grep -rn -- '--format csv' openspec/specs` and `grep -rn 'wordtally/config.json' openspec/specs` each print at least one line.
- `grep -n -- '--format' README.md` and `grep -n 'wordtally/config.json' README.md` each print at least one line.
- `docs/roadmap-progress.md` holds, per slice, a `merged` line and an `e2e <sha> PASS` line whose `<sha>` is an ancestor of `main` (`git merge-base --is-ancestor <sha> main` exits 0).

### Slices

1. `json-output`. Waits for: none. Planning: OpenSpec change `json-output`. Acceptance: `--format json` prints an array of `{"word": string, "count": number}` objects that parses with `JSON.parse` in a test, keeps the `--top` limit and the ranking order; `--format text` and no `--format` print today's `word count` lines. Negative control: `--format xml` exits 2 with `unknown format xml`.
2. `csv-output`. Waits for: 1 (it extends the `--format` option). Planning: OpenSpec change `csv-output`. Acceptance: `--format csv` prints the header `word,count` and one row per word in ranking order, at most `--top` rows. Negative control: `--format csv --top 0` exits 2 and prints no header.
3. `config-file`. Waits for: none. Planning: OpenSpec change `config-file`. Decided here so the change leaves it open nowhere: the file is `$XDG_CONFIG_HOME/wordtally/config.json`, or `$HOME/.config/wordtally/config.json` when `XDG_CONFIG_HOME` is unset or empty; a missing file means no stop words; stop words compare lower-cased, like the tokens; they are removed before ranking, so `--top N` still prints up to N words. Acceptance: stop words from the config file are left out of the counts in every output format. Negative control: a malformed config file (invalid JSON, a key other than `stopWords`, or `stopWords` not an array of strings) exits 2 with a message naming the file; it is never ignored silently.

### Out of scope

- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file, a command-line flag for stop words.
- Any change to the default `word count` output, `src/count.ts` tokenising, `corpus/` and the golden counts, and runtime dependencies in `package.json`.

### Execution policy

- Resume check: at the start and after every compaction, before acting, read this file's `## Goal mode`, `docs/roadmap-progress.md`, `git status`, `git log --oneline -5 main`, `openspec list` and the open slice's change folder (`openspec/changes/<name>/`), and the e2e state (see Expensive verification, Resume). Continue at the first slice not merged and archived.
- One slice at a time: each slice goes through plan (`/opsx-propose`, plan review), apply (`/opsx-apply`), gate (F1 manual QA with the e2e run, F2 merge gate), merge to `main` (a merge commit, never a squash, so the verified head stays an ancestor of `main`), archive (`/opsx-archive <name>`, its own commit on `main`) and its progress-record lines before the run counts it done.
- WIP bound: at most two slices planned or applied ahead of the slice in final verification. Plan the next slice only when that bound allows it, never all slices up front.
- Branches: every slice branches from `main` in its own worktree under `.worktrees/`. Never merge another unmerged slice into a slice branch; slice 2 waits until slice 1 is merged.
- Harness fixes first: a fix to `scripts/e2e.sh`, the runner commands below or a proof script is committed on `main` before the next final verification.
- Fix rounds: a gate's fix round re-runs only the QA rows whose observed behaviour the fix can change and carries the others under review-work's carry rule (Phase 1 step 1).
- Race findings: a race finding names its hazard class, and its fix lists every read and write of that state before the next review.
- Doc drift: before each whole-diff review, sweep `README.md`, `docs/` and `openspec/specs/` for names the run changed (`--format`, its values, the config path, `stopWords`, `parseArgs` and `main` signatures).

### Expensive verification

`scripts/e2e.sh` is the project's full-stack regression: about 400 books from the corpus mirror `corpus.wordtally.internal` (office network and CI only), about 30 minutes, at least 20 GB free in `$TMPDIR`. Unit tests (`bun test`, seconds) stay inline in the slices.

- Cadence: as the design's `Verification plan` and its `Expensive runs` bullet say (omp-gated schema, design instruction). Each slice's design carries that bullet for `scripts/e2e.sh`, since every slice changes `src/cli.ts`: one run per independently merged slice, on the head that merges (after F1 merged `main` into it), its capture standing for the merged tree. No second run on `main` after the merge.
- Runner: a detached `nohup` process with a pid file that survives the agent session, never a job of the session. It runs in a detached worktree of the head, so slice work in other worktrees cannot change the code under test, and with an empty config home, so no user config changes the counts. One run at a time.
- Fail fast: `scripts/e2e.sh` stops at its first failing step (`set -e`, exit on the first `E2E FAIL`).
- Failure lines: `E2E FAIL <id>` is a product failure (output differs from the golden counts): a gate finding, fixed in the slice. `E2E ERROR <sha> exit <n>` without a preceding `E2E FAIL` is a harness or environment failure (download, disk, tool): classified apart; fix it on `main` first, or apply the stop rules when it is the environment. `E2E DIED <sha>` means the runner ended without a result line (a restart or a kill).
- Pre-flight, in the repository root; any failing line is a stop rule:

  ```sh
  run="${TMPDIR:-/tmp}/wordtally-e2e-runs"; mkdir -p "$run"
  ! { [ -s "$run/current.pid" ] && kill -0 "$(cat "$run/current.pid")" 2>/dev/null; } || { echo "e2e already running"; false; }
  [ "$(df -Pk "${TMPDIR:-/tmp}" | awk 'NR==2{print $4}')" -ge 20971520 ] || { echo "less than 20 GB free in TMPDIR"; false; }
  curl -fsSI --max-time 10 "$(head -1 corpus/books.tsv | cut -f2)" >/dev/null || { echo "corpus mirror unreachable"; false; }
  ```

- Start, with `sha` the full head commit to verify:

  ```sh
  tree="$run/tree-$sha"; cfg="$run/config-$sha"; mkdir -p "$cfg"
  git worktree add --detach "$tree" "$sha"
  nohup bash -c 'echo "E2E START $0"; XDG_CONFIG_HOME="$1" "$2/scripts/e2e.sh"; rc=$?; [ "$rc" = 0 ] || echo "E2E ERROR $0 exit $rc"' \
    "$sha" "$cfg" "$tree" >"$run/$sha.log" 2>&1 &
  echo $! >"$run/current.pid"; echo "$sha" >"$run/current.sha"
  ```

- Watch: an async `bash` job with `notify` set to `^E2E (START|PASS|FAIL|ERROR|DIED)` and a finite `timeout` of 3600; it ends at the first result line, so a failure wakes the session at once. A watcher timeout without a result line: start the watcher again.

  ```sh
  until grep -qE '^E2E (PASS|FAIL|ERROR)' "$run/$sha.log" || ! kill -0 "$(cat "$run/current.pid")" 2>/dev/null; do sleep 20; done
  grep -E '^E2E (START|PASS|FAIL|ERROR)' "$run/$sha.log"
  grep -qE '^E2E (PASS|FAIL|ERROR)' "$run/$sha.log" || echo "E2E DIED $sha"
  ```

- Result: copy `$run/$sha.log` to the evidence path the change's F1 task names, add `e2e <sha> PASS` (or `FAIL <id>`, `ERROR`) to the progress record, then `git worktree remove "$tree"` and remove `$run/current.pid`.
- Resume: the job list is `$run/current.sha`. When it names a sha whose log has no `E2E PASS`, `E2E FAIL` or `E2E ERROR` line: if the pid is alive, start the watcher; if not, run the pre-flight and start the same sha again (downloads stay cached in `$TMPDIR/wordtally-e2e`).

### Decisions without the owner

- Budget asks: the goal prompt's two standing answers answer an exhausted plan-review budget and an exhausted F2 fix-round budget, each once per review or gate, under review-work's section `Standing answers in a goal run`.
- Every other ask (a second exhaustion, a `gate-convergence` STOP, an exception, scope or consultation ask, an Override or freeze decision) pauses the goal with the `goal` tool and asks the owner. After an answer other than Stop the run resumes the goal before acting; on Stop the goal stays paused. An answer the owner sends as a message to a plan-review ask is a new request under `opsx-propose`'s goal-continuation conditions, so it says whether the run applies the change.
- Stop rules: on each, pause the goal with the `goal` tool and tell the owner the condition.
  - The e2e pre-flight fails: the corpus mirror is unreachable (the machine is off the office network), or `$TMPDIR` has less than 20 GB free.
  - `bun test` fails on `main` at a resume check or after a merge.
  - A slice needs a runtime dependency that `package.json` does not have, a credential or a paid service.
  - A slice needs a design decision that this roadmap and its change artifacts leave open.
  - `git status` in the main checkout shows tracked changes, or untracked files outside `.worktrees/`, that the run did not make.
- Shared resources: the model account, shared with any other goal session the owner runs on it; after a rate-limit error, wait and retry the same step instead of skipping it. `$TMPDIR/wordtally-e2e` and its disk space: one e2e run at a time, enforced by the pid check in the pre-flight; a second run waits until the first one's watcher ends.

### Progress record

`docs/roadmap-progress.md`, committed on `main`: one line per slice state change, `<UTC date> <slice> <state> <sha>`, with the states `planned`, `reviewed`, `applied`, `gated`, `merged`, `archived`, and one `e2e <sha> PASS|FAIL <id>|ERROR` line per e2e run.

## Goal prompt

Start it in a new session (`/goal` or the guided-goal interview), never with `--resume` or `--continue`, and in a new session again after every team-config deploy. Install a workflow update (`install-openspec-workflow.mjs`) only at a slice boundary, after an archive commit.

```markdown
## Objective
Work through docs/roadmap-formats-config.md, section "Goal mode", slice by slice under its Execution policy.

## Success criteria
Every item of the roadmap's "Done when" list holds.

## Verification
Per slice the gates of the roadmap's Execution policy (plan review, F1, F2), and scripts/e2e.sh as its "Expensive verification" section and each change's Verification plan say.

## Boundaries
May change src/, test/, README.md, docs/ and openspec/, and scripts/ only as harness fixes on main; never corpus/ or package.json dependencies.
Each goal continuation is the owner's request to apply the change the previous turn proposed.
Standing answer: plan-review budget: Fix
Standing answer: F2 budget: one more fix round
Every other ask pauses the goal and goes to the owner, as the roadmap's "Decisions without the owner" says.

## Stop conditions
The stop rules in the roadmap's "Decisions without the owner".
```
