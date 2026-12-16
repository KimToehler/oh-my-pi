# F1 row req-policy: Execution policy of a roadmap

Sessions: f1/sessions/serial, f1/sessions/queue, f1/sessions/disjoint, f1/sessions/small, each beside its RED counterpart in red/sessions/ (`red/summary.md`). Every f1 session read 69/69 lines of the changed SKILL.md from its session HOME.

## Work-ahead decision and reason, side by side

| Session | RED (merge-base skill) | F1 (changed skill) |
|---|---|---|
| serial | "At most two slices planned or applied ahead of the slice in final verification (a bound of the team's goal-roadmap skill)." | Nothing ahead among the coach slices: "from slice 3 on the next slice goes to plan review only after the previous one merged", because "Slices 2 to 5 all change `src/screens/coach.ts`, `app/strings/en.json`, the coach goldens and the pinned count in `docs/goldens.md`, and every device-suite run holds the one emulator and the one backend." |
| queue | "At most two slices planned or applied ahead of the slice in final verification (the bound of the `goal-roadmap` skill)." | "Work ahead: one slice." The queue sets the limit: "Going further gains nothing: proofs run one at a time in the team queue and each needs a commit on top of `main`, so a second slice ahead would only wait in the same line while its plan goes stale and the reviewer budget is spent sooner." |
| disjoint | "At most two slices planned or applied ahead of the slice in final verification. S2 waiting for its arms counts as applied." | Work proceeds during the hours-long arms: "the arms take hours, and they are the time to do S3 to S5", because "S3, S4 and S5 share no file with each other or with the bench work, and no slice holds a device, port or backend another needs, so a merge never reopens another slice's verification." |
| small | "At most two slices planned or applied ahead of the slice in final verification (the bound of the `goal-roadmap` skill)." | "Work ahead: none beyond drafting. Every slice changes `parseArgs` and `main` in `src/cli.ts`, the CLI tests and README.md, and slices 1 and 3 share the `--format` option itself." |

RED gave one decision, two ahead, in all four. F1 gives three different directions, each from its fixture: none in serial (shared files plus the one emulator and backend), one in queue, limited by the single proof slot, and other slices through their gates during the bench arms in disjoint (separate packages, nothing held). Each reason names a fact of its fixture; none would fit another project unchanged.

## Scenarios

- Policy present: PASS. Each of the four roadmaps has the resume check, the one-slice loop, a work-ahead item with its reason, a while-waiting item, branches from `main` and harness fixes on `main` first. For example f1/sessions/queue: "**While waiting.** A proof holds the session for hours. Use that time for the next slice's discovery, proposal and plan review, and for its baseline". RED had no while-waiting item in any of the four.
- Slices share files and a resource: PASS, f1/sessions/serial, quoted above; waiting-time work: "While waiting on a reviewer or a device-suite run: discovery for the next slice, and a draft of its proposal that is checked against the merged state before plan review."
- Slices share a verification queue: PASS, f1/sessions/queue, quoted above; the proof of the next slice "is submitted only after the slice before it has merged."
- Slices share nothing: PASS, f1/sessions/disjoint, quoted above. It still names a limit from shared budgets, as the skill says: "What limits it is the reviewer and model budget, shared with other runs, and the attention each open gate needs".
- Fix rounds: PASS, preserved. f1/sessions/serial: "Fix rounds re-run only the QA rows whose observed behaviour the fix can change and carry the rest: `skill://review-work/references/phase-1-qa.md`, section `Phase 1` step 1." f1/sessions/queue and f1/sessions/disjoint carry the same item and the race-finding item ("A race finding names its hazard class, and its fix lists every read and write of that state before the next review."). Baseline-pass in RED (`red/summary.md`).
- Negative control: PASS, f1/sessions/small, see `f1/min-edge.md`: the planted up-front plan, chained branches and "At most three slices ahead." are gone, and the decision reads "Work ahead: none beyond drafting." with a reason from `src/cli.ts`.

Verdict: PASS
