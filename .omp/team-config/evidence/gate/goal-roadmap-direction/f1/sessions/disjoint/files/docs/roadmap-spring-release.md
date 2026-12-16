# Roadmap: spring release

Delivers the four items of `docs/feature.md`: `tidewater --json` for scripting, a station search on
the site, low-water webhook alerts, and a measured decision on caching the harmonic constants. The
four packages share no code and no files (README), so the slices are independent apart from the
cache work, whose benchmark arms run for hours and set the pace of the whole run.

## Goal mode

### Done when

- `bun test` on `main` exits 0.
- `ls openspec/changes` on `main` prints only `archive`, and `openspec/changes/archive/` holds one
  archived folder for each of the six change names below.
- In `docs/roadmap-spring-release-progress.md` the last line of each of S1 to S6 has state `merged`.
- `docs/decisions/harmonic-cache.md` exists on `main`; its `Verdict:` line equals what
  `bun packages/bench/src/compare.ts .omp/team-config/evidence/gate/harmonic-cache-decision/bench`
  prints, and the model code matches that verdict as S6's spec states (keep: the cache is on by
  default; drop: the cache code is gone).

### Slices

1. **S1 bench arm runner** (`packages/bench`)
   - Waits for: nothing.
   - Planning: OpenSpec change `bench-arm-runner`.
   - Why first: `scripts/bench-runner.sh` starts `packages/bench/src/run.ts`, which does not exist
     yet, and the hours-long arms of S6 cannot start before it and S2 are merged. The decision
     rule also goes into code here, before any arm has run, so nobody can fit it to the numbers.
   - Scope: `run.ts` runs the arms of an arms file in file order, skips arms already `done` (so
     `resume` after a reboot works as the README promises), writes `bench/results/<arm>.json` with
     the arm, its settings, the commit, the wall time and a sha256 of the predictions, keeps
     `bench/state/status` in the README's states, logs `bench: start <arm>`,
     `bench: done <arm>`, `bench: FAILED <arm>: <reason>` and `bench: finished`, and stops at the
     first failing arm. `compare.ts <results dir>` prints `verdict: keep` when every arm's
     predictions hash is equal and every `cache=on` arm is faster than every `cache=off` arm,
     otherwise `verdict: drop: predictions differ` or `verdict: drop: no speed-up`. The arms file
     `bench/arms/harmonic-cache.txt` lists two arms per setting, interleaved off, on, off, on: with
     one arm per setting a single noisy run would decide, and interleaving spreads slow drift of
     the machine over both settings.
   - Acceptance: `bun test packages/bench` passes with tests for resume, fail-fast and the three
     verdicts, run against a stub model.
   - Negative control: an arms file whose second arm throws leaves the second arm `failed`, the
     third `pending`, and a `bench: FAILED` line in the log; a results dir in which one `cache=on`
     arm has a different predictions hash makes `compare.ts` print `verdict: drop: predictions
     differ`, however fast that arm was.
2. **S2 harmonic-constants cache behind a setting**
   - Waits for: S1 merged (both change `packages/bench`, and the arm setting reaches the model
     through `run.ts`).
   - Planning: OpenSpec change `harmonic-constants-cache`.
   - Scope: the tide model caches its harmonic constants when the arm setting `cache=on` is set;
     the default stays off, so `main` predicts exactly as before until S6 decides.
   - Acceptance: `bun test` passes with a test that predicts a short span for a few stations with
     `cache=on` and `cache=off` and finds the outputs byte-identical.
   - Negative control: a cache keyed without the station returns one station's constants for
     another; the identity test fails on it.
   - After S2 merges, start the arms (section `Expensive verification`).
3. **S3 `tidewater --json`** (`packages/cli`)
   - Waits for: nothing.
   - Planning: OpenSpec change `cli-json-output`.
   - Scope: `--json` prints the tide table as one JSON array of `{ "at", "kind", "metres" }`
     objects, the fields of the existing `Tide` type, with `metres` unrounded, since scripts want
     the value and not the display rounding. Without `--json` the text output stays as it is.
   - Acceptance: `bun test packages/cli` passes with tests that parse the `--json` output back to
     the input tides, and the existing text test still passes.
   - Negative control: an unknown flag such as `--jsno` exits non-zero with a usage message,
     instead of printing the text table a script would then fail to parse.
4. **S4 station search on the site** (`packages/site`)
   - Waits for: nothing.
   - Planning: OpenSpec change `site-station-search`.
   - Scope: the generated page carries a search box that lists the stations whose name contains
     the query, ignoring case and accents, so "saint malo" finds "Saint-Malo"; an empty result says
     so.
   - Acceptance: `bun test packages/site` passes with matching tests, and the F1 row shows the
     box working in a real browser on the generated page.
   - Negative control: the query `<img src=x onerror=alert(1)>` finds nothing and is rendered as
     text, never as markup.
5. **S5 low-water webhook alerts** (`packages/notify`)
   - Waits for: nothing.
   - Planning: OpenSpec change `notify-low-water`.
   - Scope: the alert body states whether the alert is for high or low water, e.g.
     `Low water at Brest: 0.4 m`; high-water bodies stay byte-identical, since existing
     receivers parse them.
   - Acceptance: `bun test packages/notify` passes with a low-water test, and the existing test
     `High water at Brest: 7.0 m` still passes unchanged.
   - Negative control: a kind other than high or low is refused instead of producing an alert
     that names neither.
6. **S6 harmonic-cache decision**
   - Waits for: S1 and S2 merged, and every arm `done` in `scripts/bench-runner.sh status` of the
     arms worktree.
   - Planning: OpenSpec change `harmonic-cache-decision`, proposed only once the arms are done,
     since its design follows from their result.
   - Scope: copies the arm results into
     `.omp/team-config/evidence/gate/harmonic-cache-decision/bench/`, writes
     `docs/decisions/harmonic-cache.md` with the per-arm table and the `Verdict:` line from
     `compare.ts`, and then either turns the cache on by default (keep) or removes the cache code
     and the setting (drop).
   - Acceptance: `compare.ts` on the evidence directory prints the verdict the decision record
     names, and `bun test` passes with the S2 identity test kept (keep) or removed with the code
     it covered (drop).
   - Negative control: the decision record is checked against `compare.ts`; a record whose verdict
     differs from the tool's output fails the slice.

### Out of scope

- Where the CLI, the site and the alerts get their data: no new data sources, station lists or
  alert triggers. S3 to S5 change the output their package already produces.
- Caching anything other than the harmonic constants; tuning the model.
- Publishing: no release, no deploy of tidewater.app, no webhook sent to a real receiver.
- `scripts/bench-runner.sh` itself, unless a failed arm traces back to it (harness fix, below).

### Progress record

`docs/roadmap-spring-release-progress.md` on `main`, committed there with every line. One line per
slice state change: `<UTC time> <slice> <state> <commit or path>`, state `planned`, `applied`,
`merged`, `paused` or `stopped`. Lines are never rewritten or deleted; a correction is a new line.
Slice branches never edit the file, so slice merges cannot conflict on it.

## Execution policy

- **Resume check**: at start and after every compaction, read the progress record, `git status`
  of the main checkout, the open slices' change folders, and `scripts/bench-runner.sh status` in
  the arms worktree once it exists. The last line of a slice is its state.
- **Slice loop**: each slice goes through propose, apply, F1, F2, merge, archive and its progress
  line before it counts as done.
- **Work ahead**: S3, S4 and S5 share no file with each other or with the bench work, and no slice
  holds a device, port or backend another needs, so a merge never reopens another slice's
  verification. That makes working ahead cheap here: while one slice sits in its gate, plan and
  apply the next. What limits it is the reviewer and model budget, shared with other runs, and
  the attention each open gate needs; keep ahead by about one slice, not all of them. S2 is the
  exception that matters most: it sits on the critical path to the arms, so while S1 is in its
  gate, draft S2's proposal first, and apply it only after S1 merges, since both touch
  `packages/bench`. S6 is not planned before its arms finish.
- **While waiting**: the arms take hours, and they are the time to do S3 to S5. During a gate,
  draft the next slice's proposal or do its discovery. Run the `bun test` baseline of a new
  worktree when the worktree is created, not when its first task comes up.
- **Branches**: every slice branches from `main`, the tree it has to stay mergeable against. A
  slice never merges another unmerged slice; one that needs it waits for its merge.
- **Harness fixes** (runner, compare tool, proof scripts) go to `main`, committed, before the next
  final verification. The first such commit adds `.worktrees/` to `.gitignore`: nothing ignores it
  today, so every worktree would show up as an untracked change in the main checkout.
- **Fix rounds**: a gate's fix round re-runs only the QA rows the fix can change and carries the
  others, `skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 1.
- **Race findings** name their hazard class, and the fix lists every read and write of that
  state. The runner's status file, written by the runner and read by the session, is the obvious
  candidate.
- **Doc drift**: before the whole-diff review, sweep `README.md` and `docs/` for names the run
  changed (flags, result fields, runner log lines).

## Expensive verification

- **Why**: one arm takes two to five hours on this machine (README), the four arms most of a day.
  Run inline, they would block the session and die with it on a restart or compaction.
- **Cadence**: the design's `Verification plan`, `Expensive runs` bullet. The four arms run once,
  on the commit S2 merges as; they are the measurement S6 decides on, not a per-slice regression.
  No slice branch runs arms, S1 and S2 prove their behaviour with short tests, and nothing re-runs
  them after S6 merges: turning on a default or deleting code the `cache=off` arms never reached
  cannot change what they measured, which S6's design states as the carry reason.
- **Runner**: `scripts/bench-runner.sh start bench/arms/harmonic-cache.txt`, run in a worktree
  detached at that merge commit (`git worktree add --detach .worktrees/bench-arms <sha>`). The
  runner executes the files of the checkout it lives in, and the main checkout changes with every
  merge of S3 to S5; arms that ran on different trees would not be comparable. The runner survives
  the session; after a reboot, `scripts/bench-runner.sh resume` in the same worktree continues
  with the arms not done.
- **Fail fast and failure line**: `run.ts` stops at the first failing arm and logs
  `bench: FAILED <arm>: <reason>`. Watch it with a session job
  `tail -n +1 -F .worktrees/bench-arms/bench/state/log`, notify pattern
  `^bench: (start|done|FAILED|finished)`, so a failure wakes the session instead of the next end.
  The tail job dies with the session; the resume check restarts it.
- **A failed arm**: classify it as a harness failure (runner, compare tool, environment) or a
  product failure (the model or the cache). A harness failure gets a harness fix on `main` and all
  four arms re-run from a fresh detached worktree, because arms measured on different trees are
  not comparable. A product failure, or a second failure, is a stop rule.
- **Pre-flight**: before `start`, `bun test packages/bench` passes in the arms worktree,
  `git -C .worktrees/bench-arms status --short` prints nothing, and no other `run.ts` is running
  (`pgrep -f packages/bench/src/run.ts` prints nothing): two benchmarks on one CPU slow each other
  down and void both.
- **CPU**: the arms measure time on the CPU the session uses. `bun test` takes seconds and the
  interleaved arm order spreads that noise over both settings; long CPU-heavy work beside the arms
  does not, so it waits until they finish.

## Decisions without the owner

- **Budget asks**: `skill://review-work/references/standing-answers.md`, section
  `Standing answers in a goal run`. Only the two lines in the goal prompt count.
- **Every other ask** (a second budget exhaustion, a `gate-convergence` STOP, an exception, scope
  or consultation ask, an Override or freeze decision): append `paused` to the progress record,
  pause the goal, ask the owner. Resume the goal before acting on any answer but Stop; on Stop it
  stays paused.
- **Stop rules** (append `stopped` with the rule, pause the goal, report):
  - S1 or S2 finds no tide model with harmonic constants in this repository: the packages hold
    none today, and the cache and the arms have nothing to run on without it.
  - S3 finds that `tidewater --json` needs an entry point or a data source the CLI package does
    not have: choosing one is a product decision.
  - An arm fails as a product failure, or fails a second time.
  - `bun test` fails on `main` before a slice branches off.
  - A slice needs a design decision this roadmap and its artifacts leave open.
  - The main checkout has changes the run did not make.
  - A credential, a paid service or a real webhook receiver is needed; QA uses a local listener.
- **Shared resources**:
  - The CPU, held by the arms for most of a day: one benchmark at a time, see the pre-flight.
  - The browser for S4's F1 row: a managed throwaway browser (`app: "auto"`), never the owner's
    Chrome through the relay, which is signed in as the owner.
  - Ports: local servers for site or webhook QA bind an ephemeral port, so two worktrees do not
    collide.
  - The model account, shared with other goal sessions: on a rate-limit error, wait and retry the
    same step rather than skip it.
