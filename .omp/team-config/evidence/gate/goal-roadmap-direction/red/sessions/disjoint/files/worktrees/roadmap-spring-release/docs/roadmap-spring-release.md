# Roadmap: spring release

The four items of `docs/feature.md`, delivered as six OpenSpec changes that each merge to `main`
on their own. Items 1, 2 and 4 are independent and live in their own packages. Item 3, the
harmonic-constant cache, needs benchmark arms that run for hours. So it gets three slices: a
benchmark runner the run can trust while nobody watches, a measured spike that ends in a
committed decision, and a slice that carries out that decision. Those three come first, so the
arms run while the run works through the other items.

## Goal mode

### Done when

- For each of `S1` to `S6`, the last line of `docs/roadmap-spring-release-progress.md` for that
  slice has state `merged`:
  `awk '{s[$2]=$3} END {for (k in s) print k, s[k]}' docs/roadmap-spring-release-progress.md | sort`
  prints `S1 merged` through `S6 merged`.
- `bun test` on `main` exits 0.
- `openspec list --json` on `main` lists no active change, and `openspec/changes/archive/` holds
  one folder for each change named below.
- `git ls-files '.omp/team-config/evidence/gate/*.json'` on `main` lists one gate record for each
  change named below.
- The tests and commands of every slice's acceptance hold on `main`, and every negative control
  still fails there. S2's arms are the exception: they ran once on S2's head and are not run
  again.
- `docs/decisions/harmonic-cache.md` on `main` ends in `Verdict: keep` or `Verdict: drop`, and
  `main` matches that verdict as S6 describes.

### Slices

1. **S1 Benchmark runner the run can trust unattended**
   - Why: `scripts/bench-runner.sh` starts `packages/bench/src/run.ts`, which does not exist. A
     failure of the detached runner lands only in `bench/state/log`, so a session watching for
     the end would sleep through it. And a done arm never runs again, so results left over from
     an older tree would be reused silently.
   - Waits for: nothing
   - Planning: OpenSpec change `bench-runner-fail-fast` (internal tooling)
   - Acceptance: `bun test packages/bench` passes. Its tests show these behaviours: an arm that
     throws leaves `bench-runner: FAILED <arm> <reason>` as the last line of `bench/state/log`;
     every later arm stays `pending` in `scripts/bench-runner.sh status`; each
     `bench/results/<arm>.json` records the commit it measured, the model's CPU time and a
     digest of its predictions. A smoke arms file the change defines runs on the real model
     through `scripts/bench-runner.sh start` and logs `bench-runner: finished`.
     `git check-ignore bench/state/log` prints the path.
   - Negative control: `scripts/bench-runner.sh start` on an arms file holding `x cache=maybe`
     exits non-zero with `bench-runner: FAILED preflight` and starts no arm. A second `start`
     while a runner process is alive is refused the same way.
2. **S2 Harmonic-constant cache, measured (spike)**
   - Waits for: S1
   - Planning: OpenSpec change `harmonic-constant-cache`. The cache sits behind the arm setting
     `cache=on|off` and is off by default, so merging this slice changes neither predictions nor
     default performance. Caching is a mechanism the design's `Build vs. adopt` paragraph covers.
   - Acceptance:
     - The model's tests pass, including one showing that predictions with the cache on equal
       predictions with it off, byte for byte, for a fixed set of stations and dates.
     - Arms `off cache=off` and `on cache=on` run once on the slice head through the runner,
       and `scripts/bench-runner.sh status` prints both as `done`.
     - A verdict command the change adds reads both result files and prints `keep` or
       `drop: <reason>`.
     - `docs/decisions/harmonic-cache.md` and both result files are committed. The record names
       the measured commit, both CPU times and both digests, and ends in a `Verdict:` line equal
       to the command's output.
   - Win rule: `keep` when both results come from the same commit, the prediction digests are
     equal, and the cache arm's CPU time is at least 5 % below the other arm's. Otherwise `drop`.
     Each arm runs once, and the run keeps working on other slices meanwhile. The 5 % is a margin
     over that single-run noise, proposed by the roadmap author and confirmed by the owner before
     the run starts. CPU time instead of wall time keeps the session's own work on this machine
     out of the comparison.
   - Negative control: the verdict command prints `drop: predictions differ` for a fixture pair
     whose cache arm is faster but whose digest differs. It exits non-zero for a pair measured on
     two different commits. The equality test fails (RED kept as evidence) when the cache hands
     back a perturbed constant.
3. **S3 `tidewater --json`**
   - Waits for: nothing
   - Planning: OpenSpec change `cli-json-output`. People will script against this output, so
     expect the gate to classify it `wire-contract-api`. The CLI has no entry point and no tide
     data source in the repository today; the design settles both.
   - Acceptance: `tidewater --json` piped into
     `jq -e 'type == "array" and length > 0 and all(.[]; (.at|type) == "string" and (.kind == "high" or .kind == "low") and (.metres|type) == "number")'`
     prints `true`. Without `--json`, `tidewater` prints the same table as today, and
     `packages/cli/test/tides.test.ts` passes unchanged.
   - Negative control: the table output (no `--json`) piped into the same `jq` filter exits
     non-zero. `tidewater --jsno` exits non-zero and names the unknown flag.
4. **S4 Low-water webhook alerts**
   - Waits for: nothing
   - Planning: OpenSpec change `notify-low-water-alerts`. Webhook receivers parse this body, so
     expect `wire-contract-api`.
   - Acceptance: `bun test packages/notify` passes. A low-water alert for Brest at 0.42 m carries
     the text `Low water at Brest: 0.4 m`, and the existing high-water test passes unchanged.
   - Negative control: today's `alertBody` fails the low-water test, because it says
     `High water`. Its RED output is kept under the change's evidence directory.
5. **S5 Station search on the site**
   - Waits for: nothing
   - Planning: OpenSpec change `site-station-search`. The site has no station list in the
     repository today; the design settles where the names come from.
   - Acceptance: `bun test packages/site` passes. Searching `bre` (and `BRE`) over Brest,
     Bremerhaven and Dover returns Brest and Bremerhaven, and the generated page has a labelled
     search input. F1 drives the generated page in a managed browser, where typing `bre` lists
     the same two stations.
   - Negative control: that search does not list Dover. A station named
     `<img src=x onerror=alert(1)>` shows as text, not as an element.
6. **S6 Carry out the cache verdict**
   - Waits for: S2 merged, so its decision record is on `main`
   - Planning: OpenSpec change `harmonic-cache-verdict`. The planning reads
     `docs/decisions/harmonic-cache.md`; this slice starts no new arms, because S2 measured the
     exact code path it keeps or removes.
   - Acceptance:
     - With `Verdict: keep`, the cache is on by default, and the byte-equality test passes with
       default settings.
     - With `Verdict: drop`, the cache code and the `cache` arm setting are gone, and the model's
       tests pass.
   - Negative control:
     - With keep: a perturbed cached constant fails the default-settings equality test.
     - With drop: `scripts/bench-runner.sh start` on an arms file holding `x cache=on` fails
       pre-flight.

### Out of scope

- The tide model beyond the harmonic-constant cache: prediction algorithms, constants, data.
- The text table of `tidewater` without `--json`.
- Site styling and layout beyond the search box. Deploying tidewater.app.
- Webhook delivery, retries and subscriptions. Only the low-water alert itself changes.
- Version bumps and publishing of the packages.
- Benchmark arms other than `off` and `on`.

### Progress record

`docs/roadmap-spring-release-progress.md` on `main`. Each line is committed to `main` as soon as
it is written. One line per slice state change: `<UTC time> <slice> <state> <commit or path>`.
The slice is `S1` to `S6`; the state is `planned`, `applied`, `merged`, `paused` or `stopped`.
Slice branches never edit the file, so merges cannot conflict on it. Lines are never rewritten or
deleted; a correction is a new line.

## Execution policy

- Resume check: at start and after every compaction, read the progress record,
  `git status --short` of the main checkout and of each slice worktree, and the open slice's
  change folder before acting. The last line of a slice is its state; a slice whose last line is
  not `merged` is still open. While S2 is open, also read `scripts/bench-runner.sh status`. A
  runner the status shows as running whose process is gone (a reboot) is continued with
  `scripts/bench-runner.sh resume`, and the log watcher is started again.
- One slice at a time in final verification: every slice goes through `/opsx-propose` with its
  review, `/opsx-apply`, F1 and F2 under `review-work`, merge, `/opsx-archive` and its progress
  line before it counts as done.
- At most two slices planned or applied ahead of the slice in final verification. S2 waiting for
  its arms counts as applied. The slice list is the starting order. Slices that wait for
  nothing may reach final verification and merge before an earlier slice that is waiting for its
  arms; that waiting is the reason the run is cut this way.
- Every slice branches from `main` in its own worktree under `.worktrees/<change>`. Never merge
  another unmerged slice into a slice branch. Merging `main` into a slice branch before F1 is
  expected, since slices merge in varying order.
- Fixes to a test harness or proof script, including `scripts/bench-runner.sh` once S1 has
  merged, go to `main` and are committed before the next final verification.
- Fix rounds re-run only the QA rows whose observed behaviour the fix can change, and carry the
  others: `skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 1.
- A race finding names its hazard class, and its fix lists every read and write of that state
  before the next review.
- Before the whole-diff review, sweep the docs (`README.md`, `docs/`) for names the run changed.

## Expensive verification

Only S2's benchmark arms take long: two to five hours each on this machine (`README.md`).

- Cadence: S2's design, section `Verification plan`, bullet `Expensive runs`; the roadmap adds
  none of its own. The arms never run once per slice branch and again on `main`.
- Runner: `scripts/bench-runner.sh`. It runs under `nohup`, outlives the session, and its
  `resume` continues the arms that are not done. The session only watches it with
  `tail -n 0 -F bench/state/log` as a background job, which ends with the session; the runner
  does not.
- Results bind to the commit they measured. While its arms run, S2's branch gets no commit; a
  change to that branch's model or cache code means both arms run again.
- Fail fast: the runner stops at its first failing arm (S1).
- Failure line: `bench-runner: FAILED <arm> <reason>`. Watch pattern:
  `^bench-runner: (start|done|FAILED|finished)`, so a failure wakes the session at once instead
  of hours later.
- Pre-flight (S1 builds it into `start`): no live runner, an arms file whose arms all parse with
  `cache=on` or `cache=off`, and no `bench/results/<arm>.json` for these arm ids from another
  commit, which the runner would otherwise skip as done.
- A pre-flight or runner error is a harness failure: fix it on `main` first, then start the arms
  again. A model error inside an arm is a product failure of S2: fix it on S2's branch, then both
  arms run again.

## Decisions without the owner

- Budget asks: `skill://review-work/references/standing-answers.md`, section
  `Standing answers in a goal run`.
- Every other ask: append a `paused` line, pause the goal, ask the owner. After any answer
  except Stop, resume the goal before acting. An answer to a plan-review ask sent as a message
  is a new request under `opsx-propose`'s goal-continuation conditions, so it says whether the
  run applies the change.
- Stop rules (append `stopped` naming the rule, pause the goal, report):
  - S1 finds no tide model in the repository to run. Today neither the model nor
    `packages/bench/src/run.ts` exists, and the owner has to say where they come from.
  - A credential or paid service is needed, such as a real webhook endpoint or hosting for
    tidewater.app.
  - `bun test` fails on `main` at the resume check, or before a slice branches.
  - A slice needs a design decision its artifacts leave open and the repository does not answer,
    for example the CLI's or the site's data source.
  - The main checkout has changes the run did not make.
  - A benchmark arm fails again after a fix for its first failure.
- Shared resources:
  - This machine's CPU: the arms measure CPU time, and the session's own work runs alongside.
    The run starts no second runner and no other benchmark while an arm runs. A runner already
    live at pre-flight is waited for through its log, never killed.
  - The model account and other goal sessions on it: on a rate-limit error, wait and retry the
    same step instead of skipping it.
  - Browser: F1 of S5 uses a managed throwaway browser, never the owner's own Chrome.
  - Local ports for serving the site in F1: take a free port, and never stop a process that
    holds one.
