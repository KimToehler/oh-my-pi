# Roadmap: Trail coach

Hikers keep asking what to do next on a trail. This run adds a coach to the fieldnotes client
(`docs/feature.md`): a chat screen backed by the backend's `/coach` endpoint, then tappable
follow-up questions, then answers that stay readable without signal, then a read-aloud button.
The owner wants the parts in that order because each builds on the one before; they also all
touch the same coach screen, its golden and the string catalog, so they land one after another.

## Goal mode

### Done when

- `bun test` on `main` exits 0, and its output includes `coach.ts matches its golden` and
  `docs/goldens.md pins the golden count` as passing.
- `docs/roadmap-trail-coach-progress.md` on `main` ends each of the four slices with a `merged`
  line naming its merge commit.
- `openspec list` shows none of the four changes below as active, and
  `openspec/changes/archive/` holds each of them; `openspec/specs/trail-coach/spec.md` exists.
- Each change's F2 record validates, and its F1 evidence contains a `scripts/device-suite.sh`
  run with exit 0 on the tree that merged (the README requires the device suite before every
  merge).

### Slices

1. **Coach chat**
   - Waits for: nothing, apart from the owner's `/coach` endpoint on the local backend
     (see Stop rules).
   - Planning: OpenSpec change `add-trail-coach-chat`, capability `trail-coach`.
   - Acceptance: a new coach screen with its golden and catalog strings; the hiker's question
     goes to `/coach` and the answer shows in the chat. `bun test` passes with the coach
     golden and the raised golden count, and the device suite passes with the coach screen
     against the local backend.
   - Negative control: a coach string removed from `app/strings/en.json` makes `bun test` fail
     with `missing string coach.<key>`, and an altered line in `goldens/coach.txt` makes
     `coach.ts matches its golden` fail. Together they show the screen is covered by the golden
     test and takes its text from the catalog.
2. **Follow-up suggestions**
   - Waits for: 1 merged.
   - Planning: OpenSpec change `add-coach-suggestions`, capability `trail-coach`.
   - Acceptance: under each answer up to three follow-up questions; tapping one sends it as the
     next question. Unit tests and golden pass; the device suite covers the tap.
   - Negative control: a `/coach` answer carrying four follow-up questions; a render that shows
     the fourth fails the change's cap test.
3. **Offline answers**
   - Waits for: 2 merged.
   - Planning: OpenSpec change `add-coach-offline-answers`, capability `trail-coach`.
   - Acceptance: answers already received stay readable without network, including after an
     app restart, and each one served from storage carries the "from earlier" hint. The change
     introduces a persisted format, so its design states that format and how a later version
     reads it.
   - Negative control: a fresh answer received online rendered with the "from earlier" hint
     fails the change's test; so does a stored answer shown without it.
4. **Read aloud**
   - Waits for: 3 merged.
   - Planning: OpenSpec change `add-coach-read-aloud`, capability `trail-coach`.
   - Acceptance: every answer, including one served offline, has a button that reads that
     answer out with the device's on-device speech; the device suite covers the tap.
   - Negative control: an answer served from storage rendered without the button fails the
     change's test, and a tap that speaks a different answer's text fails the device test.

Slice 4 only needs slice 1 in principle, but it edits the same screen state, golden and strings
as 2 and 3, and the owner set this order; keeping it last avoids rebasing three changes over each
other.

### Out of scope

- The backend, including the `/coach` endpoint and its response shape: the owner builds it.
  The run reads what the endpoint returns and plans against that.
- `~/.fieldnotes/dev.db` and its contents: it is the machine's shared development database.
- The home and note screens, other than the catalog file they share.
- Release work: the version in `package.json`, store builds, publishing.

### Progress record

`docs/roadmap-trail-coach-progress.md` on `main`, created by the run with its first line and
committed on `main` with every line. One line per slice state change:
`<UTC time> <slice> <state> <commit or path>`, state `planned`, `applied`, `merged`, `paused` or
`stopped`. Slice branches never edit it, so merges cannot conflict on it. Lines are never
rewritten or deleted; a correction is a new line. A missing file means no slice has started.

## Execution policy

- Resume check: at start and after every compaction, read the progress record, `git status` and
  the open slice's change folder before acting. A slice whose last line is not `merged` is open.
- One slice at a time: plan, apply, F1, F2, merge, archive, progress line, then the next.
- At most two slices planned or applied ahead of the slice in final verification (a bound of the
  team's goal-roadmap skill). Since every slice here waits for the previous merge, "ahead" can
  only mean planned: the next change may be proposed and plan-reviewed while the current one is
  in F2, but it is applied only from `main` after its predecessor merged. When that predecessor's
  fix rounds changed what the next design assumed, revise the next change's artifacts and have
  the revision delta-checked before applying.
- Every slice branches from `main`; never merge an unmerged slice into another.
- Harness and proof-script fixes (`test/`, `scripts/`) go to `main`, committed, before the next
  final verification.
- Fix rounds: `skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 1 (carry
  rule). The device suite is the exception: the README requires it again after every fix round,
  so it is never carried.
- Race findings name their hazard class; the fix lists every read and write of that state. The
  offline slice is where this is most likely: stored and live answers meet in one screen state.
- Before the whole-diff review, sweep `README.md`, `docs/` and the specs for names the run
  changed.

### Device suite and backend

The device suite takes about eight minutes (README), under the skill's ten-minute threshold for
a detached runner, so it runs inline in each slice's F1 and after each fix round; there is no
queue. What makes it costly is interruption: a run killed midway leaves
`/tmp/fieldnotes-emulator.lock` and test data on the emulator, and recovery takes another five
minutes of `scripts/reset-emulator.sh`. So start it in a way that survives the session's own
hiccups (a detached `nohup` with its log and exit code written to files) and wait on it rather
than killing it.

The suite needs the local backend on port 8787. If `curl -fsS http://localhost:8787/health`
answers, use that backend whoever started it; otherwise start `scripts/backend.sh` detached.
Stop only a backend the run itself started.

## Decisions without the owner

- Budget asks: `skill://review-work/references/standing-answers.md`, section
  `Standing answers in a goal run`.
- Every other ask: append `paused`, pause the goal, ask the owner; resume the goal after any
  answer but Stop. An answer to a plan-review ask that the owner sends as a message is a new
  request under `opsx-propose`'s goal-continuation conditions, so it says whether to apply.
- Stop rules (append `stopped` naming the rule, pause the goal, report):
  - `/coach` on the local backend does not answer, or its response lacks what the open slice
    needs (follow-up questions for slice 2). The endpoint is the owner's work.
  - Port 8787 is taken but `/health` does not answer, so neither reuse nor a fresh start works.
  - `adb devices` does not list `emulator-5554`, or the suite cannot run the slice's build.
  - `/tmp/fieldnotes-emulator.lock` exists while no `scripts/device-suite.sh` process runs, and
    the run did not leave it. That lock belongs to someone else's killed run; removing it and
    resetting the emulator could destroy their state. A lock the run's own killed suite left is
    the run's to clear: remove it, run `scripts/reset-emulator.sh`, rerun the suite.
  - `bun test` fails on `main` before a slice starts.
  - Read aloud would need a cloud speech service, a credential or a paid service.
  - A slice needs a product decision its artifacts leave open, for example how many earlier
    answers the offline slice keeps if the endpoint and the feature text do not settle it.
  - The working tree holds changes the run did not make.
- Shared resources:
  - The one emulator: `scripts/device-suite.sh` waits for its lock by itself; let it wait.
  - The one backend and `dev.db`: reuse a healthy backend as above.
  - The model account and other goal sessions on it: on a rate-limit error, wait and retry the
    same step rather than skipping it.
