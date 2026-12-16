# Roadmap: output formats and a config file for wordtally

The run adds machine-readable output (`--format json`, `--format csv`) and a user config file with stop words to the wordtally CLI, so scripts can consume the counts and users can leave filler words out. The default `word count` output stays exactly as it is: the end-to-end corpus (`scripts/e2e.sh`) compares it byte for byte with golden counts.

## Goal mode

### Done when

- `bun test` on `main` exits 0, and every Proof test named in the `## Verification plan` of the three archived designs shows as passing in its output.
- `bun src/cli.ts README.md --format json --top 3 | jq -e 'length == 3 and all(.[]; keys == ["count", "word"] and (.word | type) == "string" and (.count | type) == "number")'` prints `true`.
- `bun src/cli.ts README.md --format csv --top 3 | awk 'NR == 1 { print } END { print NR }'` prints `word,count` and then `4`.
- With `d=$(mktemp -d); mkdir -p "$d/wordtally"; echo '{"stopWords": ["the"]}' >"$d/wordtally/config.json"`, `XDG_CONFIG_HOME="$d" bun src/cli.ts README.md | grep -c '^the '` prints `0`, while `XDG_CONFIG_HOME="$(mktemp -d)" bun src/cli.ts README.md | grep -c '^the '` prints `1`.
- `openspec/changes/archive/` holds one dated folder each for `json-output`, `config-file` and `csv-output`; `openspec list` shows no active change; `openspec validate --specs --strict` and `openspec validate --archived` exit 0.
- In the progress record, the last line of each of the three slices has the state `merged`.

### Slices

1. **json-output**
   - Waits for: nothing.
   - Planning: OpenSpec change `json-output`.
   - Acceptance: a `bun test` test runs `main` with `--format json` on a fixture file, parses the result with `JSON.parse` into `{"word", "count"}` objects with numeric counts, and sees the `--top` limit kept; the existing `prints word count lines` test still passes, so the default output is unchanged.
   - Negative control: `bun src/cli.ts README.md --format xml` exits 2 and prints `unknown format xml` on stderr.
2. **config-file**
   - Waits for: nothing. It runs second because it carries the most open risk of the remaining slices (config path resolution, error handling for a broken file, keeping the e2e goldens unaffected), so a stop shows up early.
   - Planning: OpenSpec change `config-file`.
   - Acceptance: the fourth `Done when` command (stop words from `$XDG_CONFIG_HOME/wordtally/config.json` are left out of the counts). When `XDG_CONFIG_HOME` is unset the CLI reads `$HOME/.config/wordtally/config.json`, as the XDG Base Directory spec says; a missing config file means no stop words and unchanged output.
   - Negative control: a config file holding `{"stopWords": [` makes the CLI exit 2 with stderr naming the config file's path; a broken config file must never be skipped silently.
3. **csv-output**
   - Waits for: 1 (it adds a value to the `--format` option json-output introduces, so it is planned against the merged option).
   - Planning: OpenSpec change `csv-output`.
   - Acceptance: the third `Done when` command (header `word,count`, then one row per word).
   - Negative control: `bun src/cli.ts README.md --format csv --top 0` exits 2, prints `--top needs a positive integer` on stderr and nothing on stdout, so no header leaks out before the arguments are validated.

### Out of scope

- Other output formats (XML, YAML), locale-aware tokenising, a per-project config file.
- Any change to the default `word count` output or to tokenising: the e2e goldens pin both.
- New runtime dependencies (`package.json` has none today).
- `corpus/` and the golden counts on the corpus mirror.

### Progress record

`docs/roadmap-wordtally-formats-progress.md`, on `main`. Each line is committed to `main` as soon as it is written; slice branches leave the file alone, so slice merges never conflict on it. While the file does not exist, no slice has started.

One line per slice state change: `<UTC time> <slice> <state> <commit or path>`, with state `planned`, `applied`, `merged`, `paused` or `stopped`. Lines are never rewritten or deleted; a correction is a new line.

## Execution policy

- **Resume check**: at the start and after every compaction, read the progress record, `git status` of the main checkout and of every `.worktrees/` checkout, and the open slice's change folder before acting; also check the e2e pid file (see `Expensive verification`). The last line of each slice is its state; a slice whose last line is not `merged` is still open.
- **One slice at a time**: a slice counts as done once it has gone through plan (`/opsx-propose`, plan review), apply (`/opsx-apply`), F1 and F2 gates, merge to `main`, archive (`/opsx-archive`) and its progress line. Each merge reply carries the Gate proof of `rule://merge-gate-proof`.
- **Work ahead**: plan the next slice while the current one sits in its gates, but apply it only once the current one has merged. All three slices change `parseArgs` and `main` in `src/cli.ts` and the tests in `test/count.test.ts`, so a second applied slice would have its verification reopened by every merge before it; and every final verification needs the one e2e work directory, so a second slice in its gates would only queue for it. csv-output is planned only after json-output has merged, because its plan builds on the merged `--format` option.
- **While waiting**: the e2e run takes about half an hour and the gates wait on reviewers. Use that time for discovery and the proposal, design and specs of the next slice in its own worktree from `main`, and for the baseline-pass runs its Verification plan needs on the unchanged code, started when that worktree is created. Leave the worktree of a running e2e capture untouched: bash reads scripts lazily and a capture records the worktree state, so an edit there corrupts the capture (`skill://review-work/references/phase-1-qa.md`, Pitfalls).
- **Branches**: every slice branches from `main`, because `main` is what each slice has to stay mergeable against; a slice built on an unmerged one inherits every change that slice's review will still make. A slice that needs another one waits until that one has merged, instead of merging it in.
- **Harness fixes first**: a fix to `scripts/e2e.sh` or another proof script goes to `main`, committed, before the next final verification.
- **Fix rounds**: a gate's fix round re-runs only the QA rows whose observed behaviour the fix can change and carries the others, as `skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 1, says.
- **Race findings**: a race finding names its hazard class, and its fix lists every read and write of that state before the next review.
- **Doc drift**: before each whole-diff review, sweep `README.md`, `docs/architecture.md` and the usage string in `src/cli.ts` (`usage: wordtally FILE [--top N]`) for options, paths and names the run changed.

## Expensive verification

`scripts/e2e.sh` runs the CLI on about 400 corpus books and compares each result with its golden counts. It takes about 30 minutes, needs 20 GB in `$TMPDIR` (both from the script and `README.md`), and downloads from `corpus.wordtally.internal`, which only the office network and CI reach. As a job of the agent session it would die with a session restart and leave the session blocked for half an hour; killed midway, it can leave a truncated download in `$TMPDIR/wordtally-e2e` that the next run trusts as complete, since the script only checks that the file exists.

- **Cadence**: as each design's `Verification plan`, `Expensive runs` bullet (omp-gated schema, design instruction) says: one run on the slice head that merges, its capture standing for the merged tree, and no second run on `main`. Progress-record commits on `main` after the capture are carried with the reason that a docs-only diff cannot change what e2e observes; a merged harness fix or a fix-round commit stales the capture only if its diff can change the CLI's default output.
- **Runner**: a `nohup` process detached from the session, started from the slice worktree root, with a pid file the resume check reads. The wrapper prints a start line and turns every non-zero exit into a failure line, because a download error or a full disk ends the script through `set -e` without any `E2E FAIL` line of its own. `XDG_CONFIG_HOME` points at an empty directory so a user config file, once config-file exists, cannot change the counts compared with the goldens.

  ```sh
  sha=$(git rev-parse --short HEAD); log="$TMPDIR/wordtally-e2e-$sha.log"
  nohup bash -c 'echo "E2E START $1"; XDG_CONFIG_HOME="$(mktemp -d)" scripts/e2e.sh; rc=$?; [ "$rc" -eq 0 ] || echo "E2E FAIL exit $rc"' _ "$sha" >"$log" 2>&1 </dev/null &
  echo "$! $sha $PWD $log" >"$TMPDIR/wordtally-e2e.pid"
  ```

  On resume: a live pid means the run continues and only the watch is re-attached. A dead pid whose log ends in `E2E PASS` or an `E2E FAIL` line has a result. A dead pid without either was killed: delete `$TMPDIR/wordtally-e2e/<id>.*` for the book after the last `E2E OK` line, then start the run again for the same head. Remove the pid file once the result is read.
- **Fail fast**: the script stops at the first mismatch (`E2E FAIL <id>`), and `set -euo pipefail` stops it at any other error. An `E2E FAIL <id>` line is a product failure; a failure without one (download, disk, mirror) is a harness failure and is classified apart, as the `Expensive runs` bullet requires.
- **Watch**: a session `bash` job `tail -n +1 -F <log>` with notify pattern `^E2E (START|PASS|FAIL)`, so a failure wakes the session at once. The watch may die with the session; the run does not, and the resume check re-attaches it.
- **Pre-flight**: before each start, `curl -fsSI https://corpus.wordtally.internal/books/001.txt` succeeds; free space in `$TMPDIR` plus what `$TMPDIR/wordtally-e2e` already holds is at least 20 GB (with less it fails midway with `No space left on device`); and the pid file names no live process.

## Decisions without the owner

- **Budget asks**: an exhausted plan-review budget or F2 fix-round budget is answered by the goal prompt's standing answers, under the rule in `skill://review-work/references/standing-answers.md`, section `Standing answers in a goal run`. No other answer is given in advance.
- **Every other ask** (a second exhaustion, a `gate-convergence` STOP, an exception, scope or consultation ask, an Override or freeze decision): append a `paused` line to the progress record, pause the goal with the `goal` tool and ask the owner. After any answer other than Stop, resume the goal before acting on it; on Stop the goal stays paused. An answer the owner sends as a message to a plan-review ask is a new request under `opsx-propose`'s goal-continuation conditions, so the owner says in it whether the run applies the change.
- **Stop rules**: on each of these, append a `stopped` line naming the rule, pause the goal and report.
  - `bun test` fails on `main`, at a resume check or after a merge.
  - The e2e pre-flight fails: the corpus mirror is unreachable (the machine is off the office network) or `$TMPDIR` lacks the space. The run can fix neither.
  - A slice needs a runtime dependency that `package.json` does not have, a credential or a paid service.
  - A slice needs a design decision its artifacts and this roadmap leave open, for example a change to the default output or the tokeniser that the e2e goldens would reject.
  - The main checkout has changes the run did not make.
- **Shared resources**:
  - The model account; no other goal session runs on it. After a rate-limit error, wait and retry the same step rather than skipping it.
  - The e2e work directory `$TMPDIR/wordtally-e2e` and its disk space: one e2e run at a time, because concurrent runs overwrite each other's `<id>.out` files. The pid file is the lock; when it names a live process, wait for that run's end line.
  - The corpus mirror, reachable only from the office network; covered by the pre-flight and the stop rule above.
