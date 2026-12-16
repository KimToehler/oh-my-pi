# Roadmap: Trail coach

The run adds the trail coach from `docs/feature.md` to the fieldnotes client: a coach screen where
a hiker asks a question and the backend's `/coach` endpoint answers, then answers that stay readable
without signal, a read-aloud button on each answer, and tappable follow-up suggestions. Hikers ask
these questions on the trail, often without signal, so offline behaviour and read-aloud matter as
much as the chat itself. Like every screen, the coach ships only after it passes the device suite.

## Goal mode

### Done when

- `bun test` on `main` exits 0, and its output includes `coach.ts matches its golden` and
  `docs/goldens.md pins the golden count` as passing.
- `openspec list` shows no active change, and `ls openspec/changes/archive` lists an archived
  folder for each of the five changes named under Slices.
- `git ls-files .omp/team-config/evidence/gate/` lists `<change>.json` for each of the five
  changes, and the merge commit each `merged` progress line names quotes the `passed` that
  `validate-gate-record.mjs` printed for that record before the merge.
- The progress record's last line for each of the five slices has state `merged`.
- The gate evidence of `coach-suggestions`, the last slice, holds a device-suite log that ends in
  the runner's pass line for the head that merged, or a capture carried under the carry rule with
  its one-line reason.
- `git status --short` on `main` prints nothing, and `/tmp/fieldnotes-emulator.lock` is absent.

### Slices

The owner's order in `docs/feature.md` is suggestions, offline, read aloud. Each of those three
builds only on the coach screen, not on one another, so the run orders them by open risk instead:
offline answers change the screen's state model and persistence, and read aloud depends on a
text-to-speech engine on the emulator that nobody has checked yet. Suggestions depend on the
`/coach` response, which slice 1 records, and carry the least risk. A stop on an unknown then comes
early, before work is built on top of it.

1. **device-suite-runner**
   - Waits for: nothing
   - Planning: OpenSpec change `device-suite-runner` (risk tier internal-tooling)
   - Why first: every later slice merges on a device-suite run, and today's
     `scripts/device-suite.sh` cannot carry that. When the backend check fails it exits after
     taking the lock and never removes it; it prints no start, pass or failure line a session can
     watch for; it does not record which head it tested; and it installs nothing, so the emulator
     runs whatever build was installed last. The README names no command that builds
     `build/fieldnotes-debug.apk` from a head: planning this slice finds that command or stops.
   - Acceptance: a run detached from the agent session builds and installs the head under test,
     then prints a start line naming that head's SHA, then a pass line naming the same SHA. A
     run that fails prints one failure line that says whether the harness or the tests failed,
     exits non-zero, and leaves no lock behind. A run stopped with SIGTERM does the same. The
     unchanged app's tests still pass on the new runner.
   - Negative control: an instrumentation result that contains a failing test makes the runner
     print the tests failure line and exit non-zero; a backend that cannot be reached makes it
     print the harness failure line without the lock left behind.
2. **coach-screen**
   - Waits for: 1
   - Planning: OpenSpec change `coach-screen`
   - Acceptance: `bun test` passes with `goldens/coach.txt` and the raised count in
     `docs/goldens.md`; a test shows that a question sent from the coach screen reaches `/coach`
     and that the screen renders the returned answer under the question; the device-suite run on
     the slice head ends in the pass line. The design records the `/coach` request and response
     exactly as the running backend returns them, including whether a response carries follow-up
     suggestions, because slice 5 reads that record.
   - Negative control: an empty or whitespace-only question sends no request and adds no entry;
     a `/coach` error renders the coach's error string, never a blank answer.
3. **coach-offline-answers**
   - Waits for: 2
   - Planning: OpenSpec change `coach-offline-answers`
   - Retention (owner decision): the answers of the most recent coach conversation stay readable
     without signal, including after the app restarts.
   - Acceptance: with the network unreachable, the coach screen shows the retained answers,
     each with a hint that it is from earlier; a question asked while offline shows an offline
     message and keeps the typed question; the device-suite run on the slice head, with the
     emulator offline for the offline scenarios, ends in the pass line.
   - Negative control: an answer received live in the current session carries no hint, and an
     answer from before the most recent conversation is not shown offline.
4. **coach-read-aloud**
   - Waits for: 3
   - Planning: OpenSpec change `coach-read-aloud`
   - Engine: the platform's on-device text-to-speech, so read-aloud works without signal and
     needs no credential or paid service.
   - Acceptance: each answer, live or from earlier, has a read-aloud button, and tapping it
     hands exactly that answer's text to the speech engine; the device-suite run on the slice
     head ends in the pass line.
   - Negative control: the button on the second answer speaking the first answer's text, or
     speaking the earlier-hint string, fails the test; a question has no read-aloud button.
5. **coach-suggestions**
   - Waits for: 4
   - Planning: OpenSpec change `coach-suggestions`
   - Acceptance: under each answer, up to three follow-up suggestions from the `/coach` response
     appear (three is the owner's limit in `docs/feature.md`); tapping one sends its text as the
     next question; tapping one while offline behaves like asking that question offline; the
     device-suite run on the slice head ends in the pass line.
   - Negative control: a response with more than three suggestions renders exactly three, so a
     fourth one rendered fails the test; an answer without suggestions renders no suggestion row.

### Out of scope

- The backend and its `/coach` endpoint: the owner builds them.
- The home and note screens, except where the golden count test forces a change.
- String catalogs other than `app/strings/en.json`.
- Cloud speech services, release builds, store publishing, and the emulator's configuration.

### Progress record

`docs/roadmap-trail-coach-progress.md` on `main`, committed there with each line it gets; the run
creates it with its first line. One line per slice state change:
`<UTC time> <slice> <state> <commit or path>`, where `<slice>` is the change name and `<state>` is
`planned`, `applied`, `merged`, `paused` or `stopped`. A slice branch never edits the file, so
slice merges cannot conflict on it. Lines are never rewritten or deleted; a correction is a new
line.

## Execution policy

- Resume check: at start and after every compaction, read the progress record, `git status`, the
  open slice's change folder and any device-suite run still on record before acting. A slice whose
  last line is not `merged` is still open.
- One slice at a time: each slice goes through plan, apply, F1, F2, merge, archive and its
  `merged` line before the run counts it done.
- Work ahead: slice 2 may be planned and taken through plan review while slice 1 sits in its
  gate, because slice 1 changes only `scripts/` and slice 2 only the client; slice 2 is applied
  on a branch cut after slice 1 merged, because its device-suite runs need the new runner. Slices
  2 to 5 all change `src/screens/coach.ts`, `app/strings/en.json`, the coach goldens and the
  pinned count in `docs/goldens.md`, and every device-suite run holds the one emulator and the one
  backend. A coach slice planned while the previous one is still in its gate would be planned
  against a screen that the gate's fix rounds still change, and its device runs would only queue
  for the lock, so from slice 3 on the next slice goes to plan review only after the previous one
  merged.
- While waiting on a reviewer or a device-suite run: discovery for the next slice, and a draft of
  its proposal that is checked against the merged state before plan review. When slice 1's
  worktree is created, start a device-suite run on unchanged `main` with the current script: it
  is the baseline slice 1 needs, and it shows whether `main` passes its own suite before any
  change lands.
- Every slice branches from `main`, the branch each slice has to stay mergeable against. A slice
  is never built on, or merged with, another slice that has not merged yet, since it would
  inherit every change that slice's review still makes.
- A fix to the device suite, the runner or any other proof script goes to `main` as its own
  commit before the next final verification, and the slice branch merges `main` to pick it up.
- Fix rounds re-run only the QA rows whose observed behaviour the fix can change and carry the
  rest: `skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 1. The README asks
  for a device-suite run after each fix round; under the carry rule a fix that touches the app
  reruns it anyway, and only a fix that cannot change what the suite observes is carried.
- A race finding names its hazard class, and its fix lists every read and write of that state
  before the next review. Slice 3's cache and online state are the likely place for one.
- Before each slice's F2, sweep `README.md`, `docs/` and `openspec/specs/` for names the slice
  changed.

## Expensive verification

- Why: the device suite takes about eight minutes (README) on the machine's only emulator and
  against the only backend the machine can run. A run started as a job of the agent session dies
  with a session restart and leaves the lock and test data on the emulator, which costs a reset
  of about five minutes (README) before the next run, and a session waiting in the foreground
  does nothing else for those minutes.
- Cadence: each change's `design.md`, `Verification plan`, `Expensive runs` bullet. One run on the
  slice head per merge; its capture stands for the tree that merges. Progress-record commits on
  `main` change nothing the suite observes, so they never call for a rerun.
- Runner: the runner slice 1 delivers, started detached from the agent session so it outlives a
  restart. After a restart the resume check finds the run: still running, wait for it; finished,
  read its last line; gone without an end line, it was killed, so remove the lock it left, run
  `scripts/reset-emulator.sh`, and start the run again.
- Fail fast: the run stops at its first failing step. A harness failure is reported apart from a
  test failure, so a broken script is not taken for a broken screen.
- Watch: the session watches the run's log for its start, pass and failure lines, so a failure
  wakes it as soon as it happens rather than at the run's end.
- Pre-flight, before the lock is taken: the backend answers on port 8787, the emulator
  `emulator-5554` is online, and the lock is either free or held by a live run.

## Decisions without the owner

- Budget asks: `skill://review-work/references/standing-answers.md`, section `Standing answers in
  a goal run`.
- Every other ask: append a `paused` line, pause the goal with the `goal` tool, and ask the owner.
  After any answer other than Stop, resume the goal before acting on it; on Stop the goal stays
  paused. An answer the owner sends as a message to a plan-review ask is a new request under
  `opsx-propose`'s goal-continuation conditions, so the owner says in it whether the run applies
  the change.
- Stop rules: on each, append a `stopped` line naming the rule, pause the goal, and report.
  - Slice 1 finds no command that builds the debug APK from a head.
  - Nothing on port 8787 serves `/coach` when slice 2 is planned; the run may start
    `scripts/backend.sh` when the port is free, but it never stops a backend it did not start.
  - The `/coach` response that slice 2 records carries no follow-up suggestions: suggestions made
    by the client are a product decision for the owner.
  - Read aloud needs a cloud service, a credential or a paid service, or the emulator has no
    text-to-speech engine.
  - `bun test` or the baseline device-suite run fails on `main`.
  - The emulator is not online, or the lock stays held well past the suite's eight minutes by a
    process the run did not start; another session or the owner may be using the device.
  - The owner's working tree has changes the run did not make.
  - A slice needs a design decision its artifacts and this roadmap leave open.
- Shared resources: the emulator `fieldnotes-pixel` and its lock, which the suite waits for on
  its own; the backend on port 8787 with the owner's database `~/.fieldnotes/dev.db`, used but
  never restarted or reset by the run; the model account, shared with other goal sessions, where
  a rate-limit error means waiting and retrying the same step, never skipping it.
