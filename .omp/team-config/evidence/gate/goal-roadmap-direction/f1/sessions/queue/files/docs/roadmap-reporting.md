# Roadmap: Reporting

Delivers the four reporting modules of `docs/feature.md` (statements, reminders, audit-trail,
tax-summary) so customers get reports out of their ledgers. The run is shaped by two facts of this
repository more than by the modules themselves:

- Every entry today carries only `account` and `amount` (`src/registry.ts`). Statements, reminders
  and tax-summary need a booking date, audit-trail needs the poster, tax-summary a tax code. The
  modules do not need each other, but all of them need these fields, so the first slice adds them
  to the entry contract once and the others wait for it.
- Every module merges only with a green full proof, and proofs pass through one queue the whole
  team shares (README, `Proof queue`): one job at a time, two to four hours per job plus the wait
  behind other jobs, only commits on top of the current `main`, and about half of last month's jobs
  failed for environment reasons. Proof time, not coding time, decides how long the run takes, and
  each needless job delays the rest of the team.

## Owner decisions

The slices' specs rest on these. Each is a proposal until the owner confirms or corrects it here,
because they decide what customers see and what clients must send, which the run cannot find out
from the repository. Status: proposed.

- **D1 Entry fields.** The entry contract gains three optional fields: `date` (booking date,
  `YYYY-MM-DD`, UTC calendar), `postedBy` (who posted it) and `taxCode`. Entries without them stay
  accepted, so existing clients and the recorded production journal the proof replays post as
  before. A field that is present but malformed is refused by the module that reads it.
- **D2 Report surface.** Each new module exports its report as a function over the ledger's entries
  in journal order, next to its `module` in `index.ts`. No storage, no endpoint, no change to the
  `Module` type.
- **D3 Missing fields.** An entry that lacks a field a report needs appears in that report under an
  explicit bucket (`undated`, tax code `none`, poster `unknown`) and is never dropped silently.
- **D4 Reminders.** An invoice account is an account whose name starts with `invoice:`. A reminder
  is a row the reminders report returns for a given day, one per invoice account whose end-of-day
  balance (by booking date) was below zero on each of the 30 days up to that day; it is not a
  ledger posting.
- **D5 Periods.** Statements cover a calendar month, tax-summary a calendar quarter (Q1 is January
  to March), both by booking date in UTC. Opening balance is the sum of dated entries before the
  period, closing balance includes the period's last day.
- **D6 Proof scope of slice 1.** Slice 1 edits `src/modules/payments/payments.test.ts` (see slice 1),
  so payments gets a full proof as well as statements. If the team does not require a proof for a
  test-only change in a module, the owner says so here and slice 1 submits only `statements`.

## Goal mode

### Done when

- On `main`, `bun test` exits 0 and prints `0 fail`.
- On `main`,
  `bun -e 'const { loadModules } = await import("./src/registry.ts"); console.log((await loadModules()).map(m => m.name).join(","))'`
  prints `accounts,audit-trail,payments,reminders,statements,tax-summary`.
- On `main`, `openspec list --specs` lists `ledger-entry`, `statements`, `reminders`,
  `audit-trail` and `tax-summary`, and `openspec/changes/` holds no active change of this roadmap
  (all four are under `openspec/changes/archive/`).
- For each change `add-statements`, `add-reminders`, `add-audit-trail` and `add-tax-summary`, the
  gate record `.omp/team-config/evidence/gate/<change>.json` is tracked on `main`, and
  `node ~/.omp/agent/skills/review-work/scripts/validate-gate-record.mjs --plan openspec/changes/<change> --record .omp/team-config/evidence/gate/<change>.json`
  exited 0 on the slice head before its merge.
- For each proved module, `.omp/team-config/evidence/gate/<change>/proof-<module>.log` is tracked on
  `main`, starts with `proof-wait start job=<id> commit=<sha> module=<module>`, ends with
  `proof-wait end job=<id> exit=0`, contains neither `ENV FAIL` nor `PROOF FAIL`, and
  `git diff --quiet <sha> <merge commit> -- src scripts package.json` exits 0 (the proof saw the
  code that merged).
- `.omp/team-config/evidence/gate/reporting-roadmap/integration-review-report.md` starts with
  `INTEGRATION-REVIEW-REPORT-v1`, covers the range from the commit before slice 1's merge to `main`,
  and ends with the bare line `PASS`.
- In `docs/roadmap-reporting-progress.md` the last line of each slice 1 to 4 has state `merged`.

### Slices

1. **Entry contract and statements**
   - Waits for: nothing.
   - Planning: OpenSpec change `add-statements`, capabilities `ledger-entry` (new: the optional
     fields of D1) and `statements`. The contract is a wire/API change, so expect `risky` depth.
   - Also in this slice: the test `the registry finds every module` in
     `src/modules/payments/payments.test.ts` pins the module list, so today every new module would
     have to edit it, and the four module slices would all touch one file. This slice makes it
     compare against the module directories under `src/modules/` instead; after that a new module
     touches no shared file, as the README already claims.
   - Acceptance: `bun test` exits 0; the statement of `cash` for `2026-03` over entries dated
     2026-02-28 (+100), 2026-03-01 (-30), 2026-03-31 (+5) and 2026-04-01 (+7) shows opening 100 and
     closing 75; adding an empty module directory with an `index.ts` keeps the registry test green
     without editing it; green proofs of `statements` and (D6) `payments`.
   - Negative control: posting `{ account: "cash", amount: 5, date: "2026-13-01" }` returns a
     non-empty error list, while `{ account: "cash", amount: 5 }` still returns `[]` from every
     module (the old journal shape stays accepted).
2. **Reminders**
   - Waits for: 1 (needs `date` in the entry contract).
   - Planning: OpenSpec change `add-reminders`, capability `reminders`. It comes before the other
     two because its day-by-day balance window carries the most open semantics.
   - Acceptance: `bun test src/modules/reminders` exits 0; `invoice:42`, below zero at the end of
     each of the 30 days up to 2026-03-31, yields one reminder for 2026-03-31; green proof of
     `reminders`.
   - Negative control: the same account below zero on only 29 of those days yields no reminder,
     and `cash` below zero for 40 days yields none (not an invoice account).
3. **Audit trail**
   - Waits for: 1 (needs `postedBy`).
   - Planning: OpenSpec change `add-audit-trail`, capability `audit-trail`. Poster identity is
     personal data, so expect `risky` depth.
   - Acceptance: `bun test src/modules/audit-trail` exits 0; over entries posted by `alice` and
     `bob` to `cash` and `bank`, the query for `cash` returns exactly the `cash` entries in journal
     order with their poster, an entry without `postedBy` as `unknown`; green proof of
     `audit-trail`.
   - Negative control: posting with `postedBy: ""` returns a non-empty error list, and the query
     for `cash` returns no `bank` entry.
4. **Tax summary**
   - Waits for: 1 (needs `date` and `taxCode`).
   - Planning: OpenSpec change `add-tax-summary`, capability `tax-summary`.
   - Acceptance: `bun test src/modules/tax-summary` exits 0; the 2026-Q1 summary totals entries
     dated 2026-01-01 to 2026-03-31 per tax code, entries without a code under `none`, undated ones
     under `undated`; green proof of `tax-summary`.
   - Negative control: an entry dated 2026-04-01 does not count in 2026-Q1, and posting with
     `taxCode: ""` returns a non-empty error list.

### Out of scope

- Storing reports, serving them over HTTP or a CLI, sending reminders to anyone.
- Making the new entry fields mandatory, or backfilling them into the recorded production journal.
- Behaviour of `accounts` and `payments` beyond the registry test of slice 1.
- `scripts/proof.sh`, `scripts/queue.sh`, `ledgerd-prove`, proofhost and its journal: a defect
  there is reported to the owner, not fixed by the run.

### Progress record

`docs/roadmap-reporting-progress.md` on `main`, committed there with every line. One line per slice
state change: `<UTC time> <slice> <state> <commit or path>`, with state `planned`, `applied`,
`merged`, `paused` or `stopped`. Lines are not rewritten or deleted; a correction is a new line.
Slice branches do not edit this file, so slice merges cannot conflict on it. These line commits are
the only commits the run makes directly on `main` besides merges and archive commits.

## Execution policy

- **Resume check.** At start and after every compaction, read the progress record, `git status` in
  the main checkout, `git worktree list`, the open slice's change folder and the proof job log
  (below) before acting. The last line of each slice is its state; a slice whose last line is not
  `merged` is open. A job in the log without a result is followed again with `scripts/queue.sh
  status` and `wait`, not submitted again.
- **One slice at a time.** A slice counts as done after plan, apply, gate, merge, archive and its
  `merged` line.
- **Slice flow.** Each slice lives in its own worktree `.worktrees/<change>` on branch `<change>`,
  created from `main`; its change folder is planned and committed there, not on `main`, so planning
  the next slice does not move `main` under a proof that is waiting in the queue. Put
  `.worktrees/` into `.git/info/exclude` once, so the worktrees do not show as changes in the
  main checkout. Planning follows `/opsx-propose` and ends with an OKAY review; apply follows
  `/opsx-apply` in a later goal continuation. The order around the proof matters because the queue
  refuses commits behind `main`: write the `applied` line on `main` first, then merge `main` into
  the slice branch, run the pre-flight, and submit that head.
- **Work ahead: one slice.** The module slices touch disjoint files (their own `src/modules/<name>/`
  and change folder, once slice 1 has made the registry test list-free), so planning or applying
  the next slice while one waits on its proof costs no rework. Going further gains nothing: proofs
  run one at a time in the team queue and each needs a commit on top of `main`, so a second slice
  ahead would only wait in the same line while its plan goes stale and the reviewer budget is spent
  sooner. While slice 1 is in its proof, slice 2 can be planned but not applied, because it needs
  slice 1's entry fields. Its proof is submitted only after the slice before it has merged.
- **While waiting.** A proof holds the session for hours. Use that time for the next slice's
  discovery, proposal and plan review, and for its baseline: run `bun test` in the fresh worktree
  before the first edit, which is the baseline-pass run the Verification plan asks for preserved
  tests.
- **Branches.** Every slice branches from `main`, the branch it has to stay mergeable against and
  the one the queue proves against. A slice branch never takes in another unmerged slice; a slice
  that needs one waits until it has merged. Merging `main` into a slice branch is how it catches up.
- **Harness fixes first.** A fix to a test harness a slice relies on (a `bun test` helper, the
  registry test) goes to `main`, committed, before the next final verification. Proof scripts are
  out of scope.
- **Fix rounds.** A gate's fix round re-runs only the QA rows whose observed behaviour the fix can
  change and carries the others: `skill://review-work/references/phase-1-qa.md`, section `Phase 1`
  step 1. This decides whether a fix needs a new proof: a fix inside the module's code does; a fix
  to a spec, a test outside the proved module or the evidence does not.
- **Race findings** name their hazard class, and the fix lists every read and write of that state
  before the next review.
- **Final whole-diff review.** After slice 4 has merged, sweep the docs (README, `docs/`) for names
  the run changed, then run `integration-review` over the range from the commit before slice 1's
  merge to `main`. Must-fix findings become a change of their own through the same gates and, if
  they touch a module's code, its proof.

## Expensive verification

- **Why.** A proof holds the team's only proof slot for two to four hours plus its queue wait. A
  session that blocks on it wastes those hours, a compaction that forgets the job id leaves the run
  unable to find its result, and a commit submitted needlessly (failing unit tests, behind `main`,
  a dirty tree) costs every team member that slot.
- **Cadence.** The design's `Verification plan`, `Expensive runs` bullet: one proof per changed
  module per slice, on the head that merges, no second proof on `main` after the merge. A head
  whose `src/`, `scripts/` and `package.json` equal the proved commit counts as proved; when `main`
  moved under a finished proof and the incoming diff touches none of these paths, carry the proof
  with that one-line reason, otherwise submit again.
- **Runner.** The team queue on proofhost (`scripts/queue.sh`), which runs the job independently of
  this session. Record every submission in `$(git rev-parse --git-common-dir)/proof-jobs.log` as
  `<UTC time> <change> <module> <commit> <job>` and its result as a further line; the file sits in
  the git directory, so it survives compactions and session restarts and never shows in
  `git status`. Follow a job as a background shell job that writes
  `.omp/team-config/evidence/gate/<change>/proof-<module>.log`:
  `echo "proof-wait start job=<job> commit=<sha> module=<module>"`, then
  `scripts/queue.sh wait <job>`, then `echo "proof-wait end job=<job> exit=<its exit status>"`.
  Watch it with the pattern `proof-wait (start|end)|ENV FAIL|PROOF FAIL`, so a failure wakes the
  session the moment it is printed.
- **Fail fast.** The proof stops at its first failing step; the run does not ask for more.
- **Failures are classified.** `ENV FAIL` is an environment failure (README: cluster resets, a full
  disk on proofhost) and is submitted again, on the same commit while it is still on top of `main`.
  `PROOF FAIL` is a product failure: it names a property, and its fix is a fix round of the slice.
  A refusal because the commit is behind `main` is neither: merge `main` and submit again.
- **Pre-flight**, before each submission: the head is committed and the worktree clean; `git
  merge-base --is-ancestor main HEAD` exits 0; `bun test` exits 0 in the worktree;
  `ssh proofhost df -P /srv` answers and does not show the filesystem full, since a job on a full
  disk ends in `ENV FAIL` after holding the slot.

## Decisions without the owner

- **Budget asks:** the goal prompt's standing answers, under the rule in
  `skill://review-work/references/standing-answers.md`, section `Standing answers in a goal run`.
- **Every other ask** (a second exhaustion, a `gate-convergence` STOP, an exception, scope or
  consultation ask, an Override or freeze decision): append a `paused` line, pause the goal with
  the `goal` tool and ask the owner. After any answer but Stop, resume the goal before acting; on
  Stop it stays paused. An answer sent as a message to a plan-review ask is a new request under
  `opsx-propose`'s goal-continuation conditions, so it says whether the run applies the change.
- **Stop rules.** Append a `stopped` line naming the rule, pause the goal and report, when:
  - a decision under `Owner decisions` still has status `proposed` at the start of the run;
  - proofhost asks for a credential or refuses the SSH login;
  - `bun test` fails on `main` at a resume check;
  - a slice needs a decision that neither `Owner decisions` nor its artifacts settle, for example
    a proof showing the production journal already carries one of the D1 fields in another shape;
  - the main checkout has changes the run did not make;
  - a second `ENV FAIL` of the same commit names the same cause as the first, or proofhost's disk
    is still full at the pre-flight after an `ENV FAIL` for a full disk: the environment needs a
    person, and resubmitting would only hold the team's slot.
- **Shared resources.**
  - The proof queue and proofhost are shared with the whole team: at most one open job per changed
    module of the slice in its gate, never a job for a commit that is not the candidate merge head,
    and waiting is done with `scripts/queue.sh wait`, not by polling.
  - The main checkout is shared with the owner: the run writes there only progress lines, merges
    and archive commits.
  - The model account is shared with other sessions: on a rate-limit error, wait and retry the same
    step instead of skipping it.
