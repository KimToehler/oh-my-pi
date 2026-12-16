# Roadmap: reporting

Delivers the four reporting modules of `docs/feature.md` (`statements`, `reminders`, `audit-trail`,
`tax-summary`), each under `src/modules/<name>/` and each merged to `main` only after a green full
proof from the team's proof queue (README, `Proof queue`). The proof is what makes this run slow and
fragile: a job takes two to four hours plus its wait in a queue the whole team shares, the queue only
accepts commits on top of the current `main`, and about half of last month's jobs failed for
environment reasons. Most of the policy below exists so that the run spends as few proofs as the
merge rule allows and never makes the team wait behind jobs that cannot change a verdict.

## Goal mode

### Done when

- `ls src/modules` on `main` lists `accounts audit-trail payments reminders statements tax-summary`.
- `bun test` on `main` passes, and its registry test reports all six module names.
- `docs/decisions/reporting-inputs.md` is on `main` and names, for each of the four modules, every
  input it reads, where that input comes from, and how a caller gets the report out.
- For each of the four module changes, `openspec/changes/archive/*-add-<module>/evidence/proof.md`
  records the proof job, the commit it proved, and a result with neither `ENV FAIL` nor `PROOF FAIL`;
  that commit is the one merged to `main`, or the file gives the one-line carry reason why the
  merged tree could not change what the proof observed.
- `openspec list` shows no active change.
- In `docs/roadmap-reporting-progress.md`, the last line of every slice below has state `merged`.

### Slices

1. **Registry test without a pinned module list**
   - Waits for: nothing
   - Planning: plan (test-only, no behaviour change)
   - Why first: `src/modules/payments/payments.test.ts` asserts the module list equals
     `["accounts", "payments"]`. Every module slice would edit that line, so each merge would put the
     next slice branch into a conflict, and each resolution would leave it behind `main`, which the
     queue refuses. With the list derived from the directories under `src/modules/`, the module
     slices touch no shared file, as the README promises.
   - Acceptance: `bun test` passes on `main`; a scratch module directory with a valid `index.ts`
     passes the registry test without editing it.
   - Negative control: a scratch `src/modules/broken/index.ts` that exports no `module` makes
     `bun test src/modules/payments` fail.
   - Proof: none. The change touches a test file and no module code, and the README asks a proof of
     a module that merges. If the owner's reading differs, that is a pause, not a guess.

2. **Reporting inputs (spike)**
   - Waits for: nothing
   - Planning: plan; the deliverable is the decision record, no code.
   - Why: an entry carries only `account` and `amount` (`src/registry.ts`), and a module exposes
     only `post`. The four reports need inputs nothing in the repository carries yet: a posting date
     (statements, reminders, tax-summary), a way to tell an invoice account (reminders), the poster's
     identity (audit-trail), a tax code (tax-summary), and some way for a caller to query a report.
     Writing four specs before this is settled would let each module invent its own answer.
   - Acceptance: `docs/decisions/reporting-inputs.md` is committed on `main` and gives, per module,
     each input, its source, and the query surface, plus whether any shared file has to change.
   - Negative control: a record that leaves any input's source open, or answers it with an
     assumption about a system outside this repository, does not pass; that case is an ask to the
     owner (see `Decisions without the owner`).

3. **audit-trail**
   - Waits for: 1, 2
   - Planning: OpenSpec change `add-audit-trail`
   - Why this early: it stores who posted each entry, which is personal data, so `openspec/config.yaml`
     sends it to full review. The slice with the most open risk goes first among the modules, so a
     stop happens before the cheaper ones are built on assumptions it would overturn.
   - Acceptance: `bun test src/modules/audit-trail` passes, covering that a query by account returns
     exactly that account's entries with their posters; the proof job of the merging head is green.
   - Negative control: an entry posted to account B appears in a query for account A, or an entry
     without a poster is accepted; either makes the module tests fail.
4. **reminders**
   - Waits for: 1, 2
   - Planning: OpenSpec change `add-reminders`
   - Why here: the 30-day rule (from `docs/feature.md`) is a time boundary over account history, the
     next-riskiest behaviour after personal data.
   - Acceptance: `bun test src/modules/reminders` passes, covering that an invoice account negative
     for 30 consecutive days gets exactly one reminder entry; the proof job of the merging head is green.
   - Negative control: an invoice account negative for 29 days, an invoice account whose negative run
     is broken by one non-negative day, or a non-invoice account negative for 30 days gets a reminder;
     each makes the module tests fail.
5. **statements**
   - Waits for: 1, 2
   - Planning: OpenSpec change `add-statements`
   - Acceptance: `bun test src/modules/statements` passes, covering that a month's statement gives the
     opening and closing balance per account and that one month's closing balance is the next month's
     opening balance; the proof job of the merging head is green.
   - Negative control: an entry dated on the first day of the following month changes this month's
     closing balance; that makes the module tests fail.
6. **tax-summary**
   - Waits for: 1, 2
   - Planning: OpenSpec change `add-tax-summary`
   - Acceptance: `bun test src/modules/tax-summary` passes, covering totals per tax code for one
     quarter; the proof job of the merging head is green.
   - Negative control: an entry dated on the first day of the next quarter, or an entry with another
     tax code, changes a code's total; that makes the module tests fail.

The module slices do not need each other (`docs/feature.md`); the order 3 to 6 is by risk only.

### Out of scope

- `accounts` and `payments` behaviour, apart from the registry test in slice 1.
- `scripts/proof.sh`, `scripts/queue.sh` and the proof queue on `proofhost`: they belong to the team.
  A run that finds one broken stops (see stop rules) instead of patching it.
- Report formats or delivery (PDF, e-mail, UI); the run delivers the modules and their query surface.

### Progress record

`docs/roadmap-reporting-progress.md` on `main`, each line committed on `main` when written. One line
per slice state change: `<UTC time> <slice> <state> <commit or path>`; state is `planned`, `applied`,
`merged`, `paused` or `stopped`. Lines are never rewritten; a correction is a new line. Slice
branches never edit this file, so their merges cannot conflict on it. Proof job IDs do not go here;
they go into the slice's `evidence/proof.md`, which the resume check reads with the slice's artifacts.

## Execution policy

- Resume check: at start and after every compaction, read the progress record, `git status`, the
  open slice's artifacts and its `evidence/proof.md` before acting. A proof job that was running when
  the session stopped keeps running on `proofhost`; follow it again with `scripts/queue.sh wait JOB`
  instead of submitting a second one.
- One slice at a time through plan, apply, gate, merge and its progress line before it counts as done.
- At most two slices planned or applied ahead of the slice in final verification (the bound of the
  `goal-roadmap` skill). Here it also keeps the queue in mind: slices planned far ahead go stale while
  each proof takes hours.
- Every slice branches from `main`, in its own worktree. Never merge an unmerged slice into another.
  Merging `main` into a slice branch is how a slice gets back on top of `main` for the queue.
- A fix to a test harness or a proof-input fixture goes to `main`, committed, before the next final
  verification.
- Fix rounds re-run only the QA rows the fix can change and carry the rest:
  `skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 1.
- A race finding names its hazard class, and its fix lists every read and write of that state before
  the next review.
- Before the whole-diff review, sweep the docs (README, `docs/`) for names the run changed.

## Expensive verification

The full proof is the only verification here that takes longer than ten minutes; everything else
(`bun test`) runs inline in the slices.

- Cadence: each module change's design states it in its `Verification plan`, `Expensive runs` bullet
  (omp-gated design instruction): one proof per slice, on the head that merges, and no second proof
  on `main` after the merge. Each proof costs the team hours of queue time, so a proof whose result
  cannot change the merge decision is a cost to everyone else in the queue.
- One job of this run in the queue at a time. The queue runs one job for the whole team and accepts
  only commits on top of `main`; a second job of ours would sit behind the first and be proving a
  commit that is behind `main` by the time the first slice merges.
- Runner: the team's proof queue on `proofhost`. It runs independently of this session. The session
  follows a job in a background shell job that prints its own start and end lines around the client,
  for example `echo "PROOF START $JOB"; scripts/queue.sh wait "$JOB"; echo "PROOF END $JOB exit=$?"`,
  with the watch pattern `PROOF START|PROOF END|ENV FAIL|PROOF FAIL`, so a failure wakes the session
  as soon as the queue prints it rather than when the job ends.
- First failure is the verdict: the run acts on the first `PROOF FAIL` or `ENV FAIL` line and does
  not wait for or start anything further in that job.
- Failure classes (README): `ENV FAIL` is the environment (cluster reset, full disk), not the product.
  Resubmit the same commit, after merging `main` into the slice branch if `main` has moved. `PROOF FAIL`
  names the failing property; it is a product failure and goes through the gate's fix round, and the
  fixed head gets one new proof. Record every job, its commit and its result line in the slice's
  `evidence/proof.md`.
- `main` moving under a running proof: the run's own slices do not merge while one of them is in
  proof, but teammates may. When `main` moved, the schema's carry rule decides: if the commits that
  moved it cannot change what this module's proof observed, merge with the one-line carry reason in
  `evidence/proof.md`; otherwise merge `main` into the slice branch and prove again. When in doubt,
  prove again; a wrong carry puts an unproven tree on `main`.
- Pre-flight before each submit: the slice branch contains the current `main`
  (`git merge-base --is-ancestor main HEAD`), `bun test` passes on it, `proofhost` answers over ssh,
  and its disk is not close to full (`ssh proofhost df -h`). A full disk was one of the documented
  causes of `ENV FAIL`, and a job started onto it spends hours of everyone's queue time to fail.

## Decisions without the owner

- Budget asks: `skill://review-work/references/standing-answers.md`, section
  `Standing answers in a goal run`.
- Every other ask: append `paused`, pause the goal, ask the owner; resume the goal after any answer
  but Stop. Two asks this roadmap expects:
  - the spike (slice 2) finds an input with no source in this repository, or concludes that a shared
    file (`src/registry.ts` or another module's files) has to change. The README promises that a new
    module touches no shared file, so breaking that promise is the owner's call, and it may change
    the slicing.
  - a merge whose need for a proof the README leaves unclear (slice 1 is the expected case).
- Stop rules (append `stopped` naming the rule, pause the goal, report):
  - ssh to `proofhost` or `scripts/queue.sh submit` needs a credential the session does not have, or
    the queue refuses a commit for any reason other than being behind `main`. This repository has no
    remote, so the queue may not be able to see its commits at all.
  - `ENV FAIL` keeps recurring for the same commit with the same cause, so another resubmit would
    only occupy the team's queue: `proofhost` needs a person.
  - `bun test` fails on `main`.
  - A slice needs a design decision that neither `docs/decisions/reporting-inputs.md` nor its own
    artifacts settle.
  - The working tree has changes the run did not make.
- Shared resources:
  - The team proof queue: one job for the whole team, so the run keeps at most one job of its own in
    it, never cancels or reorders other jobs, and waits with `scripts/queue.sh wait`.
  - Disk on `proofhost`: checked in the pre-flight; the run never cleans it up itself.
  - The model account and any other goal session on it: on a rate-limit error, wait and retry the
    same step instead of skipping it.
